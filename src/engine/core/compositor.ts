/**
 * compositor.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Layer compositor for z-ordered, blended rendering.
 *
 * Manages a collection of named layers, each with a z-index, opacity,
 * blend mode, and visibility flag. Provides methods to add/remove/reorder
 * layers and to apply blend-mode arithmetic between image data buffers.
 *
 * The compositor itself is renderer-agnostic: it stores layer metadata and
 * provides blend-mode helper functions that work on raw RGBA pixel values.
 * Actual rendering (Canvas 2D, WebGL, DOM, etc.) is the caller's concern.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Types ────────────────────────────────────────────────────────────────────

/**
 * Supported blend modes, matching the CSS `mix-blend-mode` / Canvas 2D
 * `globalCompositeOperation` vocabulary where possible.
 */
export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'lighten'
  | 'darken'
  | 'add';

/** The full descriptor for a composited layer. */
export interface CompositorLayer {
  /** Unique string identifier. */
  id: string;
  /**
   * Rendering order: higher z-index renders on top.
   * Layers with the same z-index render in insertion order.
   */
  zIndex: number;
  /** Layer opacity, clamped to [0, 1]. */
  opacity: number;
  /** Blend mode applied when compositing this layer onto the stack below it. */
  blendMode: BlendMode;
  /** Whether this layer participates in compositing. */
  visible: boolean;
  /** Optional arbitrary metadata for the caller to store per-layer data. */
  meta?: Record<string, unknown>;
}

/** Input for addLayer — all fields except id are optional. */
export type CompositorLayerInit = Partial<CompositorLayer> & { id: string };

// ─── Blend-mode pixel math ────────────────────────────────────────────────────

/**
 * Apply a blend mode to two normalised channel values [0, 1].
 *
 * @param base    Bottom layer channel value (0–1).
 * @param blend   Top layer channel value (0–1).
 * @param mode    The blend mode to apply.
 * @returns       Blended channel value (0–1), not clamped.
 */
export function blendChannel(
  base: number,
  blend: number,
  mode: BlendMode,
): number {
  switch (mode) {
    case 'normal':
      return blend;

    case 'multiply':
      return base * blend;

    case 'screen':
      return 1 - (1 - base) * (1 - blend);

    case 'overlay':
      return base < 0.5
        ? 2 * base * blend
        : 1 - 2 * (1 - base) * (1 - blend);

    case 'lighten':
      return Math.max(base, blend);

    case 'darken':
      return Math.min(base, blend);

    case 'add':
      return Math.min(1, base + blend);

    default:
      return blend;
  }
}

/**
 * Apply opacity and blend mode to a full RGBA pixel tuple.
 *
 * @param base        [r, g, b, a] of the bottom layer (0–255).
 * @param top         [r, g, b, a] of the top layer (0–255).
 * @param opacity     Opacity of the top layer (0–1).
 * @param mode        Blend mode to apply.
 * @returns           Composited [r, g, b, a] (0–255, rounded).
 */
export function blendPixel(
  base: [number, number, number, number],
  top: [number, number, number, number],
  opacity: number,
  mode: BlendMode,
): [number, number, number, number] {
  const br = base[0] / 255;
  const bg = base[1] / 255;
  const bb = base[2] / 255;
  const ba = base[3] / 255;

  const tr = top[0] / 255;
  const tg = top[1] / 255;
  const tb = top[2] / 255;
  const ta = (top[3] / 255) * opacity;

  // Blend each channel.
  const blendedR = blendChannel(br, tr, mode);
  const blendedG = blendChannel(bg, tg, mode);
  const blendedB = blendChannel(bb, tb, mode);

  // Alpha compositing (Porter-Duff "over").
  const outA = ta + ba * (1 - ta);
  if (outA < 1e-10) return [0, 0, 0, 0];

  const outR = (blendedR * ta + br * ba * (1 - ta)) / outA;
  const outG = (blendedG * ta + bg * ba * (1 - ta)) / outA;
  const outB = (blendedB * ta + bb * ba * (1 - ta)) / outA;

  return [
    Math.round(Math.min(255, outR * 255)),
    Math.round(Math.min(255, outG * 255)),
    Math.round(Math.min(255, outB * 255)),
    Math.round(Math.min(255, outA * 255)),
  ];
}

