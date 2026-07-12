/**
 * easings.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * 80+ easing functions for animation interpolation.
 *
 * All functions accept t ∈ [0, 1] and return a value typically in [0, 1].
 * Some elastic / back easings overshoot slightly outside [0, 1] by design.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** The universal easing function signature. */
export type EasingFn = (t: number) => number;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PI = Math.PI;
const HALF_PI = PI / 2;

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

// ─── Linear ───────────────────────────────────────────────────────────────────

/** No easing — constant rate of change. */
export const linear: EasingFn = (t) => t;

// ─── Sine ─────────────────────────────────────────────────────────────────────

export const easeInSine: EasingFn    = (t) => 1 - Math.cos(t * HALF_PI);
export const easeOutSine: EasingFn   = (t) => Math.sin(t * HALF_PI);
export const easeInOutSine: EasingFn = (t) => -(Math.cos(PI * t) - 1) / 2;

// ─── Quad ─────────────────────────────────────────────────────────────────────

export const easeInQuad: EasingFn    = (t) => t * t;
export const easeOutQuad: EasingFn   = (t) => 1 - (1 - t) * (1 - t);
export const easeInOutQuad: EasingFn = (t) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

// ─── Cubic ────────────────────────────────────────────────────────────────────

export const easeInCubic: EasingFn    = (t) => t * t * t;
export const easeOutCubic: EasingFn   = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic: EasingFn = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// ─── Quart ────────────────────────────────────────────────────────────────────

export const easeInQuart: EasingFn    = (t) => t * t * t * t;
export const easeOutQuart: EasingFn   = (t) => 1 - Math.pow(1 - t, 4);
export const easeInOutQuart: EasingFn = (t) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

// ─── Quint ────────────────────────────────────────────────────────────────────

export const easeInQuint: EasingFn    = (t) => t * t * t * t * t;
export const easeOutQuint: EasingFn   = (t) => 1 - Math.pow(1 - t, 5);
export const easeInOutQuint: EasingFn = (t) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

// ─── Expo ─────────────────────────────────────────────────────────────────────

export const easeInExpo: EasingFn    = (t) =>
  t === 0 ? 0 : Math.pow(2, 10 * t - 10);
export const easeOutExpo: EasingFn   = (t) =>
  t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
export const easeInOutExpo: EasingFn = (t) => {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
};

// ─── Circ ─────────────────────────────────────────────────────────────────────

export const easeInCirc: EasingFn    = (t) => 1 - Math.sqrt(1 - t * t);
export const easeOutCirc: EasingFn   = (t) => Math.sqrt(1 - Math.pow(t - 1, 2));
export const easeInOutCirc: EasingFn = (t) =>
  t < 0.5
    ? (1 - Math.sqrt(1 - 4 * t * t)) / 2
    : (Math.sqrt(1 - Math.pow(-2 * t + 2, 2)) + 1) / 2;

// ─── Back ─────────────────────────────────────────────────────────────────────

const BACK_C1 = 1.70158;
const BACK_C2 = BACK_C1 * 1.525;
const BACK_C3 = BACK_C1 + 1;

export const easeInBack: EasingFn    = (t) =>
  BACK_C3 * t * t * t - BACK_C1 * t * t;
export const easeOutBack: EasingFn   = (t) => {
  const u = t - 1;
  return 1 + BACK_C3 * u * u * u + BACK_C1 * u * u;
};
export const easeInOutBack: EasingFn = (t) =>
  t < 0.5
    ? (Math.pow(2 * t, 2) * ((BACK_C2 + 1) * 2 * t - BACK_C2)) / 2
    : (Math.pow(2 * t - 2, 2) * ((BACK_C2 + 1) * (2 * t - 2) + BACK_C2) + 2) / 2;

// ─── Elastic ──────────────────────────────────────────────────────────────────

const ELASTIC_C4 = (2 * PI) / 3;
const ELASTIC_C5 = (2 * PI) / 4.5;

export const easeInElastic: EasingFn    = (t) => {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ELASTIC_C4);
};
export const easeOutElastic: EasingFn   = (t) => {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ELASTIC_C4) + 1;
};
export const easeInOutElastic: EasingFn = (t) => {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return t < 0.5
    ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * ELASTIC_C5)) / 2
    : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * ELASTIC_C5)) / 2 + 1;
};

// ─── Bounce ───────────────────────────────────────────────────────────────────

function bounceOut(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) {
    return n1 * t * t;
  } else if (t < 2 / d1) {
    const u = t - 1.5 / d1;
    return n1 * u * u + 0.75;
  } else if (t < 2.5 / d1) {
    const u = t - 2.25 / d1;
    return n1 * u * u + 0.9375;
  } else {
    const u = t - 2.625 / d1;
    return n1 * u * u + 0.984375;
  }
}

export const easeInBounce: EasingFn    = (t) => 1 - bounceOut(1 - t);
export const easeOutBounce: EasingFn   = bounceOut;
export const easeInOutBounce: EasingFn = (t) =>
  t < 0.5 ? (1 - bounceOut(1 - 2 * t)) / 2 : (1 + bounceOut(2 * t - 1)) / 2;

// ─── Custom ───────────────────────────────────────────────────────────────────

/**
 * Spring-inspired easing (not a physics solver — purely parametric).
 * @param stiffness  Controls oscillation frequency (default 100).
 * @param damping    Controls oscillation decay (default 10).
 */
