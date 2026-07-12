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
      downloadVideo(result.blob, `${title}.webm`);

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
          background: done ? "#10B981" : exporting ? "#F3F4F6" : "#FFFFFF",
          color: done ? "#FFFFFF" : "#1F2937",
          border: "1px solid #E8F0EC",
        }}
      >
        {exporting ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {Math.round(progress * 100)}%
          </>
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

      {/* Progress bar overlay */}
      <AnimatePresence>
        {exporting && (
          <motion.div
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-lg shadow-lg"
            style={{ background: "#1F2937", color: "#FFFFFF" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <div className="flex items-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">Recording video…</span>
                <div className="w-48 h-1.5 rounded-full bg-gray-700 mt-1 overflow-hidden">
                  <motion.div
                    className="h-full bg-emerald-400 rounded-full"
                    animate={{ width: `${progress * 100}%` }}
                  />
                </div>
              </div>
              <span className="text-xs font-mono">{Math.round(progress * 100)}%</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
