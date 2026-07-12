"use client";

import mermaid from "mermaid";

let initialized = false;
let renderCounter = 0;

const PALETTE = {
  // Hand-picked, whiteboard-friendly colors (no indigo/blue per project rules)
  nodeBg: "#FFFFFF",
  nodeBorder: "#1F2937", // slate-800
  nodeText: "#0F172A", // slate-900
  edge: "#475569", // slate-600
  edgeLabel: "#0F172A",
  accent: "#F97316", // orange-500
  accent2: "#10B981", // emerald-500
  accent3: "#EC4899", // pink-500
  accent4: "#F59E0B", // amber-500
  accent5: "#14B8A6", // teal-500
};

function initMermaid() {
  if (initialized) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    theme: "base",
    fontFamily: '"Geist", "Inter", system-ui, sans-serif',
    themeVariables: {
      background: PALETTE.nodeBg,
      primaryColor: PALETTE.nodeBg,
      primaryTextColor: PALETTE.nodeText,
      primaryBorderColor: PALETTE.nodeBorder,
      lineColor: PALETTE.edge,
      secondaryColor: "#FEF3C7",
      tertiaryColor: "#FFFFFF",
      nodeBorder: PALETTE.nodeBorder,
      edgeLabelBackground: "#FFFFFF",
      clusterBkg: "#FFFFFF",
      clusterBorder: PALETTE.nodeBorder,
      // Sequential diagram colors
      actorBkg: PALETTE.nodeBg,
      actorBorder: PALETTE.nodeBorder,
      actorTextColor: PALETTE.nodeText,
      actorLineColor: PALETTE.edge,
      signalColor: PALETTE.edge,
      signalTextColor: PALETTE.nodeText,
      labelBoxBkgColor: PALETTE.nodeBg,
      labelBoxBorderColor: PALETTE.nodeBorder,
      labelTextColor: PALETTE.nodeText,
      // Mind map
      mainBkg: PALETTE.accent,
      mainTextColor: "#FFFFFF",
      nodeTextColor: PALETTE.nodeText,
      fontSize: "16px",
    },
    flowchart: {
      htmlLabels: false,
      curve: "basis",
      padding: 20,
      nodeSpacing: 50,
      rankSpacing: 60,
    },
    sequence: {
      actorMargin: 60,
      boxMargin: 12,
      noteMargin: 12,
      messageMargin: 35,
      mirrorActors: false,
    },
  });
  initialized = true;
}

export interface RenderedDiagram {
  svg: string;
  width: number;
  height: number;
}

/**
 * Render a mermaid code string into a sanitized SVG string.
 * Throws if rendering fails — caller should catch and show error state.
 */
export async function renderMermaid(code: string): Promise<RenderedDiagram> {
  initMermaid();
  const id = `mmd-${++renderCounter}-${Date.now()}`;
  const { svg } = await mermaid.render(id, code);

  // Extract intrinsic size from the svg string for responsive scaling.
  let width = 800;
  let height = 400;
  const widthMatch = svg.match(/\bwidth="([\d.]+)"/);
  const heightMatch = svg.match(/\bheight="([\d.]+)"/);
  if (widthMatch) width = parseFloat(widthMatch[1]);
  if (heightMatch) height = parseFloat(heightMatch[1]);
  // Cap absurd sizes
  width = Math.min(Math.max(width, 200), 2400);
  height = Math.min(Math.max(height, 150), 1800);

  // Make the SVG responsive: strip fixed width/height, keep viewBox.
  const responsiveSvg = svg
    .replace(/\bwidth="[\d.]+"/, `width="100%"`)
    .replace(/\bheight="[\d.]+"/, `height="100%"`)
    .replace(/<svg /, `<svg preserveAspectRatio="xMidYMid meet" `);

  return { svg: responsiveSvg, width, height };
}

/**
 * Parse the rendered SVG string into a DOM element we can manipulate.
 * Returns null if parsing fails.
 */
export function svgStringToElement(svgString: string): SVGSVGElement | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");
    const svgEl = doc.querySelector("svg");
    return svgEl as SVGSVGElement | null;
  } catch {
    return null;
  }
}

/**
 * Walk an SVG and return all path/line elements that look like edges
 * (so we can animate their stroke-dasharray to "draw" them).
 */
export function getDrawableEdges(svgEl: SVGSVGElement): SVGPathElement[] {
  const paths = Array.from(svgEl.querySelectorAll("path, line")) as SVGPathElement[];
  return paths.filter((p) => {
    const d = (p.getAttribute("d") ?? "").trim();
    // Skip tiny marker paths (arrowheads) — only keep real edges
    if (!d) return false;
    if (d.length < 8) return false;
    return true;
  });
}

/**
 * Set up a path to be "drawn" — set stroke-dasharray to its length, offset = length.
 * Returns the path's total length so the caller can animate the offset → 0.
 */
export function preparePathForDrawing(path: SVGPathElement): number {
  let length = 0;
  try {
    length = path.getTotalLength();
  } catch {
    length = 200; // fallback for non-path elements
  }
  if (!length || !isFinite(length)) length = 200;

  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length}`;
  path.style.transition = "none";
  return length;
}

/**
 * Animate the stroke offset from full → 0 over `durationMs`.
 * Returns a Promise that resolves when the animation completes.
 */
export function animatePathDraw(
  path: SVGPathElement,
  durationMs: number,
  delayMs = 0
): Promise<void> {
  return new Promise((resolve) => {
    const length = preparePathForDrawing(path);
    // Force reflow so the initial dashoffset takes effect
    void path.getBoundingClientRect();

    window.setTimeout(() => {
      path.style.transition = `stroke-dashoffset ${durationMs}ms cubic-bezier(0.65, 0, 0.35, 1)`;
      path.style.strokeDashoffset = "0";
    }, delayMs);

    const total = durationMs + delayMs;
    window.setTimeout(resolve, total + 30);
  });
}

/**
 * Reset a path back to fully drawn (no dash).
 */
export function finalizePath(path: SVGPathElement) {
  path.style.strokeDasharray = "";
  path.style.strokeDashoffset = "";
  path.style.transition = "";
}

/**
 * Animate all child shapes (rects, circles, polygons) of an SVG with a pop-in effect.
 */
export function animateShapePopIn(svgEl: SVGSVGElement, durationMs: number) {
  const shapes = svgEl.querySelectorAll(
    "rect, circle, polygon, ellipse, path"
  ) as NodeListOf<SVGElement>;
  shapes.forEach((shape, idx) => {
    const ctm = (shape as SVGGraphicsElement).getCTM?.();
    const cx = ctm ? ctm.e : 0;
    const cy = ctm ? ctm.f : 0;
    shape.style.transformOrigin = `${cx}px ${cy}px`;
    shape.style.transition = `opacity 250ms ease-out, transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1) ${idx * 40}ms`;
    shape.style.opacity = "0";
    shape.style.transform = "scale(0.7)";
    // Force reflow
    void shape.getBoundingClientRect();
    requestAnimationFrame(() => {
      shape.style.opacity = "1";
      shape.style.transform = "scale(1)";
    });
  });
}
