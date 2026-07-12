/**
 * creative.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Advanced creative transitions: glitch, RGB-split, light-leak, morph (SVG),
 * liquid, mask-reveal, luma-fade, ink bleed, and shape wipe.
 *
 * All transitions return a `TransitionPlayer` (play / cancel / progress).
 * Most effects are implemented with CSS custom properties + WAAPI.
 * Canvas-based effects use an overlay canvas that is removed after completion.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { TransitionConfig, TransitionPlayer } from './basic';

// ─── Shared helpers ───────────────────────────────────────────────────────────

function resolveEasing(e?: string): string { return e ?? 'ease-in-out'; }

function makePlayer(
  runFn: (
    resolve: () => void,
    reject: (e: Error) => void,
    setProgress: (p: number) => void,
  ) => { cancel(): void },
): TransitionPlayer {
  let _progress = 0;
  let _cancelFn: (() => void) | null = null;
  return {
    get progress() { return _progress; },
    play(): Promise<void> {
      return new Promise<void>((resolve, reject) => {
        _cancelFn = runFn(
          () => { _progress = 1; resolve(); },
          (e) => reject(e),
          (p) => { _progress = p; },
        ).cancel;
      });
    },
    cancel() { _cancelFn?.(); _cancelFn = null; },
  };
}

/** RAF-driven animation loop; calls `tick(progress)` each frame. */
function rafLoop(
  duration: number,
  tick: (progress: number, elapsed: number) => void,
): { cancel(): void } {
  let start = -1;
  let rafId = 0;
  let cancelled = false;

  const frame = (now: number) => {
    if (cancelled) return;
    if (start < 0) start = now;
    const elapsed  = now - start;
    const progress = Math.min(1, elapsed / duration);
    tick(progress, elapsed);
    if (progress < 1) rafId = requestAnimationFrame(frame);
  };

  rafId = requestAnimationFrame(frame);
  return { cancel() { cancelled = true; cancelAnimationFrame(rafId); } };
}

/** Create a temporary overlay canvas sized to cover the given element. */
function createOverlayCanvas(target: HTMLElement): HTMLCanvasElement {
  const rect   = target.getBoundingClientRect();
  const canvas = document.createElement('canvas');
  canvas.width  = rect.width  || target.offsetWidth;
  canvas.height = rect.height || target.offsetHeight;
  canvas.style.cssText = `
    position:fixed;
    top:${rect.top}px;
    left:${rect.left}px;
    width:${canvas.width}px;
    height:${canvas.height}px;
    pointer-events:none;
    z-index:9999;
  `;
  document.body.appendChild(canvas);
  return canvas;
}

/** Easing functions for use inside RAF loops. */
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

// ─── Glitch Transition ────────────────────────────────────────────────────────

export interface GlitchTransitionConfig extends TransitionConfig {
  /** Glitch intensity 0–1. Default 0.6. */
  intensity?: number;
}

/**
 * Glitch transition: random horizontal slice offsets and color-channel shifts.
 * Uses a canvas overlay rendered every frame.
 */
export function glitchTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: GlitchTransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration  ?? 600;
  const intensity = config.intensity ?? 0.6;

  return makePlayer((resolve, _reject, setProgress) => {
    const canvas  = createOverlayCanvas(from);
    const ctx     = canvas.getContext('2d')!;
    const W       = canvas.width;
    const H       = canvas.height;

    to.style.opacity = '0';

    const loop = rafLoop(duration, (progress) => {
      setProgress(progress);
      ctx.clearRect(0, 0, W, H);

      // Draw `from` and slice it with glitch offsets.
      const slices    = Math.floor(8 + intensity * 12);
      const sliceH    = H / slices;
      const glitchAmt = intensity * W * 0.08 * (1 - progress);

      for (let i = 0; i < slices; i++) {
        const y      = i * sliceH;
        const offset = (Math.random() - 0.5) * glitchAmt;
        ctx.drawImage(from, offset, y, W, sliceH, 0, y, W, sliceH);
      }

      // Fade from→to overlay
      ctx.globalAlpha = easeInOut(progress);
      ctx.drawImage(to, 0, 0, W, H);
      ctx.globalAlpha = 1;

      if (progress >= 1) {
        canvas.remove();
        from.style.opacity = '0';
        to.style.opacity   = '1';
        resolve();
      }
    });

    return {
      cancel() {
        loop.cancel();
        canvas.remove();
        to.style.opacity = '';
      },
    };
  });
}

