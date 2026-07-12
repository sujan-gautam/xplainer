"use client";

import { motion, AnimatePresence } from "framer-motion";

interface StepTakeawayProps {
  takeaway: string;
  stepId: number;
  visible: boolean;
}

export function StepTakeaway({ takeaway, stepId, visible }: StepTakeawayProps) {
  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          key={stepId}
          className="w-full rounded-md p-3 flex items-start gap-3"
          style={{
            background: "var(--pro-accent-light)",
            border: "1px solid var(--pro-border)",
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, delay: 0.15 }}
        >
          <div
            className="flex-shrink-0 flex items-center justify-center rounded"
            style={{ width: 20, height: 20, background: "#000000" }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-widest block mb-0.5" style={{ color: "var(--pro-text-muted)" }}>
              Key Takeaway
            </span>
            <p className="text-sm leading-snug" style={{ color: "var(--pro-text)" }}>
              {takeaway}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
