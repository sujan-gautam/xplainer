/**
 * @file camera.ts
 * @module engine/camera
 * @description Main Camera class implementing all cinematic movement primitives.
 *
 * The Camera owns a `CameraState` and drives every field through a dedicated
 * `SpringSolver` so that all transitions—regardless of how they are triggered—
 * are physically smooth and interruptible.
 *
 * ### Coordinate system
 * - X: right is positive
 * - Y: down is positive  (matches canvas/DOM)
 * - Z: into the screen is positive (viewer is at negative Z)
 * - Angles: degrees, right-hand rule
 *
 * ### Usage
 * ```ts
 * const cam = new Camera();
 * cam.pan(200, 1.2, 'easeInOut');
 * cam.zoom(1.5, 0.8);
 *
 * // in RAF loop:
 * cam.update(dt);
 * element.style.transform = cam.getTransformCSS();
 * ```
 */

import { SpringSolver, SpringBank } from '../core/spring';
import type { CameraState } from './types';

// ---------------------------------------------------------------------------
// Spring configuration presets
// ---------------------------------------------------------------------------

/** Snappy spring for quick UI responses. */
const SPRING_SNAPPY  = { stiffness: 300, damping: 30, mass: 1 };
/** Smooth spring for cinematic camera moves. */
const SPRING_SMOOTH  = { stiffness: 120, damping: 22, mass: 1 };
/** Heavy spring for zoom/dolly (more inertia). */
const SPRING_HEAVY   = { stiffness:  80, damping: 18, mass: 1.4 };

// ---------------------------------------------------------------------------
// Easing functions (used for instant-set with duration = 0 fallback)
// ---------------------------------------------------------------------------

type EasingFn = (t: number) => number;

const EASINGS: Record<string, EasingFn> = {
  linear:      t => t,
  easeIn:      t => t * t,
  easeOut:     t => t * (2 - t),
  easeInOut:   t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  easeInCubic: t => t * t * t,
  easeOutCubic:t => (--t) * t * t + 1,
  easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  spring:      t => 1 - Math.cos(t * Math.PI * 2.5) * Math.exp(-t * 5),
};

function getEasing(name?: string): EasingFn {
  return (name && EASINGS[name]) ? EASINGS[name] : EASINGS.easeInOut;
}

// ---------------------------------------------------------------------------
// Default state
// ---------------------------------------------------------------------------

export const DEFAULT_CAMERA_STATE: CameraState = {
  x: 0, y: 0, z: 0,
  rotX: 0, rotY: 0, rotZ: 0,
  fov: 60,
  zoom: 1,
  focusX: 0.5, focusY: 0.5,
  near: 0.1, far: 1000,
};

// ---------------------------------------------------------------------------
// Scheduled tween (for non-spring duration-based moves)
// ---------------------------------------------------------------------------

interface Tween {
  /** Spring bank keys being driven. */
  keys: (keyof CameraState)[];
  /** Start values. */
  from: Partial<CameraState>;
  /** End values. */
  to: Partial<CameraState>;
  /** Total tween duration (s). */
  duration: number;
  /** Elapsed time (s). */
  elapsed: number;
  /** Easing function. */
  easing: EasingFn;
}

// ---------------------------------------------------------------------------
// Camera class
// ---------------------------------------------------------------------------

/**
 * Full-featured 2-D/3-D camera for the animation engine.
 *
 * All movement methods accept an optional `duration` and `easing` parameter.
 * When duration is 0 (or omitted), the camera snaps instantly. When a duration
 * is supplied, a spring-driven animation smoothly carries the camera to the
 * new state.
 */
export class Camera {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  private _state: CameraState;
  private _bank: SpringBank<Record<string, number>>;
  private _tweens: Tween[] = [];

  /** Snapshot of the rendered state (after springs are applied). */
  get state(): Readonly<CameraState> {
    return { ...this._state };
  }

  // -------------------------------------------------------------------------
  // Constructor
  // -------------------------------------------------------------------------

