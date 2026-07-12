/**
 * stroke.ts — SVG Stroke Animation
 *
 * Provides stroke draw-on (dash offset animation), path trim,
 * and marching-ants dash animations for SVG elements.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Resolve an SVGElement from a selector string or element reference. */
function resolveEl<T extends SVGElement>(ref: T | string): T {
  if (typeof ref === 'string') {
    const el = document.querySelector<T>(ref);
    if (!el) throw new Error(`[stroke] Element not found: "${ref}"`);
    return el;
  }
  return ref;
}

/** Get the total length of an SVG path, line, or polyline. */
function getPathLength(el: SVGElement): number {
  if (
    el instanceof SVGPathElement ||
    el instanceof SVGLineElement ||
    el instanceof SVGPolylineElement ||
    el instanceof SVGPolygonElement ||
    el instanceof SVGCircleElement ||
    el instanceof SVGEllipseElement ||
    el instanceof SVGRectElement
  ) {
    return (el as SVGGeometryElement).getTotalLength();
  }
  return 0;
}

/** Parse a CSS easing string into a cubic-bezier approximation for WAAPI. */
function resolveEasing(easing?: string): string {
  if (!easing) return 'ease-in-out';
  return easing;
}

// ---------------------------------------------------------------------------
// strokeDraw — animates strokeDashoffset from full length → 0
// ---------------------------------------------------------------------------

export interface StrokeDrawConfig {
  /** Animation duration in milliseconds. Default: 1000 */
  duration?: number;
  /** CSS easing string. Default: 'ease-in-out' */
  easing?: string;
  /** 'forward' draws on, 'reverse' draws off. Default: 'forward' */
  direction?: 'forward' | 'reverse';
  /** Delay before animation starts, in ms. Default: 0 */
  delay?: number;
}

export interface StrokeDrawController {
  play(): Promise<void>;
  cancel(): void;
  reverse(): Promise<void>;
}

/**
 * Animates the stroke of an SVG element as if it is being drawn on screen.
 *
 * Works by setting `strokeDasharray` to the total path length and animating
 * `strokeDashoffset` from the full length (invisible) to 0 (fully drawn).
 *
 * @param el - SVG element or CSS selector
 * @param config - Animation options
 */
export function strokeDraw(
  el: SVGElement | string,
  config: StrokeDrawConfig = {}
): StrokeDrawController {
  const {
    duration = 1000,
    easing = 'ease-in-out',
    direction = 'forward',
    delay = 0,
  } = config;

  let animation: Animation | null = null;

  function prepare(): { element: SVGElement; length: number } {
    const element = resolveEl(el);
    const length = getPathLength(element);
    if (length === 0) {
      console.warn('[strokeDraw] Element has 0 path length. Is it a valid SVG shape?');
    }
    // Ensure the element is set up for dash animation
    element.style.strokeDasharray = `${length}`;
    element.style.strokeDashoffset = direction === 'forward' ? `${length}` : '0';
    return { element, length };
  }

  function runAnimation(forward: boolean): Promise<void> {
    const { element, length } = prepare();
    const startOffset = forward ? length : 0;
    const endOffset = forward ? 0 : length;

    animation = element.animate(
      [
        { strokeDashoffset: startOffset },
        { strokeDashoffset: endOffset },
      ],
      {
        duration,
        easing: resolveEasing(easing),
        delay,
        fill: 'forwards',
      }
    );

    return new Promise<void>((resolve, reject) => {
      animation!.onfinish = () => {
        // Commit the final state
        element.style.strokeDashoffset = `${endOffset}`;
        resolve();
      };
      animation!.oncancel = () => reject(new Error('Animation cancelled'));
    });
  }

  return {
    play(): Promise<void> {
      return runAnimation(direction !== 'reverse');
    },
    cancel(): void {
      animation?.cancel();
    },
    reverse(): Promise<void> {
      return runAnimation(direction === 'reverse');
    },
  };
}

// ---------------------------------------------------------------------------
// pathTrim — animate a segment of the stroke (start% → end%)
// ---------------------------------------------------------------------------

