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
    <div className="w-full flex justify-center">
      <div
        className="rounded px-4 py-1.5 max-w-4xl text-center inline-block"
        style={{
          background: "rgba(0, 0, 0, 0.75)",
          backdropFilter: "blur(2px)",
        }}
      >
        {/* Narration text with word reveal */}
        <AnimatePresence mode="wait">
          {visible && (
            <motion.div
              key={stepId}
              className="leading-snug"
              style={{
                fontFamily: "var(--font-sans), sans-serif",
                fontWeight: 500,
                fontSize: "15px",
                color: "#FFFFFF",
              minHeight: "1.5em",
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
                  color: i < revealedCount ? "var(--pro-text)" : "transparent",
                  // Highlighted word effect for the most recently revealed word
                  background:
                    i === revealedCount - 1
                      ? "var(--pro-accent-light)"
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
    </div>
  );
}
