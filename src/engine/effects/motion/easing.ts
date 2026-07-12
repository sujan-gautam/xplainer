/**
 * easing.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Timing and procedural-motion utility functions.
 *
 * These helpers are *pure functions* — no side-effects, no DOM, no RAF.
 * They produce values that callers feed into their animation loops.
 * The only exception is `stagger` (calls a user callback) and `delay`
 * (returns a cancelable wrapper around setTimeout).
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Stagger ──────────────────────────────────────────────────────────────────

/**
 * Invoke `fn` for each item in `items`, offset by `delay` milliseconds per
 * index.  The returned array of cancel functions lets callers abort pending
 * invocations.
 *
 * @param items   Array of items to iterate.
 * @param delayMs Per-item delay in ms.
 * @param fn      `(item, index, timeOffset) => void`
 * @returns Array of cancel functions (one per item).
 *
 * @example
 * stagger(cards, 80, (card, i) => animateIn(card));
 */
export function stagger<T>(
  items: T[],
  delayMs: number,
  fn: (item: T, index: number, offset: number) => void,
): Array<() => void> {
  return items.map((item, i) => {
    const offset = i * delayMs;
    const id     = setTimeout(() => fn(item, i, offset), offset);
    return () => clearTimeout(id);
  });
}

// ─── Delay ────────────────────────────────────────────────────────────────────

/**
 * Schedule `fn` to run after `ms` milliseconds.
 * Returns a cancel function that prevents `fn` from running if called before
 * the timeout fires.
 *
 * @example
 * const cancel = delay(() => doSomething(), 500);
 * // Optionally: cancel();
 */
export function delay(fn: () => void, ms: number): () => void {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
}

// ─── Oscillate ────────────────────────────────────────────────────────────────

/**
 * Pure sinusoidal oscillation.
 *
 * @param frequency Cycles per second (Hz).
 * @param amplitude Peak displacement from zero.
 * @param t         Current time in *seconds*.
 * @returns Value in range `[-amplitude, +amplitude]`.
 *
 * @example
 * const y = oscillate(1.5, 20, elapsed / 1000);
 */
export function oscillate(frequency: number, amplitude: number, t: number): number {
  return amplitude * Math.sin(2 * Math.PI * frequency * t);
}

// ─── Pulse ────────────────────────────────────────────────────────────────────

/**
 * Smooth 0→1→0 pulse using a cosine curve, repeated at `speed` cycles/second.
 *
 * @param t     Current time in *seconds*.
 * @param speed Cycles per second. Default 1.
 * @returns Value in [0, 1].
 *
 * @example
 * const scale = 1 + 0.05 * pulse(elapsed / 1000, 2); // gentle pulsing scale
 */
export function pulse(t: number, speed: number = 1): number {
  return (1 - Math.cos(2 * Math.PI * speed * t)) * 0.5;
}

// ─── Ripple ───────────────────────────────────────────────────────────────────

/**
 * Simulates a water ripple at center `(cx, cy)`.
 * Returns a displacement value for a point `(px, py)` at time `t`.
 *
 * @param cx     Ripple center X.
 * @param cy     Ripple center Y.
 * @param px     Point X to evaluate.
 * @param py     Point Y to evaluate.
 * @param t      Current time in *seconds*.
 * @param speed  Wave propagation speed (pixels/second). Default 200.
 * @param decay  Spatial decay factor (higher → faster falloff). Default 0.01.
 * @returns Signed displacement value.
 *
 * @example
 * const disp = ripple(centerX, centerY, x, y, t, 150, 0.008);
 */
export function ripple(
  cx: number,
  cy: number,
  px: number,
  py: number,
  t: number,
  speed: number = 200,
  decay: number = 0.01,
): number {
  const dx       = px - cx;
  const dy       = py - cy;
  const dist     = Math.sqrt(dx * dx + dy * dy);
  const phase    = dist - speed * t;
  const envelope = Math.exp(-decay * dist);
  return envelope * Math.sin(2 * Math.PI * phase * 0.02);
}

// ─── Floating Motion ──────────────────────────────────────────────────────────

/**
 * Generates a gentle 2-D floating (bobbing) displacement.
 * Combines two independent sinusoids for a natural look.
 *
 * @param t         Current time in *seconds*.
 * @param amplitude Max displacement in each axis. Default 6.
 * @param frequency Base oscillation frequency (Hz). Default 0.4.
 * @returns `{ x, y }` displacement pair.
 *
 * @example
 * const { x, y } = floatingMotion(elapsed / 1000);
 * el.style.transform = `translate(${x}px, ${y}px)`;
 */
export function floatingMotion(
  t: number,
  amplitude: number = 6,
  frequency: number = 0.4,
): { x: number; y: number } {
  // Use slightly different frequencies per axis for a Lissajous-like float.
  const x = amplitude * Math.sin(2 * Math.PI * frequency * t);
  const y = amplitude * Math.sin(2 * Math.PI * (frequency * 1.3) * t + 0.8);
  return { x, y };
}

// ─── Swing Motion ─────────────────────────────────────────────────────────────

/**
 * Pendulum-like swing: decaying sinusoidal rotation.
 * Returns an angle in *degrees* suitable for CSS `rotate()`.
 *
 * @param t         Current time in *seconds* since swing started.
 * @param amplitude Peak swing angle in degrees. Default 30.
 * @returns Angle in degrees.
 *
 * @example
 * const angle = swingMotion(elapsed / 1000, 20);
 * el.style.transform = `rotate(${angle}deg)`;
 */
export function swingMotion(t: number, amplitude: number = 30): number {
  const naturalFreq = 1.2; // Hz — typical pendulum frequency
  const damping     = 0.5; // decay rate
  return amplitude * Math.exp(-damping * t) * Math.cos(2 * Math.PI * naturalFreq * t);
}
