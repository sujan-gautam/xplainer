/**
 * @file shake.ts
 * @module engine/camera
 * @description Procedural camera shake using a trauma model and deterministic
 * Perlin noise.
 *
 * ## Trauma model
 * Shake intensity is driven by a `trauma` value in [0, 1].  The actual
 * shake amount is `trauma²` — this means small traumas produce subtle shakes
 * while high traumas produce extreme movement, giving a much more natural feel.
 *
 * ```ts
 * const shake = new CameraShake(ShakePresets.medium);
 * shake.addTrauma(0.6);
 *
 * // In RAF loop:
 * const offset = shake.update(dt);
 * camera.snapTo({
 *   x: baseX + offset.x,
 *   y: baseY + offset.y,
 *   rotZ: baseRotZ + offset.rotation,
 * });
 * ```
 *
 * ## Noise
 * Uses a deterministic, zero-dependency 2-D Perlin noise implementation so
 * shake looks continuous and organic rather than random and jittery.
 */

import type { ShakeConfig } from './types';

// ---------------------------------------------------------------------------
// Perlin noise (deterministic, no external deps)
// ---------------------------------------------------------------------------

/** Pre-shuffled permutation table for repeatable noise. */
const PERM = ((): number[] => {
  // A fixed, reproducible permutation (Ken Perlin's original table).
  const p = [
    151,160,137, 91, 90, 15,131, 13,201, 95, 96, 53,194,233,  7,225,
    140, 36,103, 30, 69,142,  8, 99, 37,240, 21, 10, 23,190,  6,148,
    247,120,234, 75,  0, 26,197, 62, 94,252,219,203,117, 35, 11, 32,
     57,177, 33, 88,237,149, 56, 87,174, 20,125,136,171,168, 68,175,
     74,165, 71,134,139, 48, 27,166, 77,146,158,231, 83,111,229,122,
     60,211,133,230,220,105, 92, 41, 55, 46,245, 40,244,102,143, 54,
     65, 25, 63,161,  1,216, 80, 73,209, 76,132,187,208, 89, 18,169,
    200,196,135,130,116,188,159, 86,164,100,109,198,173,186,  3, 64,
     52,217,226,250,124,123,  5,202, 38,147,118,126,255, 82, 85,212,
    207,206, 59,227, 47, 16, 58, 17,182,189, 28, 42,223,183,170,213,
    119,248,152,  2, 44,154,163, 70,221,153,101,155,167, 43,172,  9,
    129, 22, 39,253, 19, 98,108,110, 79,113,224,232,178,185,112,104,
    218,246, 97,228,251, 34,242,193,238,210,144, 12,191,179,162,241,
     81, 51,145,235,249, 14,239,107, 49,192,214, 31,181,199,106,157,
    184, 84,204,176,115,121, 50, 45,127,  4,150,254,138,236,205, 93,
    222,114, 67, 29, 24, 72,243,141,128,195, 78, 66,215, 61,156,180,
  ];
  // Double the table to avoid overflow.
  return [...p, ...p];
})();

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function grad(hash: number, x: number, y: number): number {
  // 2-D gradient: pick one of 4 directions based on low bits.
  const h = hash & 3;
  const u = h < 2 ? x : y;
  const v = h < 2 ? y : x;
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
}

/**
 * 2-D Perlin noise, returning a value in approximately [-1, 1].
 * Inputs can be any real numbers; the function tiles at integer boundaries.
 */
function perlin2(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const u  = fade(xf);
  const v  = fade(yf);

  const a  = PERM[xi]     + yi;
  const b  = PERM[xi + 1] + yi;

  return lerp(
    lerp(grad(PERM[a],     xf,     yf),     grad(PERM[b],     xf - 1, yf),     u),
    lerp(grad(PERM[a + 1], xf,     yf - 1), grad(PERM[b + 1], xf - 1, yf - 1), u),
    v,
  );
}

// ---------------------------------------------------------------------------
// ShakePresets
// ---------------------------------------------------------------------------

/**
 * Ready-made shake configurations covering common cinematic scenarios.
 */
