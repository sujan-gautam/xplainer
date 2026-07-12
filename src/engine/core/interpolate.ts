/**
 * interpolate.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Value interpolation utilities.
 *
 * Provides typed interpolators for numbers, colors, 2-D points,
 * polyline paths, CSS transform matrices, and general range mapping.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Types ────────────────────────────────────────────────────────────────────

/** A 2-D point. */
export interface Point {
  x: number;
  y: number;
}

/**
 * A 6-element CSS 2-D transform matrix: [a, b, c, d, tx, ty].
 * Corresponds to matrix(a, b, c, d, tx, ty).
 */
export type Matrix2D = [number, number, number, number, number, number];

// ─── Primitives ───────────────────────────────────────────────────────────────

/**
 * Clamp `value` to [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Linear interpolation between two numbers.
 *
 * @param a  Start value.
 * @param b  End value.
 * @param t  Interpolant ∈ [0, 1].
 * @returns  Value at position t between a and b.
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Re-map `value` from [inMin, inMax] to [outMin, outMax].
 * The value is NOT clamped — pass it through clamp() if needed.
 *
 * @example
 *   mapRange(0.5, 0, 1, 0, 100) // → 50
 *   mapRange(150, 100, 200, 0, 1) // → 0.5
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  if (inMax === inMin) return outMin; // avoid division by zero
  const t = (value - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

// ─── Color ────────────────────────────────────────────────────────────────────

/**
 * Parse a hex color string (#RGB, #RRGGBB, #RRGGBBAA) into [r, g, b, a] (0-255).
 * Throws if the string is not a recognised hex color.
 */
function parseHex(hex: string): [number, number, number, number] {
  const h = hex.replace('#', '');

  if (h.length === 3) {
    const r = parseInt(h[0] + h[0], 16);
    const g = parseInt(h[1] + h[1], 16);
    const b = parseInt(h[2] + h[2], 16);
    return [r, g, b, 255];
  }
  if (h.length === 6) {
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return [r, g, b, 255];
  }
  if (h.length === 8) {
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    const a = parseInt(h.substring(6, 8), 16);
    return [r, g, b, a];
  }

  throw new Error(`[interpolate] Invalid hex color: "${hex}"`);
}

/**
 * Convert [r, g, b, a] (0-255) to a hex color string.
 * Returns #RRGGBB when alpha is 255, otherwise #RRGGBBAA.
 */
function toHex(r: number, g: number, b: number, a: number): string {
  const hex = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
  const base = `#${hex(r)}${hex(g)}${hex(b)}`;
  return a === 255 ? base : base + hex(a);
}

/**
 * Linearly interpolate between two hex colors.
 *
 * Supports #RGB, #RRGGBB, and #RRGGBBAA formats.
 * The output format includes an alpha channel only when either input has one
 * (i.e., when the alpha is not fully opaque after interpolation).
 *
 * @param a  Start color as a hex string.
 * @param b  End color as a hex string.
 * @param t  Interpolant ∈ [0, 1].
 * @returns  Interpolated hex color string.
 *
 * @example
 *   lerpColor('#000000', '#ffffff', 0.5) // → '#808080'
 */
export function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1, a1] = parseHex(a);
  const [r2, g2, b2, a2] = parseHex(b);

  const r = lerp(r1, r2, t);
  const g = lerp(g1, g2, t);
  const bl = lerp(b1, b2, t);
  const al = lerp(a1, a2, t);

  return toHex(r, g, bl, al);
}

// ─── Point ────────────────────────────────────────────────────────────────────

/**
 * Linearly interpolate between two 2-D points.
 *
 * @param a  Start point.
 * @param b  End point.
 * @param t  Interpolant ∈ [0, 1].
 * @returns  Interpolated {x, y} point.
 */
export function lerpPoint(a: Point, b: Point, t: number): Point {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
  };
}

// ─── Path ─────────────────────────────────────────────────────────────────────

/**
 * Compute the cumulative arc-lengths along a polyline.
 * Returns an array of the same length as `points`, starting at 0.
 */
function computeArcLengths(points: Point[]): number[] {
  const lengths: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    lengths.push(lengths[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  return lengths;
}

/**
 * Return the interpolated point that lies at fractional distance `t` along
 * a polyline defined by an ordered array of control points.
 *
 * Interpolation is arc-length parameterised so t=0.5 means the geometric
 * midpoint of the total path length, not the midpoint of the index array.
 *
 * @param points  Array of at least 2 control points.
 * @param t       Interpolant ∈ [0, 1].
 * @returns       Interpolated {x, y} point.
 */
export function lerpPath(points: Point[], t: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return { ...points[0] };
  if (t <= 0) return { ...points[0] };
  if (t >= 1) return { ...points[points.length - 1] };

  const lengths = computeArcLengths(points);
  const totalLength = lengths[lengths.length - 1];
  const target = t * totalLength;

  // Binary search for the segment containing `target`.
  let lo = 0;
  let hi = lengths.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid] < target) lo = mid;
    else hi = mid;
  }

  const segmentLength = lengths[hi] - lengths[lo];
  const segmentT =
    segmentLength < 1e-10 ? 0 : (target - lengths[lo]) / segmentLength;

  return lerpPoint(points[lo], points[hi], segmentT);
}

// ─── Matrix ───────────────────────────────────────────────────────────────────

/** Identity matrix: matrix(1, 0, 0, 1, 0, 0) */
export const IDENTITY_MATRIX: Matrix2D = [1, 0, 0, 1, 0, 0];

/**
 * Linearly interpolate between two CSS 2-D transform matrices.
 *
 * Each matrix is [a, b, c, d, tx, ty] matching the CSS matrix() function.
 * Note: this is component-wise lerp, which is valid for small rotations.
 * For robust rotation blending use a quaternion-based solver instead.
 *
 * @param a  Start matrix.
 * @param b  End matrix.
 * @param t  Interpolant ∈ [0, 1].
 * @returns  Interpolated matrix.
 */
export function lerpMatrix(a: Matrix2D, b: Matrix2D, t: number): Matrix2D {
  return [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
    lerp(a[3], b[3], t),
    lerp(a[4], b[4], t),
    lerp(a[5], b[5], t),
  ];
}

/**
 * Serialise a Matrix2D to a CSS `matrix(...)` string.
 *
 * @example
 *   matrixToCSS(IDENTITY_MATRIX) // → 'matrix(1, 0, 0, 1, 0, 0)'
 */
export function matrixToCSS(m: Matrix2D): string {
  return `matrix(${m[0]}, ${m[1]}, ${m[2]}, ${m[3]}, ${m[4]}, ${m[5]})`;
}

/**
 * Parse a CSS `matrix(a, b, c, d, tx, ty)` string into a Matrix2D.
 * Returns the identity matrix if parsing fails.
 */
export function cssToMatrix(css: string): Matrix2D {
  const match = css.match(/matrix\(([^)]+)\)/);
  if (!match) return [...IDENTITY_MATRIX];
  const parts = match[1].split(',').map(Number);
  if (parts.length !== 6 || parts.some(isNaN)) return [...IDENTITY_MATRIX];
  return parts as unknown as Matrix2D;
}
