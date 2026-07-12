/**
 * effects/lighting/bloom.ts
 * Bloom / glow implementations:
 *  – cssGlow   : DOM element CSS filter + text-shadow / box-shadow animation
 *  – canvasBloom: multi-pass additive blur on a canvas context (threshold + blend)
 *  – svgBloom  : SVG feGaussianBlur + feComponentTransfer filter applied inline
 */

// ---------------------------------------------------------------------------
// cssGlow
// ---------------------------------------------------------------------------

export interface CssGlowConfig {
  /** Glow colour (default "#ffffff") */
  color?: string;
  /** Intensity 1–10 (controls blur spread, default 5) */
  intensity?: number;
  /** If true, the glow pulses with a CSS animation (default false) */
  animated?: boolean;
  /** Pulse frequency in seconds (default 1.5) */
  pulseSpeed?: number;
}

const CSS_GLOW_KEYFRAME_ID = "__engine_glow_kf__";

function ensureGlowKeyframes(): void {
  if (document.getElementById(CSS_GLOW_KEYFRAME_ID)) return;
  const style = document.createElement("style");
  style.id = CSS_GLOW_KEYFRAME_ID;
  style.textContent = `
    @keyframes __engine_glow_pulse {
      0%, 100% { filter: var(--glow-filter-low); }
      50%       { filter: var(--glow-filter-high); }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Apply a CSS-based glow to any HTMLElement via `filter: drop-shadow(…)`.
 *
 * @example
 * const glow = cssGlow(myDiv, { color: '#ff0088', intensity: 7, animated: true });
 * glow.apply();
 * // later
 * glow.remove();
 */
export function cssGlow(
  el: HTMLElement,
  config: CssGlowConfig = {}
): {
  apply(): void;
  remove(): void;
  update(cfg: CssGlowConfig): void;
} {
  let cfg: Required<CssGlowConfig> = {
    color: config.color ?? "#ffffff",
    intensity: config.intensity ?? 5,
    animated: config.animated ?? false,
    pulseSpeed: config.pulseSpeed ?? 1.5,
  };

  function buildFilter(intensity: number): string {
    const blur = intensity * 3;
    const spread = intensity;
    return (
      `drop-shadow(0 0 ${blur}px ${cfg.color}) ` +
      `drop-shadow(0 0 ${spread}px ${cfg.color})`
    );
  }

  function apply(): void {
    if (cfg.animated) {
      ensureGlowKeyframes();
      el.style.setProperty("--glow-filter-low", buildFilter(cfg.intensity * 0.4));
      el.style.setProperty("--glow-filter-high", buildFilter(cfg.intensity));
      el.style.animation = `__engine_glow_pulse ${cfg.pulseSpeed}s ease-in-out infinite`;
    } else {
      el.style.filter = buildFilter(cfg.intensity);
    }
  }

  function remove(): void {
    el.style.filter = "";
    el.style.animation = "";
    el.style.removeProperty("--glow-filter-low");
    el.style.removeProperty("--glow-filter-high");
  }

  function update(newCfg: CssGlowConfig): void {
    cfg = { ...cfg, ...newCfg };
    remove();
    apply();
  }

  return { apply, remove, update };
}

// ---------------------------------------------------------------------------
// canvasBloom
// ---------------------------------------------------------------------------

/**
 * Apply a bloom post-process to the current canvas frame.
 *
 * Algorithm:
 *  1. Read current pixels.
 *  2. Threshold bright pixels.
 *  3. Draw a series of progressively blurred, down-scaled off-screen copies.
 *  4. Composite them back additively onto the main context.
 *
 * @param ctx       Target 2D context (canvas must be non-tainted).
 * @param threshold Luminance threshold 0–1 (default 0.6).
 * @param intensity Additive opacity per bloom pass (default 0.4).
 */
export function canvasBloom(
  ctx: CanvasRenderingContext2D,
  threshold = 0.6,
  intensity = 0.4
): void {
  const { width, height } = ctx.canvas;

  // ---- 1. Extract bright pixels ----
  const imageData = ctx.getImageData(0, 0, width, height);
  const src = imageData.data;
  const brightData = new Uint8ClampedArray(src.length);

  for (let i = 0; i < src.length; i += 4) {
    const r = src[i] / 255;
    const g = src[i + 1] / 255;
    const b = src[i + 2] / 255;
    // Perceived luminance
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum >= threshold) {
      brightData[i] = src[i];
      brightData[i + 1] = src[i + 1];
      brightData[i + 2] = src[i + 2];
      brightData[i + 3] = src[i + 3];
    }
  }

  // ---- 2. Draw bright layer to off-screen canvas ----
  const offA = new OffscreenCanvas(width, height);
  const ctxA = offA.getContext("2d")!;
  ctxA.putImageData(new ImageData(brightData, width, height), 0, 0);

  // ---- 3. Bloom passes: scale down, blur (via filter), scale up ----
  const passes = [
    { scale: 0.5, blur: 4 },
    { scale: 0.25, blur: 8 },
    { scale: 0.125, blur: 12 },
  ];

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = intensity;

  for (const { scale, blur } of passes) {
    const pw = Math.max(1, Math.floor(width * scale));
    const ph = Math.max(1, Math.floor(height * scale));

    const pass = new OffscreenCanvas(pw, ph);
    const pCtx = pass.getContext("2d")!;
    pCtx.filter = `blur(${blur}px)`;
    pCtx.drawImage(offA, 0, 0, pw, ph);

    ctx.drawImage(pass, 0, 0, width, height);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// svgBloom
// ---------------------------------------------------------------------------

export interface SvgBloomConfig {
  /** Blur radius in px (default 6) */
  blur?: number;
  /** Additive strength (default 2) */
  strength?: number;
}

/**
 * Apply a bloom effect to an SVG element using an inline `<filter>`.
 * Creates a feGaussianBlur + feBlend(mode=screen) filter chain.
 */
export function svgBloom(
  el: SVGElement,
  config: SvgBloomConfig = {}
): { apply(): void; remove(): void } {
  const blur = config.blur ?? 6;
  const strength = config.strength ?? 2;
  const filterId = `__engine_svg_bloom_${Math.random().toString(36).slice(2)}`;

  function apply(): void {
    const svgRoot =
      el.ownerSVGElement ??
      (el instanceof SVGSVGElement ? el : null);

    if (!svgRoot) {
      console.warn("svgBloom: element has no ownerSVGElement");
      return;
    }

    const NS = "http://www.w3.org/2000/svg";

    const defs =
      svgRoot.querySelector("defs") ??
      (() => {
        const d = document.createElementNS(NS, "defs");
        svgRoot.insertBefore(d, svgRoot.firstChild);
        return d;
      })();

    const filter = document.createElementNS(NS, "filter");
    filter.setAttribute("id", filterId);
    filter.setAttribute("x", "-50%");
    filter.setAttribute("y", "-50%");
    filter.setAttribute("width", "200%");
    filter.setAttribute("height", "200%");
    filter.setAttribute("color-interpolation-filters", "sRGB");

    // 1. Blur the source
    const feBlur = document.createElementNS(NS, "feGaussianBlur");
    feBlur.setAttribute("stdDeviation", String(blur));
    feBlur.setAttribute("result", "blurred");

    // 2. Boost the blurred signal
    const feComp = document.createElementNS(NS, "feComponentTransfer");
    feComp.setAttribute("in", "blurred");
    feComp.setAttribute("result", "boosted");
    const feFuncR = document.createElementNS(NS, "feFuncR");
    feFuncR.setAttribute("type", "linear");
    feFuncR.setAttribute("slope", String(strength));
    const feFuncG = document.createElementNS(NS, "feFuncG");
    feFuncG.setAttribute("type", "linear");
    feFuncG.setAttribute("slope", String(strength));
    const feFuncB = document.createElementNS(NS, "feFuncB");
    feFuncB.setAttribute("type", "linear");
    feFuncB.setAttribute("slope", String(strength));
    feComp.append(feFuncR, feFuncG, feFuncB);

    // 3. Screen-blend boosted glow back over original
    const feMerge = document.createElementNS(NS, "feMerge");
    const n1 = document.createElementNS(NS, "feMergeNode");
    n1.setAttribute("in", "SourceGraphic");
    const n2 = document.createElementNS(NS, "feMergeNode");
    n2.setAttribute("in", "boosted");
    feMerge.append(n1, n2);

    filter.append(feBlur, feComp, feMerge);
    defs.appendChild(filter);

    el.setAttribute("filter", `url(#${filterId})`);
  }

  function remove(): void {
    el.removeAttribute("filter");
    const existing = document.getElementById(filterId);
    existing?.parentNode?.removeChild(existing);
  }

  return { apply, remove };
}
