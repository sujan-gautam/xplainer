/**
 * timeline.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Keyframe timeline engine.
 *
 * Provides a `Timeline` class that manages multiple animation tracks, each
 * holding an ordered sequence of keyframes. Tracks are grouped into named
 * layers.  The timeline integrates with the global ticker and exposes a clean
 * subscribe/callback API for driving DOM, Canvas, or WebGL updates.
 *
 * Architecture:
 *   Timeline
 *   └── Layer[]
 *       └── Track[]
 *           └── Keyframe[]  { time, value, easing? }
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { EasingFn } from './easings';
import { linear } from './easings';
import { lerp }   from './interpolate';

// ─── Types ────────────────────────────────────────────────────────────────────

/** A single keyframe on a track. */
export interface Keyframe {
  /** Time in seconds at which this keyframe's value is reached. */
  time: number;
  /** The numeric value at this keyframe. */
  value: number;
  /**
   * Easing function applied between the PREVIOUS keyframe and this one.
   * Defaults to linear if omitted.
   */
  easing?: EasingFn;
}

/** An animation track: a named sequence of keyframes. */
export interface Track {
  /** Unique identifier for this track (used as the key in onUpdate values). */
  id: string;
  /** Ordered keyframes. Will be sorted by `time` automatically. */
  keyframes: Keyframe[];
}

/** A named group of tracks. */
export interface Layer {
  /** Unique identifier for this layer. */
  id: string;
  /** Tracks contained within this layer. */
  tracks: Track[];
}

/** Callback signature for the onUpdate listener. */
export type TimelineUpdateFn = (
  /** Map of track-id → current interpolated value for this frame. */
  values: Record<string, number>,
  /** Current playback time in seconds. */
  currentTime: number,
) => void;

/** Playback state enum. */
export type PlayState = 'idle' | 'playing' | 'paused';

// ─── Timeline class ───────────────────────────────────────────────────────────

/**
 * Keyframe timeline engine.
 *
 * @example
 * ```ts
 * const tl = new Timeline();
 * tl.addTrack('opacity', [
 *   { time: 0, value: 0 },
 *   { time: 1, value: 1, easing: easeOutCubic },
 * ]);
 * tl.onUpdate((values) => {
 *   el.style.opacity = String(values.opacity);
 * });
 * tl.play();
 * ```
 */
export class Timeline {
  // ── Layers & tracks ────────────────────────────────────────────────────────
  private _layers: Layer[] = [];
  /** Flat lookup: trackId → Track */
  private _trackMap: Map<string, Track> = new Map();

  // ── Playback state ─────────────────────────────────────────────────────────
  private _state: PlayState = 'idle';
  private _currentTime = 0;
  private _speed = 1;
  private _loop = false;

  // ── Computed duration ──────────────────────────────────────────────────────
  private _duration = 0;

  // ── RAF handle ─────────────────────────────────────────────────────────────
  private _rafId = 0;
  private _lastTimestamp = 0;

  // ── Listeners ──────────────────────────────────────────────────────────────
  private _updateListeners: TimelineUpdateFn[] = [];
  private _completeListeners: Array<() => void> = [];

  // ── Constructor ────────────────────────────────────────────────────────────

  constructor(options: { loop?: boolean; speed?: number } = {}) {
    this._loop  = options.loop  ?? false;
    this._speed = options.speed ?? 1;
  }

  // ── Public configuration API ───────────────────────────────────────────────

  /**
   * Add an animation track to the default "root" layer.
   *
   * @param id         Unique track identifier.
   * @param keyframes  Unsorted keyframes; will be sorted by time automatically.
   */
  addTrack(id: string, keyframes: Keyframe[]): this {
    const sorted = [...keyframes].sort((a, b) => a.time - b.time);
    const track: Track = { id, keyframes: sorted };

    // Ensure the root layer exists.
    let root = this._layers.find((l) => l.id === '__root__');
    if (!root) {
      root = { id: '__root__', tracks: [] };
      this._layers.unshift(root);
    }

    // Replace existing track with same id.
    root.tracks = root.tracks.filter((t) => t.id !== id);
    root.tracks.push(track);
    this._trackMap.set(id, track);
    this._recalcDuration();
    return this;
  }

