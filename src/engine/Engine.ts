import { createRenderer, Canvas2DRenderer } from './renderer';
import type { SVGRenderer, WebGLRenderer } from './renderer';
import { Timeline } from './core/timeline';
import { Camera } from './camera/camera';
import { PhysicsWorld } from './physics/world';
import { globalTicker } from './core/ticker';

export interface EngineConfig {
  width: number;
  height: number;
  fps?: number;
  renderer?: 'canvas2d' | 'svg' | 'webgl';
  canvas?: HTMLCanvasElement;
  container?: HTMLElement | string;
  physics?: boolean;
}

export interface EngineModule {
  id: string;
  name: string;
  version: string;
  init(engine: Engine): void;
  tick?(t: number, dt: number): void;
  dispose(): void;
}

export class Engine {
  public readonly width: number;
  public readonly height: number;
  public readonly fps: number;
  
  public timeline: Timeline;
  public camera: Camera;
  public renderer: Canvas2DRenderer | SVGRenderer | WebGLRenderer;
  public physics?: PhysicsWorld;

  private modules = new Map<string, EngineModule>();
  private _isPlaying = false;
  private listeners = new Map<string, ((...args: any[]) => void)[]>();

  constructor(config: EngineConfig) {
    this.width = config.width;
    this.height = config.height;
    this.fps = config.fps || 60;

    const rendererType = config.renderer || 'canvas2d';
    const target = config.canvas || config.container || document.body;
    
    this.renderer = createRenderer(rendererType, target);
    this.timeline = new Timeline();
    this.camera = new Camera();

    if (config.physics && this.renderer instanceof Canvas2DRenderer) {
      this.physics = new PhysicsWorld(this.renderer.canvas, {
        width: this.width,
        height: this.height,
        gravity: { x: 0, y: 1 }
      });
    }

    globalTicker.onTick((t, dt) => this.tick(t, dt));
  }

  use(module: EngineModule): this {
    if (this.modules.has(module.id)) return this;
    module.init(this);
    this.modules.set(module.id, module);
    return this;
  }

  getModule<T extends EngineModule>(id: string): T | undefined {
    return this.modules.get(id) as T | undefined;
  }

  play() {
    this._isPlaying = true;
    this.timeline.play();
    if (this.physics) this.physics.start();
    globalTicker.start();
    this.emit('play');
  }

  pause() {
    this._isPlaying = false;
    this.timeline.pause();
    if (this.physics) this.physics.stop();
    globalTicker.pause();
    this.emit('pause');
  }

  stop() {
    this._isPlaying = false;
    this.timeline.stop();
    if (this.physics) this.physics.stop();
    globalTicker.stop();
    this.emit('stop');
  }

  seek(time: number) {
    this.timeline.seek(time);
  }

  get isPlaying() { return this._isPlaying; }
  get currentTime() { return this.timeline.currentTime; }
  get duration() { return this.timeline.duration; }

  private tick(t: number, dt: number) {
    if (!this._isPlaying) return;
    this.camera.update(dt);
    
    for (const mod of this.modules.values()) {
      if (mod.tick) mod.tick(t, dt);
    }
    this.emit('tick', t, dt);
  }

  on(event: 'tick' | 'play' | 'pause' | 'stop' | 'end', fn: (...args: any[]) => void) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event)!.push(fn);
    return () => {
      const arr = this.listeners.get(event)!;
      this.listeners.set(event, arr.filter(f => f !== fn));
    };
  }

  private emit(event: string, ...args: any[]) {
    const fns = this.listeners.get(event);
    if (fns) {
      for (const fn of fns) fn(...args);
    }
  }

  dispose() {
    this.stop();
    this.timeline.stop();
    if (this.physics) this.physics.destroy();
    for (const mod of this.modules.values()) {
      mod.dispose();
    }
    this.modules.clear();
    this.listeners.clear();
  }
}

export default Engine;