// ─── Compositor class ─────────────────────────────────────────────────────────

/**
 * Manages a z-ordered collection of named compositing layers.
 *
 * @example
 * ```ts
 * const comp = new Compositor();
 * comp.addLayer({ id: 'bg',      zIndex: 0, blendMode: 'normal'   });
 * comp.addLayer({ id: 'fx',      zIndex: 1, blendMode: 'screen'   });
 * comp.addLayer({ id: 'overlay', zIndex: 2, blendMode: 'multiply' });
 *
 * comp.setOpacity('fx', 0.5);
 * const sorted = comp.sortedLayers; // iterate bottom-to-top for rendering
 * ```
 */
export class Compositor {
  private _layers: Map<string, CompositorLayer> = new Map();

  // ── Change notification ────────────────────────────────────────────────────
  private _changeListeners: Array<(layers: CompositorLayer[]) => void> = [];

  // ── Public API ─────────────────────────────────────────────────────────────

  /**
   * Add a new layer. Existing layer with the same id is replaced.
   *
   * @param init  Layer descriptor; defaults: zIndex=0, opacity=1, blendMode='normal', visible=true.
   */
  addLayer(init: CompositorLayerInit): this {
    const layer: CompositorLayer = {
      zIndex:    init.zIndex    ?? 0,
      opacity:   Math.max(0, Math.min(1, init.opacity ?? 1)),
      blendMode: init.blendMode ?? 'normal',
      visible:   init.visible   ?? true,
      meta:      init.meta,
      id:        init.id,
    };
    this._layers.set(init.id, layer);
    this._notify();
    return this;
  }

  /**
   * Remove a layer by id. No-op if the id does not exist.
   */
  removeLayer(id: string): this {
    if (this._layers.delete(id)) this._notify();
    return this;
  }

  /**
   * Retrieve a layer by id. Returns undefined if not found.
   */
  getLayer(id: string): CompositorLayer | undefined {
    return this._layers.get(id);
  }

  /**
   * Returns all layers sorted by ascending z-index (render bottom-to-top).
   * Layers with equal z-index retain insertion order.
   */
  get sortedLayers(): CompositorLayer[] {
    return [...this._layers.values()].sort((a, b) => a.zIndex - b.zIndex);
  }

  /**
   * Returns only visible, sorted layers.
   */
  get visibleLayers(): CompositorLayer[] {
    return this.sortedLayers.filter((l) => l.visible);
  }

  /**
   * Reorder layers by providing an ordered array of layer IDs.
   * IDs are assigned ascending z-indices (0, 1, 2, …) matching the array order.
   * IDs not present in the array are left at their current z-index.
   *
   * @param ids  Ordered array of layer ids, from bottom to top.
   */
  reorder(ids: string[]): this {
    ids.forEach((id, index) => {
      const layer = this._layers.get(id);
      if (layer) layer.zIndex = index;
    });
    this._notify();
    return this;
  }

  /**
   * Set a layer's opacity.
   *
   * @param id       Layer id.
   * @param opacity  New opacity value, clamped to [0, 1].
   */
  setOpacity(id: string, opacity: number): this {
    const layer = this._layers.get(id);
    if (layer) {
      layer.opacity = Math.max(0, Math.min(1, opacity));
      this._notify();
    }
    return this;
  }

  /**
   * Set a layer's blend mode.
   *
   * @param id    Layer id.
   * @param mode  New blend mode.
   */
  setBlend(id: string, mode: BlendMode): this {
    const layer = this._layers.get(id);
    if (layer) {
      layer.blendMode = mode;
      this._notify();
    }
    return this;
  }

