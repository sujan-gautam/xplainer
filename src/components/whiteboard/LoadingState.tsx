"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Brain, PenLine, GitBranch, CheckCircle2, Loader2, RefreshCw, Sparkles } from "lucide-react";
import type { LoadingStage } from "@/types/explainer";

interface LoadingStateProps {
  stage: LoadingStage;
  topic: string;
  retrying?: boolean;
  retryAttempt?: number;
}

const STAGES: {
  key: LoadingStage;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  { key: "queued", label: "Setting up the classroom", icon: Loader2, description: "Preparing your lesson..." },
  { key: "analyzing-topic", label: "Studying the topic", icon: Brain, description: "Understanding what to teach" },
  { key: "writing-script", label: "Writing the lesson", icon: PenLine, description: "Crafting a clear teacher narration" },
  { key: "designing-diagram", label: "Drawing the visuals", icon: GitBranch, description: "Building hand-drawn scenes & animations" },
  { key: "validating", label: "Reviewing the lesson", icon: CheckCircle2, description: "Making sure every scene is perfect" },
  { key: "done", label: "Lesson ready!", icon: CheckCircle2, description: "Your whiteboard is ready 🎓" },
];


function getStageIndex(stage: LoadingStage): number {
  const idx = STAGES.findIndex((s) => s.key === stage);
  return idx === -1 ? 0 : idx;
}