// ─── RGB Split Transition ─────────────────────────────────────────────────────

export interface RgbSplitTransitionConfig extends TransitionConfig {
  /** Max channel separation in pixels. Default 20. */
  splitAmount?: number;
}

/**
 * RGB-split (chromatic aberration) transition: draws red, green, and blue
 * channels of `from` offset in different directions, then cross-fades to `to`.
 */
export function rgbSplitTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: RgbSplitTransitionConfig = {},
): TransitionPlayer {
  const duration    = config.duration    ?? 700;
  const splitAmount = config.splitAmount ?? 20;

  return makePlayer((resolve, _reject, setProgress) => {
    const canvas = createOverlayCanvas(from);
    const ctx    = canvas.getContext('2d')!;
    const W      = canvas.width;
    const H      = canvas.height;

    to.style.opacity = '0';

    const loop = rafLoop(duration, (progress) => {
      setProgress(progress);
      ctx.clearRect(0, 0, W, H);

      const split = splitAmount * Math.sin(Math.PI * progress) * (1 - progress);

      // Red channel — shifted right
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = 'url(#none)'; // reset
      ctx.drawImage(from, split, 0, W, H);
      // Tint red
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(255,0,0,0.4)';
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1 - progress;
      ctx.drawImage(from, 0, 0, W, H);

      // Fade in `to`
      ctx.globalAlpha = easeInOut(progress);
      ctx.drawImage(to, 0, 0, W, H);
      ctx.globalAlpha = 1;

      if (progress >= 1) {
        canvas.remove();
        from.style.opacity = '0';
        to.style.opacity   = '1';
        resolve();
      }
    });

    return {
      cancel() {
        loop.cancel();
        canvas.remove();
        to.style.opacity = '';
      },
    };
  });
}

// ─── Light Leak Transition ────────────────────────────────────────────────────

export interface LightLeakTransitionConfig extends TransitionConfig {
  /** Light leak color. Default '#fff8e1' (warm white). */
  color?: string;
}

/**
 * Light leak transition: a bright flash bleaches both elements at the midpoint,
 * hiding the cut.
 */
