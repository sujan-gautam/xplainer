import type { DrawStyle, Transform, RenderContext } from './types';

export class SVGRenderer implements RenderContext {
  public svg: SVGSVGElement;
  private width_: number = 0;
  private height_: number = 0;
  public dpr: number = 1;

  constructor(container: HTMLElement | SVGSVGElement | string) {
    if (typeof container === 'string') {
      const el = document.querySelector(container);
      if (!el) throw new Error(`Container ${container} not found`);
      container = el as HTMLElement;
    }

    if (container instanceof SVGSVGElement) {
      this.svg = container;
    } else {
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      container.appendChild(this.svg);
    }
    
    // Setup default attributes
    this.svg.style.width = '100%';
    this.svg.style.height = '100%';
    const rect = this.svg.getBoundingClientRect();
    this.resize(rect.width, rect.height);
  }

  get width() { return this.width_; }
  get height() { return this.height_; }

  resize(w: number, h: number) {
    this.width_ = w;
    this.height_ = h;
    this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }

  clear() {
    while (this.svg.firstChild) {
      this.svg.removeChild(this.svg.firstChild);
    }
  }

  save() {} // SVG doesn't have state stack like canvas
  restore() {}

  private applyStyle(el: SVGElement, style: DrawStyle) {
    if (style.fill) el.setAttribute('fill', style.fill);
    else el.setAttribute('fill', 'none');
    
    if (style.stroke) el.setAttribute('stroke', style.stroke);
    if (style.strokeWidth !== undefined) el.setAttribute('stroke-width', style.strokeWidth.toString());
    if (style.opacity !== undefined) el.setAttribute('opacity', style.opacity.toString());
    if (style.lineCap) el.setAttribute('stroke-linecap', style.lineCap);
    if (style.lineJoin) el.setAttribute('stroke-linejoin', style.lineJoin);
    if (style.lineDash) el.setAttribute('stroke-dasharray', style.lineDash.join(','));
  }

  private applyTransform(el: SVGElement, t?: Transform) {
    if (!t) return;
    el.setAttribute('transform', `translate(${t.x},${t.y}) rotate(${t.rotation}) scale(${t.scaleX},${t.scaleY}) skewX(${t.skewX}) skewY(${t.skewY})`);
  }

  drawRect(x: number, y: number, w: number, h: number, style: DrawStyle, id?: string) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    el.setAttribute('x', x.toString());
    el.setAttribute('y', y.toString());
    el.setAttribute('width', w.toString());
    el.setAttribute('height', h.toString());
    if (id) el.setAttribute('id', id);
    this.applyStyle(el, style);
    this.svg.appendChild(el);
    return el;
  }

  drawCircle(cx: number, cy: number, r: number, style: DrawStyle, id?: string) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    el.setAttribute('cx', cx.toString());
    el.setAttribute('cy', cy.toString());
    el.setAttribute('r', r.toString());
    if (id) el.setAttribute('id', id);
    this.applyStyle(el, style);
    this.svg.appendChild(el);
    return el;
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, style: DrawStyle, id?: string) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    el.setAttribute('x1', x1.toString());
    el.setAttribute('y1', y1.toString());
    el.setAttribute('x2', x2.toString());
    el.setAttribute('y2', y2.toString());
    if (id) el.setAttribute('id', id);
    this.applyStyle(el, style);
    this.svg.appendChild(el);
    return el;
  }

  drawPath(d: string, style: DrawStyle, id?: string) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    if (id) el.setAttribute('id', id);
    this.applyStyle(el, style);
    this.svg.appendChild(el);
    return el;
  }
}