  constructor(initial: Partial<CameraState> = {}) {
    this._state = { ...DEFAULT_CAMERA_STATE, ...initial };

    // Each CameraState field gets its own spring.
    this._bank = new SpringBank<Record<string, number>>(
      this._stateToRecord(this._state),
      SPRING_SMOOTH,
    );

    // Override per-group spring configs for appropriate feel.
    (['x','y','z'] as const).forEach(k => {
      this._bank.get(k)?.configure(SPRING_SMOOTH);
    });
    (['zoom'] as const).forEach(k => {
      this._bank.get(k)?.configure(SPRING_HEAVY);
    });
    (['rotX','rotY','rotZ'] as const).forEach(k => {
      this._bank.get(k)?.configure(SPRING_SNAPPY);
    });
  }

  // -------------------------------------------------------------------------
  // Movement primitives
  // -------------------------------------------------------------------------

  /**
   * Pan — rotate horizontally (rotY) by `dDeg` degrees.
   *
   * @param dDeg     Delta in degrees (positive = pan right).
   * @param duration Optional spring duration hint in seconds.
   * @param easing   Easing name (unused for spring, kept for API parity).
   */
  pan(dDeg: number, duration?: number, easing?: string): this {
    const target = this._state.rotY + dDeg;
    return this._animateField('rotY', target, duration, easing);
  }

  /**
   * Tilt — rotate vertically (rotX) by `dDeg` degrees.
   *
   * @param dDeg     Delta in degrees (positive = tilt down).
   * @param duration Optional spring duration hint in seconds.
   */
  tilt(dDeg: number, duration?: number, easing?: string): this {
    const target = this._state.rotX + dDeg;
    return this._animateField('rotX', target, duration, easing);
  }

  /**
   * Dolly — move camera along its Z axis (towards/away from subject).
   *
   * @param dz       Delta in world units (positive = move toward screen).
   * @param duration Optional duration in seconds.
   */
  dolly(dz: number, duration?: number, easing?: string): this {
    const target = this._state.z + dz;
    return this._animateField('z', target, duration, easing);
  }

  /**
   * Truck — slide laterally (X axis) without rotating.
   *
   * @param dx       Delta in world units (positive = slide right).
   * @param duration Optional duration in seconds.
   */
  truck(dx: number, duration?: number, easing?: string): this {
    const target = this._state.x + dx;
    return this._animateField('x', target, duration, easing);
  }

  /**
   * Orbit — arc the camera around a pivot point `(centerX, centerY)`.
   *
   * The camera's position is updated to maintain a constant radius from the
   * pivot, and rotY is updated so the camera always faces the pivot.
   *
   * @param centerX   Pivot X in world units.
   * @param centerY   Pivot Y in world units.
   * @param angleDeg  Angle to add to current orbit angle (degrees).
   * @param duration  Optional duration in seconds.
   */
  orbit(
    centerX: number,
    centerY: number,
    angleDeg: number,
    duration?: number,
    easing?: string,
  ): this {
    const dx       = this._state.x - centerX;
    const dy       = this._state.y - centerY;
    const radius   = Math.sqrt(dx * dx + dy * dy);
    const curAngle = Math.atan2(dy, dx); // radians
    const newAngle = curAngle + (angleDeg * Math.PI) / 180;

    const targetX    = centerX + radius * Math.cos(newAngle);
    const targetY    = centerY + radius * Math.sin(newAngle);
    const targetRotY = this._state.rotY + angleDeg;

    return this._animateFields(
      { x: targetX, y: targetY, rotY: targetRotY },
      duration,
      easing,
    );
  }

  /**
   * Zoom — multiply the zoom factor.
   *
   * @param factor   Zoom multiplier relative to CURRENT zoom (e.g. 1.5 = 50% in).
   * @param duration Optional duration in seconds.
   */
  zoom(factor: number, duration?: number, easing?: string): this {
    const target = this._state.zoom * factor;
    return this._animateField('zoom', target, duration, easing);
  }

