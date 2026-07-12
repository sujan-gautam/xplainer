"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

/**
 * Ambient layer that sits behind the whiteboard content:
 *  - Soft vignette for premium depth
 *  - Floating sparkle particles that drift slowly
 *  - Warm radial glow that pulses subtly
 *
 * Purely decorative — pointer-events disabled.
 */
export function AmbientLayer() {
  // Pre-compute random sparkle positions so they don't jump on re-render
  const sparkles = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 5,
        duration: 4 + Math.random() * 4,
      })),
    []
  );

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Warm radial glow — pulses slowly */}
      <motion.div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 30% 20%, rgba(251,191,36,0.06) 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(249,115,22,0.05) 0%, transparent 50%)",
        }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Vignette — darkens edges for premium depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 60%, rgba(15,23,42,0.08) 100%)",
        }}
      />

      {/* Floating sparkles */}
      {sparkles.map((s) => (
        <motion.div
          key={s.id}
          className="absolute"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0, 0.7, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg viewBox="0 0 8 8" width="100%" height="100%">
            <path
              d="M4 0 L5 3 L8 4 L5 5 L4 8 L3 5 L0 4 L3 3 Z"
              fill="#FCD34D"
              opacity="0.8"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
