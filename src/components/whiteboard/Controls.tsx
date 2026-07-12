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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ControlsProps {
  phase: "ready" | "playing" | "paused" | "ended";
  currentStep: number;
  totalSteps: number;
  muted: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReplay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleMute: () => void;
  onDownloadScript: () => void;
}

export function Controls({
  phase,
  currentStep,
  totalSteps,
  muted,
  onPlay,
  onPause,
  onReplay,
  onNext,
  onPrev,
  onToggleMute,
  onDownloadScript,
}: ControlsProps) {
  const isPlaying = phase === "playing";
  const atStart = currentStep <= 1;
  const atEnd = currentStep >= totalSteps;

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={onPrev}
              disabled={atStart || phase === "ended"}
              className="h-10 w-10 rounded-full"
              aria-label="Previous step"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Previous step</TooltipContent>
        </Tooltip>

        {isPlaying ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onPause}
                className="h-12 w-12 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-lg"
                aria-label="Pause"
              >
                <Pause className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Pause</TooltipContent>
          </Tooltip>
        ) : phase === "ended" ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onReplay}
                className="h-12 w-12 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg"
                aria-label="Replay"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Replay from start</TooltipContent>
          </Tooltip>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onPlay}
                className="h-12 w-12 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-lg"
                aria-label="Play"
              >
                <Play className="h-5 w-5 ml-0.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Play explainer</TooltipContent>
          </Tooltip>
        )}

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={onNext}
              disabled={atEnd}
              className="h-10 w-10 rounded-full"
              aria-label="Next step"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Next step</TooltipContent>
        </Tooltip>

        <div className="w-px h-8 bg-slate-200 mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleMute}
              className="h-10 w-10 rounded-full"
              aria-label={muted ? "Unmute narration" : "Mute narration"}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{muted ? "Unmute" : "Mute"}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDownloadScript}
              className="h-10 w-10 rounded-full"
              aria-label="Download script as text"
            >
              <Download className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Download script</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
