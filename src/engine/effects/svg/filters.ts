/**
 * filters.ts — SVG Filter Effects
 *
 * Animated SVG filter effects: roughness, turbulence, glow, drop shadow,
 * mask animation, and clip-path animation. All are applied via SVG <filter>
 * elements injected into the element's parent SVG's <defs>.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let _filterId = 0;
function uid(prefix: string): string {
  return `${prefix}-${++_filterId}`;
}

function getOrCreateDefs(el: SVGElement): SVGDefsElement {
  const svg = el.closest('svg') as SVGSVGElement | null;
  if (!svg) throw new Error('[filters] Element must be inside an <svg>');
  let defs = svg.querySelector<SVGDefsElement>(':scope > defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    svg.insertBefore(defs, svg.firstChild);
  }
  return defs;
}

function createSVGElement<K extends keyof SVGElementTagNameMap>(tag: K): SVGElementTagNameMap[K] {
  return document.createElementNS('http://www.w3.org/2000/svg', tag);
}

/** Apply a filter to an SVG element and return cleanup function. */
function applyFilter(el: SVGElement, filterId: string): void {
  el.setAttribute('filter', `url(#${filterId})`);
}

function removeFilter(el: SVGElement): void {
  el.removeAttribute('filter');
}

// ---------------------------------------------------------------------------
// roughFilter — feTurbulence + feDisplacementMap for hand-drawn roughness
// ---------------------------------------------------------------------------

export interface RoughFilterController {
  apply(): void;
  remove(): void;
}

/**
 * Applies a "rough / hand-drawn" distortion filter to an SVG element using
 * feTurbulence + feDisplacementMap. The roughness parameter (0–1) controls
 * displacement intensity.
 *
 * @param el        - Target SVG element
 * @param roughness - Roughness amount 0–1. Default: 0.3
 */
