/**
 * spring.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Physics-inspired motion effects: spring, bounce, elastic, overshoot,
 * anticipate, and follow-through.
 *
 * Each function returns a `KeyframeTrack` — a time-tagged array of
 * value + easing pairs plus a total duration.  Plug the result directly
 * into a Timeline or the Web Animations API.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Types ────────────────────────────────────────────────────────────────────

/** A single sample on a keyframe curve. */
export interface Keyframe {
  /** Normalized time [0, 1] within the track duration. */
  time: number;
  /** Interpolated value at this time. */
  value: number;
  /** CSS easing for the segment leading *to* the next keyframe. */
  easing: string;
}

/** Returned by every motion-effect helper in this module. */
export interface KeyframeTrack {
  keyframes: Keyframe[];
  /** Total playback duration in milliseconds. */
  duration: number;
}

/** Configuration for the spring simulation. */
export interface SpringConfig {
  /** Spring stiffness constant (higher → faster oscillation). Default 170. */
  stiffness?: number;
  /** Damping coefficient (higher → less oscillation). Default 26. */
  damping?: number;
  /** Virtual mass (rarely needs changing). Default 1. */
  mass?: number;
  /** Total duration in ms. Default 800. */
  duration?: number;
  /** Number of keyframe samples to generate. Default 60. */
  samples?: number;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/**
 * Simulate a damped spring and return sampled positions.
 * Uses the closed-form solution for under-damped, critically-damped,
 * and over-damped cases.
 */
function simulateSpring(
  from: number,
  to: number,
  stiffness: number,
  damping: number,
  mass: number,
  durationMs: number,
  samples: number,
): Keyframe[] {
  const omega0 = Math.sqrt(stiffness / mass);        // natural frequency
  const zeta   = damping / (2 * Math.sqrt(stiffness * mass)); // damping ratio
  const delta  = to - from;
  const frames: Keyframe[] = [];

  for (let i = 0; i <= samples; i++) {
    const t    = (i / samples) * (durationMs / 1000); // seconds
    const norm = i / samples;                          // 0→1 for `time`

    let displacement: number;

    if (zeta < 1) {
      // Under-damped — oscillates before settling
      const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
      const A      = delta;
      const B      = (zeta * omega0 * delta) / omegaD;
      displacement = Math.exp(-zeta * omega0 * t) * (A * Math.cos(omegaD * t) + B * Math.sin(omegaD * t));
    } else if (zeta === 1) {
      // Critically damped — fastest without oscillating
      const C1 = delta;
      const C2 = delta * omega0;
      displacement = (C1 + C2 * t) * Math.exp(-omega0 * t);
    } else {
      // Over-damped — slow, no oscillation
      const r1   = -omega0 * (zeta - Math.sqrt(zeta * zeta - 1));
      const r2   = -omega0 * (zeta + Math.sqrt(zeta * zeta - 1));
      const denom = r1 - r2;
      const C1   = (delta * r2) / denom;
      const C2   = (delta * r1) / denom;
      displacement = -(C1 * Math.exp(r1 * t) + C2 * Math.exp(r2 * t));
    }

    frames.push({
      time: norm,
      value: to - displacement,
      easing: 'linear',
    });
  }

  return frames;
}

/** Clamp a value between min and max. */
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Simulated spring motion from `from` → `to`.
 * Configurable stiffness, damping, mass, and duration.
 *
 * @example
 * const track = springEffect(0, 300, { stiffness: 200, damping: 20 });
 */
export function springEffect(
  from: number,
  to: number,
  config: SpringConfig = {},
): KeyframeTrack {
  const {
    stiffness = 170,
    damping   = 26,
    mass      = 1,
    duration  = 800,
    samples   = 60,
  } = config;

  const keyframes = simulateSpring(from, to, stiffness, damping, mass, duration, samples);
  return { keyframes, duration };
}

/**
 * Multi-bounce effect: value overshoots `to` a given number of times,
 * each bounce losing energy (coefficient of restitution = 0.5).
 *
 * @param bounces Number of full bounces before settling. Default 3.
 */
export function bounceEffect(
  from: number,
  to: number,
  bounces: number = 3,
): KeyframeTrack {
  const duration = 900 + bounces * 120;
  const samples  = 90;
  const keyframes: Keyframe[] = [];

  for (let i = 0; i <= samples; i++) {
    const t    = i / samples; // 0→1
    const norm = t;

    // Each bounce occupies a progressively shorter interval.
    // We model bounce landing positions with decaying parabolas.
    const totalBounces = bounces + 1;
    let segmentStart = 0;
    let value        = from;

    for (let b = 0; b < totalBounces; b++) {
      const segFraction = Math.pow(0.5, b);            // each segment is half the previous
      const segEnd      = segmentStart + segFraction * (1 / (2 - Math.pow(0.5, bounces)));

      if (t <= segEnd || b === totalBounces - 1) {
        // Normalize t within this segment
        const segT     = (t - segmentStart) / (segEnd - segmentStart);
        const clampedT = clamp(segT, 0, 1);
        // Parabola: peak at t=0, lands at t=1
        const peakHeight = (to - from) * Math.pow(0.5, b) * (b === 0 ? 0 : 0.3);
        const base       = b === 0 ? from : to;
        const h          = b === 0 ? 0 : peakHeight;
        // For first segment: simple ease to target
        if (b === 0) {
          value = from + (to - from) * (clampedT < 0.5
            ? 4 * clampedT * clampedT * clampedT
            : 1 - Math.pow(-2 * clampedT + 2, 3) / 2);
        } else {
          // Bounce parabola: starts at `to`, arcs up by `h`, comes back to `to`
          const u   = clampedT * 2 - 1; // -1 → 1, peak at u=0
          value     = base + h * (1 - u * u);
        }
        break;
      }
      segmentStart = segEnd;
    }

    keyframes.push({ time: norm, value, easing: 'linear' });
  }

  return { keyframes, duration };
}

/**
 * Elastic overshoot: rubbery oscillation using a decaying sinusoid.
 *
 * @param amplitude How far past `to` the elastic goes. Default 0.3 (30% of distance).
 */
export function elasticEffect(
  from: number,
  to: number,
  amplitude: number = 0.3,
): KeyframeTrack {
  const duration = 1000;
  const samples  = 80;
  const keyframes: Keyframe[] = [];
  const delta = to - from;

  for (let i = 0; i <= samples; i++) {
    const t    = i / samples;
    let value: number;

    if (t === 0) {
      value = from;
    } else if (t === 1) {
      value = to;
    } else {
      // Elastic out: overshoot then oscillate back
      const period = 0.3;
      const s      = (period / (2 * Math.PI)) * Math.asin(1 / (1 + amplitude));
      const et     = t - 1;
      const elastic = (1 + amplitude) * Math.pow(2, -10 * t)
        * Math.sin(((et - s) * 2 * Math.PI) / period);
      value = from + delta * (1 + elastic);
    }

    keyframes.push({ time: t, value, easing: 'linear' });
  }

  return { keyframes, duration };
}

/**
 * Simple overshoot: eases past `to` by `overshoot` fraction, then returns.
 *
 * @param overshoot Fractional overshoot past target. Default 0.15 (15%).
 */
export function overshootEffect(
  from: number,
  to: number,
  overshoot: number = 0.15,
): KeyframeTrack {
  const peak     = to + (to - from) * overshoot;
  const duration = 600;

  const keyframes: Keyframe[] = [
    { time: 0,    value: from, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' },
    { time: 0.7,  value: peak, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' },
    { time: 1.0,  value: to,   easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' },
  ];

  return { keyframes, duration };
}

/**
 * Anticipate (wind-up then release): briefly moves *away* from `to` before
 * snapping forward — like a character winding up before jumping.
 */
export function anticipateEffect(
  from: number,
  to: number,
): KeyframeTrack {
  const delta    = to - from;
  const windUp   = from - delta * 0.15;   // step back 15% of the travel distance
  const duration = 700;

  const keyframes: Keyframe[] = [
    { time: 0,    value: from,   easing: 'ease-in' },
    { time: 0.25, value: windUp, easing: 'ease-in-out' },
    { time: 1.0,  value: to,     easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  ];

  return { keyframes, duration };
}

/**
 * Follow-through (momentum settling): overshoots significantly then settles,
 * simulating residual momentum after the primary motion completes.
 */
export function followThroughEffect(
  from: number,
  to: number,
): KeyframeTrack {
  const delta    = to - from;
  const peak1    = to + delta * 0.18;  // first overshoot
  const peak2    = to - delta * 0.06; // second (smaller) undershoot
  const duration = 900;

  const keyframes: Keyframe[] = [
    { time: 0,    value: from,  easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    { time: 0.55, value: peak1, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    { time: 0.75, value: peak2, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    { time: 0.88, value: to + delta * 0.02, easing: 'ease-out' },
    { time: 1.0,  value: to,    easing: 'ease-out' },
  ];

  return { keyframes, duration };
}
