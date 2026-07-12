/**
 * secondary.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Secondary motion helpers: squash-&-stretch, wobble, jiggle, and a
 * follow-through post-processor for primary motion curves.
 *
 * All functions are pure — they take a progress value or an array of values
 * and return computed results. No DOM, no RAF.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Squash & Stretch ─────────────────────────────────────────────────────────

/**
 * Classic squash-and-stretch driven by a normalized animation progress [0, 1].
 *
 * Convention:
 *  - At progress 0: squash (wide, flat) — anticipation before launch.
 *  - At progress 0.5: stretch (tall, thin) — peak velocity.
 *  - At progress 1: squash (landing).
 *
 * Area is conserved: `scaleX * scaleY ≈ 1`.
 *
 * @param progress Normalized time [0, 1].
 * @returns `{ scaleX, scaleY }` scale factors (1.0 = no change).
 *
 * @example
 * const { scaleX, scaleY } = squashStretch(animProgress);
 * el.style.transform = `scale(${scaleX}, ${scaleY})`;
 */
export function squashStretch(progress: number): { scaleX: number; scaleY: number } {
  const p = Math.max(0, Math.min(1, progress));

  // Model: peak stretch at mid-flight, squash at launch and landing.
  // Use a smooth bell curve for the stretch component.
  const bell    = Math.sin(Math.PI * p);               // 0→1→0 over progress
  const stretch = 1 + 0.4 * bell;                      // max +40% tall at peak
  const squash  = 1 / stretch;                          // preserve area

  return { scaleX: squash, scaleY: stretch };
}

// ─── Wobble ───────────────────────────────────────────────────────────────────

/**
 * Decaying wobble (angular or positional oscillation).
 *
 * @param t         Time in *seconds* since wobble started.
 * @param amplitude Peak displacement. Default 15.
 * @param decay     Exponential decay rate. Default 4 (settles in ~1 s).
 * @returns Signed displacement value.
 *
 * @example
 * const angle = wobble(t, 10, 3);
 * el.style.transform = `rotate(${angle}deg)`;
 */
export function wobble(t: number, amplitude: number = 15, decay: number = 4): number {
  const frequency = 8; // Hz
  return amplitude * Math.exp(-decay * t) * Math.sin(2 * Math.PI * frequency * t);
}

// ─── Jiggle ───────────────────────────────────────────────────────────────────

/**
 * 3-D jiggle: independent decaying oscillations on X and Y rotation axes.
 * Useful for making objects feel alive (cards, icons, etc.).
 *
 * @param t Time in *seconds* since jiggle started.
 * @returns `{ rotX, rotY }` rotation angles in *degrees*.
 *
 * @example
 * const { rotX, rotY } = jiggle(elapsed / 1000);
 * el.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
 */
export function jiggle(t: number): { rotX: number; rotY: number } {
  const amplitude = 12;  // degrees
  const decay     = 5;
  const freqX     = 7;   // Hz — slightly different per axis
  const freqY     = 9;

  const env  = Math.exp(-decay * t);
  const rotX = amplitude * env * Math.sin(2 * Math.PI * freqX * t);
  const rotY = amplitude * env * Math.cos(2 * Math.PI * freqY * t + 0.5);
  return { rotX, rotY };
}

// ─── Secondary Motion (follow-through post-processor) ─────────────────────────

/**
 * Add inertial follow-through to a pre-computed primary motion curve.
 *
 * This works by applying a single-pole IIR low-pass filter to the primary
 * curve — producing a slightly lagged, smoothed version that overshoots and
 * then chases the primary value. The result "lags behind" the primary motion
 * and adds a subtle trailing oscillation.
 *
 * @param primary      Array of position values (evenly spaced in time).
 * @param dampingRatio Determines how much the secondary lags. 0 = maximum lag,
 *                     1 = no lag (output equals input). Default 0.08.
 * @returns Array of secondary motion values, same length as `primary`.
 *
 * @example
 * const primary   = [...keyframeValues];
 * const secondary = secondaryMotion(primary, 0.1);
 * // secondary[i] represents a trailing part (e.g. a character's tail)
 */
export function secondaryMotion(primary: number[], dampingRatio: number = 0.08): number[] {
  if (primary.length === 0) return [];

  const alpha  = Math.max(0.001, Math.min(1, dampingRatio)); // IIR smoothing coefficient
  const result: number[] = new Array(primary.length);

  // State variables for the second-order filter simulation.
  let position = primary[0];
  let velocity = 0;

  result[0] = position;

  for (let i = 1; i < primary.length; i++) {
    const target = primary[i];

    // Spring-like IIR: pull toward target with restoring force, apply damping.
    const force    = (target - position) * alpha * 30; // spring force
    velocity       = velocity * (1 - alpha * 6) + force; // damped integration
    position      += velocity;

    result[i] = position;
  }

  return result;
}