  /**
   * Set a layer's z-index directly.
   *
   * @param id      Layer id.
   * @param zIndex  New z-index (any integer, can be negative).
   */
  setZIndex(id: string, zIndex: number): this {
    const layer = this._layers.get(id);
    if (layer) {
      layer.zIndex = zIndex;
      this._notify();
    }
    return this;
  }

  /**
   * Show or hide a layer.
   *
   * @param id       Layer id.
   * @param visible  Visibility flag.
   */
  setVisible(id: string, visible: boolean): this {
    const layer = this._layers.get(id);
    if (layer) {
      layer.visible = visible;
      this._notify();
    }
    return this;
  }

  /**
   * Toggle a layer's visibility.
   *
   * @param id  Layer id.
   * @returns   The new visibility state, or undefined if the layer was not found.
   */
  toggleVisible(id: string): boolean | undefined {
    const layer = this._layers.get(id);
    if (!layer) return undefined;
    layer.visible = !layer.visible;
    this._notify();
    return layer.visible;
  }

  /**
   * Update arbitrary metadata stored on a layer.
   *
   * @param id    Layer id.
   * @param meta  Partial metadata to merge in.
   */
  setMeta(id: string, meta: Record<string, unknown>): this {
    const layer = this._layers.get(id);
    if (layer) {
      layer.meta = { ...layer.meta, ...meta };
      this._notify();
    }
    return this;
  }

  /** Total number of layers (visible and hidden). */
  get layerCount(): number {
    return this._layers.size;
  }

  /** Returns true if a layer with the given id exists. */
  hasLayer(id: string): boolean {
    return this._layers.has(id);
  }

  /** Remove all layers. */
  clear(): this {
    this._layers.clear();
    this._notify();
    return this;
  }

  // ── Change notifications ───────────────────────────────────────────────────

  /**
   * Subscribe to layer change events (add/remove/reorder/property change).
   *
   * @param fn  Called with the current sorted layer list after every change.
   * @returns   An unsubscribe function.
   */
  onChange(fn: (layers: CompositorLayer[]) => void): () => void {
    this._changeListeners.push(fn);
    return () => {
      this._changeListeners = this._changeListeners.filter((l) => l !== fn);
    };
  }

  private _notify(): void {
    if (this._changeListeners.length === 0) return;
    const sorted = this.sortedLayers;
    for (const fn of this._changeListeners) fn(sorted);
  }

  // ── Canvas 2D helper ───────────────────────────────────────────────────────

  /**
   * Apply this compositor's layer stack to a Canvas 2D context.
   *
   * For each visible layer (bottom to top) the caller's `renderFn` is invoked
   * with the context configured to use the layer's opacity and blend mode.
   * The context state is saved/restored around each layer.
   *
   * @param ctx       A Canvas 2D rendering context.
   * @param renderFn  Called per visible layer; should draw the layer's content.
   */
  applyToCanvas(
    ctx: CanvasRenderingContext2D,
    renderFn: (ctx: CanvasRenderingContext2D, layer: CompositorLayer) => void,
  ): void {
    for (const layer of this.visibleLayers) {
      ctx.save();
      ctx.globalAlpha = layer.opacity;

      // Map our blend modes to Canvas 2D composite operations.
      const op = blendModeToCanvasOp(layer.blendMode);
      ctx.globalCompositeOperation = op;

      renderFn(ctx, layer);
      ctx.restore();
    }
  }
}

// ─── Canvas blend mode mapping ────────────────────────────────────────────────

/**
 * Map a `BlendMode` to the nearest Canvas 2D `globalCompositeOperation` string.
 */
export function blendModeToCanvasOp(mode: BlendMode): GlobalCompositeOperation {
  switch (mode) {
    case 'normal':   return 'source-over';
    case 'multiply': return 'multiply';
    case 'screen':   return 'screen';
    case 'overlay':  return 'overlay';
    case 'lighten':  return 'lighten';
    case 'darken':   return 'darken';
    case 'add':      return 'lighter';
    default:         return 'source-over';
  }
}
