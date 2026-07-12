"use client";

import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Download,
  Music,
  Music2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from "framer-motion";

interface PremiumControlsProps {
  phase: "ready" | "playing" | "paused" | "ended";
  currentStep: number;
  totalSteps: number;
  muted: boolean;
  soundFxOn: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReplay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleMute: () => void;
  onToggleSoundFx: () => void;
  onDownloadScript: () => void;
}

/**
 * Video-player-style controls bar matching the reference design:
 * clean horizontal bar with a yellow-to-orange gradient progress track,
 * play/pause on the left, time/step indicator on the right.
 */
export function PremiumControls({
  phase,
  currentStep,
  totalSteps,
  muted,
  soundFxOn,
  onPlay,
  onPause,
  onReplay,
  onNext,
  onPrev,
  onToggleMute,
  onToggleSoundFx,
  onDownloadScript,
}: PremiumControlsProps) {
  const isPlaying = phase === "playing";
  const atStart = currentStep <= 1;
  const atEnd = currentStep >= totalSteps;
  const pct = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className="w-full rounded-md px-4 py-3"
        style={{
          background: "#000000",
        }}
      >
        {/* Top row: progress bar */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xs font-mono text-gray-400 tabular-nums w-12 text-right">
            0:{String((currentStep - 1) * 8).padStart(2, "0")}
          </span>
          <div className="flex-1 relative h-1.5 bg-gray-700 rounded-full overflow-hidden">
            {/* Progress fill */}
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: "#FFFFFF",
              }}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
            {/* Playhead dot */}
            <motion.div
              className="absolute top-1/2 w-3.5 h-3.5 bg-white border-2 border-slate-900 rounded-full shadow-md"
              style={{ transform: "translate(-50%, -50%)" }}
              initial={false}
              animate={{ left: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
            {/* Step ticks */}
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 w-px bg-slate-600/60"
                style={{ left: `${((i + 1) / totalSteps) * 100}%` }}
              />
            ))}
          </div>
          <span className="text-xs font-mono text-slate-300 tabular-nums w-12">
            0:{String(totalSteps * 8).padStart(2, "0")}
          </span>
        </div>

        {/* Bottom row: controls */}
        <div className="flex items-center justify-between gap-2">
          {/* Left: prev / play-pause / next */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onPrev}
                  disabled={atStart}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Previous step"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Previous step</TooltipContent>
            </Tooltip>

            {isPlaying ? (
              <motion.button
                onClick={onPause}
                className="w-11 h-11 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                aria-label="Pause"
                whileTap={{ scale: 0.92 }}
              >
                <Pause className="h-5 w-5" />
              </motion.button>
            ) : phase === "ended" ? (
              <motion.button
                onClick={onReplay}
                className="w-11 h-11 rounded-full text-black flex items-center justify-center hover:scale-105 transition-transform"
                style={{ background: "#FFFFFF" }}
                aria-label="Replay"
                whileTap={{ scale: 0.92 }}
                whileHover={{ rotate: -360 }}
                transition={{ rotate: { duration: 0.6 } }}
              >
                <RotateCcw className="h-5 w-5" />
              </motion.button>
            ) : (
              <motion.button
                onClick={onPlay}
                className="w-11 h-11 rounded-full text-black flex items-center justify-center hover:scale-105 transition-transform"
                style={{ background: "#FFFFFF" }}
                aria-label="Play"
                whileTap={{ scale: 0.92 }}
              >
                <Play className="h-5 w-5 ml-0.5" />
              </motion.button>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onNext}
                  disabled={atEnd}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Next step"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Next step</TooltipContent>
            </Tooltip>
          </div>

          {/* Center: step indicator */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
            <span className="text-xs font-mono text-amber-300 font-semibold tabular-nums">
              {String(Math.max(1, currentStep)).padStart(2, "0")}
            </span>
            <span className="text-xs text-slate-500">/</span>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {String(totalSteps).padStart(2, "0")}
            </span>
          </div>

          {/* Right: mute toggle, SFX toggle, download */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onToggleMute}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label={muted ? "Unmute narration" : "Mute narration"}
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </TooltipTrigger>
              <TooltipContent>{muted ? "Unmute narration" : "Mute narration"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onToggleSoundFx}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    soundFxOn
                      ? "text-amber-300 hover:bg-slate-800"
                      : "text-slate-500 hover:bg-slate-800"
                  }`}
                  aria-label={soundFxOn ? "Disable sound effects" : "Enable sound effects"}
                >
                  {soundFxOn ? <Music2 className="h-4 w-4" /> : <Music className="h-4 w-4" />}
                </button>
              </TooltipTrigger>
              <TooltipContent>{soundFxOn ? "SFX on" : "SFX off"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onDownloadScript}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Download script"
                >
                  <Download className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Download script</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