export const ShakePresets: Record<string, ShakeConfig> = {
  /** Almost imperceptible; good for atmospheric breathing. */
  subtle: {
    trauma: 0.2,
    decay: 0.8,
    maxAngle: 0.5,
    maxOffset: 3,
    frequency: 8,
  },

  /** Noticeable shake — impact, tension. */
  medium: {
    trauma: 0.5,
    decay: 1.2,
    maxAngle: 2,
    maxOffset: 10,
    frequency: 12,
  },

  /** Violent shake — explosion, crash. */
  heavy: {
    trauma: 0.8,
    decay: 1.5,
    maxAngle: 6,
    maxOffset: 25,
    frequency: 16,
  },

  /** Sustained extreme shake — earthquake simulation. */
  earthquake: {
    trauma: 1.0,
    decay: 0.3,
    maxAngle: 10,
    maxOffset: 40,
    frequency: 6,
  },

  /** Low-frequency sway that mimics a person holding the camera. */
  handheld: {
    trauma: 0.35,
    decay: 0.05,  // Very slow decay — it's always present.
    maxAngle: 1.5,
    maxOffset: 6,
    frequency: 3,
  },

  /** Subtle grain/jitter that mimics analogue film vibration. */
  film: {
    trauma: 0.25,
    decay: 0.2,
    maxAngle: 0.8,
    maxOffset: 4,
    frequency: 24, // High frequency = grain-like.
  },
};

// ---------------------------------------------------------------------------
// CameraShake
// ---------------------------------------------------------------------------

/** Output from a single shake update tick. */
export interface ShakeOffset {
  /** Horizontal positional offset (world units). */
  x: number;
  /** Vertical positional offset (world units). */
  y: number;
  /** Rotational offset (degrees). */
  rotation: number;
}

/**
 * Procedural camera shake driven by a trauma accumulator.
 *
 * Shake magnitude = `trauma²`, so the relationship between added trauma and
 * perceived shake is non-linear — small hits feel subtle, big hits feel huge.
 *
 * Perlin noise provides smooth, continuous motion instead of random jitter.
 */
export class CameraShake {
  /** Current trauma level [0, 1]. */
  trauma = 0;

  /** How quickly trauma decays per second. Higher = faster recovery. */
  decay: number;

  /** Maximum rotational offset in degrees at full trauma. */
  maxAngle: number;

  /** Maximum positional offset in world units at full trauma. */
  maxOffset: number;

  /** Noise sampling frequency (higher = faster, more erratic shake). */
  frequency: number;

  /** Internal noise time accumulator. */
  private _time = 0;

  /** Seed offsets so X/Y/rotation use independent noise streams. */
  private readonly _seedX: number;
  private readonly _seedY: number;
  private readonly _seedR: number;

  constructor(config: Partial<ShakeConfig> = {}) {
    this.decay     = config.decay     ?? 1.0;
    this.maxAngle  = config.maxAngle  ?? 2;
    this.maxOffset = config.maxOffset ?? 10;
    this.frequency = config.frequency ?? 12;

    if (config.trauma !== undefined) {
      this.trauma = Math.min(1, Math.max(0, config.trauma));
    }

    // Fixed seed offsets — arbitrary primes for independence.
    this._seedX = 17.3;
    this._seedY = 53.7;
    this._seedR = 91.1;
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /**
   * Add trauma to the system (clamped at 1).
   *
   * @param amount Value in [0, 1] to add to current trauma.
   */
  addTrauma(amount: number): void {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  /**
   * Advance the shake simulation by `dt` seconds.
   *
   * @param dt Delta time in seconds.
   * @returns  The shake offset to apply to the camera this frame.
   */
  update(dt: number): ShakeOffset {
    if (this.trauma <= 0) {
      return { x: 0, y: 0, rotation: 0 };
    }

    // Advance noise time.
    this._time += dt * this.frequency;

    // Shake magnitude is trauma squared for natural feel.
    const magnitude = this.trauma * this.trauma;

    // Sample three independent Perlin streams.
    const nx = perlin2(this._time, this._seedX);
    const ny = perlin2(this._time, this._seedY);
    const nr = perlin2(this._time, this._seedR);

    const result: ShakeOffset = {
      x:        nx * this.maxOffset * magnitude,
      y:        ny * this.maxOffset * magnitude,
      rotation: nr * this.maxAngle  * magnitude,
    };

    // Decay trauma.
    this.trauma = Math.max(0, this.trauma - this.decay * dt);

    return result;
  }

  /** Reset trauma to zero immediately (stops shake). */
  reset(): void {
    this.trauma = 0;
  }

  /**
   * Apply a preset configuration to this shake instance.
   *
   * @param preset  Key from `ShakePresets` or a custom `ShakeConfig`.
   */
  applyPreset(preset: string | ShakeConfig): this {
    const config: ShakeConfig =
      typeof preset === 'string'
        ? (ShakePresets[preset] ?? ShakePresets.medium)
        : preset;

    this.decay     = config.decay;
    this.maxAngle  = config.maxAngle;
    this.maxOffset = config.maxOffset;
    this.frequency = config.frequency;
    this.addTrauma(config.trauma);
    return this;
  }

  /**
   * True when shake has fully decayed (trauma === 0).
   */
  get isSettled(): boolean {
    return this.trauma <= 0;
  }
}
