import type { RenderContext, DrawStyle, Transform, BlendMode } from './types';

export class Canvas2DRenderer implements RenderContext {
  public dpr: number;
  public ctx: CanvasRenderingContext2D;

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.dpr = window.devicePixelRatio || 1;
    this.resize(canvas.clientWidth, canvas.clientHeight);
  }

  get width() { return this.canvas.width / this.dpr; }
  get height() { return this.canvas.height / this.dpr; }

  resize(w: number, h: number) {
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
  }

  clear(color?: string) {
    if (color) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(0, 0, this.width, this.height);
    } else {
      this.ctx.clearRect(0, 0, this.width, this.height);
    }
  }

  save() { this.ctx.save(); }
  restore() { this.ctx.restore(); }

  applyStyle(style: DrawStyle) {
    if (style.fill) this.ctx.fillStyle = style.fill;
    if (style.stroke) this.ctx.strokeStyle = style.stroke;
    if (style.strokeWidth) this.ctx.lineWidth = style.strokeWidth;
    if (style.opacity !== undefined) this.ctx.globalAlpha = style.opacity;
    if (style.lineCap) this.ctx.lineCap = style.lineCap;
    if (style.lineJoin) this.ctx.lineJoin = style.lineJoin;
    if (style.lineDash) this.ctx.setLineDash(style.lineDash);
    if (style.blur) this.ctx.filter = `blur(${style.blur}px)`;
    if (style.shadow) {
      this.ctx.shadowColor = style.shadow.color;
      this.ctx.shadowBlur = style.shadow.blur;
      this.ctx.shadowOffsetX = style.shadow.offsetX;
      this.ctx.shadowOffsetY = style.shadow.offsetY;
    }
  }

  applyTransform(t?: Transform) {
    if (!t) return;
    this.ctx.translate(t.x, t.y);
    this.ctx.rotate((t.rotation * Math.PI) / 180);
    this.ctx.scale(t.scaleX, t.scaleY);
    this.ctx.transform(1, t.skewY, t.skewX, 1, 0, 0);
  }

  drawRect(x: number, y: number, w: number, h: number, style: DrawStyle, transform?: Transform) {
    this.save();
    this.applyTransform(transform);
    this.applyStyle(style);
    if (style.fill) this.ctx.fillRect(x, y, w, h);
    if (style.stroke) this.ctx.strokeRect(x, y, w, h);
    this.restore();
  }

  drawRoundRect(x: number, y: number, w: number, h: number, radius: number, style: DrawStyle, transform?: Transform) {
    this.save();
    this.applyTransform(transform);
    this.applyStyle(style);
    this.ctx.beginPath();
    this.ctx.roundRect(x, y, w, h, radius);
    if (style.fill) this.ctx.fill();
    if (style.stroke) this.ctx.stroke();
    this.restore();
  }

  drawCircle(cx: number, cy: number, r: number, style: DrawStyle, transform?: Transform) {
    this.save();
    this.applyTransform(transform);
    this.applyStyle(style);
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    if (style.fill) this.ctx.fill();
    if (style.stroke) this.ctx.stroke();
    this.restore();
  }

  drawEllipse(cx: number, cy: number, rx: number, ry: number, style: DrawStyle, transform?: Transform) {
    this.save();
    this.applyTransform(transform);
    this.applyStyle(style);
    this.ctx.beginPath();
    this.ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
    if (style.fill) this.ctx.fill();
    if (style.stroke) this.ctx.stroke();
    this.restore();
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, style: DrawStyle) {
    this.save();
    this.applyStyle(style);
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    if (style.stroke) this.ctx.stroke();
    this.restore();
  }

  drawPath(path: string | Path2D, style: DrawStyle, transform?: Transform) {
    this.save();
    this.applyTransform(transform);
    this.applyStyle(style);
    const p = typeof path === 'string' ? new Path2D(path) : path;
    if (style.fill) this.ctx.fill(p);
    if (style.stroke) this.ctx.stroke(p);
    this.restore();
  }
}
