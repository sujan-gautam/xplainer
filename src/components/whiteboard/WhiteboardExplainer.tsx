"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, GraduationCap, BookOpen } from "lucide-react";
import { useSession } from "next-auth/react";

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
  const { data: session } = useSession();
  const sessionRef = useRef(session);
  useEffect(() => { sessionRef.current = session; }, [session]);

  const [topic, setTopic] = useState("");
  const [phase, setPhase] = useState<ExplainerPhase>("idle");
  const [loadingStage, setLoadingStage] = useState<LoadingStage>("queued");
  const [errorMsg, setErrorMsg] = useState("");
  const [errorDetail, setErrorDetail] = useState<string | undefined>(undefined);
  const [payload, setPayload] = useState<ExplainerPayload | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [muted, setMuted] = useState(false);
  const [soundFxOn, setSoundFxOn] = useState(true);
  const [speechReady, setSpeechReady] = useState(false);
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>("standard");
  const [showCaptions, setShowCaptions] = useState(true);
  const [showTakeaway, setShowTakeaway] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [voiceId, setVoiceId] = useState<string>(DEFAULT_VOICE_ID);
  const [geminiApiKey, setGeminiApiKey] = useState<string>("");
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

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
    if (!sessionRef.current) {
      setErrorMsg("Secured login required. Please sign in with Google using the button on the bottom left.");
      setErrorDetail("You must be authenticated to use the AI lesson generation tool.");
      setPhase("error");
      return;
    }
    const t = topicToUse.trim();
    if (!t) return;
    unlockAudio();
    setRetryAttempt(0);
    setPhase("loading");
    setLoadingStage("queued");
    setErrorMsg("");
    setErrorDetail(undefined);
    setProjectId(null);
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
      className="w-screen h-screen overflow-hidden flex bg-[#09090B] text-[var(--pro-text)]"
      suppressHydrationWarning
    >
      <AnimatePresence>
        {showSplash && (
          <motion.div
            key="splash"
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090B]"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="flex flex-col items-center gap-6"
            >
              <motion.div
                className="w-24 h-24 rounded-2xl flex items-center justify-center"
                style={{ background: "var(--pro-accent)", boxShadow: "var(--pro-glow)" }}
                initial={{ rotate: -15, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 1, type: "spring", bounce: 0.5 }}
              >
                <span className="text-5xl text-black font-bold select-none leading-none pt-2">श्री</span>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="text-center"
              >
                <h1 className="text-3xl font-bold tracking-[0.2em] text-[var(--pro-text)] uppercase mb-2">Shree AI</h1>
                <p className="text-sm text-[var(--pro-text-muted)] tracking-widest uppercase">Studio Workspace</p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Thin Rail Navigation */}
      <div className="w-16 h-full flex flex-col items-center py-6 border-r border-[var(--pro-border)] bg-[var(--pro-surface-solid)] z-50 shrink-0 justify-between">
        <div className="flex flex-col items-center gap-8 w-full">
          <motion.div 
            className="w-10 h-10 rounded bg-[var(--pro-accent)] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)] cursor-pointer"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 2.2, type: "spring", stiffness: 200, damping: 20 }}
          >
            <span className="text-xl text-black font-bold leading-none select-none pt-1">श्री</span>
          </motion.div>
          <div className="flex flex-col items-center w-full">
            <ProjectManager
              compact
              currentPayload={payload} 
              currentTopic={topic}
              currentProjectId={projectId}
              onProjectIdChange={setProjectId}
              onLoadProject={(p, t, id) => { cancelAllSpeech(); setPayload(p); setTopic(t); setProjectId(id); setCurrentStepIdx(0); setPhase("ready"); }}
            />
          </div>
        </div>

        <div className="flex items-center justify-center w-full">
          <AuthButton compact />
        </div>
      </div>

      {/* 2. Control Panel (Properties Inspector) */}
      <div className="w-[320px] lg:w-[380px] h-full flex flex-col border-r border-[var(--pro-border)] bg-[var(--pro-surface-alt)] backdrop-blur-xl z-10 shrink-0 overflow-y-auto pro-scroll">
        <div className="px-5 pt-5 pb-3 border-b border-[var(--pro-border)] flex items-center justify-between">
          <div>
            <span className="text-[9px] font-bold tracking-[0.15em] uppercase text-[var(--pro-text-muted)] block mb-0.5">Workspace</span>
            <h2 className="text-sm font-black tracking-wide uppercase text-[var(--pro-text)]">Lesson Generator</h2>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold bg-[var(--pro-accent-light)] text-[var(--pro-accent)] border border-[var(--pro-accent)]/20">PRO</span>
        </div>

        <aside className="p-5 flex flex-col gap-5">

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide block mb-1.5" style={{ color: "var(--pro-text-muted)" }}>
                Your Idea
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. How backends work, How Google search works..."
                disabled={isBusy}
                className="w-full resize-none rounded-xl p-4 text-sm focus:outline-none transition-all disabled:opacity-50"
                style={{ 
                  height: "120px", 
                  background: "rgba(255,255,255,0.03)", 
                  border: "1px solid rgba(255,255,255,0.08)", 
                  color: "var(--pro-text)",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "var(--pro-accent)"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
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
                      className="text-xs px-3.5 py-2 rounded-lg transition-colors disabled:opacity-50"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", color: "var(--pro-text-muted)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.3)"; e.currentTarget.style.color = "var(--pro-text)"; e.currentTarget.style.background = "rgba(212, 175, 55, 0.05)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "var(--pro-text-muted)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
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
              className="w-full h-11 rounded-md text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "var(--pro-accent)", color: "#000000", boxShadow: "var(--pro-glow)" }}
              onMouseEnter={(e) => { if (!isBusy) { e.currentTarget.style.background = "var(--pro-accent-hover)"; e.currentTarget.style.transform = "translateY(-1px)"; } }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "var(--pro-accent)"; e.currentTarget.style.transform = "translateY(0)"; }}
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
      </div>

      {/* 3. Center Canvas (The Stage) */}
      <div className="flex-1 h-full flex flex-col relative overflow-hidden bg-[#09090B]">
        {/* Dot Grid Background */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.05] z-0" style={{ backgroundImage: "radial-gradient(#FFFFFF 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        
        {/* Top Status Bar */}
        <div className="absolute top-0 left-0 w-full h-14 border-b border-[var(--pro-border)] bg-[var(--pro-surface)] backdrop-blur-md z-20 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
             <span className="text-xs font-mono px-2 py-1 rounded bg-black/50 border" style={{ color: "var(--pro-accent)", borderColor: "var(--pro-accent-light)" }}>Engine: V2 Active</span>
             {isBusy && <span className="text-xs text-[var(--pro-text-muted)] flex items-center gap-2"><motion.div className="w-1.5 h-1.5 rounded-full bg-[var(--pro-accent)]" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity }} /> Rendering Workspace...</span>}
          </div>
          <div className="flex items-center gap-3">
            {payload && payload.scenes.length > 0 && <VideoExportButton scenes={payload.scenes} />}
          </div>
        </div>

        <main className="w-full h-full pt-20 p-4 flex flex-col gap-3 relative z-0 overflow-y-auto pro-scroll">
          <div className="w-full flex-1 min-h-0 flex flex-col">
            <AnimatePresence mode="wait">
              {phase === "idle" && (
                <motion.div
                  key="idle"
                  suppressHydrationWarning
                  className="w-full flex-1 min-h-[400px] rounded-md p-12 text-center flex flex-col items-center justify-center"
                  style={{
                    background: "var(--pro-surface-alt)",
                    border: "1px solid var(--pro-border)",
                    backdropFilter: "blur(16px)"
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.div
                    suppressHydrationWarning
                    className="flex items-center justify-center rounded-md mb-5"
                    style={{ width: 64, height: 64, background: "var(--pro-accent)", boxShadow: "var(--pro-glow)" }}
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <GraduationCap className="h-8 w-8 text-black" />
                  </motion.div>
                  <h3
                    className="text-xl font-bold mb-2"
                    style={{ color: "var(--pro-text)", fontFamily: "var(--font-sans), sans-serif", fontSize: "22px", letterSpacing: "-0.5px" }}
                  >
                    Shree AI is Ready
                  </h3>
                  <p className="text-sm max-w-xs" style={{ color: "var(--pro-text-muted)" }}>
                    Pick a topic on the left. The AI teacher will draw, narrate, and explain it step by step.
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-xs" style={{ color: "var(--pro-text-light)" }}>
                    {["📚 Rich visuals", "✏️ Hand-drawn", "🎙️ Narrated"].map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full"
                        style={{ background: "var(--pro-surface-solid)", border: "1px solid var(--pro-border)", color: "var(--pro-text-muted)" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  {/* Dev Mode: Paste JSON */}
                  <div className="mt-8 w-full max-w-md">
                    <details className="text-left w-full border rounded-lg p-2 transition-colors" style={{ background: "var(--pro-surface)", borderColor: "var(--pro-border)" }}>
                      <summary className="text-xs font-bold cursor-pointer select-none" style={{ color: "var(--pro-text-muted)" }}>Dev Mode: Paste JSON Script</summary>
                      <div className="mt-2 flex flex-col gap-2">
                        <textarea 
                          id="dev-json-input"
                          className="w-full h-32 p-2 text-xs font-mono border rounded-md focus:outline-none focus:border-[var(--pro-accent)]"
                          style={{ background: "var(--pro-surface-solid)", borderColor: "var(--pro-border)", color: "var(--pro-text)" }}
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
                          className="px-3 py-1.5 text-black text-xs font-bold rounded transition-colors"
                          style={{ background: "var(--pro-accent)" }}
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
                  className="w-full flex-1 min-h-0 flex flex-col gap-3"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="w-full flex-1 min-h-[250px] relative group">
                    <TeacherSceneCanvas
                      scene={currentScene}
                      isPlaying={phase === "playing"}
                      soundEnabled={soundFxOn}
                      allScenes={payload.scenes}
                      sceneIndex={currentStepIdx}
                    />
                    {/* Floating Takeaway (Top Right) */}
                    <AnimatePresence>
                      {showTakeaway && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: -10 }}
                          className="absolute top-4 right-4 z-50 max-w-xs md:max-w-sm drop-shadow-xl"
                        >
                          <StepTakeaway takeaway={currentScene.takeaway ?? currentScene.caption} stepId={currentScene.id} visible />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Floating Narration (Bottom Center) */}
                    <AnimatePresence>
                      {showCaptions && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-3xl z-50 transition-opacity duration-300 opacity-95 group-hover:opacity-100 drop-shadow-2xl"
                        >
                          <NarrationPanel narration={currentScene.narration} caption={currentScene.caption} stepId={currentScene.id} visible />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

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
                    showCaptions={showCaptions}
                    showTakeaway={showTakeaway}
                    onToggleCaptions={() => setShowCaptions(!showCaptions)}
                    onToggleTakeaway={() => setShowTakeaway(!showTakeaway)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Scene navigation cards — teacher lesson chapters */}
          {payload && payload.scenes.length > 0 && !isBusy && (
            <div className="flex flex-col gap-2 shrink-0">
              <div className="flex items-center gap-2 px-1">
                <BookOpen className="h-3.5 w-3.5" style={{ color: "var(--pro-accent)" }} />
                <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--pro-text-muted)" }}>
                  Chapters
                </span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pro-scroll pb-2">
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
                      className="flex-shrink-0 flex flex-col items-start px-3 py-2 rounded-lg transition-all min-w-[120px] max-w-[160px] text-left border"
                      style={{
                        background: isActive
                          ? "rgba(212, 175, 55, 0.15)"
                          : "var(--pro-surface-solid)",
                        borderColor: isActive
                          ? "var(--pro-accent)"
                          : "var(--pro-border)",
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div
                        className="text-[10px] font-bold mb-1"
                        style={{ color: isActive ? "var(--pro-accent)" : "var(--pro-text-muted)" }}
                      >
                        STEP {String(i + 1).padStart(2, "0")}
                      </div>
                      <div
                        className="text-xs font-medium truncate w-full"
                        style={{ fontFamily: "var(--font-sans), sans-serif", color: isActive ? "#FFFFFF" : "var(--pro-text-muted)" }}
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
