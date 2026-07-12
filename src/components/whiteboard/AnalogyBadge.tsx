"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb } from "lucide-react";

interface AnalogyBadgeProps {
  analogy?: string;
  stepId: number;
  visible: boolean;
}

/**
 * Shows an everyday-life analogy as a friendly badge that floats in
 * below the narration. Helps non-technical users relate the concept
 * to something they already know.
 */
export function AnalogyBadge({ analogy, stepId, visible }: AnalogyBadgeProps) {
  return (
    <AnimatePresence mode="wait">
      {visible && analogy && (
        <motion.div
          key={stepId}
          className="w-full rounded-2xl border-2 border-violet-300 bg-violet-50/70 p-3 flex items-center gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.6 }}
        >
          <motion.div
            className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white shadow-md"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Lightbulb className="h-4 w-4" />
          </motion.div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-widest text-violet-600 block mb-0.5">
              Think of it like
            </span>
            <p
              className="text-sm sm:text-base text-slate-700 leading-snug"
              style={{ fontFamily: "var(--font-caveat), cursive", fontWeight: 500 }}
            >
              {analogy}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
