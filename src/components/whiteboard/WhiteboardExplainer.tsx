"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, GraduationCap, BookOpen } from "lucide-react";

import type {
  ExplainerPayload,
  ExplainerPhase,
  LoadingStage,
  ReadingLevel,
} from "@/types/explainer";
import {
  unlockAudio,
  setAudioMuted,
  pageTurn,
  chime,
  successFanfare,
  stopScribble,
} from "@/lib/explainer/audio";
import { LoadingState } from "./LoadingState";
import { ErrorState } from "./ErrorState";
import { NarrationPanel } from "./NarrationPanel";
import { PremiumControls } from "./PremiumControls";
import { TeacherSceneCanvas } from "./TeacherSceneCanvas";
import { StepTakeaway } from "./StepTakeaway";
import { ReadingLevelSelector } from "./ReadingLevelSelector";
import { AuthButton } from "./AuthButton";
import { ProjectManager } from "./ProjectManager";
import { VideoExportButton } from "./VideoExportButton";
import { ApiKeyInput } from "./ApiKeyInput";
import { VoiceSelector } from "./VoiceSelector";
import { getVoiceById, DEFAULT_VOICE_ID } from "@/lib/explainer/voices";
import {
  speak,
  cancelAllSpeech,
  isSpeechSupported,
  refreshVoices,
  speakWithVoice,
} from "@/lib/explainer/speech";

const SAMPLE_TOPICS = [
  "How the internet works",
  "How Google search works",
  "How neural networks learn",
  "How photosynthesis works",
  "How DNA stores information",
  "How blockchain works",
];

