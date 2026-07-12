"use client";

import { motion, AnimatePresence } from "framer-motion";

interface SpotlightOverlayProps {
  /** CSS percentage position (0-100) of the spotlight center */
  x: number;
  y: number;
  visible: boolean;
  /** Size of the spotlight in px */
  radius?: number;
}

/**
 * Teacher-style spotlight: dims the whole scene except a circular glow
 * around the currently active / spotlighted object.
 */
export function SpotlightOverlay({ x, y, visible, radius = 120 }: SpotlightOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            background: `radial-gradient(circle ${radius}px at ${x}% ${y}%, transparent 0%, transparent 40%, rgba(0,0,0,0.28) 80%, rgba(0,0,0,0.38) 100%)`,
          }}
        >
          {/* Bright pulse ring at spotlight center */}
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{
              left: `calc(${x}% - ${radius * 0.55}px)`,
              top: `calc(${y}% - ${radius * 0.55}px)`,
              width: radius * 1.1,
              height: radius * 1.1,
              border: "2px solid rgba(255,255,255,0.18)",
            }}
            animate={{ scale: [1, 1.06, 1], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