  /**
   * Crane — sweep the camera in a vertical arc (Y + rotX together).
   * Simulates a physical crane/boom arm by combining vertical displacement
   * with a compensating tilt.
   *
   * @param dy       Vertical delta in world units (positive = up).
   * @param duration Optional duration in seconds.
   */
  crane(dy: number, duration?: number, easing?: string): this {
    // Compensating tilt: for every unit moved, tilt slightly.
    const tiltCompensation = -(dy * 0.05);
    return this._animateFields(
      { y: this._state.y - dy, rotX: this._state.rotX + tiltCompensation },
      duration,
      easing,
    );
  }

  /**
   * Pedestal — straight vertical lift without rotation.
   *
   * @param dy       Delta in world units (positive = up).
   * @param duration Optional duration in seconds.
   */
  pedestal(dy: number, duration?: number, easing?: string): this {
    const target = this._state.y - dy; // Negative Y = up in canvas space.
    return this._animateField('y', target, duration, easing);
  }

  /**
   * FlyTo — animate to an arbitrary partial CameraState.
   *
   * This is the most general movement method; all other primitives delegate
   * to `_animateFields` which uses the same mechanism.
   *
   * @param target   Partial state to animate towards.
   * @param duration Duration in seconds.
   * @param easing   Optional easing name.
   */
  flyTo(
    target: Partial<CameraState>,
    duration: number,
    easing?: string,
  ): this {
    return this._animateFields(target, duration, easing);
  }

  // -------------------------------------------------------------------------
  // CSS Output
  // -------------------------------------------------------------------------

  /**
   * Returns a CSS `transform` string that applies the current camera state
   * to a 2-D canvas container element.
   *
   * Applies: translate → scale (zoom) → rotateZ → perspective.
   *
   * @example
   * ```ts
   * el.style.transform = camera.getTransformCSS();
   * ```
   */
  getTransformCSS(): string {
    const s = this._state;
    const translateX = -s.x;
    const translateY = -s.y;
    const scale      = s.zoom;
    const rotate     = s.rotZ;

    // Perspective approximated from FOV.
    const perspPx = Math.round(1000 / Math.tan((s.fov * Math.PI) / 360));

    return [
      `perspective(${perspPx}px)`,
      `translate3d(${translateX}px, ${translateY}px, ${s.z}px)`,
      `rotateX(${s.rotX}deg)`,
      `rotateY(${s.rotY}deg)`,
      `rotateZ(${rotate}deg)`,
      `scale(${scale})`,
    ].join(' ');
  }

  /**
   * Returns a record of CSS custom properties (variables) representing the
   * current camera state.  Useful for driving CSS animations directly.
   *
   * @example
   * ```ts
   * const vars = camera.getCSSVars();
   * Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
   * ```
   */
  getCSSVars(): Record<string, string> {
    const s = this._state;
    const perspPx = Math.round(1000 / Math.tan((s.fov * Math.PI) / 360));
    return {
      '--cam-x':        `${s.x}px`,
      '--cam-y':        `${s.y}px`,
      '--cam-z':        `${s.z}px`,
      '--cam-rot-x':    `${s.rotX}deg`,
      '--cam-rot-y':    `${s.rotY}deg`,
      '--cam-rot-z':    `${s.rotZ}deg`,
      '--cam-fov':      `${s.fov}deg`,
      '--cam-zoom':     `${s.zoom}`,
      '--cam-focus-x':  `${s.focusX * 100}%`,
      '--cam-focus-y':  `${s.focusY * 100}%`,
      '--cam-near':     `${s.near}`,
      '--cam-far':      `${s.far}`,
      '--cam-persp':    `${perspPx}px`,
      '--cam-transform': this.getTransformCSS(),
    };
  }

  // -------------------------------------------------------------------------
  // Update loop
  // -------------------------------------------------------------------------