export function WhiteboardExplainer() {
  const [topic, setTopic] = useState("");
  const [phase, setPhase] = useState<ExplainerPhase>("idle");
  const [loadingStage, setLoadingStage] = useState<LoadingStage>("queued");
  const [errorMsg, setErrorMsg] = useState("");
  const [errorDetail, setErrorDetail] = useState<string | undefined>(undefined);
  const [payload, setPayload] = useState<ExplainerPayload | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [muted, setMuted] = useState(false);
  const [soundFxOn, setSoundFxOn] = useState(true);
  const [speechReady, setSpeechReady] = useState(false);
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>("standard");
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [voiceId, setVoiceId] = useState<string>(DEFAULT_VOICE_ID);
  const [geminiApiKey, setGeminiApiKey] = useState<string>("");

  const speechControllerRef = useRef<ReturnType<typeof speak> | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  const mutedRef = useRef(muted);
  const soundFxRef = useRef(soundFxOn);
  const currentStepIdxRef = useRef(currentStepIdx);
  const payloadRef = useRef(payload);
  const readingLevelRef = useRef(readingLevel);
  const voiceIdRef = useRef(voiceId);
  const geminiApiKeyRef = useRef(geminiApiKey);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => {
    soundFxRef.current = soundFxOn;
    setAudioMuted(!soundFxOn);
  }, [soundFxOn]);
  useEffect(() => { currentStepIdxRef.current = currentStepIdx; }, [currentStepIdx]);
  useEffect(() => { payloadRef.current = payload; }, [payload]);
  useEffect(() => { readingLevelRef.current = readingLevel; }, [readingLevel]);
  useEffect(() => { voiceIdRef.current = voiceId; }, [voiceId]);
  useEffect(() => { geminiApiKeyRef.current = geminiApiKey; }, [geminiApiKey]);

  useEffect(() => {
    if (isSpeechSupported()) {
      refreshVoices().then(() => setSpeechReady(true));
    }
    return () => {
      cancelAllSpeech();
      stopScribble();
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const resetToIdle = useCallback(() => {
    cancelAllSpeech();
    stopScribble();
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    speechControllerRef.current = null;
    setPayload(null);
    setCurrentStepIdx(0);
    setErrorMsg("");
    setErrorDetail(undefined);
    setLoadingStage("queued");
    setPhase("idle");
  }, []);

  const generate = useCallback(async (topicToUse: string) => {
    const t = topicToUse.trim();
    if (!t) return;
    unlockAudio();
    setRetryAttempt(0);
    setPhase("loading");
    setLoadingStage("queued");
    setErrorMsg("");
    setErrorDetail(undefined);
    setPayload(null);
    setCurrentStepIdx(0);
    cancelAllSpeech();

    const stageTimer = window.setInterval(() => {
      setLoadingStage((s) => {
        const order: LoadingStage[] = ["queued", "analyzing-topic", "writing-script", "designing-diagram", "validating"];
        const idx = order.indexOf(s);
        if (idx === -1 || idx >= order.length - 1) return s;
        return order[idx + 1];
      });
    }, 2200);

    const doFetch = async (): Promise<{ ok: boolean; data?: ExplainerPayload }> => {
      const controller = new AbortController();
      const clientTimeout = window.setTimeout(() => controller.abort(), 120_000); // 2 min — matches server's gemini(15s) + Z-AI(3×30s)
      try {
        const resp = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            topic: t,
            readingLevel: readingLevelRef.current,
            apiKey: geminiApiKeyRef.current || undefined,
          }),
          signal: controller.signal,
        });
        window.clearTimeout(clientTimeout);
        const contentType = resp.headers.get("content-type") ?? "";
        if (!contentType.includes("application/json")) {
          const e = new Error(`HTTP ${resp.status}`) as Error & { retryable?: boolean };
          e.retryable = resp.status === 502 || resp.status === 504 || resp.status === 0;
          throw e;
        }
        let json: unknown;
        try { json = await resp.json(); } catch (parseErr) {
          const e = new Error("JSON parse failed") as Error & { retryable?: boolean };
          e.retryable = false;
          throw e;
        }
        const j = json as { ok?: boolean; data?: ExplainerPayload; error?: string; detail?: string };
        if (!resp.ok || !j?.ok) {
          const e = new Error(j?.error ?? `HTTP ${resp.status}`) as Error & { retryable?: boolean; detail?: string };
          e.retryable = resp.status === 502 || resp.status === 504;
          e.detail = j?.detail;
          throw e;
        }
        return { ok: true, data: j.data };
      } finally {
        window.clearTimeout(clientTimeout);
      }
    };

    const MAX_CLIENT_ATTEMPTS = 2; // Reduced from 3 — faster failure
    let lastErr: (Error & { retryable?: boolean; detail?: string }) | null = null;

    for (let attempt = 1; attempt <= MAX_CLIENT_ATTEMPTS; attempt++) {
      try {
        const result = await doFetch();
        if (result.ok && result.data) {
          window.clearInterval(stageTimer);
          setLoadingStage("done");
          setPayload(result.data);
          setCurrentStepIdx(0);
          if (soundFxRef.current) chime(659.25);
          window.setTimeout(() => setPhase("ready"), 300);
          return;
        }
        lastErr = new Error("No data") as Error & { retryable?: boolean };
        lastErr.retryable = false;
      } catch (err) {
        lastErr = err as Error & { retryable?: boolean; detail?: string };
        const isLast = attempt >= MAX_CLIENT_ATTEMPTS;
        const retryable = lastErr.retryable !== false;
        if (isLast || !retryable) {
          window.clearInterval(stageTimer);
          const msg = lastErr.message || "";
          if (msg.includes("aborted") || msg.includes("AbortError")) {
            setErrorMsg("The explainer is taking too long. Please try a different topic or try again later.");
            setErrorDetail("Client-side abort after 90s");
          } else if (msg.includes("Failed to fetch") || msg.includes("NetworkError")) {
            setErrorMsg("Couldn't connect to the explainer service. Check your connection and try again.");
            setErrorDetail(msg);
          } else if (lastErr.retryable) {
            setErrorMsg("The AI service is busy right now. Please try again in a moment.");
            setErrorDetail(`Exhausted ${MAX_CLIENT_ATTEMPTS} attempts. Last: ${msg}`);
          } else {
            setErrorMsg(msg || "Something went wrong. Please try again.");
            setErrorDetail(lastErr.detail ?? msg);
          }
          setPhase("error");
          setLoadingStage("queued");
          return;
        }
        setRetryAttempt(attempt + 1);
        setLoadingStage("analyzing-topic");
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
  }, []);

  const playStepRef = useRef<((idx: number) => void) | null>(null);

  const playStep = useCallback((idx: number) => {
    const p = payloadRef.current;
    if (!p) return;
    if (idx < 0 || idx >= p.scenes.length) return;
    if (idx > 0 && soundFxRef.current) pageTurn();
    setCurrentStepIdx(idx);
    const step = p.scenes[idx];
    const wordCount = step.narration.split(/\s+/).length;
    const estimatedMs = Math.max(2500, (wordCount / 2.6) * 1000);

    // Determine which voice engine to use
    const voice = getVoiceById(voiceIdRef.current);
    const isPremium = voice.tier === "premium";
    const canSpeak = isPremium || isSpeechSupported();

    if (mutedRef.current || !canSpeak) {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        const nextIdx = idx + 1;
        if (nextIdx >= payloadRef.current!.scenes.length) {
          setPhase("ended");
          if (soundFxRef.current) successFanfare();
        } else {
          playStepRef.current?.(nextIdx);
        }
      }, estimatedMs);
      return;
    }

    speechControllerRef.current = speakWithVoice(
      step.narration,
      voice.id,
      voice.tier,
      voice.browserVoiceMatch,
      {
      rate: 1,
      onEnd: () => {
        if (phaseRef.current !== "playing") return;
        const nextIdx = idx + 1;
        if (nextIdx >= payloadRef.current!.scenes.length) {
          setPhase("ended");
          if (soundFxRef.current) successFanfare();
        } else {
          if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
          advanceTimerRef.current = window.setTimeout(() => {
            advanceTimerRef.current = null;
            playStepRef.current?.(nextIdx);
          }, 350);
        }
      },
      onError: () => {
        if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          const nextIdx = idx + 1;
          if (nextIdx >= payloadRef.current!.scenes.length) {
            setPhase("ended");
            if (soundFxRef.current) successFanfare();
          } else {
            playStepRef.current?.(nextIdx);
          }
        }, estimatedMs);
      },
    });
  }, [voiceId]);

  useEffect(() => { playStepRef.current = playStep; }, [playStep]);

  const handlePlay = useCallback(() => {
    if (!payload) return;
    unlockAudio();
    if (phase === "ended") {
      setCurrentStepIdx(0);
      setPhase("playing");
      window.setTimeout(() => playStep(0), 100);
      return;
    }
    setPhase("playing");
    window.setTimeout(() => playStep(currentStepIdxRef.current), 100);
  }, [payload, phase, playStep]);

  const handlePause = useCallback(() => {
    setPhase("paused");
    cancelAllSpeech();
    stopScribble();
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const handleReplay = useCallback(() => {
    cancelAllSpeech();
    stopScribble();
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setCurrentStepIdx(0);
    setPhase("playing");
    window.setTimeout(() => playStep(0), 100);
  }, [playStep]);

  const handleNext = useCallback(() => {
    if (!payload) return;
    cancelAllSpeech();
    stopScribble();
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const nextIdx = Math.min(currentStepIdx + 1, payload.scenes.length - 1);
    setCurrentStepIdx(nextIdx);
    if (phase === "playing") window.setTimeout(() => playStep(nextIdx), 100);
  }, [payload, currentStepIdx, phase, playStep]);

  const handlePrev = useCallback(() => {
    if (!payload) return;
    cancelAllSpeech();
    stopScribble();
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const prevIdx = Math.max(currentStepIdx - 1, 0);
    setCurrentStepIdx(prevIdx);
    if (phase === "playing") window.setTimeout(() => playStep(prevIdx), 100);
  }, [payload, currentStepIdx, phase, playStep]);

  const handleToggleMute = useCallback(() => {
    setMuted((m) => {
      const newMuted = !m;
      if (newMuted) cancelAllSpeech();
      else if (phaseRef.current === "playing") {
        window.setTimeout(() => playStep(currentStepIdxRef.current), 100);
      }
      return newMuted;
    });
  }, [playStep]);

  const handleToggleSoundFx = useCallback(() => {
    setSoundFxOn((s) => {
      const next = !s;
      setAudioMuted(!next);
      if (!next) stopScribble();
      return next;
    });
  }, []);

  const handleDownloadScript = useCallback(() => {
    if (!payload) return;
    const lines: string[] = [
      `# ${payload.title}`,
      "",
      payload.summary,
      "",
      "## Scenes",
      "",
      ...payload.scenes.map(
        (s) =>
          `### Scene ${s.id}: ${s.caption}\n\n${s.narration}\n\n**Takeaway:** ${s.takeaway}\n\n**Objects:** ${s.objects.map((o) => o.id).join(", ")}\n\n**Actions:**\n${s.actions.map((a) => `- ${a.subject} ${a.action}: ${a.description}`).join("\n")}\n`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${payload.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [payload]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (phase === "loading") return;
      void generate(topic);
    },
    [generate, phase, topic]
  );

  const handleSampleClick = useCallback(
    (sample: string) => {
      if (phase === "loading") return;
      setTopic(sample);
      void generate(sample);
    },
    [generate, phase]
  );

  const currentScene = payload?.scenes[currentStepIdx];
  const totalSteps = payload?.scenes.length ?? 0;
  const isBusy = phase === "loading";

  return (
    <div
      className="w-full max-w-7xl mx-auto flex flex-col"
      style={{ minHeight: "100vh", background: "#FFFFFF" }}
      suppressHydrationWarning
    >
      {/* ── Header — logo left, nav right ── */}
      <header
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: "1px solid var(--pro-border)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 30, height: 30, background: "linear-gradient(135deg, #10B981, #0EA5E9)" }}
          >
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold" style={{ color: "var(--pro-text)", fontFamily: "var(--font-caveat), cursive", fontSize: "20px" }}>
            Whiteboard AI
          </span>
        </div>
        <div className="flex items-center gap-3">
          {payload && payload.scenes.length > 0 && (
            <VideoExportButton scenes={payload.scenes} />
          )}
          <ProjectManager
            currentPayload={payload}
            currentTopic={topic}
            onLoadProject={(p, t) => {
              cancelAllSpeech();
              setPayload(p);
              setTopic(t);
              setCurrentStepIdx(0);
              setPhase("ready");
            }}
          />
          <AuthButton />
        </div>
      </header>

      {/* ── Two-column layout ── */}
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* LEFT COLUMN — Create form */}
        <aside
          className="w-full lg:w-[35%] p-6 flex flex-col gap-5"
          style={{ borderRight: "1px solid var(--pro-border)" }}
        >
          <div>
            <h2 className="text-lg font-bold mb-1" style={{ color: "var(--pro-text)", fontFamily: "var(--font-caveat), cursive", fontSize: "20px" }}>
              Create a Lesson
            </h2>
            <p className="text-sm" style={{ color: "var(--pro-text-muted)" }}>
              Enter any topic and let the AI teacher explain it step by step.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                Your Idea
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. How backends work, How Google search works..."
                disabled={isBusy}
                rows={4}
                className="w-full resize-none rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300 disabled:opacity-50"
                style={{ background: "var(--pro-surface)", border: "1px solid var(--pro-border)", color: "var(--pro-text)" }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (phase !== "loading") void generate(topic);
                  }
                }}
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                Reading Level
              </label>
              <ReadingLevelSelector value={readingLevel} onChange={setReadingLevel} disabled={isBusy} />
            </div>

            {/* Voice selector — premium + browser voices */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                Narrator Voice
              </label>
              <VoiceSelector value={voiceId} onChange={setVoiceId} disabled={isBusy} />
            </div>

            {/* Gemini API Key — use your own free Gemini key */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                AI Engine
              </label>
              <ApiKeyInput onApiKeyChange={setGeminiApiKey} />
            </div>

            {phase === "idle" && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide block mb-2" style={{ color: "var(--pro-text-muted)" }}>
                  Quick Start
                </label>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_TOPICS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSampleClick(s)}
                      disabled={isBusy}
                      className="text-xs px-3 py-1.5 rounded-md transition-colors disabled:opacity-50"
                      style={{ background: "var(--pro-surface)", border: "1px solid var(--pro-border)", color: "var(--pro-text-muted)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#000000"; e.currentTarget.style.color = "#000000"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--pro-border)"; e.currentTarget.style.color = "var(--pro-text-muted)"; }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy || !topic.trim()}
              className="w-full h-11 rounded-md text-sm font-semibold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "#000000" }}
              onMouseEnter={(e) => { if (!isBusy) e.currentTarget.style.background = "#1F2937"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#000000"; }}
            >
              {isBusy ? (
                <>
                  <motion.span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Video
                </>
              )}
            </button>
          </form>
        </aside>

        {/* RIGHT COLUMN — Preview + Scene navigation */}
        <main className="w-full lg:w-[65%] p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isBusy && (
                <motion.div className="w-2 h-2 rounded-full" style={{ background: "#000000" }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }} />
              )}
              <span className="text-sm font-medium" style={{ color: "var(--pro-text-muted)" }}>
                {isBusy ? "Generating scenes..." : payload ? payload.title : "Whiteboard Video Preview"}
              </span>
            </div>
            {payload && !isBusy && (
              <span className="text-xs font-mono" style={{ color: "var(--pro-text-light)" }}>
                {payload.scenes.length} scenes
              </span>
            )}
          </div>

          <div className="flex-1 min-h-[400px]">
            <AnimatePresence mode="wait">
              {phase === "idle" && (
                <motion.div
                  key="idle"
                  suppressHydrationWarning
                  className="w-full h-full rounded-2xl p-12 text-center flex flex-col items-center justify-center"
                  style={{
                    background: "linear-gradient(160deg, #F0FAF7 0%, #FAFFFE 50%, #F0F6FF 100%)",
                    border: "1.5px dashed #A7F3D0",
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    suppressHydrationWarning
                    className="flex items-center justify-center rounded-2xl mb-5"
                    style={{ width: 64, height: 64, background: "linear-gradient(135deg, #10B981, #0EA5E9)", boxShadow: "0 8px 24px rgba(16,185,129,0.25)" }}
                    animate={{ scale: [1, 1.06, 1], rotate: [0, -3, 3, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <GraduationCap className="h-8 w-8 text-white" />
                  </motion.div>
                  <h3
                    className="text-xl font-bold mb-2"
                    style={{ color: "#1F2937", fontFamily: "var(--font-caveat), cursive", fontSize: "22px" }}
                  >
                    Your Whiteboard is Ready
                  </h3>
                  <p className="text-sm max-w-xs" style={{ color: "#6B7280" }}>
                    Pick a topic on the left. The AI teacher will draw, narrate, and explain it step by step.
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-xs" style={{ color: "#9CA3AF" }}>
                    {["📚 Rich visuals", "✏️ Hand-drawn", "🎙️ Narrated"].map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full"
                        style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#047857" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  {/* Dev Mode: Paste JSON */}
                  <div className="mt-8 w-full max-w-md">
                    <details className="text-left w-full border border-gray-200 rounded-lg p-2 bg-white/50">
                      <summary className="text-xs font-bold text-gray-500 cursor-pointer select-none">Dev Mode: Paste JSON Script</summary>
                      <div className="mt-2 flex flex-col gap-2">
                        <textarea 
                          id="dev-json-input"
                          className="w-full h-32 p-2 text-xs font-mono border rounded-md"
                          placeholder='{"id":"test","title":"Test","scenes":[]}'
                        />
                        <button 
                          onClick={() => {
                            try {
                              const input = document.getElementById("dev-json-input") as HTMLTextAreaElement;
                              let data = JSON.parse(input.value);
                              
                              // Auto-unwrap if user pasted the full API response `{ ok: true, data: { scenes: [...] } }`
                              if (data && data.data && Array.isArray(data.data.scenes)) {
                                data = data.data;
                              }
                              // Auto-wrap if user just pasted an array of scenes
                              else if (Array.isArray(data)) {
                                data = { id: "dev-test", title: "Dev Script", scenes: data };
                              }
                              // Auto-wrap if user pasted a single scene
                              else if (data && !data.scenes && data.objects && data.actions) {
                                data = { id: "dev-test", title: "Dev Script", scenes: [data] };
                              }
                              
                              if (!data || !Array.isArray(data.scenes)) {
                                throw new Error("Missing 'scenes' array in JSON");
                              }
                              
                              setPayload(data);
                              setCurrentStepIdx(0);
                              setPhase("ready");
                            } catch (e) {
                              alert("Invalid JSON format. Make sure it contains a 'scenes' array.\n\nError: " + (e as Error).message);
                            }
                          }}
                          className="px-3 py-1.5 bg-gray-800 text-white text-xs font-bold rounded hover:bg-gray-700"
                        >
                          Render Script
                        </button>
                      </div>
                    </details>
                  </div>
                </motion.div>
              )}

              {phase === "loading" && (
                <LoadingState key="loading" stage={loadingStage} topic={topic} retrying={retryAttempt > 0} retryAttempt={retryAttempt} />
              )}

              {phase === "error" && (
                <ErrorState key="error" message={errorMsg} detail={errorDetail} topic={topic} onRetry={() => void generate(topic)} onReset={resetToIdle} />
              )}

              {(phase === "ready" || phase === "playing" || phase === "paused" || phase === "ended") && payload && currentScene && (
                <motion.div
                  key="explainer"
                  className="w-full h-full flex flex-col gap-4"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="w-full aspect-[16/10] min-h-[360px]">
                    <TeacherSceneCanvas
                      scene={currentScene}
                      isPlaying={phase === "playing"}
                      soundEnabled={soundFxOn}
                      allScenes={payload.scenes}
                      sceneIndex={currentStepIdx}
                    />
                  </div>

                  <NarrationPanel narration={currentScene.narration} caption={currentScene.caption} stepId={currentScene.id} visible />

                  <StepTakeaway takeaway={currentScene.takeaway ?? currentScene.caption} stepId={currentScene.id} visible />

                  <PremiumControls
                    phase={phase === "ready" ? "ready" : phase === "playing" ? "playing" : phase === "paused" ? "paused" : "ended"}
                    currentStep={currentStepIdx + 1}
                    totalSteps={totalSteps}
                    muted={muted}
                    soundFxOn={soundFxOn}
                    onPlay={handlePlay}
                    onPause={handlePause}
                    onReplay={handleReplay}
                    onNext={handleNext}
                    onPrev={handlePrev}
                    onToggleMute={handleToggleMute}
                    onToggleSoundFx={handleToggleSoundFx}
                    onDownloadScript={handleDownloadScript}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Scene navigation cards — teacher lesson chapters */}
          {payload && payload.scenes.length > 0 && !isBusy && (
            <div
              className="flex items-center gap-3 p-3 rounded-xl overflow-x-auto"
              style={{ background: "var(--pro-surface)", border: "1px solid var(--pro-border)" }}
            >
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <BookOpen className="h-3.5 w-3.5" style={{ color: "#10B981" }} />
                <span className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--pro-text-muted)" }}>
                  Lessons
                </span>
              </div>
              <div className="flex items-center gap-2 flex-1 overflow-x-auto pro-scroll">
                {payload.scenes.map((scene, i) => {
                  const isActive = i === currentStepIdx;
                  const isPast = i < currentStepIdx;
                  return (
                    <motion.button
                      key={scene.id}
                      onClick={() => {
                        setCurrentStepIdx(i);
                        if (phase === "playing") {
                          cancelAllSpeech();
                          window.setTimeout(() => playStep(i), 100);
                        }
                      }}
                      className="flex-shrink-0 px-3 py-2.5 rounded-xl text-center transition-all min-w-[90px]"
                      style={{
                        background: isActive
                          ? "linear-gradient(135deg, #10B981, #0EA5E9)"
                          : isPast
                          ? "rgba(16,185,129,0.07)"
                          : "#FFFFFF",
                        border: isActive
                          ? "1.5px solid #10B981"
                          : isPast
                          ? "1.5px solid rgba(16,185,129,0.3)"
                          : "1.5px solid var(--pro-border)",
                        color: isActive ? "#FFFFFF" : isPast ? "#065F46" : "var(--pro-text-muted)",
                      }}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <div
                        className="text-[10px] font-black mb-0.5 font-mono"
                        style={{ opacity: isActive ? 0.8 : 0.5 }}
                      >
                        {isPast ? "✓" : String(i + 1).padStart(2, "0")}
                      </div>
                      <div
                        className="text-[11px] font-semibold truncate max-w-[80px]"
                        style={{ fontFamily: "var(--font-caveat), cursive", fontSize: "13px" }}
                      >
                        {scene.caption}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