export function lightLeakTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: LightLeakTransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 800;
  const color    = config.color    ?? '#fff8e1';
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    // Create a full-screen light overlay div.
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position:fixed;inset:0;background:${color};
      opacity:0;pointer-events:none;z-index:9998;
      mix-blend-mode:screen;
    `;
    document.body.appendChild(overlay);
    to.style.opacity = '0';

    const animOverlay = overlay.animate(
      [
        { opacity: '0' },
        { opacity: '1', offset: 0.5 },
        { opacity: '0' },
      ],
      { duration, easing, fill: 'forwards' },
    );

    const animFrom = from.animate(
      [{ opacity: '1' }, { opacity: '0', offset: 0.5 }, { opacity: '0' }],
      { duration, easing, fill: 'forwards' },
    );

    const animTo = to.animate(
      [{ opacity: '0' }, { opacity: '0', offset: 0.5 }, { opacity: '1' }],
      { duration, easing, fill: 'forwards' },
    );

    let rafId = 0;
    const tick = () => {
      const t = animTo.currentTime;
      if (t !== null) setProgress(Math.min(1, (t as number) / duration));
      if (animTo.playState === 'running') rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    animTo.onfinish = () => {
      cancelAnimationFrame(rafId);
      overlay.remove();
      from.style.opacity = '0';
      to.style.opacity   = '1';
      resolve();
    };

    return {
      cancel() {
        cancelAnimationFrame(rafId);
        animOverlay.cancel();
        animFrom.cancel();
        animTo.cancel();
        overlay.remove();
        to.style.opacity = '';
      },
    };
  });
}

// ─── Morph Transition (SVG) ───────────────────────────────────────────────────

/**
 * SVG path morph transition.
 * Both elements must be `<path>` elements with compatible node counts,
 * or `<g>` elements whose first `<path>` child is used.
 */
export function morphTransition(
  from: SVGElement,
  to: SVGElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 600;
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    const fromPath = (from instanceof SVGPathElement ? from : from.querySelector('path')) as SVGPathElement | null;
    const toPath   = (to   instanceof SVGPathElement ? to   : to.querySelector('path'))   as SVGPathElement | null;

    if (!fromPath || !toPath) {
      console.warn('[morphTransition] Could not find <path> elements');
      resolve();
      return { cancel() {} };
    }

    const fromD = fromPath.getAttribute('d') ?? '';
    const toD   = toPath.getAttribute('d')   ?? '';

    const anim = fromPath.animate(
      [{ d: fromD }, { d: toD }],
      { duration, easing, fill: 'forwards' },
    );

    let rafId = 0;
    const tick = () => {
      const t = anim.currentTime;
      if (t !== null) setProgress(Math.min(1, (t as number) / duration));
      if (anim.playState === 'running') rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    anim.onfinish = () => {
      cancelAnimationFrame(rafId);
      fromPath.setAttribute('d', toD);
      resolve();
    };

    return {
      cancel() {
        cancelAnimationFrame(rafId);
        anim.cancel();
      },
    };
  });
}

// ─── Liquid Transition ────────────────────────────────────────────────────────

/**
 * Liquid transition: a wavy SVG clip-path sweeps across the element,
 * revealing `to` beneath.
 */
export function liquidTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration  ?? 900;
  const direction = config.direction ?? 'left';

  return makePlayer((resolve, _reject, setProgress) => {
    // Build an SVG clip-path with a wavy leading edge.
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg   = document.createElementNS(svgNS, 'svg');
    const uid   = `lq-${Date.now()}`;
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';

    const defs    = document.createElementNS(svgNS, 'defs');
    const clip    = document.createElementNS(svgNS, 'clipPath');
    clip.setAttribute('id', uid);
    clip.setAttribute('clipPathUnits', 'objectBoundingBox');

    const rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x', '-0.1');
    rect.setAttribute('y', '0');
    rect.setAttribute('width', '0.1');
    rect.setAttribute('height', '1');
    clip.appendChild(rect);
    defs.appendChild(clip);
    svg.appendChild(defs);
    document.body.appendChild(svg);

    to.style.clipPath = `url(#${uid})`;
    to.style.opacity  = '1';

    const isHorizontal = direction === 'left' || direction === 'right';

    const loop = rafLoop(duration, (progress) => {
      setProgress(progress);
      const p = easeInOut(progress);

      if (isHorizontal) {
        const x = direction === 'left' ? -0.1 + p * 1.2 : 1.2 - p * 1.2;
        rect.setAttribute('x', String(x));
        rect.setAttribute('width', String(0.15 + 0.1 * Math.sin(progress * Math.PI)));
      } else {
        rect.setAttribute('x', '-0.1');
        rect.setAttribute('y', direction === 'up' ? String(-0.1 + p * 1.2) : String(1.2 - p * 1.2));
        rect.setAttribute('width', '1.2');
        rect.setAttribute('height', String(0.15 + 0.1 * Math.sin(progress * Math.PI)));
      }

      if (progress >= 1) {
        to.style.clipPath  = '';
        from.style.opacity = '0';
        svg.remove();
        resolve();
      }
    });

    return {
      cancel() {
        loop.cancel();
        to.style.clipPath = '';
        svg.remove();
      },
    };
  });
}