export interface PathTrimConfig {
  duration?: number;
  easing?: string;
  delay?: number;
}

export interface PathTrimController {
  play(): Promise<void>;
}

/**
 * Animates a visible segment of the stroke defined by [trimStart, trimEnd]
 * as normalized 0–1 values. Useful for "progress bar" style path reveals.
 *
 * @param el - The SVG path element
 * @param trimStart - Normalized start of visible segment (0–1)
 * @param trimEnd   - Normalized end of visible segment (0–1)
 * @param config    - Animation options
 */
export function pathTrim(
  el: SVGElement,
  trimStart: number,
  trimEnd: number,
  config: PathTrimConfig = {}
): PathTrimController {
  const { duration = 800, easing = 'ease-in-out', delay = 0 } = config;

  return {
    play(): Promise<void> {
      const length = getPathLength(el);
      const start = Math.min(Math.max(trimStart, 0), 1);
      const end = Math.min(Math.max(trimEnd, 0), 1);

      // Segment visible: dasharray = [segmentLen, rest], offset = startLen
      const segmentLen = (end - start) * length;
      const startLen = start * length;

      el.style.strokeDasharray = `${segmentLen} ${length}`;
      const animation = el.animate(
        [
          { strokeDashoffset: length - startLen },
          { strokeDashoffset: length - startLen },
        ],
        { duration: 0, fill: 'forwards' }
      );
      animation.finish();

      // Now animate from 0-width to full-segment-width
      const growAnimation = el.animate(
        [
          {
            strokeDasharray: `0 ${length}`,
            strokeDashoffset: length - startLen,
          },
          {
            strokeDasharray: `${segmentLen} ${length}`,
            strokeDashoffset: length - startLen,
          },
        ],
        {
          duration,
          easing: resolveEasing(easing),
          delay,
          fill: 'forwards',
        }
      );

      return new Promise<void>((resolve, reject) => {
        growAnimation.onfinish = () => {
          el.style.strokeDasharray = `${segmentLen} ${length}`;
          el.style.strokeDashoffset = `${length - startLen}`;
          resolve();
        };
        growAnimation.oncancel = () => reject(new Error('pathTrim cancelled'));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// dashAnimation — marching ants / animated dashes
// ---------------------------------------------------------------------------

export interface DashAnimationConfig {
  /** Speed of the march in pixels per second. Default: 40 */
  speed?: number;
  /** Length of each dash in pixels. Default: 8 */
  dashLength?: number;
  /** Length of each gap in pixels. Default: 6 */
  gapLength?: number;
  /** Color override for the stroke. */
  color?: string;
}

export interface DashAnimationController {
  start(): void;
  stop(): void;
}

/**
 * Produces a "marching ants" effect — dashes that animate along the stroke
 * of an SVG element indefinitely using requestAnimationFrame.
 *
 * @param el     - The SVG element to animate
 * @param config - Dash animation configuration
 */
export function dashAnimation(
  el: SVGElement,
  config: DashAnimationConfig = {}
): DashAnimationController {
  const {
    speed = 40,
    dashLength = 8,
    gapLength = 6,
    color,
  } = config;

  let rafId: number | null = null;
  let startTime: number | null = null;
  const period = dashLength + gapLength;

  function tick(timestamp: number): void {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    // Offset decreases over time for forward march
    const offset = -(elapsed / 1000) * speed;
    el.style.strokeDasharray = `${dashLength} ${gapLength}`;
    el.style.strokeDashoffset = `${offset % period}`;
    rafId = requestAnimationFrame(tick);
  }

  return {
    start(): void {
      if (rafId !== null) return; // Already running
      if (color) (el as SVGElement & { style: CSSStyleDeclaration }).style.stroke = color;
      startTime = null;
      rafId = requestAnimationFrame(tick);
    },
    stop(): void {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      // Restore a static dash
      el.style.strokeDasharray = `${dashLength} ${gapLength}`;
    },
  };
}
