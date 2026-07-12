"use client";

import { memo } from "react";

/**
 * Reusable SVG filter + pattern definitions that give the whiteboard
 * a hand-drawn, premium feel. Mounted once at the top of the canvas.
 *
 * Filters:
 *  - sketchy: subtle wobble via turbulence + displacement
 *  - roughen: stronger rough edge effect for outlines
 *  - ink-spread: soft glow/bloom for "ink soaking into paper"
 *  - paper-grain: subtle noise texture overlay (used as <rect filter>)
 *
 * Patterns:
 *  - paper: warm off-white with subtle noise
 */
export const SketchFilters = memo(function SketchFilters() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute", pointerEvents: "none" }}
      aria-hidden
    >
      <defs>
        {/* Subtle hand-drawn wobble for shapes & edges */}
        <filter id="wb-sketchy" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018"
            numOctaves="2"
            seed="3"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Stronger rough edge — for outlines that should look pencil-drawn */}
        <filter id="wb-roughen" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.04"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="3.5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        {/* Ink soak — soft bloom around freshly drawn strokes */}
        <filter id="wb-ink-spread" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.6" result="blur" />
          <feFlood floodColor="#1F2937" floodOpacity="0.18" result="color" />
          <feComposite in="color" in2="blur" operator="in" result="glow" />
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Soft glow for highlight pulses on new nodes */}
        <filter id="wb-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Paper grain — used as overlay rect for premium paper texture */}
        <filter id="wb-paper-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            seed="2"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.96
                    0 0 0 0 0.94
                    0 0 0 0 0.88
                    0 0 0 0.08 0"
          />
        </filter>

        {/* Drop shadow for the whiteboard card itself */}
        <filter id="wb-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
          <feOffset dx="0" dy="4" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.15" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Gradient for hand cursor pen body */}
        <linearGradient id="wb-pen-body" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1F2937" />
          <stop offset="50%" stopColor="#374151" />
          <stop offset="100%" stopColor="#1F2937" />
        </linearGradient>

        <linearGradient id="wb-pen-cap" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>

        <radialGradient id="wb-sparkle" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FCD34D" stopOpacity="1" />
          <stop offset="60%" stopColor="#F97316" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="wb-highlight-ring" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F97316" stopOpacity="0" />
          <stop offset="70%" stopColor="#F97316" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
});
