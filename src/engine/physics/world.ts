import * as Matter from 'matter-js';

export interface PhysicsConfig {
  gravity?: { x: number; y: number };
  width: number;
  height: number;
  wireframes?: boolean;
}

export class PhysicsWorld {
  public engine: Matter.Engine;
  public render: Matter.Render | null = null;
  public runner: Matter.Runner;
  private canvas: HTMLCanvasElement;
  private syncMap = new Map<Matter.Body, HTMLElement | SVGElement>();
  private syncListeners: (() => void)[] = [];

  constructor(canvas: HTMLCanvasElement, config: PhysicsConfig) {
    this.canvas = canvas;
    this.engine = Matter.Engine.create();
    
    if (config.gravity) {
      this.engine.gravity.x = config.gravity.x;
      this.engine.gravity.y = config.gravity.y;
    }

    if (config.wireframes) {
      this.render = Matter.Render.create({
        canvas: this.canvas,
        engine: this.engine,
        options: {
          width: config.width,
          height: config.height,
          wireframes: true,
          showAngleIndicator: true,
        }
      });
    }

    this.runner = Matter.Runner.create();
    
    // Auto-sync DOM elements after each physics step
    Matter.Events.on(this.engine, 'afterUpdate', () => {
      this.syncDOM();
    });
  }

  start() {
    Matter.Runner.run(this.runner, this.engine);
    if (this.render) Matter.Render.run(this.render);
  }

  stop() {
    Matter.Runner.stop(this.runner);
    if (this.render) Matter.Render.stop(this.render);
  }

  step(dt: number = 1000 / 60) {
    Matter.Engine.update(this.engine, dt);
  }

  setGravity(x: number, y: number) {
    this.engine.gravity.x = x;
    this.engine.gravity.y = y;
  }

  addBody(body: Matter.Body | Matter.Composite) {
    Matter.World.add(this.engine.world, body);
  }

  removeBody(body: Matter.Body | Matter.Composite) {
    Matter.World.remove(this.engine.world, body);
  }

  addConstraint(constraint: Matter.Constraint) {
    Matter.World.add(this.engine.world, constraint);
  }

  onCollision(fn: (event: Matter.IEventCollision<Matter.Engine>) => void) {
    Matter.Events.on(this.engine, 'collisionStart', fn);
    return () => Matter.Events.off(this.engine, 'collisionStart', fn);
  }

  getSyncTransform(body: Matter.Body) {
    return {
      x: body.position.x,
      y: body.position.y,
      rotation: body.angle * (180 / Math.PI)
    };
  }

  syncElement(body: Matter.Body, el: HTMLElement | SVGElement) {
    this.syncMap.set(body, el);
    return () => this.syncMap.delete(body);
  }

  private syncDOM() {
    for (const [body, el] of this.syncMap.entries()) {
      const { x, y, rotation } = this.getSyncTransform(body);
      el.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
    }
    for (const listener of this.syncListeners) {
      listener();
    }
  }

  onSync(fn: () => void) {
    this.syncListeners.push(fn);
    return () => {
      this.syncListeners = this.syncListeners.filter(l => l !== fn);
    };
  }

  destroy() {
    this.stop();
    Matter.World.clear(this.engine.world, false);
    Matter.Engine.clear(this.engine);
    if (this.render) {
      this.render.canvas.remove();
      this.render.textures = {};
    }
    this.syncMap.clear();
    this.syncListeners = [];
  }
}
