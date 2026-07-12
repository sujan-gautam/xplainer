"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { BookOpen } from "lucide-react";

interface NarrationPanelProps {
  narration: string;
  caption: string;
  stepId: number;
  visible: boolean;
  /** If true, animate words appearing one by one (teacher reads along) */
  animateWords?: boolean;
}

/**
 * Teacher-style narration panel.
 * Renders large, high-contrast narration text with a word-reveal animation
 * that mimics a teacher reading aloud while pointing at the board.
 */
export function NarrationPanel({
  narration,
  caption,
  stepId,
  visible,
  animateWords = true,
}: NarrationPanelProps) {
  const words = narration.split(/\s+/).filter(Boolean);
  const [revealedCount, setRevealedCount] = useState(words.length);
  const intervalRef = useRef<number | null>(null);

  // Animate words in one by one over ~3s (approx narration reading speed)
  useEffect(() => {
    if (!animateWords || !visible) {
      setRevealedCount(words.length);
      return;
    }
    setRevealedCount(0);
    const msPerWord = Math.min(180, Math.max(90, 2800 / Math.max(words.length, 1)));
    let count = 0;
    intervalRef.current = window.setInterval(() => {
      count++;
      setRevealedCount(count);
      if (count >= words.length) {
        if (intervalRef.current) window.clearInterval(intervalRef.current);
      }
    }, msPerWord);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [stepId, visible, narration]);

  return (
    <div
      className="w-full rounded-xl p-4"
      style={{
        background: "linear-gradient(135deg, #FFFFFF 0%, #F9FAFB 100%)",
        border: "1.5px solid #E5E7EB",
        boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      }}
    >
      {/* Header row */}
      <div className="flex items-center gap-2 mb-2.5">
        <div
          className="flex items-center justify-center rounded-lg"
          style={{ width: 24, height: 24, background: "rgba(16,185,129,0.12)" }}
        >
          <BookOpen className="h-3.5 w-3.5" style={{ color: "#10B981" }} />
        </div>
        <span
          className="text-[10px] font-bold uppercase tracking-widest"
          style={{ color: "#9CA3AF" }}
        >
          Teacher
        </span>
        <motion.span
          key={stepId}
          className="ml-auto text-xs font-semibold px-2.5 py-0.5 rounded-full"
          style={{
            background: "rgba(16,185,129,0.1)",
            color: "#065F46",
            fontFamily: "var(--font-caveat), cursive",
            fontSize: "12px",
          }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          {caption}
        </motion.span>
      </div>

      {/* Narration text with word reveal */}
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={stepId}
            className="leading-relaxed"
            style={{
              fontFamily: "var(--font-caveat), cursive",
              fontWeight: 600,
              fontSize: "20px",
              color: "#1F2937",
              minHeight: "2.4em",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {words.map((word, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={{
                  marginRight: "0.3em",
                  color: i < revealedCount ? "#1F2937" : "transparent",
                  // Highlighted word effect for the most recently revealed word
                  background:
                    i === revealedCount - 1
                      ? "rgba(16,185,129,0.18)"
                      : "transparent",
                  borderRadius: "4px",
                  padding: "0 2px",
                  transition: "color 0.15s, background 0.25s",
                }}
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{
                  opacity: i < revealedCount ? 1 : 0,
                  y: 0,
                  scale: 1,
                }}
                transition={{
                  delay: i * 0.05,
                  type: "spring",
                  stiffness: 400,
                  damping: 28,
                }}
              >
                {word}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
