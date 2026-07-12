"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Tag } from "lucide-react";

interface KeyTermCalloutsProps {
  terms?: string[];
  stepId: number;
}

/**
 * Floating key-term callout labels that appear for important terms
 * introduced in the current step. Stacked vertically on the right side
 * of the whiteboard with a slide-in animation.
 */
export function KeyTermCallouts({ terms, stepId }: KeyTermCalloutsProps) {
  if (!terms || terms.length === 0) return null;

  return (
    <div className="absolute top-3 right-3 z-40 flex flex-col gap-2 items-end pointer-events-none">
      <AnimatePresence mode="popLayout">
        {terms.map((term, i) => (
          <motion.div
            key={`${stepId}-${term}-${i}`}
            className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full pl-2 pr-3 py-1 shadow-[0_4px_12px_rgba(15,23,42,0.15)] border-2 border-amber-400"
            initial={{ opacity: 0, x: 40, scale: 0.6 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.6 }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 18,
              delay: i * 0.12 + 0.3,
            }}
          >
            <motion.div
              className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-400 text-white"
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1, delay: i * 0.2 }}
            >
              <Tag className="h-3 w-3" />
            </motion.div>
            <span
              className="text-sm font-semibold text-slate-800"
              style={{ fontFamily: "var(--font-caveat), cursive", fontWeight: 600 }}
            >
              {term}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
