"use client";

import { motion } from "framer-motion";

interface PremiumHandProps {
  x: number;
  y: number;
  visible: boolean;
  drawing?: boolean;
  /** Direction of motion in radians, used to tilt the hand naturally */
  angle?: number;
}

/**
 * Premium SVG hand cursor — a stylized hand gripping a marker pen,
 * with breathing motion, grip animation, and drawing sparks.
 *
 * The hand is anchored so the pen tip sits at (x, y).
 */
export function PremiumHand({
  x,
  y,
  visible,
  drawing = false,
  angle = 0,
}: PremiumHandProps) {
  // The pen tip is at local (22, 38). We offset by (-22, -38) so the tip
  // lands exactly at the target (x, y) coordinate.
  const tipOffsetX = -22;
  const tipOffsetY = -38;

  return (
    <motion.div
      className="pointer-events-none absolute z-30"
      style={{ left: 0, top: 0, willChange: "transform" }}
      initial={false}
      animate={{
        x: x + tipOffsetX,
        y: y + tipOffsetY,
        opacity: visible ? 1 : 0,
      }}
      transition={{
        x: { type: "spring", stiffness: 140, damping: 16, mass: 0.5 },
        y: { type: "spring", stiffness: 140, damping: 16, mass: 0.5 },
        opacity: { duration: 0.2 },
      }}
      aria-hidden
    >
      <motion.div
        animate={{
          rotate: drawing ? angle * (180 / Math.PI) * 0.3 - 8 : -22,
          scale: drawing ? 0.96 : 1,
        }}
        transition={{ type: "spring", stiffness: 200, damping: 18 }}
        style={{ transformOrigin: "22px 38px" }}
      >
        <svg
          width="80"
          height="80"
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Soft drop shadow under the hand */}
          <ellipse
            cx="22"
            cy="76"
            rx="14"
            ry="2.5"
            fill="#000000"
            opacity="0.12"
            filter="blur(1px)"
          />

          {/* --- Pen (drawn behind hand so fingers overlap) --- */}
          <motion.g
            animate={{ y: drawing ? 0.5 : 0 }}
            transition={{ duration: 0.6, repeat: drawing ? Infinity : 0, repeatType: "reverse" }}
          >
            {/* Pen cap (top) */}
            <rect
              x="18"
              y="2"
              width="8"
              height="10"
              rx="2"
              fill="url(#wb-pen-cap)"
              stroke="#92400E"
              strokeWidth="0.6"
            />
            {/* Cap clip */}
            <rect x="24" y="4" width="2" height="6" rx="0.5" fill="#92400E" />
            {/* Pen body */}
            <rect
              x="19"
              y="10"
              width="6"
              height="22"
              rx="1.5"
              fill="url(#wb-pen-body)"
              stroke="#0F172A"
              strokeWidth="0.4"
            />
            {/* Body highlight stripe */}
            <rect x="20" y="11" width="1" height="20" fill="#6B7280" opacity="0.7" />
            {/* Pen tip ferrule */}
            <rect x="20" y="30" width="4" height="3" fill="#9CA3AF" />
            {/* Pen nib (triangle pointing down) */}
            <path d="M 19 33 L 22 40 L 25 33 Z" fill="#1F2937" />
            {/* Nib tip dot — the actual "ink point" */}
            <circle cx="22" cy="39" r="1.2" fill="#F97316" />
          </motion.g>

          {/* --- Hand (drawn over pen, gripping it) --- */}
          <motion.g
            animate={{
              // Subtle breathing
              y: [0, -0.6, 0],
            }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Knuckle shadow (back of hand) */}
            <path
              d="M 28 24 Q 36 22 42 28 Q 46 32 44 38 Q 40 42 32 40 Q 26 36 28 24 Z"
              fill="#FBCFA3"
              stroke="#92400E"
              strokeWidth="0.6"
              opacity="0.95"
            />
            {/* Index finger wrapping over pen */}
            <path
              d="M 26 18 Q 30 14 34 18 Q 36 22 32 26 Q 28 26 26 22 Z"
              fill="#FDE0C2"
              stroke="#92400E"
              strokeWidth="0.6"
            />
            {/* Middle finger */}
            <path
              d="M 22 16 Q 26 12 28 16 Q 30 22 26 26 Q 22 26 20 22 Z"
              fill="#FDE0C2"
              stroke="#92400E"
              strokeWidth="0.6"
            />
            {/* Ring finger curl (peeking) */}
            <path
              d="M 18 20 Q 21 18 22 22 Q 22 26 19 27 Q 16 26 18 20 Z"
              fill="#FBCFA3"
              stroke="#92400E"
              strokeWidth="0.6"
            />
            {/* Thumb base */}
            <path
              d="M 30 28 Q 38 26 42 32 Q 42 38 36 38 Q 30 36 30 28 Z"
              fill="#FDE0C2"
              stroke="#92400E"
              strokeWidth="0.6"
            />
            {/* Thumb highlight */}
            <path
              d="M 33 30 Q 38 30 40 33"
              stroke="#FBCFA3"
              strokeWidth="0.8"
              fill="none"
              opacity="0.7"
            />
            {/* Fingernail hint on index finger */}
            <ellipse cx="32" cy="18" rx="1.5" ry="1" fill="#FBCFA3" opacity="0.6" />
          </motion.g>

          {/* --- Drawing sparks (only when drawing) --- */}
          {drawing && (
            <motion.g
              key="sparks"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            >
              <motion.circle
                cx="22"
                cy="40"
                r="2"
                fill="url(#wb-sparkle)"
                animate={{ r: [2, 5, 2], opacity: [0.8, 0.3, 0.8] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
              {/* Small spark stars */}
              {[0, 1, 2].map((i) => {
                const a = (i / 3) * Math.PI * 2;
                const r = 6;
                return (
                  <motion.path
                    key={i}
                    d={`M ${22 + Math.cos(a) * r} ${40 + Math.sin(a) * r} l 1 -1 m -1 1 l -1 -1 m 1 1 l -1 1 m 1 -1 l 1 1`}
                    stroke="#FCD34D"
                    strokeWidth="1"
                    strokeLinecap="round"
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.15,
                    }}
                    style={{ transformOrigin: `${22 + Math.cos(a) * r}px ${40 + Math.sin(a) * r}px` }}
                  />
                );
              })}
            </motion.g>
          )}

          {/* --- Ink trail wisp below the pen nib --- */}
          {drawing && (
            <motion.path
              d="M 22 40 Q 24 44 22 48 Q 20 52 23 56"
              stroke="#1F2937"
              strokeWidth="0.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.25"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </svg>
      </motion.div>
    </motion.div>
  );
}
