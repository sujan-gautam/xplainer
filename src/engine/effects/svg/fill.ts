/**
 * fill.ts — SVG Fill and Gradient Animation
 *
 * Provides directional fill reveals using clipPath masks and animated
 * gradient stop interpolation for SVG elements.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Generate a unique ID for SVG defs elements */
let _idCounter = 0;
function uid(prefix: string): string {
  return `${prefix}-${++_idCounter}`;
}

/** Get or create the <defs> element inside the closest <svg> ancestor. */
function getOrCreateDefs(el: SVGElement): SVGDefsElement {
  const svg = el.closest('svg') as SVGSVGElement | null;
  if (!svg) throw new Error('[fill] Element is not inside an <svg>');
  let defs = svg.querySelector<SVGDefsElement>(':scope > defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    svg.insertBefore(defs, svg.firstChild);
  }
  return defs;
}

/**
 * Get the bounding box of an SVG element in local coordinates.
 * Falls back to a default if getBBox is unavailable.
 */
function safeGetBBox(el: SVGElement): DOMRect {
  try {
    return (el as SVGGraphicsElement).getBBox();
  } catch {
    return new DOMRect(0, 0, 100, 100);
  }
}

// ---------------------------------------------------------------------------
// fillReveal
// ---------------------------------------------------------------------------

export interface FillRevealConfig {
  /** Direction from which the fill sweeps in. Default: 'left' */
  direction?: 'left' | 'right' | 'up' | 'down' | 'center';
  /** Duration in milliseconds. Default: 800 */
  duration?: number;
  /** Fill color to reveal (overrides existing fill). Default: uses element's current fill */
  color?: string;
  /** Delay in ms before animation starts. Default: 0 */
  delay?: number;
  /** Easing function. Default: 'ease-in-out' */
  easing?: string;
}

export interface FillRevealController {
  play(): Promise<void>;
}

/**
 * Reveals the fill of an SVG element using an animated clipPath that sweeps
 * from a given direction (left, right, up, down, or from center outward).
 *
 * @param el     - The SVG element to reveal
 * @param config - Reveal configuration
 */
export function fillReveal(
  el: SVGElement,
  config: FillRevealConfig = {}
): FillRevealController {
  const {
    direction = 'left',
    duration = 800,
    color,
    delay = 0,
    easing = 'ease-in-out',
  } = config;

  return {
    play(): Promise<void> {
      const defs = getOrCreateDefs(el);
      const bbox = safeGetBBox(el);
      const clipId = uid('fill-clip');

      // Apply color override if provided
      if (color) el.style.fill = color;

      // Create a clipPath containing a rect that will animate
      const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
      clipPath.setAttribute('id', clipId);

      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');

      // Set initial state based on direction
      let startX = bbox.x;
      let startY = bbox.y;
      let startW = bbox.width;
      let startH = bbox.height;

      const keyframes: Keyframe[] = [];

      switch (direction) {
        case 'left':
          // Rect starts at 0 width, grows to full from left
          keyframes.push(
            { x: bbox.x, y: bbox.y, width: 0, height: bbox.height } as Keyframe,
            { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height } as Keyframe
          );
          startW = 0;
          break;
        case 'right':
          // Rect starts at 0 width at right edge, grows leftward
          keyframes.push(
            { x: bbox.x + bbox.width, y: bbox.y, width: 0, height: bbox.height } as Keyframe,
            { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height } as Keyframe
          );
          startX = bbox.x + bbox.width;
          startW = 0;
          break;
        case 'up':
          // Rect starts at 0 height at bottom, grows upward
          keyframes.push(
            { x: bbox.x, y: bbox.y + bbox.height, width: bbox.width, height: 0 } as Keyframe,
            { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height } as Keyframe
          );
          startY = bbox.y + bbox.height;
          startH = 0;
          break;
        case 'down':
          // Rect starts at 0 height at top, grows downward
          keyframes.push(
            { x: bbox.x, y: bbox.y, width: bbox.width, height: 0 } as Keyframe,
            { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height } as Keyframe
          );
          startH = 0;
          break;
        case 'center':
          // Expand from center outward
          keyframes.push(
            {
              x: bbox.x + bbox.width / 2,
              y: bbox.y + bbox.height / 2,
              width: 0,
              height: 0,
            } as Keyframe,
            {
              x: bbox.x,
              y: bbox.y,
              width: bbox.width,
              height: bbox.height,
            } as Keyframe
          );
          startX = bbox.x + bbox.width / 2;
          startY = bbox.y + bbox.height / 2;
          startW = 0;
          startH = 0;
          break;
      }

      rect.setAttribute('x', String(startX));
      rect.setAttribute('y', String(startY));
      rect.setAttribute('width', String(startW));
      rect.setAttribute('height', String(startH));

      clipPath.appendChild(rect);
      defs.appendChild(clipPath);

      // Apply clipPath to element
      const prevClip = el.getAttribute('clip-path');
      el.setAttribute('clip-path', `url(#${clipId})`);

      // Animate the clip rect using WAAPI on the rect element
      const animation = rect.animate(keyframes, {
        duration,
        easing,
        delay,
        fill: 'forwards',
      });

      return new Promise<void>((resolve) => {
        animation.onfinish = () => {
          // Remove clip path after reveal (element stays visible)
          el.removeAttribute('clip-path');
          if (prevClip) el.setAttribute('clip-path', prevClip);
          defs.removeChild(clipPath);
          resolve();
        };
      });
    },
  };
}

// ---------------------------------------------------------------------------
// gradientAnimation
// ---------------------------------------------------------------------------

