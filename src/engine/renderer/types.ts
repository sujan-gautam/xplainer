/**
 * @file types.ts
 * @module engine/renderer
 * @description
 * Core type definitions shared across all renderer backends
 * (Canvas 2D, SVG, WebGL).
 *
 * All geometry coordinates are in logical (CSS) pixels unless stated otherwise.
 */

// ---------------------------------------------------------------------------
// Render Context
// ---------------------------------------------------------------------------

/**
 * Minimal surface contract satisfied by every renderer backend.
 * Gives higher-level systems a backend-agnostic handle to the render target.
 */
export interface RenderContext {
  /** Logical width in CSS pixels. */
  width: number;
  /** Logical height in CSS pixels. */
  height: number;
  /** Device pixel ratio (e.g. 2 on Retina displays). */
  dpr: number;
  /** Erase all rendered content. */
  clear(): void;
  /** Push the current graphics state onto the stack. */
  save(): void;
  /** Pop and restore the most recently saved graphics state. */
  restore(): void;
}

// ---------------------------------------------------------------------------
// Gradient Stop
// ---------------------------------------------------------------------------

/**
 * A single colour stop for use in linear or radial gradients.
 */
export interface GradientStop {
  /** Position along the gradient axis, 0-1. */
  offset: number;
  /** CSS colour string (e.g. '#ff0000', 'rgba(0,0,0,0.5)'). */
  color: string;
}

// ---------------------------------------------------------------------------
// Draw Style
// ---------------------------------------------------------------------------

/**
 * Visual style properties applied when drawing any primitive shape or path.
 */
export interface DrawStyle {
  /** CSS fill colour, or 'none' to skip fill. */
  fill?: string;
  /** CSS stroke colour, or 'none' to skip stroke. */
  stroke?: string;
  /** Stroke width in logical pixels. Default: 1. */
  strokeWidth?: number;
  /** Global opacity, 0-1. Default: 1. */
  opacity?: number;
  /**
   * Gaussian blur radius in pixels applied to the shape (Canvas: filter;
   * SVG: feGaussianBlur).
   */
  blur?: number;
  /** Drop-shadow descriptor. */
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  /** Shape of the line-cap for open strokes. */
  lineCap?: 'butt' | 'round' | 'square';
  /** Shape of corners where two strokes meet. */
  lineJoin?: 'miter' | 'round' | 'bevel';
  /**
   * Dash pattern: alternating lengths of dash and gap in pixels.
   * An empty array or undefined produces a solid line.
   */
  lineDash?: number[];
  /**
   * Gradient object produced by createLinearGradient / createRadialGradient
   * (Canvas 2D), or a 'url(#id)' reference string (SVG).
   */
  gradient?: CanvasGradient | string;
  /** CSS blend mode applied to the shape. Default: 'normal'. */
  blendMode?: BlendMode;
  /** Miter limit; only meaningful when lineJoin is 'miter'. */
  miterLimit?: number;
}

// ---------------------------------------------------------------------------
// Text Style
// ---------------------------------------------------------------------------

/**
 * Extended style properties for text primitives.
 * Inherits everything from DrawStyle.
 */
export interface TextStyle extends DrawStyle {
  /** Font size in logical pixels. Default: 16. */
  fontSize?: number;
  /** Font family string. Default: 'sans-serif'. */
  fontFamily?: string;
  /** CSS font-weight value. Default: 'normal'. */
  fontWeight?: string | number;
  /** CSS font-style. Default: 'normal'. */
  fontStyle?: 'normal' | 'italic' | 'oblique';
  /** Horizontal alignment of text relative to the anchor point. */
  textAlign?: CanvasTextAlign;
  /** Vertical baseline alignment relative to the anchor point. */
  textBaseline?: CanvasTextBaseline;
  /** Letter-spacing in pixels. Default: 0. */
  letterSpacing?: number;
  /** Maximum render width for text wrapping (Canvas). */
  maxWidth?: number;
  /**
   * Text decoration: 'underline', 'line-through', etc.
   * Rendered programmatically in Canvas 2D; native attribute in SVG.
   */
  textDecoration?: string;
}

// ---------------------------------------------------------------------------
// Transform
// ---------------------------------------------------------------------------

/**
 * 2-D affine transform descriptor. Applied in SRT order:
 * scale -> rotate -> translate (plus optional skew).
 */
export interface Transform {
  /** Horizontal translation in logical pixels. */
  x: number;
  /** Vertical translation in logical pixels. */
  y: number;
  /** Horizontal scale factor. 1 = no scale. */
  scaleX: number;
  /** Vertical scale factor. 1 = no scale. */
  scaleY: number;
  /** Rotation angle in radians (positive = clockwise). */
  rotation: number;
  /** Horizontal skew angle in radians. */
  skewX: number;
  /** Vertical skew angle in radians. */
  skewY: number;
  /**
   * Optional transform origin in logical pixels.
   * Defaults to [0, 0] (top-left).
   */
  origin?: [number, number];
}

/**
 * Produce a default identity Transform (no movement, no scale change).
 */
export function identityTransform(): Transform {
  return { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, skewX: 0, skewY: 0 };
}

// ---------------------------------------------------------------------------
// Blend Mode
// ---------------------------------------------------------------------------

/**
 * CSS / Canvas 2D composite operation identifiers.
 */
export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'lighten'
  | 'darken'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity';

// ---------------------------------------------------------------------------
// SVG Filter Effects (for SVGRenderer.createFilter)
// ---------------------------------------------------------------------------

/** Discriminated union of SVG filter primitive descriptors. */
export type SVGFilterEffect =
  | { type: 'blur'; stdDeviation: number }
  | { type: 'colorMatrix'; values: string }
  | { type: 'dropShadow'; dx: number; dy: number; stdDeviation: number; floodColor?: string; floodOpacity?: number }
  | { type: 'composite'; operator: 'over' | 'in' | 'out' | 'atop' | 'xor' | 'arithmetic'; k1?: number; k2?: number; k3?: number; k4?: number }
  | { type: 'morphology'; operator: 'erode' | 'dilate'; radius: number }
  | { type: 'turbulence'; baseFrequency: number; numOctaves?: number; seed?: number; stitchTiles?: 'stitch' | 'noStitch'; fractalNoise?: boolean }
  | { type: 'displacementMap'; scale: number; xChannelSelector?: string; yChannelSelector?: string }
  | { type: 'flood'; floodColor: string; floodOpacity?: number }
  | { type: 'merge'; inputs?: string[] };
