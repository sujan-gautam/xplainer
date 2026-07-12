/**
 * @file spring.ts
 * @module engine/core
 * @description Critically-damped spring solver for smooth, physically-based animations.
 *
 * The spring is modelled as a second-order system (position + velocity) that
 * converges on a target without overshooting when `damping >= 1`.  A damping
 * ratio < 1 produces pleasing overshoot / oscillation.
 *
 * Usage:
 * ```ts
 * const s = new SpringSolver({ stiffness: 200, damping: 26, mass: 1 });
 * s.setTarget(100);
 *
 * // In your RAF loop:
 * s.update(dt);          // dt in seconds
 * const v = s.value;     // current position
 * ```
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

export interface SpringConfig {
  /**
   * Spring stiffness constant k (N/m).
   * Higher values = snappier, faster response.
   * @default 200
   */
  stiffness: number;
  /**
   * Damping coefficient c.
   * Critical damping ≈ 2 * sqrt(stiffness * mass).
   * @default 26
   */
  damping: number;
  /**
   * Simulated mass (kg). Higher = heavier / slower to start.
   * @default 1
   */
  mass: number;
  /**
   * Threshold below which position and velocity are both snapped to rest.
   * @default 0.001
   */
  precision?: number;
  /** Alias threshold for velocity at rest (same as precision by default). */
  restVelocityThreshold?: number;
  /** Alias threshold for displacement at rest (same as precision by default). */
  restDisplacementThreshold?: number;
}

// ---------------------------------------------------------------------------
// SpringSolver
// ---------------------------------------------------------------------------

/**
 * A physically-based spring that smoothly animates a single scalar value
 * toward a target.  Integrate with `update(dt)` in a RAF loop.
 */
export class SpringSolver {
  /** Current position value. */
  value: number;
  /** Current velocity. */
  velocity: number;
  /** The value the spring is converging toward. */
  target: number;

  private _stiffness: number;
  private _damping: number;
  private _mass: number;
  private _precision: number;
  private _settled: boolean;

  constructor(config: Partial<SpringConfig> = {}, initialValue = 0) {
    this._stiffness = config.stiffness ?? 200;
    this._damping   = config.damping   ?? 26;
    this._mass      = config.mass      ?? 1;
    this._precision = config.precision ?? 0.001;

    this.value    = initialValue;
    this.velocity = 0;
    this.target   = initialValue;
    this._settled = true;
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /** Set a new target; the spring will begin moving toward it on next update. */
  setTarget(target: number): this {
    if (target !== this.target) {
      this.target   = target;
      this._settled = false;
    }
    return this;
  }

  /** Snap immediately to target, zeroing velocity. */
  snap(value?: number): this {
    const v = value ?? this.target;
    this.value    = v;
    this.target   = v;
    this.velocity = 0;
    this._settled = true;
    return this;
  }

  /** Whether the spring has come to rest (within precision). */
  get settled(): boolean {
    return this._settled;
  }

  /**
   * Alias for `settled` — true when both velocity and displacement are
   * below their respective rest thresholds.
   */
  get isSettled(): boolean {
    return this._settled;
  }

  /**
   * Advance the spring simulation by `dt` seconds.
   * Uses the semi-implicit Euler method with sub-stepping for stability.
   *
   * @param dt - Delta time in seconds.  Values > 0.1 are clamped for safety.
   */
  update(dt: number): void {
    if (this._settled) return;

    // Clamp large dt values to prevent instability.
    const safeDt = Math.min(dt, 0.1);

    // Sub-step for accuracy at high stiffness values.
    const steps = Math.ceil(safeDt / 0.016); // ~1 step per 16 ms
    const stepDt = safeDt / steps;

    for (let i = 0; i < steps; i++) {
      const displacement = this.value - this.target;
      const springForce  = -this._stiffness * displacement;
      const dampingForce = -this._damping * this.velocity;
      const acceleration = (springForce + dampingForce) / this._mass;

      this.velocity += acceleration * stepDt;
      this.value    += this.velocity * stepDt;
    }

    // Settle check.
    if (
      Math.abs(this.value - this.target) < this._precision &&
      Math.abs(this.velocity) < this._precision
    ) {
      this.value    = this.target;
      this.velocity = 0;
      this._settled = true;
    }
  }

  /** Reconfigure spring parameters at runtime. */
  configure(config: Partial<SpringConfig>): this {
    if (config.stiffness !== undefined) this._stiffness = config.stiffness;
    if (config.damping   !== undefined) this._damping   = config.damping;
    if (config.mass      !== undefined) this._mass      = config.mass;
    if (config.precision !== undefined) this._precision = config.precision;
    return this;
  }
}

// ---------------------------------------------------------------------------
// Multi-value helper
// ---------------------------------------------------------------------------

/**
 * Manages a bank of named SpringSolvers as a single unit.
 *
 * ```ts
 * const bank = new SpringBank({ x: 0, y: 0, zoom: 1 });
 * bank.setTargets({ x: 100, zoom: 1.5 });
 * bank.update(dt);
 * const { x, y, zoom } = bank.values;
 * ```
 */
export class SpringBank<T extends Record<string, number>> {
  private _springs: Record<string, SpringSolver> = {};

  constructor(initial: T, config: Partial<SpringConfig> = {}) {
    for (const [key, value] of Object.entries(initial)) {
      this._springs[key] = new SpringSolver(config, value as number);
    }
  }

  /** Set target values for one or more named springs. */
  setTargets(targets: Partial<T>): this {
    for (const [key, value] of Object.entries(targets)) {
      if (this._springs[key] && value !== undefined) {
        this._springs[key].setTarget(value as number);
      }
    }
    return this;
  }

  /** Advance all springs by dt seconds. */
  update(dt: number): void {
    for (const spring of Object.values(this._springs)) {
      spring.update(dt);
    }
  }

  /** Get the current value snapshot. */
  get values(): T {
    const result: Record<string, number> = {};
    for (const [key, spring] of Object.entries(this._springs)) {
      result[key] = spring.value;
    }
    return result as T;
  }

  /** Whether every spring has settled. */
  get allSettled(): boolean {
    return Object.values(this._springs).every(s => s.settled);
  }

  /** Snap all springs to their current targets immediately. */
  snapAll(): this {
    for (const spring of Object.values(this._springs)) {
      spring.snap();
    }
    return this;
  }

  /** Access a specific spring by name. */
  get(key: keyof T): SpringSolver | undefined {
    return this._springs[key as string];
  }
}

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

/** A named spring preset (stiffness / damping / mass tuple). */
export interface SpringPreset {
  stiffness: number;
  damping: number;
  mass: number;
}

/**
 * Ready-made spring configurations for common animation feels.
 *
 * @example
 * ```ts
 * const s = new SpringSolver(SpringPresets.bouncy);
 * ```
 */
export const SpringPresets: Record<string, SpringPreset> = {
  /** Slow, smooth motion — great for large UI panels. */
  gentle: { stiffness: 60, damping: 14, mass: 1 },

  /** Balanced default — fast settle with minimal oscillation. */
  default: { stiffness: 100, damping: 26, mass: 1 },

  /** Energetic with a noticeable bounce — use for playful UI. */
  bouncy: { stiffness: 300, damping: 20, mass: 1 },

  /** Very fast with almost no overshoot — great for tooltips. */
  stiff: { stiffness: 400, damping: 40, mass: 1 },

  /** Moderate bounce with a lively feel. */
  wobbly: { stiffness: 180, damping: 12, mass: 1 },

  /** Leisurely, heavy motion for large-scale elements. */
  slow: { stiffness: 50, damping: 20, mass: 3 },
};

