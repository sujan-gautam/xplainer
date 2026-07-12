"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  caption: string;
}

export function ProgressIndicator({
  currentStep,
  totalSteps,
  caption,
}: ProgressIndicatorProps) {
  const pct = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200">
            Step {Math.max(1, currentStep)} / {totalSteps}
          </span>
          <span
            className="text-base text-slate-700 truncate max-w-[280px] sm:max-w-md"
            style={{ fontFamily: "var(--font-caveat), cursive", fontWeight: 500 }}
          >
            {caption}
          </span>
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          {Math.round(pct)}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden relative">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
        {/* Animated shimmer overlay */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${pct}%`,
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)",
            backgroundSize: "200% 100%",
          }}
          animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      </div>
      {/* Step dots */}
      <div className="flex items-center gap-1.5 mt-3 justify-center">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const stepNum = i + 1;
          const isDone = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <motion.div
              key={i}
              className="flex items-center"
              initial={false}
              animate={{ scale: isCurrent ? 1.15 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <div
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    isCurrent
                      ? "bg-orange-500 ring-2 ring-orange-200"
                      : "bg-slate-300"
                  }`}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