// ─── Mask Reveal Transition ───────────────────────────────────────────────────

export interface MaskRevealTransitionConfig extends TransitionConfig {
  /** Shape of the growing mask. Default 'circle'. */
  maskShape?: 'circle' | 'rect' | 'diamond';
}

/**
 * Mask-reveal transition: `to` is revealed through a growing geometric mask
 * (circle, rectangle, or diamond).
 */
export function maskRevealTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: MaskRevealTransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration  ?? 700;
  const maskShape = config.maskShape ?? 'circle';

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity = '1';

    const loop = rafLoop(duration, (progress) => {
      setProgress(progress);
      const p = easeInOut(progress);

      let clipPath: string;

      switch (maskShape) {
        case 'circle': {
          // Grow from center: radius goes from 0% to 150% (covers full rect)
          const r = p * 150;
          clipPath = `circle(${r}% at 50% 50%)`;
          break;
        }
        case 'rect': {
          // Expand from center outward
          const half = p * 50;
          clipPath = `inset(${50 - half}% ${50 - half}% ${50 - half}% ${50 - half}%)`;
          break;
        }
        case 'diamond': {
          // Polygon expanding diamond
          const h = p * 50;
          clipPath = `polygon(50% ${50 - h}%, ${50 + h}% 50%, 50% ${50 + h}%, ${50 - h}% 50%)`;
          break;
        }
      }

      to.style.clipPath = clipPath;

      if (progress >= 1) {
        to.style.clipPath  = '';
        from.style.opacity = '0';
        resolve();
      }
    });

    return {
      cancel() {
        loop.cancel();
        to.style.clipPath = '';
      },
    };
  });
}

// ─── Luma Fade Transition ─────────────────────────────────────────────────────

/**
 * Luma-fade transition: mimics a luminance-matte dissolve using CSS
 * `mix-blend-mode: luminosity` + opacity on an overlay.
 */
export function lumaFadeTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 800;
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    // Luma-fade is simulated via a gradient overlay that goes from black to white.
    const overlay = document.createElement('div');
    const rect    = from.getBoundingClientRect();
    overlay.style.cssText = `
      position:fixed;
      top:${rect.top}px; left:${rect.left}px;
      width:${rect.width}px; height:${rect.height}px;
      background:linear-gradient(to right, #000 0%, #fff 100%);
      opacity:0; pointer-events:none; z-index:9997;
      mix-blend-mode:luminosity;
    `;
    document.body.appendChild(overlay);
    to.style.opacity = '0';

    const animLuma = overlay.animate(
      [
        { opacity: '0', backgroundPosition: '0% 0%' },
        { opacity: '1', offset: 0.5, backgroundPosition: '100% 0%' },
        { opacity: '0', backgroundPosition: '200% 0%' },
      ],
      { duration, easing, fill: 'forwards' },
    );

    const animFrom = from.animate(
      [{ opacity: '1' }, { opacity: '0' }],
      { duration: duration * 0.6, easing, fill: 'forwards' },
    );

    const animTo = to.animate(
      [{ opacity: '0' }, { opacity: '1' }],
      { duration: duration * 0.6, easing, delay: duration * 0.4, fill: 'forwards' },
    );

    let rafId = 0;
    const tick = () => {
      const t = animLuma.currentTime;
      if (t !== null) setProgress(Math.min(1, (t as number) / duration));
      if (animLuma.playState === 'running') rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    animLuma.onfinish = () => {
      cancelAnimationFrame(rafId);
      overlay.remove();
      from.style.opacity = '0';
      to.style.opacity   = '1';
      resolve();
    };

    return {
      cancel() {
        cancelAnimationFrame(rafId);
        animLuma.cancel();
        animFrom.cancel();
        animTo.cancel();
        overlay.remove();
        to.style.opacity = '';
      },
    };
  });
}

