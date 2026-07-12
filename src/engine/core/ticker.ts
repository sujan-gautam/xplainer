/**
 * ticker.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Global RAF-based animation clock.
 *
 * Responsibilities:
 *  - Drives all animations via requestAnimationFrame
 *  - Provides elapsed time (ms), delta time (ms), and frame count to subscribers
 *  - Pauses automatically when the browser tab becomes hidden
 *  - Supports multiple independent listeners via onTick / offTick
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Callback signature for every animation frame tick. */
export type TickCallback = (
  /** Total elapsed time in milliseconds (does NOT count time spent paused). */
  elapsed: number,
  /** Delta time since the last frame in milliseconds. */
  dt: number,
  /** Total number of frames rendered since the ticker was started. */
  frame: number,
) => void;

/** Internal record kept for each subscriber. */
interface TickerListener {
  id: number;
  fn: TickCallback;
  once: boolean;
}

// ─── Ticker class ─────────────────────────────────────────────────────────────

export class Ticker {
  // ── State ──────────────────────────────────────────────────────────────────
  private _running = false;
  private _paused = false;
  private _rafId = 0;

  /** Absolute timestamp of when the current run segment started (performance.now). */
  private _startStamp = 0;
  /** Accumulated elapsed time from previous run segments (accounts for pauses). */
  private _accumulated = 0;
  /** Timestamp of the most recently processed frame. */
  private _lastStamp = 0;

  private _frame = 0;
  private _listeners: TickerListener[] = [];
  private _nextId = 1;

  /** Whether the ticker should auto-pause when the page becomes hidden. */
  public pauseOnHidden = true;

  // ── Visibility handler (stored so it can be removed) ───────────────────────
  private _visibilityHandler = () => {
    if (!this.pauseOnHidden) return;
    if (document.hidden) {
      this._pauseInternal();
    } else {
      this._resumeInternal();
    }
  };

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._visibilityHandler);
    }
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Current elapsed time in milliseconds (paused time excluded). */
  get elapsed(): number {
    if (!this._running) return this._accumulated;
    if (this._paused) return this._accumulated;
    return this._accumulated + (performance.now() - this._startStamp);
  }

  /** Number of frames rendered since start. */
  get frame(): number {
    return this._frame;
  }

  /** Whether the ticker is actively running (not stopped). */
  get isRunning(): boolean {
    return this._running;
  }

  /** Whether the ticker is in a paused state. */
  get isPaused(): boolean {
    return this._paused;
  }

  /**
   * Start the ticker from scratch. Resets elapsed time and frame count.
   * Safe to call if already running (no-op).
   */
  start(): this {
    if (this._running) return this;
    this._running = true;
    this._paused = false;
    this._accumulated = 0;
    this._frame = 0;
    this._startStamp = performance.now();
    this._lastStamp = this._startStamp;
    this._scheduleFrame();
    return this;
  }

  /**
   * Stop the ticker completely. Clears elapsed time.
   * Listeners are retained — call start() to restart.
   */
  stop(): this {
    if (!this._running) return this;
    this._running = false;
    this._paused = false;
    cancelAnimationFrame(this._rafId);
    this._accumulated = 0;
    this._frame = 0;
    return this;
  }

  /**
   * Pause the ticker. Elapsed time freezes until resume() is called.
   * No-op if already paused or stopped.
   */
  pause(): this {
    if (!this._running || this._paused) return this;
    this._pauseInternal();
    return this;
  }

  /**
   * Resume a paused ticker. No-op if not paused.
   */
  resume(): this {
    if (!this._running || !this._paused) return this;
    this._resumeInternal();
    return this;
  }

  /**
   * Register a callback to be called every frame.
   * @returns An unsubscribe function.
   */
  onTick(fn: TickCallback): () => void {
    const id = this._nextId++;
    this._listeners.push({ id, fn, once: false });
    return () => this.offTick(id);
  }

  /**
   * Register a callback to be called exactly once on the next frame.
   * @returns An unsubscribe function.
   */
  onceTick(fn: TickCallback): () => void {
    const id = this._nextId++;
    this._listeners.push({ id, fn, once: true });
    return () => this.offTick(id);
  }

  /**
   * Unregister a listener by its numeric ID (returned internally).
   */
  offTick(id: number): this {
    this._listeners = this._listeners.filter((l) => l.id !== id);
    return this;
  }

  /**
   * Remove all tick listeners.
   */
  clearListeners(): this {
    this._listeners = [];
    return this;
  }

  /**
   * Destroy the ticker — stops it and removes the visibility event listener.
   * After calling destroy() the instance should not be reused.
   */
  destroy(): void {
    this.stop();
    this.clearListeners();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._visibilityHandler);
    }
  }

  // ── Internal helpers ───────────────────────────────────────────────────────

  private _pauseInternal(): void {
    if (this._paused) return;
    this._paused = true;
    cancelAnimationFrame(this._rafId);
    // Freeze accumulated time at the moment of pause.
    this._accumulated += performance.now() - this._startStamp;
  }

  private _resumeInternal(): void {
    if (!this._paused) return;
    this._paused = false;
    // Reset the start stamp so accumulated time is not double-counted.
    this._startStamp = performance.now();
    this._lastStamp = this._startStamp;
    this._scheduleFrame();
  }

  private _scheduleFrame(): void {
    this._rafId = requestAnimationFrame(this._onFrame);
  }

  private _onFrame = (now: number): void => {
    if (!this._running || this._paused) return;

    const dt = now - this._lastStamp;
    this._lastStamp = now;
    this._frame++;

    // Compute elapsed relative to the accumulated base.
    const elapsed = this._accumulated + (now - this._startStamp);

    // Snapshot listener list (listeners may unsubscribe during iteration).
    const toRemove: number[] = [];
    const snapshot = this._listeners.slice();

    for (const listener of snapshot) {
      listener.fn(elapsed, dt, this._frame);
      if (listener.once) toRemove.push(listener.id);
    }

    for (const id of toRemove) {
      this.offTick(id);
    }

    this._scheduleFrame();
  };
}

// ─── Global singleton ─────────────────────────────────────────────────────────

/**
 * The shared global ticker instance.
 *
 * Usage:
 * ```ts
 * import { globalTicker } from './ticker';
 * globalTicker.start();
 * const unsub = globalTicker.onTick((elapsed, dt) => { ... });
 * ```
 */
export const globalTicker = new Ticker();
