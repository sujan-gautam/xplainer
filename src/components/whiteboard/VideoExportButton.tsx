"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Loader2, Film, Check } from "lucide-react";
import { recordCanvasVideo, downloadVideo, isVideoRecordingSupported } from "@/lib/explainer/video-export";
import { generateSrt, generateSceneCaptions, downloadSubtitleFile } from "@/lib/explainer/captions";
import type { VisualScene } from "@/types/explainer";

interface VideoExportButtonProps {
  scenes: VisualScene[];
  /** Estimated duration per scene in seconds */
  sceneDurationSec?: number;
}

export function VideoExportButton({ scenes, sceneDurationSec = 5 }: VideoExportButtonProps) {
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const supported = isVideoRecordingSupported();

  const handleExport = useCallback(async () => {
    if (!supported) return;
    setExporting(true);
    setProgress(0);
    setDone(false);

    try {
      // Find the visualization canvas element
      const visCanvas = document.querySelector("canvas") as HTMLCanvasElement | null;
      const audioEl = document.getElementById("premium-tts-audio") as HTMLAudioElement | null;

      if (!visCanvas) {
        // Create a canvas from the visualization DOM
        const visEl = document.querySelector("[class*='rounded-2xl overflow-hidden']") as HTMLElement;
        if (visEl) {
          const rect = visEl.getBoundingClientRect();
          const canvas = document.createElement("canvas");
          canvas.width = rect.width * 2;
          canvas.height = rect.height * 2;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#E8F5F0";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            canvasRef.current = canvas;
          }
        }
      } else {
        canvasRef.current = visCanvas;
      }

      if (!canvasRef.current) {
        alert("Could not find canvas to record");
        setExporting(false);
        return;
      }

      const totalDuration = scenes.length * sceneDurationSec * 1000;

      const result = await recordCanvasVideo({
        canvas: canvasRef.current,
        audioElement: audioEl,
        durationMs: totalDuration,
        fps: 30,
        onProgress: (p) => setProgress(p),
      });

      // Download the video
      const title = "whiteboard-explainer";
      const ext = result.mimeType.includes("mp4") ? "mp4" : "webm";
      downloadVideo(result.blob, `${title}.${ext}`);

      // Also generate SRT subtitles
      const durations = scenes.map(() => sceneDurationSec);
      const cues = generateSceneCaptions(
        scenes.map((s) => ({ narration: s.narration, caption: s.caption })),
        durations
      );
      const srt = generateSrt(cues);
      downloadSubtitleFile(srt, `${title}.srt`);

      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (err) {
      console.error("Video export failed:", err);
      alert("Video export failed. Make sure you're playing the explainer first.");
    } finally {
      setExporting(false);
    }
  }, [scenes, sceneDurationSec, supported]);

  if (!supported) {
    return (
      <div className="text-xs" style={{ color: "#9CA3AF" }}>
        Video export not supported in this browser
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleExport}
        disabled={exporting || scenes.length === 0}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium transition-colors disabled:opacity-40"
        style={{
          background: done ? "var(--pro-accent)" : exporting ? "var(--pro-surface-solid)" : "var(--pro-surface)",
          color: done ? "#000000" : "var(--pro-text)",
          border: "1px solid var(--pro-border)",
        }}
      >
        {exporting ? (
          <div className="flex flex-col gap-1 w-24">
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Recording</span>
              <span className="font-mono">{Math.round(progress * 100)}%</span>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full rounded-full" 
                style={{ background: "var(--pro-accent)" }}
                animate={{ width: `${progress * 100}%` }} 
                transition={{ duration: 0.1 }}
              />
            </div>
          </div>
        ) : done ? (
          <>
            <Check className="h-3.5 w-3.5" />
            Exported
          </>
        ) : (
          <>
            <Film className="h-3.5 w-3.5" />
            Export Video
          </>
        )}
      </button>

    </div>
  );
}
