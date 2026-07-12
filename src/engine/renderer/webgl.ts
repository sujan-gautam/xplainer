import type { RenderContext } from './types';

export class WebGLRenderer implements RenderContext {
  public gl: WebGLRenderingContext;
  public dpr: number = 1;

  constructor(public canvas: HTMLCanvasElement) {
    this.gl = canvas.getContext('webgl')!;
    if (!this.gl) throw new Error("WebGL not supported");
    this.dpr = window.devicePixelRatio || 1;
    this.resize(canvas.clientWidth, canvas.clientHeight);
  }

  get width() { return this.canvas.width / this.dpr; }
  get height() { return this.canvas.height / this.dpr; }

  resize(w: number, h: number) {
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  clear() {
    this.gl.clearColor(0, 0, 0, 0);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
  }

  save() {}
  restore() {}
  
  // Basic shader compilation wrapper
  compileShader(vertSrc: string, fragSrc: string): WebGLProgram {
    const vert = this.gl.createShader(this.gl.VERTEX_SHADER)!;
    this.gl.shaderSource(vert, vertSrc);
    this.gl.compileShader(vert);

    const frag = this.gl.createShader(this.gl.FRAGMENT_SHADER)!;
    this.gl.shaderSource(frag, fragSrc);
    this.gl.compileShader(frag);

    const prog = this.gl.createProgram()!;
    this.gl.attachShader(prog, vert);
    this.gl.attachShader(prog, frag);
    this.gl.linkProgram(prog);
    return prog;
  }
}
