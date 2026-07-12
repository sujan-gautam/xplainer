/**
 * svg-loader.ts
 * Parses and loads SVG strings into Image objects for Canvas2D rendering.
 */

export class SVGLoader {
  private static cache = new Map<string, HTMLImageElement>();
  private static loading = new Map<string, Promise<HTMLImageElement>>();

  /** Loads an SVG string into an HTMLImageElement */
  public static async loadSvgString(id: string, svgString: string, color?: string): Promise<HTMLImageElement> {
    if (this.cache.has(id)) return this.cache.get(id)!;
    if (this.loading.has(id)) return this.loading.get(id)!;

    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      let finalSvg = svgString;
      if (color) {
        // Simple color replacement for currentColor
        finalSvg = finalSvg.replace(/currentColor/g, color);
      }
      
      const blob = new Blob([finalSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      
      img.onload = () => {
        this.cache.set(id, img);
        this.loading.delete(id);
        URL.revokeObjectURL(url);
        resolve(img);
      };
      
      img.onerror = (e) => {
        this.loading.delete(id);
        URL.revokeObjectURL(url);
        reject(e);
      };
      
      img.src = url;
    });

    this.loading.set(id, promise);
    return promise;
  }

  public static get(id: string): HTMLImageElement | undefined {
    return this.cache.get(id);
  }
}