  /**
   * Add a named layer containing one or more tracks.
   * Useful for logically grouping (e.g. "background", "foreground").
   *
   * @param id      Unique layer identifier.
   * @param tracks  Array of track definitions.
   */
  addLayer(id: string, tracks: Track[]): this {
    // Remove any existing layer with the same id.
    this._layers = this._layers.filter((l) => l.id !== id);
    const sortedTracks = tracks.map((t) => ({
      ...t,
      keyframes: [...t.keyframes].sort((a, b) => a.time - b.time),
    }));
    this._layers.push({ id, tracks: sortedTracks });
    for (const t of sortedTracks) {
      this._trackMap.set(t.id, t);
    }
    this._recalcDuration();
    return this;
  }

  /**
   * Remove a track by id. Searches all layers.
   */
  removeTrack(id: string): this {
    this._trackMap.delete(id);
    for (const layer of this._layers) {
      layer.tracks = layer.tracks.filter((t) => t.id !== id);
    }
    this._recalcDuration();
    return this;
  }

  /**
   * Remove a layer and all its tracks by layer id.
   */
  removeLayer(id: string): this {
    const layer = this._layers.find((l) => l.id === id);
    if (layer) {
      for (const t of layer.tracks) this._trackMap.delete(t.id);
    }
    this._layers = this._layers.filter((l) => l.id !== id);
    this._recalcDuration();
    return this;
  }

  // ── Playback API ───────────────────────────────────────────────────────────

  /** Start playback from the current time. Resumes if paused. */
  play(): this {
    if (this._state === 'playing') return this;
    if (this._state === 'idle') {
      this._currentTime = 0;
    }
    this._state = 'playing';
    this._lastTimestamp = performance.now();
    this._tick();
    return this;
  }

  /** Pause playback. Maintains current time. */
  pause(): this {
    if (this._state !== 'playing') return this;
    this._state = 'paused';
    cancelAnimationFrame(this._rafId);
    return this;
  }

  /**
   * Stop playback and reset the current time to 0.
   * Fires one final update at t=0 to restore initial values.
   */
  stop(): this {
    cancelAnimationFrame(this._rafId);
    this._state = 'idle';
    this._currentTime = 0;
    this._fireUpdate();
    return this;
  }

  /**
   * Jump to a specific time in seconds. Works in any playback state.
   *
   * @param t  Target time in seconds; clamped to [0, duration].
   */
  seek(t: number): this {
    this._currentTime = Math.max(0, Math.min(t, this._duration));
    this._fireUpdate();
    return this;
  }

  // ── Methods ──────────────────────────────────────────────────────────────────

  public getValue(trackId: string): number | undefined {
    // Basic linear interpolation stub
    const track = this._trackMap.get(trackId);
    if (!track || track.keyframes.length === 0) return undefined;
    
    // Find current keyframe window
    let prev = track.keyframes[0];
    let next = track.keyframes[track.keyframes.length - 1];
    
    for (let i = 0; i < track.keyframes.length - 1; i++) {
      if (this._currentTime >= track.keyframes[i].time && this._currentTime <= track.keyframes[i+1].time) {
        prev = track.keyframes[i];
        next = track.keyframes[i+1];
        break;
      }
    }
    
    if (this._currentTime <= prev.time) return prev.value;
    if (this._currentTime >= next.time) return next.value;
    
    const progress = (this._currentTime - prev.time) / (next.time - prev.time);
    return prev.value + (next.value - prev.value) * progress;
  }

  public clearTracks(): this {
    this._layers = [];
    this._trackMap.clear();
    this._duration = 0;
    return this;
  }