export interface GradientStop {
  offset: number;   // 0–1
  color: string;
  opacity?: number; // 0–1
}

export interface GradientAnimationConfig {
  /** Duration per gradient state transition in ms. Default: 1500 */
  duration?: number;
  /** Whether to loop the animation. Default: false */
  loop?: boolean;
  /** Easing for transitions. Default: 'linear' */
  easing?: string;
  /** Gradient type. Default: 'linear' */
  type?: 'linear' | 'radial';
}

export interface GradientAnimationController {
  play(): void;
  stop(): void;
}

/**
 * Animates an SVG element's fill through multiple gradient states.
 * Each item in `stops` is an array of gradient stops representing one state.
 * The animation transitions between each state in sequence.
 *
 * @param el     - The SVG element to animate
 * @param stops  - Array of gradient stop arrays (states to transition through)
 * @param config - Animation configuration
 */
export function gradientAnimation(
  el: SVGElement,
  stops: GradientStop[][],
  config: GradientAnimationConfig = {}
): GradientAnimationController {
  const {
    duration = 1500,
    loop = false,
    easing = 'linear',
    type = 'linear',
  } = config;

  if (stops.length < 2) throw new Error('[gradientAnimation] Need at least 2 stop states');

  const defs = getOrCreateDefs(el);
  const gradId = uid('grad-anim');

  // Create the gradient element
  const gradEl = document.createElementNS(
    'http://www.w3.org/2000/svg',
    type === 'radial' ? 'radialGradient' : 'linearGradient'
  );
  gradEl.setAttribute('id', gradId);
  if (type === 'linear') {
    gradEl.setAttribute('x1', '0%');
    gradEl.setAttribute('y1', '0%');
    gradEl.setAttribute('x2', '100%');
    gradEl.setAttribute('y2', '0%');
  } else {
    gradEl.setAttribute('cx', '50%');
    gradEl.setAttribute('cy', '50%');
    gradEl.setAttribute('r', '50%');
  }

  // Use the first stop state to initialize stop elements
  const firstState = stops[0];
  const stopEls: SVGStopElement[] = firstState.map((s) => {
    const stopEl = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stopEl.setAttribute('offset', `${s.offset * 100}%`);
    stopEl.setAttribute('stop-color', s.color);
    if (s.opacity !== undefined) stopEl.setAttribute('stop-opacity', String(s.opacity));
    gradEl.appendChild(stopEl);
    return stopEl;
  });

  defs.appendChild(gradEl);

  // Apply gradient fill to element
  const prevFill = el.getAttribute('fill');
  el.setAttribute('fill', `url(#${gradId})`);

  let running = false;
  let currentFrame: number | null = null;

  /**
   * Interpolate between two sets of stops at progress t (0–1).
   */
  function interpolateStops(from: GradientStop[], to: GradientStop[], t: number): void {
    const len = Math.min(from.length, to.length, stopEls.length);
    for (let i = 0; i < len; i++) {
      const f = from[i];
      const toS = to[i];
      // Interpolate color components
      const fc = parseColor(f.color);
      const tc = parseColor(toS.color);
      const r = Math.round(fc[0] + (tc[0] - fc[0]) * t);
      const g = Math.round(fc[1] + (tc[1] - fc[1]) * t);
      const b = Math.round(fc[2] + (tc[2] - fc[2]) * t);
      const a = (fc[3] ?? 1) + ((tc[3] ?? 1) - (fc[3] ?? 1)) * t;
      stopEls[i].setAttribute('stop-color', `rgba(${r},${g},${b},${a.toFixed(3)})`);
      const fo = f.opacity ?? 1;
      const toO = toS.opacity ?? 1;
      stopEls[i].setAttribute('stop-opacity', String(fo + (toO - fo) * t));
    }
  }

  async function runSequence(): Promise<void> {
    let stateIndex = 0;
    running = true;

    while (running) {
      const fromState = stops[stateIndex];
      const toState = stops[(stateIndex + 1) % stops.length];
      const startTime = performance.now();

      await new Promise<void>((resolve) => {
        function frame(now: number): void {
          if (!running) {
            resolve();
            return;
          }
          const elapsed = now - startTime;
          const rawT = Math.min(elapsed / duration, 1);
          const t = applyEasing(rawT, easing);
          interpolateStops(fromState, toState, t);
          if (rawT < 1) {
            currentFrame = requestAnimationFrame(frame);
          } else {
            interpolateStops(fromState, toState, 1);
            resolve();
          }
        }
        currentFrame = requestAnimationFrame(frame);
      });

      stateIndex = (stateIndex + 1) % stops.length;
      if (!loop && stateIndex === 0) {
        running = false;
      }
    }
  }

  return {
    play(): void {
      runSequence();
    },
    stop(): void {
      running = false;
      if (currentFrame !== null) {
        cancelAnimationFrame(currentFrame);
        currentFrame = null;
      }
      // Restore previous fill
      if (prevFill) {
        el.setAttribute('fill', prevFill);
      } else {
        el.removeAttribute('fill');
      }
      // Cleanup
      try { defs.removeChild(gradEl); } catch { /* already removed */ }
    },
  };
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Parse a CSS color string into [r, g, b, a] (0–255, 0–255, 0–255, 0–1). */
function parseColor(color: string): [number, number, number, number] {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}

/** Simple easing function lookup. Approximates common easings with t-based math. */
function applyEasing(t: number, easing: string): number {
  switch (easing) {
    case 'ease-in':
      return t * t * t;
    case 'ease-out':
      return 1 - Math.pow(1 - t, 3);
    case 'ease-in-out':
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'linear':
    default:
      return t;
  }
}