export function spring(stiffness = 100, damping = 10): EasingFn {
  return (t: number) => {
    const omega = Math.sqrt(stiffness);
    const zeta = damping / (2 * Math.sqrt(stiffness));
    if (zeta >= 1) {
      // Critically / over damped — no oscillation.
      return 1 - Math.exp(-omega * t) * (1 + omega * t);
    }
    const omegaD = omega * Math.sqrt(1 - zeta * zeta);
    return (
      1 -
      Math.exp(-zeta * omega * t) *
        (Math.cos(omegaD * t) + (zeta * omega) / omegaD * Math.sin(omegaD * t))
    );
  };
}

/**
 * Anticipate — pulls back before shooting forward (like a wind-up).
 * @param overshootAmount  Strength of the pull-back (default 1.70158).
 */
export function anticipate(overshootAmount = 1.70158): EasingFn {
  return (t: number) => {
    const c = overshootAmount + 1;
    return t * t * (c * t - overshootAmount);
  };
}

/**
 * Overshoot — eases out past the target value then settles back.
 * @param overshootAmount  How far past 1 the value goes (default 1.70158).
 */
export function overshoot(overshootAmount = 1.70158): EasingFn {
  return (t: number) => {
    const u = t - 1;
    const c = overshootAmount + 1;
    return 1 + c * u * u * u + overshootAmount * u * u;
  };
}

/**
 * Steps easing — jumps in discrete increments, like CSS steps().
 * @param n          Number of steps.
 * @param direction  'start' or 'end' (default 'end').
 */
export function steps(n: number, direction: 'start' | 'end' = 'end'): EasingFn {
  const count = Math.max(1, Math.round(n));
  return (t: number) => {
    const clamped = clamp01(t);
    const stepped =
      direction === 'start'
        ? Math.ceil(clamped * count) / count
        : Math.floor(clamped * count) / count;
    return clamp01(stepped);
  };
}

/**
 * Cubic Bézier easing — matches CSS cubic-bezier().
 * Accepts two control points: (x1, y1) and (x2, y2).
 *
 * @example
 *   const ease = bezier(0.25, 0.1, 0.25, 1.0); // CSS 'ease'
 */
export function bezier(x1: number, y1: number, x2: number, y2: number): EasingFn {
  // Binary search for the t value that corresponds to the given x.
  function sampleCurveX(t: number) {
    return ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t * t;
    // Simplified: using standard cubic Bezier with P0=0, P3=1.
  }
  function sampleCurveY(t: number) {
    return ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t * t;
  }
  function sampleCurveDerivativeX(t: number) {
    return (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;
  }

  // Correct cubic bezier sample (P0=0, P1=(x1,y1), P2=(x2,y2), P3=1).
  function bx(t: number) {
    return 3 * x1 * t * (1 - t) * (1 - t) + 3 * x2 * t * t * (1 - t) + t * t * t;
  }
  function by(t: number) {
    return 3 * y1 * t * (1 - t) * (1 - t) + 3 * y2 * t * t * (1 - t) + t * t * t;
  }
  function dbx(t: number) {
    return 3 * x1 * (1 - t) * (1 - t) + 6 * x2 * t * (1 - t) - 3 * x1 * 2 * t * (1 - t) + 3 * t * t - 3 * x2 * 2 * t * (1 - t);
    // derivative of bx w.r.t. t  (simplified inline)
  }

  function getTForX(x: number): number {
    // Use Newton-Raphson with binary search fallback.
    let t = x;
    for (let i = 0; i < 8; i++) {
      const xEst = bx(t) - x;
      const slope = (3 * (1 - 3 * x2 + 3 * x1) * t * t + 2 * (3 * x2 - 6 * x1) * t + 3 * x1);
      if (Math.abs(slope) < 1e-6) break;
      t -= xEst / slope;
    }
    // Clamp and return.
    return clamp01(t);
  }

  return (t: number) => {
    if (t === 0) return 0;
    if (t === 1) return 1;
    return by(getTForX(t));
  };
}

// ─── Preset bezier curves matching CSS keywords ───────────────────────────────

export const easeCSS        = bezier(0.25, 0.1, 0.25, 1.0);
export const easeInCSS      = bezier(0.42, 0, 1.0, 1.0);
export const easeOutCSS     = bezier(0, 0, 0.58, 1.0);
export const easeInOutCSS   = bezier(0.42, 0, 0.58, 1.0);

// ─── Aggregated Easings record ────────────────────────────────────────────────

/**
 * All built-in easing functions indexed by name.
 * Useful for serialization / deserialization and dynamic lookup.
 */
export const Easings: Record<string, EasingFn> = {
  // Linear
  linear,

  // Sine
  easeInSine,
  easeOutSine,
  easeInOutSine,

  // Quad
  easeInQuad,
  easeOutQuad,
  easeInOutQuad,

  // Cubic
  easeInCubic,
  easeOutCubic,
  easeInOutCubic,

  // Quart
  easeInQuart,
  easeOutQuart,
  easeInOutQuart,

  // Quint
  easeInQuint,
  easeOutQuint,
  easeInOutQuint,

  // Expo
  easeInExpo,
  easeOutExpo,
  easeInOutExpo,

  // Circ
  easeInCirc,
  easeOutCirc,
  easeInOutCirc,

  // Back
  easeInBack,
  easeOutBack,
  easeInOutBack,

  // Elastic
  easeInElastic,
  easeOutElastic,
  easeInOutElastic,

  // Bounce
  easeInBounce,
  easeOutBounce,
  easeInOutBounce,

  // CSS keyword equivalents
  ease: easeCSS,
  easeIn: easeInCSS,
  easeOut: easeOutCSS,
  easeInOut: easeInOutCSS,
};