  // ── Settings ───────────────────────────────────────────────────────────────

  /** Whether the timeline loops. Can be changed at any time. */
  get loop(): boolean { return this._loop; }
  set loop(v: boolean) { this._loop = v; }

  /** Playback speed multiplier (default 1). */
  get speed(): number { return this._speed; }
  set speed(v: number) { this._speed = v; }

  /** Total duration of the timeline in seconds (auto-computed from keyframes). */
  get duration(): number { return this._duration; }

  /** Current playback position in seconds. */
  get currentTime(): number { return this._currentTime; }

  /** Current playback state. */
  get state(): PlayState { return this._state; }

  // ── Callbacks ──────────────────────────────────────────────────────────────

  /**
   * Subscribe to per-frame updates.
   *
   * @param fn  Called every frame with the current interpolated track values.
   * @returns   An unsubscribe function.
   */
  onUpdate(fn: TimelineUpdateFn): () => void {
    this._updateListeners.push(fn);
    return () => {
      this._updateListeners = this._updateListeners.filter((l) => l !== fn);
    };
  }

  /**
   * Subscribe to the timeline completion event (fires when it reaches the end
   * without looping).
   *
   * @param fn  Called once when the timeline completes.
   * @returns   An unsubscribe function.
   */
  onComplete(fn: () => void): () => void {
    this._completeListeners.push(fn);
    return () => {
      this._completeListeners = this._completeListeners.filter((l) => l !== fn);
    };
  }

  // ── Interpolation ──────────────────────────────────────────────────────────

  /**
   * Compute the interpolated value for a single track at time `t`.
   *
   * @param track  The track to evaluate.
   * @param t      Time in seconds.
   * @returns      Interpolated value.
   */
  evaluateTrack(track: Track, t: number): number {
    const kf = track.keyframes;
    if (kf.length === 0) return 0;
    if (kf.length === 1) return kf[0].value;
    if (t <= kf[0].time) return kf[0].value;
    if (t >= kf[kf.length - 1].time) return kf[kf.length - 1].value;

    // Binary search for the segment that contains `t`.
    let lo = 0;
    let hi = kf.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (kf[mid].time <= t) lo = mid;
      else hi = mid;
    }

    const prev = kf[lo];
    const next = kf[hi];
    const segDuration = next.time - prev.time;

    if (segDuration < 1e-10) return next.value;

    const rawT  = (t - prev.time) / segDuration;
    const easFn: EasingFn = next.easing ?? linear;
    const easedT = easFn(rawT);

    return lerp(prev.value, next.value, easedT);
  }

  // ── Internals ──────────────────────────────────────────────────────────────

  private _recalcDuration(): void {
    let max = 0;
    for (const track of this._trackMap.values()) {
      if (track.keyframes.length > 0) {
        const last = track.keyframes[track.keyframes.length - 1].time;
        if (last > max) max = last;
      }
    }
    this._duration = max;
  }

  private _tick(): void {
    this._rafId = requestAnimationFrame((now) => {
      if (this._state !== 'playing') return;

      const dt = (now - this._lastTimestamp) / 1000; // seconds
      this._lastTimestamp = now;
      this._currentTime += dt * this._speed;

      if (this._currentTime >= this._duration) {
        if (this._loop) {
          this._currentTime = this._currentTime % this._duration;
        } else {
          this._currentTime = this._duration;
          this._fireUpdate();
          this._state = 'idle';
          for (const fn of this._completeListeners) fn();
          return;
        }
      }

      this._fireUpdate();
      this._tick();
    });
  }

  private _fireUpdate(): void {
    if (this._updateListeners.length === 0) return;

    const values: Record<string, number> = {};
    for (const [id, track] of this._trackMap) {
      values[id] = this.evaluateTrack(track, this._currentTime);
    }

    for (const fn of this._updateListeners) {
      fn(values, this._currentTime);
    }
  }
}
