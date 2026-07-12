"use client";

import { motion } from "framer-motion";

interface HandCursorProps {
  /** Target position in pixels relative to the whiteboard container */
  x: number;
  y: number;
  visible: boolean;
  /** When true, show the cursor drawing motion (pen down) */
  drawing?: boolean;
}

/**
 * Animated SVG hand cursor that "draws" on the whiteboard.
 * Uses framer-motion for smooth position transitions.
 */
export function HandCursor({ x, y, visible, drawing = false }: HandCursorProps) {
  return (
    <motion.div
      className="pointer-events-none absolute z-30"
      style={{ left: 0, top: 0 }}
      initial={false}
      animate={{
        x,
        y,
        opacity: visible ? 1 : 0,
        scale: drawing ? 0.95 : 1,
      }}
      transition={{
        x: { type: "spring", stiffness: 120, damping: 18, mass: 0.6 },
        y: { type: "spring", stiffness: 120, damping: 18, mass: 0.6 },
        opacity: { duration: 0.2 },
        scale: { duration: 0.12 },
      }}
      aria-hidden
    >
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        {/* Pen body */}
        <motion.g
          animate={{ rotate: drawing ? -8 : -22 }}
          transition={{ duration: 0.2 }}
          style={{ transformOrigin: "16px 30px" }}
        >
          <rect
            x="20"
            y="6"
            width="6"
            height="28"
            rx="2"
            transform="rotate(28 23 20)"
            fill="#1F2937"
          />
          {/* Pen tip */}
          <path
            d="M 18 28 L 22 36 L 26 28 Z"
            fill="#F97316"
            stroke="#1F2937"
            strokeWidth="1"
          />
          {/* Pen cap */}
          <rect
            x="22"
            y="2"
            width="6"
            height="8"
            rx="2"
            transform="rotate(28 25 6)"
            fill="#F59E0B"
          />
        </motion.g>
        {/* Sparkle when drawing */}
        {drawing && (
          <motion.circle
            cx="22"
            cy="36"
            r="3"
            fill="#F97316"
            initial={{ opacity: 0.8, scale: 0.5 }}
            animate={{ opacity: [0.8, 0, 0.8], scale: [0.5, 1.4, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </svg>
    </motion.div>
  );
}