  /**
   * Advance the camera by `dt` seconds.  Call this once per animation frame.
   *
   * @param dt Delta time in seconds (typically `16.67 / 1000` at 60 fps).
   */
  update(dt: number): void {
    // 1. Process any active tween overrides.
    this._processTweens(dt);

    // 2. Advance spring bank.
    this._bank.update(dt);

    // 3. Write spring values back into _state.
    const vals = this._bank.values;
    (Object.keys(this._state) as (keyof CameraState)[]).forEach(k => {
      (this._state as Record<string, number>)[k] = vals[k as string] ?? (this._state as Record<string, number>)[k];
    });
  }

  // -------------------------------------------------------------------------
  // State management
  // -------------------------------------------------------------------------

  /** Snap instantly to a given state without any animation. */
  snapTo(state: Partial<CameraState>): this {
    Object.assign(this._state, state);
    const record = this._stateToRecord(this._state);
    this._bank.setTargets(record);
    this._bank.snapAll();
    return this;
  }

  /** Reset to the default camera state. */
  reset(duration?: number, easing?: string): this {
    return this._animateFields(DEFAULT_CAMERA_STATE, duration, easing);
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  private _animateField(
    key: keyof CameraState,
    target: number,
    duration?: number,
    _easing?: string,
  ): this {
    return this._animateFields({ [key]: target } as Partial<CameraState>, duration, _easing);
  }

  private _animateFields(
    target: Partial<CameraState>,
    duration?: number,
    easing?: string,
  ): this {
    if (!duration || duration <= 0) {
      // Instant: snap springs to target immediately.
      const updates: Record<string, number> = {};
      for (const [k, v] of Object.entries(target)) {
        if (v !== undefined) updates[k] = v as number;
      }
      this._bank.setTargets(updates);
      // Optionally snap for truly instant changes.
      for (const key of Object.keys(updates)) {
        const spring = this._bank.get(key as keyof CameraState);
        if (spring) {
          spring.setTarget(updates[key]);
        }
      }
    } else {
      // Build a tween that drives spring targets over the duration.
      const from: Partial<CameraState> = {};
      const keys = Object.keys(target) as (keyof CameraState)[];
      for (const k of keys) {
        (from as Record<string, number>)[k as string] = (this._state as Record<string, number>)[k as string];
      }
      this._tweens.push({
        keys,
        from,
        to: target,
        duration,
        elapsed: 0,
        easing: getEasing(easing),
      });
    }
    return this;
  }

  private _processTweens(dt: number): void {
    const completed: number[] = [];

    for (let i = 0; i < this._tweens.length; i++) {
      const tween = this._tweens[i];
      tween.elapsed = Math.min(tween.elapsed + dt, tween.duration);
      const t = tween.easing(tween.elapsed / tween.duration);

      const updates: Record<string, number> = {};
      for (const key of tween.keys) {
        const from = (tween.from as Record<string, number>)[key as string] ?? 0;
        const to   = (tween.to   as Record<string, number>)[key as string] ?? 0;
        updates[key as string] = from + (to - from) * t;
      }
      this._bank.setTargets(updates);
      // Drive the springs toward the interpolated value every frame.
      for (const [k, v] of Object.entries(updates)) {
        this._bank.get(k as keyof CameraState)?.setTarget(v);
      }

      if (tween.elapsed >= tween.duration) {
        completed.push(i);
      }
    }

    // Remove completed tweens (reverse order to preserve indices).
    for (let i = completed.length - 1; i >= 0; i--) {
      this._tweens.splice(completed[i], 1);
    }
  }

  private _stateToRecord(state: CameraState): Record<string, number> {
    return {
      x: state.x, y: state.y, z: state.z,
      rotX: state.rotX, rotY: state.rotY, rotZ: state.rotZ,
      fov: state.fov, zoom: state.zoom,
      focusX: state.focusX, focusY: state.focusY,
      near: state.near, far: state.far,
    };
  }
}
