/**
 * @file types.ts
 * @module engine/camera
 * @description Core type definitions for the Camera System (Phase 3).
 *
 * Covers camera state, keyframes, movement modes, subject descriptors,
 * and sequence step definitions used across all camera sub-modules.
 */

// ---------------------------------------------------------------------------
// Core State
// ---------------------------------------------------------------------------

/**
 * Complete snapshot of camera state. All numeric fields use world-space units
 * unless otherwise noted.
 */
export interface CameraState {
  /** Horizontal position in world units. */
  x: number;
  /** Vertical position in world units. */
  y: number;
  /** Depth position (positive = towards viewer). */
  z: number;

  /** Rotation around the X-axis in degrees (tilt up/down). */
  rotX: number;
  /** Rotation around the Y-axis in degrees (pan left/right). */
  rotY: number;
  /** Rotation around the Z-axis in degrees (roll). */
  rotZ: number;

  /** Vertical field of view in degrees. */
  fov: number;
  /** Zoom multiplier (1 = no zoom). */
  zoom: number;

  /** Horizontal focus anchor, 0-1 normalised (0 = left, 0.5 = centre, 1 = right). */
  focusX: number;
  /** Vertical focus anchor, 0-1 normalised (0 = top, 0.5 = centre, 1 = bottom). */
  focusY: number;

  /** Near depth-of-field plane (world units from camera). */
  near: number;
  /** Far depth-of-field plane (world units from camera). */
  far: number;
}

// ---------------------------------------------------------------------------
// Keyframes
// ---------------------------------------------------------------------------

/**
 * A CameraState at a specific point in time, optionally with an easing curve.
 */
export interface CameraKeyframe extends CameraState {
  /** Time in seconds from the start of the sequence. */
  time: number;
  /**
   * Named easing function for the transition *into* this keyframe.
   * Accepts any value accepted by the engine's easing registry
   * (e.g. 'easeInOut', 'linear', 'spring').
   */
  easing?: string;
}

// ---------------------------------------------------------------------------
// Movement Modes
// ---------------------------------------------------------------------------

/**
 * Enumeration of supported cinematic camera movement modes.
 *
 * | Mode          | Description                                        |
 * |---------------|----------------------------------------------------|
 * | pan           | Rotate horizontally on a fixed axis                |
 * | tilt          | Rotate vertically on a fixed axis                  |
 * | dolly         | Move the camera body towards/away from subject     |
 * | truck         | Slide laterally (left/right) keeping facing dir    |
 * | orbit         | Arc around a world-space pivot point               |
 * | zoom          | Adjust focal length without moving the body        |
 * | crane         | Sweep on a vertical arc (boom arm)                 |
 * | pedestal      | Straight vertical lift/lower                       |
 * | follow        | Continuously tracks a moving target               |
 * | firstperson   | Camera locked to a subject's POV                  |
 * | cinematic     | Scripted multi-move composition                   |
 * | shake         | Procedural trauma-based shake overlay              |
 */
export type CameraMode =
  | 'pan'
  | 'tilt'
  | 'dolly'
  | 'truck'
  | 'orbit'
  | 'zoom'
  | 'crane'
  | 'pedestal'
  | 'follow'
  | 'firstperson'
  | 'cinematic'
  | 'shake';

// ---------------------------------------------------------------------------
// Subject Descriptor
// ---------------------------------------------------------------------------

/**
 * An axis-aligned bounding box for a subject in world space.
 * Used by the FramingEngine to compute compositions.
 */
export interface SubjectBounds {
  /** Left edge in world units. */
  x: number;
  /** Top edge in world units. */
  y: number;
  /** Width in world units. */
  w: number;
  /** Height in world units. */
  h: number;
  /** Optional depth (Z) for 3-D framing calculations. */
  depth?: number;
}

/**
 * A subject with an optional importance weight (default 1).
 * Used by FramingEngine.dynamicFrame.
 */
export interface WeightedSubject extends SubjectBounds {
  /** Relative importance compared to other subjects (higher = more attention). */
  weight: number;
}

// ---------------------------------------------------------------------------
// Sequence Step
// ---------------------------------------------------------------------------

/**
 * A single instruction step in a CameraSequence.
 */
export interface CameraSequenceStep {
  /** The movement mode for this step. */
  mode: CameraMode;
  /** Duration of this step in seconds. */
  duration: number;
  /** Easing for this step. */
  easing?: string;
  /** Arbitrary move parameters (e.g. { dx: 200, factor: 1.5 }). */
  params: Record<string, number | string>;
}

/**
 * A named series of sequential camera moves.
 */
export interface CameraSequence {
  /** Human-readable name. */
  name: string;
  /** Ordered list of move steps. */
  steps: CameraSequenceStep[];
}

// ---------------------------------------------------------------------------
// Shake Configuration
// ---------------------------------------------------------------------------

/**
 * Configuration for a CameraShake preset.
 */
export interface ShakeConfig {
  /** Initial trauma (0-1). */
  trauma: number;
  /** Trauma decay rate per second. */
  decay: number;
  /** Maximum rotational offset in degrees. */
  maxAngle: number;
  /** Maximum positional offset in world units. */
  maxOffset: number;
  /** Noise frequency multiplier. */
  frequency: number;
}

// ---------------------------------------------------------------------------
// Focus Configuration
// ---------------------------------------------------------------------------

/**
 * Configuration snapshot for the FocusSystem.
 */
export interface FocusConfig {
  /** Current focal distance in world units. */
  focalDistance: number;
  /** Depth-of-field aperture: smaller = shallower depth. */
  aperture: number;
  /** Maximum CSS blur in pixels applied at extreme out-of-focus distances. */
  maxBlurPx: number;
}
