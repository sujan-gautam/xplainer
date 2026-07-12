/**
 * effects/particles/trail.ts
 * Trail emitter that follows a path or a live DOM element,
 * plus an energyBeam canvas renderer.
 */

import { EmitterConfig, ParticleEmitter } from "./emitter";

// ---------------------------------------------------------------------------
// TrailEmitter
// ---------------------------------------------------------------------------

export interface TrailFollowElementOptions {
  /** Offset from element centre in px */
  offsetX?: number;
  offsetY?: number;
  /** Poll interval in ms (default 16) */
  pollMs?: number;
}

/**
 * A ParticleEmitter that can follow a 2D path or track a live DOM element.
 */
export class TrailEmitter extends ParticleEmitter {
  private _tracking: ReturnType<typeof setInterval> | null = null;

  constructor(canvas: HTMLCanvasElement, config: EmitterConfig) {
    super(canvas, config);
  }

  // -------------------------------------------------------------------------
  // followPath
  // -------------------------------------------------------------------------

  /**
   * Animate the emitter along a polyline path over `duration` seconds.
   * The emitter starts on call and resolves when the path end is reached.
   * The RAF loop (start/stop) is managed internally.
   *
   * @param path  Array of [x, y] waypoints.
   * @param duration  Total travel time in seconds.
   */
  followPath(path: [number, number][], duration: number): Promise<void> {
    return new Promise((resolve) => {
      if (path.length < 2) {
        resolve();
        return;
      }

      // Pre-compute cumulative distances
      const lengths: number[] = [0];
      for (let i = 1; i < path.length; i++) {
        const dx = path[i][0] - path[i - 1][0];
        const dy = path[i][1] - path[i - 1][1];
        lengths.push(lengths[i - 1] + Math.sqrt(dx * dx + dy * dy));
      }
      const totalLength = lengths[lengths.length - 1];

      const startTime = performance.now();
      this.start();

      let rafId: number;

      const step = () => {
        const elapsed = (performance.now() - startTime) / 1000;
        const t = Math.min(elapsed / duration, 1);
        const targetDist = t * totalLength;

        // Binary search for segment
        let seg = 0;
        for (let i = 0; i < lengths.length - 1; i++) {
          if (lengths[i + 1] >= targetDist) {
            seg = i;
            break;
          }
        }

        const segLen = lengths[seg + 1] - lengths[seg];
        const localT = segLen === 0 ? 0 : (targetDist - lengths[seg]) / segLen;
        const x = path[seg][0] + (path[seg + 1][0] - path[seg][0]) * localT;
        const y = path[seg][1] + (path[seg + 1][1] - path[seg][1]) * localT;
        this.setPosition(x, y);

        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          this.stop();
          resolve();
        }
      };

      rafId = requestAnimationFrame(step);

      // Safety: if something cancels externally, free the frame
      void rafId;
    });
  }

  // -------------------------------------------------------------------------
  // followElement
  // -------------------------------------------------------------------------

  /**
   * Continuously track a live DOM element's bounding-rect centre.
   * Call the returned `stop()` to detach.
   *
   * @example
   * const handle = trail.followElement(myButton);
   * // later...
   * handle.stop();
   */
  followElement(
    el: HTMLElement,
    options: TrailFollowElementOptions = {}
  ): { stop(): void } {
    const { offsetX = 0, offsetY = 0, pollMs = 16 } = options;

    const canvas = (this as unknown as { _canvas: HTMLCanvasElement })._canvas;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - canvasRect.left + offsetX;
      const y = rect.top + rect.height / 2 - canvasRect.top + offsetY;
      this.setPosition(x, y);
    };

    this.start();
    this._tracking = setInterval(update, pollMs);

    return {
      stop: () => {
        if (this._tracking !== null) {
          clearInterval(this._tracking);
          this._tracking = null;
        }
        this.stop();
      },
    };
  }
}

// ---------------------------------------------------------------------------
// energyBeam
// ---------------------------------------------------------------------------

export interface EnergyBeamConfig {
  /** CSS colour string (default "#00ccff") */
  color?: string;
  /** Beam core width in px (default 3) */
  width?: number;
  /** Whether to draw a glow halo (default true) */
  glow?: boolean;
  /** How fast the displacement noise oscillates (default 4) */
  pulseSpeed?: number;
  /** Number of jagged displacement segments (default 24) */
  segments?: number;
  /** Max perpendicular jitter amplitude in px (default 6) */
  jitter?: number;
}

/**
 * Draw an energy / lightning beam between two points.
 * Returns a `draw(t)` function where `t` is elapsed seconds —
 * call it every frame inside your render loop.
 *
 * @example
 * const beam = energyBeam(ctx, { x: 100, y: 200 }, { x: 500, y: 300 });
 * // in RAF loop:
 * beam.draw(elapsed);
 */
export function energyBeam(
  ctx: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  config: EnergyBeamConfig = {}
): { draw(t: number): void } {
  const {
    color = "#00ccff",
    width = 3,
    glow = true,
    pulseSpeed = 4,
    segments = 24,
    jitter = 6,
  } = config;

  /**
   * Build a jagged lightning path by displacing midpoints perpendicularly.
   */
  function buildPath(t: number): [number, number][] {
    const points: [number, number][] = [[from.x, from.y]];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    // Perpendicular unit vector
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    for (let i = 1; i < segments; i++) {
      const frac = i / segments;
      const bx = from.x + dx * frac;
      const by = from.y + dy * frac;
      // Noise: combine time-varying sine waves
      const noise =
        Math.sin(frac * 12 + t * pulseSpeed) * 0.6 +
        Math.sin(frac * 23 + t * pulseSpeed * 1.7 + 1.2) * 0.4;
      const disp = noise * jitter;
      points.push([bx + nx * disp, by + ny * disp]);
    }
    points.push([to.x, to.y]);
    return points;
  }

  function drawBeam(t: number): void {
    const pts = buildPath(t);

    ctx.save();

    if (glow) {
      // Outer glow pass
      ctx.shadowColor = color;
      ctx.shadowBlur = width * 8;
      ctx.strokeStyle = color;
      ctx.lineWidth = width * 0.5;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    }

    // Core beam
    ctx.shadowBlur = 0;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();

    // Bright white core
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = width * 0.35;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();

    ctx.restore();
  }

  return { draw: drawBeam };
}
