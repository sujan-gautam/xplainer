import { Canvas2DRenderer } from './canvas2d';
import { SVGRenderer } from './svg';
import { WebGLRenderer } from './webgl';

export type RendererType = 'canvas2d' | 'svg' | 'webgl';

export function createRenderer(type: RendererType, target: HTMLElement | string) {
  let container: HTMLElement;
  if (typeof target === 'string') {
    const el = document.querySelector(target);
    if (!el) throw new Error(`Target ${target} not found`);
    container = el as HTMLElement;
  } else {
    container = target;
  }

  if (type === 'canvas2d' || type === 'webgl') {
    let canvas: HTMLCanvasElement;
    if (container instanceof HTMLCanvasElement) {
      canvas = container;
    } else {
      canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      // Match parent size if possible
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width || 800;
      canvas.height = rect.height || 600;
      container.appendChild(canvas);
    }
    
    if (type === 'canvas2d') return new Canvas2DRenderer(canvas);
    if (type === 'webgl') return new WebGLRenderer(canvas);
  }
  
  if (type === 'svg') {
    return new SVGRenderer(container);
  }
  
  throw new Error(`Unknown renderer type: ${type}`);
}

export { Canvas2DRenderer, SVGRenderer, WebGLRenderer };
export type { RenderContext, DrawStyle, Transform, BlendMode } from './types';
