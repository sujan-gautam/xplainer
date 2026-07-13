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
  Subtitles,
  TextQuote,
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
  showCaptions: boolean;
  showTakeaway: boolean;
  onToggleCaptions: () => void;
  onToggleTakeaway: () => void;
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
  showCaptions,
  showTakeaway,
  onToggleCaptions,
  onToggleTakeaway,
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
          <span className="text-xs font-mono tabular-nums w-12 text-right" style={{ color: "var(--pro-text-muted)" }}>
            0:{String((currentStep - 1) * 8).padStart(2, "0")}
          </span>
          <div className="flex-1 relative h-1.5 rounded-full overflow-hidden" style={{ background: "var(--pro-surface-alt)" }}>
            {/* Progress fill */}
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                background: "var(--pro-accent)",
              }}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
            {/* Playhead dot */}
            <motion.div
              className="absolute top-1/2 w-3.5 h-3.5 border-2 rounded-full shadow-md"
              style={{ transform: "translate(-50%, -50%)", background: "var(--pro-accent)", borderColor: "var(--pro-surface)" }}
              initial={false}
              animate={{ left: `${pct}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
            {/* Step ticks */}
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 w-px"
                style={{ left: `${((i + 1) / totalSteps) * 100}%`, background: "var(--pro-border)" }}
              />
            ))}
          </div>
          <span className="text-xs font-mono tabular-nums w-12" style={{ color: "var(--pro-text-muted)" }}>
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
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ color: "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "var(--pro-text)"; e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "var(--pro-text-muted)"; e.currentTarget.style.background = "transparent"; }}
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
                className="w-11 h-11 rounded-full text-black flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                style={{ background: "var(--pro-accent)" }}
                aria-label="Pause"
                whileTap={{ scale: 0.92 }}
              >
                <Pause className="h-5 w-5" />
              </motion.button>
            ) : phase === "ended" ? (
              <motion.button
                onClick={onReplay}
                className="w-11 h-11 rounded-full text-black flex items-center justify-center hover:scale-105 transition-transform"
                style={{ background: "var(--pro-accent)" }}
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
                style={{ background: "var(--pro-accent)" }}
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
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{ color: "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "var(--pro-text)"; e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "var(--pro-text-muted)"; e.currentTarget.style.background = "transparent"; }}
                  aria-label="Next step"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Next step</TooltipContent>
            </Tooltip>
          </div>

          {/* Center: step indicator */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full border" style={{ background: "var(--pro-surface-solid)", borderColor: "var(--pro-border)" }}>
            <span className="text-xs font-mono font-semibold tabular-nums" style={{ color: "var(--pro-accent)" }}>
              {String(Math.max(1, currentStep)).padStart(2, "0")}
            </span>
            <span className="text-xs" style={{ color: "var(--pro-text-muted)" }}>/</span>
            <span className="text-xs font-mono tabular-nums" style={{ color: "var(--pro-text-muted)" }}>
              {String(totalSteps).padStart(2, "0")}
            </span>
          </div>

          {/* Right: mute toggle, SFX toggle, download */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onToggleMute}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ color: "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "var(--pro-text)"; e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "var(--pro-text-muted)"; e.currentTarget.style.background = "transparent"; }}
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
                  onClick={onToggleCaptions}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ color: showCaptions ? "var(--pro-accent)" : "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  aria-label={showCaptions ? "Hide captions" : "Show captions"}
                >
                  <Subtitles className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{showCaptions ? "Hide captions (CC)" : "Show captions (CC)"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onToggleTakeaway}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ color: showTakeaway ? "var(--pro-accent)" : "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  aria-label={showTakeaway ? "Hide key takeaway" : "Show key takeaway"}
                >
                  <TextQuote className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{showTakeaway ? "Hide key takeaway" : "Show key takeaway"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onToggleSoundFx}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ color: soundFxOn ? "var(--pro-accent)" : "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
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
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{ color: "var(--pro-text-muted)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "var(--pro-text)"; e.currentTarget.style.background = "var(--pro-surface)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "var(--pro-text-muted)"; e.currentTarget.style.background = "transparent"; }}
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