// Premium easing curves (After Effects style)
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export function LoadingState({
  stage,
  topic,
  retrying = false,
  retryAttempt = 0,
}: LoadingStateProps) {
  const currentIdx = getStageIndex(stage);
  const progress = ((currentIdx + 1) / STAGES.length) * 100;

  return (
    <motion.div
      className="w-full rounded-xl p-6 sm:p-8 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #FFFFFF 0%, #FAFAF9 100%)",
        border: "1px solid #E5E7EB",
        boxShadow: "0 4px 20px -4px rgba(0,0,0,0.06)",
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
    >
      {/* ── Animated background grid that flows ── */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
        animate={{ backgroundPosition: ["0px 0px", "32px 0px"] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      />

      {/* ── Top section: animated brain icon + title ── */}
      <div className="relative flex items-center gap-4 mb-6">
        {/* Pulsing brain icon with glow ring */}
        <div className="relative flex-shrink-0">
          {/* Outer glow ring */}
          <motion.div
            className="absolute inset-0 rounded-2xl"
            style={{
              background: "radial-gradient(circle, rgba(0,0,0,0.08) 0%, transparent 70%)",
            }}
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: EASE_IN_OUT }}
          />
          {/* Icon container */}
          <motion.div
            className="relative flex items-center justify-center rounded-2xl"
            style={{
              width: 44, height: 44,
              background: "#000000",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: EASE_IN_OUT }}
          >
            <motion.div
              animate={{ rotate: [0, 8, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: EASE_IN_OUT }}
            >
              <Brain className="h-5 w-5 text-white" />
            </motion.div>
          </motion.div>
        </div>

        {/* Title with typing effect */}
        <div className="min-w-0 flex-1">
          <motion.p
            className="text-base font-bold"
            style={{ color: "#1F2937" }}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, ease: EASE_OUT_EXPO }}
          >
            Building your explainer
          </motion.p>
          <motion.p
            className="text-sm truncate"
            style={{ color: "#6B7280" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Topic: <span className="font-medium" style={{ color: "#1F2937" }}>“{topic}”</span>
          </motion.p>
        </div>

        {/* Sparkle accent */}
        <motion.div
          className="flex-shrink-0"
          animate={{ rotate: 360, scale: [1, 1.2, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: EASE_IN_OUT }}
        >
          <Sparkles className="h-5 w-5" style={{ color: "#9CA3AF" }} />
        </motion.div>
      </div>

      {/* ── Progress bar (premium shimmer) ── */}
      <div className="relative mb-6">
        <div
          className="w-full h-1.5 rounded-full overflow-hidden"
          style={{ background: "#F3F4F6" }}
        >
          <motion.div
            className="h-full rounded-full relative"
            style={{ background: "#000000" }}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
          >
            {/* Shimmer overlay */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)",
                backgroundSize: "200% 100%",
              }}
              animate={{ backgroundPosition: ["200% 0%", "-200% 0%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-[10px] font-mono" style={{ color: "#9CA3AF" }}>
            {Math.round(progress)}% complete
          </span>
          <span className="text-[10px] font-mono" style={{ color: "#9CA3AF" }}>
            {currentIdx + 1} / {STAGES.length}
          </span>
        </div>
      </div>

      {/* ── Retry banner ── */}
      <AnimatePresence>
        {retrying && (
          <motion.div
            className="mb-5 flex items-center gap-2 rounded-lg px-3 py-2 text-xs"
            style={{ background: "#FEF3C7", border: "1px solid #F59E0B", color: "#92400E" }}
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: "auto", marginBottom: 20 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <RefreshCw className="h-3.5 w-3.5 flex-shrink-0" />
            </motion.div>
            <span className="font-medium">
              Retrying{retryAttempt > 0 ? ` (attempt ${retryAttempt})` : ""}…
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Animated whiteboard preview (premium draw-on) ── */}
      <div
        className="relative h-36 sm:h-44 mb-6 rounded-xl overflow-hidden"
        style={{ background: "#FAFAF9", border: "1px solid #E5E7EB" }}
      >
        {/* Grid */}
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
          animate={{ backgroundPosition: ["0px 0px", "28px 28px"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />

        {/* Node 1 — draws in with spring */}
        <motion.div
          className="absolute left-[8%] top-[30%] w-[18%] h-[28%] rounded-lg"
          style={{ background: "#FFFFFF", border: "2px solid #000000", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
          initial={{ scale: 0, opacity: 0, rotate: -5 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 14, ease: EASE_OUT_EXPO }}
        >
          <motion.div
            className="absolute inset-2 rounded"
            style={{ background: "#000000" }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.6, duration: 0.4, ease: EASE_OUT_EXPO }}
          />
        </motion.div>

        {/* Arrow 1 — draws on with path animation */}
        <motion.svg
          className="absolute left-[26%] top-[42%] w-[14%] h-3"
          viewBox="0 0 80 12"
          fill="none"
        >
          <motion.path
            d="M2 6 L70 6 M62 2 L72 6 L62 10"
            stroke="#000000"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 1.0, duration: 0.6, ease: EASE_OUT_EXPO }}
          />
        </motion.svg>

        {/* Node 2 — draws in */}
        <motion.div
          className="absolute left-[42%] top-[30%] w-[18%] h-[28%] rounded-lg"
          style={{ background: "#FFFFFF", border: "2px solid #000000", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
          initial={{ scale: 0, opacity: 0, rotate: 5 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ delay: 1.5, type: "spring", stiffness: 200, damping: 14, ease: EASE_OUT_EXPO }}
        >
          <motion.div
            className="absolute inset-2 rounded"
            style={{ background: "#000000" }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 1.8, duration: 0.4, ease: EASE_OUT_EXPO }}
          />
        </motion.div>

        {/* Arrow 2 */}
        <motion.svg
          className="absolute left-[60%] top-[42%] w-[14%] h-3"
          viewBox="0 0 80 12"
          fill="none"
        >
          <motion.path
            d="M2 6 L70 6 M62 2 L72 6 L62 10"
            stroke="#000000"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 2.2, duration: 0.6, ease: EASE_OUT_EXPO }}
          />
        </motion.svg>

        {/* Node 3 — draws in */}
        <motion.div
          className="absolute left-[76%] top-[30%] w-[18%] h-[28%] rounded-lg"
          style={{ background: "#FFFFFF", border: "2px solid #000000", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
          initial={{ scale: 0, opacity: 0, rotate: -5 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ delay: 2.8, type: "spring", stiffness: 200, damping: 14, ease: EASE_OUT_EXPO }}
        >
          <motion.div
            className="absolute inset-2 rounded"
            style={{ background: "#000000" }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 3.1, duration: 0.4, ease: EASE_OUT_EXPO }}
          />
        </motion.div>

        {/* Animated pen cursor that follows the drawing path */}
        <motion.div
          className="absolute pointer-events-none"
          initial={{ left: "6%", top: "20%", opacity: 0, scale: 0 }}
          animate={{
            left: ["6%", "28%", "42%", "62%", "76%", "88%"],
            top: ["20%", "44%", "20%", "44%", "20%", "44%"],
            opacity: [0, 1, 1, 1, 1, 0],
            scale: [0, 1, 1, 1, 1, 0],
            rotate: [0, -10, 10, -10, 10, 0],
          }}
          transition={{
            duration: 4,
            times: [0, 0.15, 0.4, 0.55, 0.8, 1],
            repeat: Infinity,
            repeatDelay: 0.5,
            ease: EASE_IN_OUT,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M5 23 L9 19 L20 8 L23 5 L25 7 L22 10 L11 21 L7 25 Z" fill="#000000" stroke="#000000" strokeWidth="1" strokeLinejoin="round" />
            <circle cx="6" cy="24" r="1.5" fill="#F59E0B" />
          </svg>
        </motion.div>

        {/* Floating particles for premium feel */}
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: 3,
              height: 3,
              background: "#000000",
              left: `${15 + i * 20}%`,
              bottom: "10%",
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 0.5, 0],
              scale: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.4,
              ease: EASE_IN_OUT,
            }}
          />
        ))}
      </div>

      {/* ── Stage list with premium transitions ── */}
      <ol className="space-y-3 relative">
        {/* Progress line connecting stages */}
        <motion.div
          className="absolute left-[14px] top-3 bottom-3 w-0.5"
          style={{ background: "#E5E7EB" }}
        >
          <motion.div
            className="w-full"
            style={{ background: "#000000" }}
            initial={{ height: 0 }}
            animate={{ height: `${(currentIdx / (STAGES.length - 1)) * 100}%` }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          />
        </motion.div>

        {STAGES.filter((s) => s.key !== "done").map((s, idx) => {
          const isCurrent = idx === currentIdx;
          const isDone = idx < currentIdx;
          const Icon = s.icon;
          return (
            <motion.li
              key={s.key}
              className="flex items-center gap-3 text-sm relative"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: isCurrent || isDone ? 1 : 0.4, x: 0 }}
              transition={{ delay: idx * 0.08, ease: EASE_OUT_EXPO }}
            >
              {/* Stage icon with premium transitions */}
              <motion.div
                className="relative flex items-center justify-center rounded-full flex-shrink-0"
                style={{
                  width: 30, height: 30,
                  background: isDone ? "#000000" : isCurrent ? "#000000" : "#FFFFFF",
                  border: `2px solid ${isDone || isCurrent ? "#000000" : "#E5E7EB"}`,
                }}
                animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity, ease: EASE_IN_OUT }}
              >
                {/* Glow ring for current stage */}
                {isCurrent && (
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ background: "radial-gradient(circle, rgba(0,0,0,0.15) 0%, transparent 70%)" }}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: EASE_IN_OUT }}
                  />
                )}
                {isDone ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  >
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </motion.div>
                ) : isCurrent ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  >
                    <Icon className="h-4 w-4 text-white" />
                  </motion.div>
                ) : (
                  <Icon className="h-4 w-4" style={{ color: "#9CA3AF" }} />
                )}
              </motion.div>

              {/* Label + description */}
              <div className="flex-1 min-w-0">
                <motion.p
                  className="font-medium"
                  style={{ color: isCurrent ? "#000000" : isDone ? "#1F2937" : "#9CA3AF" }}
                  animate={isCurrent ? { opacity: [0.7, 1, 0.7] } : {}}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  {s.label}
                </motion.p>
                <AnimatePresence>
                  {isCurrent && (
                    <motion.p
                      className="text-xs"
                      style={{ color: "#6B7280" }}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                    >
                      {s.description}…
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Animated dots for current stage */}
              <AnimatePresence>
                {isCurrent && (
                  <motion.div
                    className="flex gap-1 flex-shrink-0"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="block rounded-full"
                        style={{ width: 5, height: 5, background: "#000000" }}
                        animate={{ scale: [0.6, 1.2, 0.6], opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, ease: EASE_IN_OUT }}
                      />
                  ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ol>
    </motion.div>
  );
}