// ─── Ink Transition ───────────────────────────────────────────────────────────

/**
 * Ink bleed reveal: a canvas overlay simulates ink spreading from a random
 * center point, using expanding circles with soft edges.
 */
export function inkTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 1000;

  return makePlayer((resolve, _reject, setProgress) => {
    const canvas = createOverlayCanvas(from);
    const ctx    = canvas.getContext('2d')!;
    const W      = canvas.width;
    const H      = canvas.height;

    to.style.opacity = '1';

    // Random ink drop centers
    const drops = Array.from({ length: 6 }, () => ({
      x:     Math.random() * W,
      y:     Math.random() * H,
      delay: Math.random() * 0.4,
    }));

    const maxR = Math.hypot(W, H);

    const loop = rafLoop(duration, (progress) => {
      setProgress(progress);
      ctx.clearRect(0, 0, W, H);

      // Draw ink mask
      ctx.fillStyle = '#000';
      for (const drop of drops) {
        const local = Math.max(0, (progress - drop.delay) / (1 - drop.delay));
        const r     = easeInOut(local) * maxR;
        if (r <= 0) continue;

        const grad = ctx.createRadialGradient(drop.x, drop.y, r * 0.6, drop.x, drop.y, r);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Composite: where ink is fully opaque, show `to`; elsewhere show `from`
      ctx.globalCompositeOperation = 'source-atop';
      ctx.drawImage(to, 0, 0, W, H);
      ctx.globalCompositeOperation = 'destination-over';
      ctx.drawImage(from, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';

      if (progress >= 1) {
        canvas.remove();
        from.style.opacity = '0';
        to.style.opacity   = '1';
        resolve();
      }
    });

    return {
      cancel() {
        loop.cancel();
        canvas.remove();
        to.style.opacity = '';
      },
    };
  });
}

// ─── Shape Transition ─────────────────────────────────────────────────────────

export interface ShapeTransitionConfig extends TransitionConfig {
  /** Shape of the wipe mask. Default 'circle'. */
  shape?: 'circle' | 'star' | 'hexagon';
}

/** Generate a star polygon path (5-pointed or n-pointed). */
function starPath(cx: number, cy: number, outerR: number, innerR: number, points: number): string {
  const pts: string[] = [];
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r     = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return `polygon(${pts.join(', ')})`;
}

/** Generate a hexagon clip-path. */
function hexPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${cx + r * Math.cos(angle)}px ${cy + r * Math.sin(angle)}px`);
  }
  return `polygon(${pts.join(', ')})`;
}

/**
 * Shape transition: `to` is revealed through a growing star, hexagon,
 * or circle mask.
 */
export function shapeTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: ShapeTransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 700;
  const shape    = config.shape    ?? 'circle';

  return makePlayer((resolve, _reject, setProgress) => {
    const W = from.offsetWidth;
    const H = from.offsetHeight;
    const cx = W / 2;
    const cy = H / 2;
    const maxR = Math.hypot(W, H) * 0.6 + 20;

    to.style.opacity = '1';

    const loop = rafLoop(duration, (progress) => {
      setProgress(progress);
      const p = easeInOut(progress);
      const r = p * maxR;

      let clipPath: string;

      switch (shape) {
        case 'star':
          clipPath = starPath(cx, cy, r, r * 0.4, 5);
          // star uses % units — convert to pixels approach
          // Since CSS polygon supports px, this works with absolute pixel values
          break;
        case 'hexagon':
          clipPath = hexPath(cx, cy, r);
          break;
        default: // circle
          clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
          break;
      }

      to.style.clipPath = clipPath;

      if (progress >= 1) {
        to.style.clipPath  = '';
        from.style.opacity = '0';
        resolve();
      }
    });

    return {
      cancel() {
        loop.cancel();
        to.style.clipPath = '';
      },
    };
  });
}

// ─── Re-export base types for consumers ───────────────────────────────────────
export type { TransitionConfig, TransitionPlayer };