export function roughFilter(
  el: SVGElement,
  roughness = 0.3
): RoughFilterController {
  const defs = getOrCreateDefs(el);
  const filterId = uid('rough');
  let filterEl: SVGFilterElement | null = null;

  return {
    apply(): void {
      if (filterEl) return; // Already applied

      const scale = Math.max(0, Math.min(1, roughness)) * 6; // 0–6px displacement

      filterEl = createSVGElement('filter');
      filterEl.setAttribute('id', filterId);
      filterEl.setAttribute('x', '-5%');
      filterEl.setAttribute('y', '-5%');
      filterEl.setAttribute('width', '110%');
      filterEl.setAttribute('height', '110%');

      // Turbulence node
      const turbulence = createSVGElement('feTurbulence');
      turbulence.setAttribute('type', 'fractalNoise');
      turbulence.setAttribute('baseFrequency', '0.04 0.04');
      turbulence.setAttribute('numOctaves', '4');
      turbulence.setAttribute('seed', String(Math.floor(Math.random() * 100)));
      turbulence.setAttribute('result', 'noise');
      filterEl.appendChild(turbulence);

      // Displacement node
      const displacement = createSVGElement('feDisplacementMap');
      displacement.setAttribute('in', 'SourceGraphic');
      displacement.setAttribute('in2', 'noise');
      displacement.setAttribute('scale', String(scale));
      displacement.setAttribute('xChannelSelector', 'R');
      displacement.setAttribute('yChannelSelector', 'G');
      filterEl.appendChild(displacement);

      defs.appendChild(filterEl);
      applyFilter(el, filterId);
    },

    remove(): void {
      removeFilter(el);
      if (filterEl) {
        try { defs.removeChild(filterEl); } catch { /* already gone */ }
        filterEl = null;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// turbulenceFilter — animated feTurbulence (liquid / warp effect)
// ---------------------------------------------------------------------------

export interface TurbulenceFilterConfig {
  baseFrequency?: number;
  numOctaves?: number;
  scale?: number;
  type?: 'fractalNoise' | 'turbulence';
}

export interface TurbulenceFilterController {
  apply(): void;
  animate(speed?: number): void;
  stop(): void;
}

/**
 * Applies an animated turbulence distortion to an SVG element.
 * The `animate()` method continuously shifts the turbulence seed for a
 * flowing, liquid-like effect.
 *
 * @param el     - Target SVG element
 * @param config - Turbulence configuration
 */
export function turbulenceFilter(
  el: SVGElement,
  config: TurbulenceFilterConfig = {}
): TurbulenceFilterController {
  const {
    baseFrequency = 0.02,
    numOctaves = 3,
    scale = 10,
    type = 'turbulence',
  } = config;

  const defs = getOrCreateDefs(el);
  const filterId = uid('turb');
  let filterEl: SVGFilterElement | null = null;
  let turbEl: SVGFETurbulenceElement | null = null;
  let rafId: number | null = null;

  return {
    apply(): void {
      if (filterEl) return;

      filterEl = createSVGElement('filter');
      filterEl.setAttribute('id', filterId);
      filterEl.setAttribute('x', '-10%');
      filterEl.setAttribute('y', '-10%');
      filterEl.setAttribute('width', '120%');
      filterEl.setAttribute('height', '120%');

      turbEl = createSVGElement('feTurbulence');
      turbEl.setAttribute('type', type);
      turbEl.setAttribute('baseFrequency', String(baseFrequency));
      turbEl.setAttribute('numOctaves', String(numOctaves));
      turbEl.setAttribute('seed', '1');
      turbEl.setAttribute('result', 'noise');
      filterEl.appendChild(turbEl);

      const disp = createSVGElement('feDisplacementMap');
      disp.setAttribute('in', 'SourceGraphic');
      disp.setAttribute('in2', 'noise');
      disp.setAttribute('scale', String(scale));
      disp.setAttribute('xChannelSelector', 'R');
      disp.setAttribute('yChannelSelector', 'G');
      filterEl.appendChild(disp);

      defs.appendChild(filterEl);
      applyFilter(el, filterId);
    },

    animate(speed = 0.5): void {
      if (!filterEl) this.apply();
      if (rafId !== null) return;

      let seed = 0;
      let lastTime = performance.now();

      function frame(now: number): void {
        const dt = (now - lastTime) / 1000;
        lastTime = now;
        seed += dt * speed * 10;
        if (turbEl) turbEl.setAttribute('seed', String(seed % 1000));
        rafId = requestAnimationFrame(frame);
      }
      rafId = requestAnimationFrame(frame);
    },

    stop(): void {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      removeFilter(el);
      if (filterEl) {
        try { defs.removeChild(filterEl); } catch { /* already gone */ }
        filterEl = null;
        turbEl = null;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// glowFilter — feGaussianBlur composited for bloom/glow
// ---------------------------------------------------------------------------

export interface GlowFilterController {
  apply(): void;
  remove(): void;
}

/**
 * Applies a colored glow effect to an SVG element using feGaussianBlur
 * composited over the source graphic.
 *
 * @param el    - Target SVG element
 * @param color - Glow color. Default: '#ffffff'
 * @param blur  - Blur radius in pixels. Default: 6
 */
export function glowFilter(
  el: SVGElement,
  color = '#ffffff',
  blur = 6
): GlowFilterController {
  const defs = getOrCreateDefs(el);
  const filterId = uid('glow');
  let filterEl: SVGFilterElement | null = null;

  return {
    apply(): void {
      if (filterEl) return;

      filterEl = createSVGElement('filter');
      filterEl.setAttribute('id', filterId);
      filterEl.setAttribute('x', '-30%');
      filterEl.setAttribute('y', '-30%');
      filterEl.setAttribute('width', '160%');
      filterEl.setAttribute('height', '160%');

      // Flood with glow color
      const flood = createSVGElement('feFlood');
      flood.setAttribute('flood-color', color);
      flood.setAttribute('flood-opacity', '1');
      flood.setAttribute('result', 'floodColor');
      filterEl.appendChild(flood);

      // Composite flood with source alpha
      const composite1 = createSVGElement('feComposite');
      composite1.setAttribute('in', 'floodColor');
      composite1.setAttribute('in2', 'SourceAlpha');
      composite1.setAttribute('operator', 'in');
      composite1.setAttribute('result', 'coloredGlow');
      filterEl.appendChild(composite1);

      // Blur
      const gaussBlur = createSVGElement('feGaussianBlur');
      gaussBlur.setAttribute('in', 'coloredGlow');
      gaussBlur.setAttribute('stdDeviation', String(blur));
      gaussBlur.setAttribute('result', 'blurredGlow');
      filterEl.appendChild(gaussBlur);

      // Merge blur + source
      const merge = createSVGElement('feMerge');
      const mergeNode1 = createSVGElement('feMergeNode');
      mergeNode1.setAttribute('in', 'blurredGlow');
      const mergeNode2 = createSVGElement('feMergeNode');
      mergeNode2.setAttribute('in', 'SourceGraphic');
      merge.appendChild(mergeNode1);
      merge.appendChild(mergeNode2);
      filterEl.appendChild(merge);

      defs.appendChild(filterEl);
      applyFilter(el, filterId);
    },

    remove(): void {
      removeFilter(el);
      if (filterEl) {
        try { defs.removeChild(filterEl); } catch { /* already gone */ }
        filterEl = null;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// shadowFilter — feDropShadow for drop shadow effect
// ---------------------------------------------------------------------------

export interface ShadowFilterConfig {
  dx?: number;
  dy?: number;
  blur?: number;
  color?: string;
  opacity?: number;
}

export interface ShadowFilterController {
  apply(): void;
  remove(): void;
}

/**
 * Applies a drop shadow SVG filter to an element.
 *
 * @param el     - Target SVG element
 * @param config - Shadow configuration
 */
export function shadowFilter(
  el: SVGElement,
  config: ShadowFilterConfig = {}
): ShadowFilterController {
  const {
    dx = 3,
    dy = 4,
    blur = 4,
    color = '#000000',
    opacity = 0.4,
  } = config;

  const defs = getOrCreateDefs(el);
  const filterId = uid('shadow');
  let filterEl: SVGFilterElement | null = null;

  return {
    apply(): void {
      if (filterEl) return;

      filterEl = createSVGElement('filter');
      filterEl.setAttribute('id', filterId);
      filterEl.setAttribute('x', '-20%');
      filterEl.setAttribute('y', '-20%');
      filterEl.setAttribute('width', '150%');
      filterEl.setAttribute('height', '150%');

      const dropShadow = createSVGElement('feDropShadow');
      dropShadow.setAttribute('dx', String(dx));
      dropShadow.setAttribute('dy', String(dy));
      dropShadow.setAttribute('stdDeviation', String(blur));
      dropShadow.setAttribute('flood-color', color);
      dropShadow.setAttribute('flood-opacity', String(opacity));
      filterEl.appendChild(dropShadow);

      defs.appendChild(filterEl);
      applyFilter(el, filterId);
    },

    remove(): void {
      removeFilter(el);
      if (filterEl) {
        try { defs.removeChild(filterEl); } catch { /* already gone */ }
        filterEl = null;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// maskAnimation — animate a mask's coverage over time
// ---------------------------------------------------------------------------

export interface MaskAnimationConfig {
  duration?: number;
  easing?: string;
  delay?: number;
}

export interface MaskAnimationController {
  play(): void;
}

/**
 * Animates a mask element by sweeping its internal rect from left to right,
 * progressively revealing the masked element.
 *
 * @param el     - The SVG element that has the mask applied
 * @param maskEl - The SVG mask element controlling visibility
 * @param config - Animation configuration
 */
export function maskAnimation(
  el: SVGElement,
  maskEl: SVGMaskElement,
  config: MaskAnimationConfig = {}
): MaskAnimationController {
  const { duration = 1000, easing = 'ease-in-out', delay = 0 } = config;

  return {
    play(): void {
      // Apply the mask to the element
      const maskId = maskEl.getAttribute('id');
      if (!maskId) {
        const id = uid('mask');
        maskEl.setAttribute('id', id);
      }
      el.setAttribute('mask', `url(#${maskEl.getAttribute('id')})`);

      // Find or create a rect inside the mask to animate
      let rect = maskEl.querySelector<SVGRectElement>('rect');
      if (!rect) {
        rect = createSVGElement('rect');
        rect.setAttribute('fill', 'white');
        rect.setAttribute('x', '0');
        rect.setAttribute('y', '-50%');
        rect.setAttribute('height', '200%');
        rect.setAttribute('width', '0');
        maskEl.appendChild(rect);
      }

      // Determine bounding box from el
      let w = 100;
      try {
        w = (el as SVGGraphicsElement).getBBox().width + 20;
      } catch { /* fallback */ }

      rect.animate(
        [
          { width: 0 },
          { width: w },
        ],
        { duration, easing, delay, fill: 'forwards' }
      );
    },
  };
}

// ---------------------------------------------------------------------------
// clipPathAnimation — animate a clipPath's rect to reveal an element
// ---------------------------------------------------------------------------

export interface ClipPathAnimationConfig {
  duration?: number;
  easing?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
}

export interface ClipPathAnimationController {
  play(): void;
}

/**
 * Animates a clipPath to progressively reveal the clipped element from
 * a specified direction.
 *
 * @param el     - The SVG element that has the clipPath applied
 * @param clipEl - The SVG clip-path element
 * @param config - Animation configuration
 */
export function clipPathAnimation(
  el: SVGElement,
  clipEl: SVGClipPathElement,
  config: ClipPathAnimationConfig = {}
): ClipPathAnimationController {
  const { duration = 800, easing = 'ease-in-out', direction = 'left', delay = 0 } = config;

  return {
    play(): void {
      const clipId = clipEl.getAttribute('id') ?? uid('clip');
      clipEl.setAttribute('id', clipId);
      el.setAttribute('clip-path', `url(#${clipId})`);

      // Get or create a rect inside the clip path
      let rect = clipEl.querySelector<SVGRectElement>('rect');
      if (!rect) {
        rect = createSVGElement('rect');
        rect.setAttribute('fill', 'white');
        clipEl.appendChild(rect);
      }

      let bbox = { x: 0, y: 0, width: 200, height: 200 };
      try {
        const b = (el as SVGGraphicsElement).getBBox();
        bbox = { x: b.x - 5, y: b.y - 5, width: b.width + 10, height: b.height + 10 };
      } catch { /* fallback */ }

      let startKeyframe: Record<string, unknown>;
      let endKeyframe: Record<string, unknown>;

      switch (direction) {
        case 'left':
          startKeyframe = { x: bbox.x, y: bbox.y, width: 0, height: bbox.height };
          endKeyframe = { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
          rect.setAttribute('x', String(bbox.x));
          rect.setAttribute('y', String(bbox.y));
          rect.setAttribute('width', '0');
          rect.setAttribute('height', String(bbox.height));
          break;
        case 'right':
          startKeyframe = { x: bbox.x + bbox.width, y: bbox.y, width: 0, height: bbox.height };
          endKeyframe = { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
          rect.setAttribute('x', String(bbox.x + bbox.width));
          rect.setAttribute('y', String(bbox.y));
          rect.setAttribute('width', '0');
          rect.setAttribute('height', String(bbox.height));
          break;
        case 'down':
          startKeyframe = { x: bbox.x, y: bbox.y, width: bbox.width, height: 0 };
          endKeyframe = { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
          rect.setAttribute('x', String(bbox.x));
          rect.setAttribute('y', String(bbox.y));
          rect.setAttribute('width', String(bbox.width));
          rect.setAttribute('height', '0');
          break;
        case 'up':
          startKeyframe = { x: bbox.x, y: bbox.y + bbox.height, width: bbox.width, height: 0 };
          endKeyframe = { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
          rect.setAttribute('x', String(bbox.x));
          rect.setAttribute('y', String(bbox.y + bbox.height));
          rect.setAttribute('width', String(bbox.width));
          rect.setAttribute('height', '0');
          break;
        default:
          startKeyframe = { x: bbox.x, y: bbox.y, width: 0, height: bbox.height };
          endKeyframe = { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
      }

      rect.animate([startKeyframe as Keyframe, endKeyframe as Keyframe], {
        duration,
        easing,
        delay,
        fill: 'forwards',
      });
    },
  };
}
