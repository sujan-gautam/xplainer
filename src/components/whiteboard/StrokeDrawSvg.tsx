"use client";

import { useEffect, useRef } from "react";
import Vivus from "vivus";
import rough from "roughjs";

/**
 * StrokeDrawSvg — wraps an SVG with vivus.js stroke-draw animation.
 * The SVG paths animate as if being drawn by a pen.
 */

interface StrokeDrawSvgProps {
  svgString: string;
  size: number;
  isHighlighted?: boolean;
  duration?: number; // ms for the draw animation
  sketchy?: boolean; // if true, use rough.js for hand-drawn look
}

export function StrokeDrawSvg({
  svgString,
  size,
  isHighlighted,
  duration = 800,
  sketchy = false,
}: StrokeDrawSvgProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const vivusRef = useRef<Vivus | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Parse the SVG string
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");
    const svgEl = doc.querySelector("svg");
    if (!svgEl) return;

    // Set size
    svgEl.setAttribute("width", String(size));
    svgEl.setAttribute("height", String(size));
    svgEl.setAttribute("id", `vivus-svg-${Date.now()}-${Math.random()}`);

    // Apply sketchy look with rough.js if requested
    if (sketchy) {
      applySketchyLook(svgEl);
    }

    // Ensure all paths have stroke for vivus to animate
    const paths = svgEl.querySelectorAll("path, line, polyline, polygon, rect, circle, ellipse");
    paths.forEach((path) => {
      if (!path.getAttribute("stroke")) {
        path.setAttribute("stroke", "#1F2937");
        path.setAttribute("stroke-width", "2");
        path.setAttribute("fill", "none");
      }
    });

    // Clear container and inject SVG
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(svgEl);

    // Initialize vivus for stroke-draw animation
    const svgId = svgEl.getAttribute("id");
    if (svgId) {
      vivusRef.current = new Vivus(svgId, {
        duration: duration / 10, // vivus uses frames, not ms
        type: "sync",
        animTimingFunction: Vivus.EASE_OUT,
      });
    }

    return () => {
      vivusRef.current = null;
    };
  }, [svgString, size, duration, sketchy]);

  // Re-play animation when highlighted
  useEffect(() => {
    if (isHighlighted && vivusRef.current) {
      vivusRef.current.reset().play();
    }
  }, [isHighlighted]);

  return (
    <div
      ref={containerRef}
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    />
  );
}

/**
 * Apply rough.js hand-drawn sketchy look to an SVG.
 * Converts clean shapes into a wobbly, hand-sketched style.
 */
function applySketchyLook(svgEl: SVGElement) {
  try {
    const rect = svgEl.getBoundingClientRect();
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const rc = rough.canvas(canvas);

    // Draw rough versions of shapes
    const shapes = svgEl.querySelectorAll("rect, circle, line, path");
    shapes.forEach((shape) => {
      const tag = shape.tagName.toLowerCase();
      if (tag === "rect") {
        const x = parseFloat(shape.getAttribute("x") || "0");
        const y = parseFloat(shape.getAttribute("y") || "0");
        const w = parseFloat(shape.getAttribute("width") || "50");
        const h = parseFloat(shape.getAttribute("height") || "50");
        rc.rectangle(x, y, w, h, { stroke: "#1F2937", strokeWidth: 2, fill: "#FFFFFF", fillStyle: "hachure" });
      } else if (tag === "circle") {
        const cx = parseFloat(shape.getAttribute("cx") || "32");
        const cy = parseFloat(shape.getAttribute("cy") || "32");
        const r = parseFloat(shape.getAttribute("r") || "20");
        rc.circle(cx, cy, r * 2, { stroke: "#1F2937", strokeWidth: 2 });
      }
    });
  } catch {
    // rough.js failed — keep the original SVG
  }
}
