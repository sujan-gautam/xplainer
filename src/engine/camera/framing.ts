/**
 * @file framing.ts
 * @module engine/camera
 * @description Smart auto-framing engine for composing cinematic shots.
 *
 * The FramingEngine provides helpers that, given a set of subjects (bounding
 * boxes in world space), return a suggested `CameraState` that places those
 * subjects in compositionally pleasing positions on screen.
 *
 * All methods return a **new** CameraState; they never mutate an existing
 * Camera instance.  Pass the result to `camera.flyTo()` or `camera.snapTo()`.
 *
 * ### Composition rules implemented
 * - Rule of thirds (single subject)
 * - Center frame (multiple subjects — fits all in frame with padding)
 * - Two-shot (two subjects equally weighted)
 * - Dynamic frame (weighted attention model)
 * - Safe zone checking (broadcast-standard 90 % / 80 % safe areas)
 */

import { DEFAULT_CAMERA_STATE } from './camera';
import type { CameraState, SubjectBounds, WeightedSubject } from './types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Default viewport padding as a fraction of canvas dimension (5 %). */
const DEFAULT_PADDING = 0.05;

/**
 * Safe-area thresholds (fraction of canvas).
 * Broadcast: action-safe 90 %, title-safe 80 %.
 */
const SAFE_ACTION = 0.90;
const SAFE_TITLE  = 0.80;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Compute the axis-aligned bounding box that encloses all given subjects. */
function unionBounds(subjects: SubjectBounds[]): SubjectBounds {
  if (subjects.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of subjects) {
    minX = Math.min(minX, s.x);
    minY = Math.min(minY, s.y);
    maxX = Math.max(maxX, s.x + s.w);
    maxY = Math.max(maxY, s.y + s.h);
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** Return the centre point of a SubjectBounds. */
function boundsCenter(b: SubjectBounds): { cx: number; cy: number } {
  return { cx: b.x + b.w / 2, cy: b.y + b.h / 2 };
}

/**
 * Compute the zoom level required to fit `contentW x contentH` into
 * `canvasW x canvasH` with an optional padding fraction.
 */
function fitZoom(
  contentW: number,
  contentH: number,
  canvasW: number,
  canvasH: number,
  padding = DEFAULT_PADDING,
): number {
  if (contentW <= 0 || contentH <= 0) return 1;
  const usableW = canvasW * (1 - 2 * padding);
  const usableH = canvasH * (1 - 2 * padding);
  return Math.min(usableW / contentW, usableH / contentH);
}

// ---------------------------------------------------------------------------
// FramingEngine
// ---------------------------------------------------------------------------

/**
 * Stateless helper class for computing `CameraState` values from subject layout.
 */
export class FramingEngine {
  // -------------------------------------------------------------------------
  // Rule of thirds
  // -------------------------------------------------------------------------

  /**
   * Position a single subject on one of the four rule-of-thirds intersection
   * points.  By default, the subject is placed on the left-centre intersection
   * (suitable for a subject facing right).
   *
   * @param objectX   Subject centre X in world units.
   * @param objectY   Subject centre Y in world units.
   * @param canvasW   Canvas width in pixels.
   * @param canvasH   Canvas height in pixels.
   * @param quadrant  Which third-intersection to use:
   *                  0 = top-left, 1 = top-right,
   *                  2 = bottom-left, 3 = bottom-right (default 2).
   */
  ruleOfThirds(
    objectX: number,
    objectY: number,
    canvasW: number,
    canvasH: number,
    quadrant: 0 | 1 | 2 | 3 = 2,
  ): CameraState {
    // The four intersections in normalised [0,1] space.
    const intersections: [number, number][] = [
      [1 / 3, 1 / 3], // top-left
      [2 / 3, 1 / 3], // top-right
      [1 / 3, 2 / 3], // bottom-left
      [2 / 3, 2 / 3], // bottom-right
    ];
    const [nx, ny] = intersections[quadrant];

    // Translate so the object lands on the chosen intersection.
    const targetScreenX = canvasW * nx;
    const targetScreenY = canvasH * ny;

    // Camera X/Y is the world position that appears at the canvas centre.
    // Offset = object position - target position relative to canvas centre.
    const camX = objectX - (targetScreenX - canvasW / 2);
    const camY = objectY - (targetScreenY - canvasH / 2);

    return {
      ...DEFAULT_CAMERA_STATE,
      x: camX,
      y: camY,
      focusX: nx,
      focusY: ny,
    };
  }

  // -------------------------------------------------------------------------
  // Center frame
  // -------------------------------------------------------------------------

  /**
   * Frame all given objects so they all fit within the canvas with padding.
   * The camera is centred on the union bounding box and zoomed to fit.
   *
   * @param objects  Array of subject bounds in world units.
   * @param canvasW  Canvas width.
   * @param canvasH  Canvas height.
   * @param padding  Padding fraction (default 0.05 = 5 %).
   */
  centerFrame(
    objects: SubjectBounds[],
    canvasW: number,
    canvasH: number,
    padding = DEFAULT_PADDING,
  ): CameraState {
    const union      = unionBounds(objects);
    const { cx, cy } = boundsCenter(union);
    const zoom       = fitZoom(union.w, union.h, canvasW, canvasH, padding);

    return {
      ...DEFAULT_CAMERA_STATE,
      x: cx - canvasW / 2 / zoom,
      y: cy - canvasH / 2 / zoom,
      zoom,
      focusX: 0.5,
      focusY: 0.5,
    };
  }

  // -------------------------------------------------------------------------
  // Two-shot
  // -------------------------------------------------------------------------

  /**
   * Frame two subjects side-by-side within the canvas.
   *
   * The camera sits between them and zooms to keep both in frame, with each
   * subject placed at approximately 1/3 and 2/3 of the horizontal axis.
   *
   * @param a  First subject bounds.
   * @param b  Second subject bounds.
   * @param canvasW  Canvas width.
   * @param canvasH  Canvas height.
   */
  twoShotFrame(
    a: SubjectBounds,
    b: SubjectBounds,
    canvasW: number,
    canvasH: number,
  ): CameraState {
    const union      = unionBounds([a, b]);
    const { cx, cy } = boundsCenter(union);
    const zoom       = fitZoom(union.w, union.h, canvasW, canvasH, 0.12);

    // FocusX weighted midpoint.
    const { cx: acx } = boundsCenter(a);
    const { cx: bcx } = boundsCenter(b);
    const midX = (acx + bcx) / 2;
    const focusX = canvasW > 0
      ? 0.5 + (midX - cx) / (canvasW / zoom)
      : 0.5;

    return {
      ...DEFAULT_CAMERA_STATE,
      x:      cx - (canvasW / 2) / zoom,
      y:      cy - (canvasH / 2) / zoom,
      zoom,
      focusX: Math.max(0, Math.min(1, focusX)),
      focusY: 0.5,
    };
  }

  // -------------------------------------------------------------------------
  // Dynamic frame
  // -------------------------------------------------------------------------

  /**
   * Compute a weighted centre of attention and frame accordingly.
   *
   * Subjects with higher `.weight` pull the camera composition toward them.
   * The zoom level is chosen to include all subjects.
   *
   * @param objects   Subjects with optional weights (default weight 1).
   * @param canvasW   Canvas width.
   * @param canvasH   Canvas height.
   */
  dynamicFrame(
    objects: WeightedSubject[],
    canvasW: number,
    canvasH: number,
  ): CameraState {
    if (objects.length === 0) return { ...DEFAULT_CAMERA_STATE };

    // Weighted centroid.
    let totalWeight = 0;
    let wx = 0;
    let wy = 0;
    for (const obj of objects) {
      const w = obj.weight ?? 1;
      const { cx, cy } = boundsCenter(obj);
      wx += cx * w;
      wy += cy * w;
      totalWeight += w;
    }
    const focusCx = totalWeight > 0 ? wx / totalWeight : 0;
    const focusCy = totalWeight > 0 ? wy / totalWeight : 0;

    // Zoom to fit all.
    const union = unionBounds(objects);
    const zoom  = fitZoom(union.w, union.h, canvasW, canvasH, DEFAULT_PADDING);

    // FocusX / focusY: where the weighted centroid lands on-screen [0,1].
    const { cx: ux, cy: uy } = boundsCenter(union);
    const screenW = canvasW / zoom;
    const screenH = canvasH / zoom;

    const focusX = 0.5 + (focusCx - ux) / screenW;
    const focusY = 0.5 + (focusCy - uy) / screenH;

    return {
      ...DEFAULT_CAMERA_STATE,
      x:      ux - screenW / 2,
      y:      uy - screenH / 2,
      zoom,
      focusX: Math.max(0, Math.min(1, focusX)),
      focusY: Math.max(0, Math.min(1, focusY)),
    };
  }

  // -------------------------------------------------------------------------
  // Safe zone
  // -------------------------------------------------------------------------

  /**
   * Check whether all given subjects fall within the broadcast safe zone.
   *
   * Returns `true` if all subjects are within the **action-safe** area (90 %).
   * Optionally checks **title-safe** (80 %) when `strict` is true.
   *
   * @param state    Current camera state.
   * @param canvasW  Canvas width in pixels.
   * @param canvasH  Canvas height in pixels.
   * @param subjects Subjects to test (in world units).
   * @param strict   If true, tests against the stricter title-safe zone.
   */
  safeZone(
    state: CameraState,
    canvasW: number,
    canvasH: number,
    subjects: SubjectBounds[],
    strict = false,
  ): boolean {
    const threshold = strict ? SAFE_TITLE : SAFE_ACTION;
    const safeW     = canvasW * threshold;
    const safeH     = canvasH * threshold;
    const marginX   = (canvasW - safeW) / 2;
    const marginY   = (canvasH - safeH) / 2;

    for (const subject of subjects) {
      // Transform subject bounds to screen space.
      const screenX = (subject.x - state.x) * state.zoom;
      const screenY = (subject.y - state.y) * state.zoom;
      const screenW = subject.w * state.zoom;
      const screenH = subject.h * state.zoom;

      if (
        screenX < marginX ||
        screenY < marginY ||
        screenX + screenW > canvasW - marginX ||
        screenY + screenH > canvasH - marginY
      ) {
        return false;
      }
    }
    return true;
  }

  // -------------------------------------------------------------------------
  // Leading room
  // -------------------------------------------------------------------------

  /**
   * Add "leading room" — extra space in the direction a subject is facing /
   * moving — by shifting the camera's focus anchor.
   *
   * @param state       Base camera state to modify.
   * @param directionX  Normalised direction vector X (-1 = left, 1 = right).
   * @param directionY  Normalised direction vector Y (-1 = up,   1 = down).
   * @param amount      Fraction of screen to add as leading room (default 0.1).
   */
  addLeadingRoom(
    state: CameraState,
    directionX: number,
    directionY: number,
    amount = 0.1,
  ): CameraState {
    return {
      ...state,
      focusX: Math.max(0, Math.min(1, state.focusX + directionX * amount)),
      focusY: Math.max(0, Math.min(1, state.focusY + directionY * amount)),
    };
  }
}
