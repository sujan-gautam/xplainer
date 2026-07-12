/**
 * effects/particles/emitter.ts
 * Core particle emitter — full physics simulation, lifecycle, canvas rendering.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Normalised life remaining: 1 = just born, 0 = dead */
  life: number;
  /** Seconds alive */
  age: number;
  /** Full lifetime in seconds */
  lifetime: number;
  size: number;
  /** Base size (at birth) – used for shrink */
  baseSize: number;
  opacity: number;
  color: string;
  rotation: number;
  /** Rotation velocity (rad/s) */
  rotationSpeed: number;
  /** Arbitrary payload for custom renderers */
  data?: Record<string, unknown>;
}

export interface EmitterConfig {
  /** Emission origin X */
  x: number;
  /** Emission origin Y */
  y: number;
  /** Particles per second (continuous mode) */
  rate: number;
  /** Particle lifetime range (seconds) */
  lifetime: { min: number; max: number };
  /** Initial speed range (px/s) */
  speed: { min: number; max: number };
  /** Emission angle range (degrees, 0 = right, 90 = down) */
  angle: { min: number; max: number };
  /** Particle radius range (px) */
  size: { min: number; max: number };
  /** Solid color, array to pick from, or CSS gradient string */
  color: string | string[];
  /** Downward acceleration (px/s²) */
  gravity?: number;
  /** Horizontal acceleration (px/s²) */
  wind?: number;
  /** Random velocity jitter per frame (px/s per update) */
  turbulence?: number;
  /** Fraction of lifetime used for fade-in (0–1) */
  fadeIn?: number;
  /** Fraction of lifetime used for fade-out (0–1) */
  fadeOut?: number;
  /** Shrink particle to 0 over lifetime */
  shrink?: boolean;
  /** Spin particles */
  rotate?: boolean;
  /** Hard cap on live particles (default 2000) */
  maxParticles?: number;
  /** Custom per-particle draw function (replaces default circle) */
  drawParticle?: (ctx: CanvasRenderingContext2D, p: Particle) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickColor(color: string | string[]): string {
  if (Array.isArray(color)) {
    return color[Math.floor(Math.random() * color.length)];
  }
  return color;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

// ---------------------------------------------------------------------------
// ParticleEmitter
// ---------------------------------------------------------------------------

export class ParticleEmitter {
  private _canvas: HTMLCanvasElement;
  private _ctx: CanvasRenderingContext2D;
  private _config: Required<EmitterConfig>;
  private _particles: Particle[] = [];
  private _running = false;
  private _accumulator = 0; // fractional particle debt
  private _rafId = 0;
  private _lastTime = 0;

  constructor(canvas: HTMLCanvasElement, config: EmitterConfig) {
    this._canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("ParticleEmitter: cannot get 2D context");
    this._ctx = ctx;
    this._config = this._normalise(config);
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /** Begin continuous emission driven by requestAnimationFrame */
  start(): void {
    if (this._running) return;
    this._running = true;
    this._lastTime = performance.now();
    const loop = (now: number) => {
      if (!this._running) return;
      const dt = Math.min((now - this._lastTime) / 1000, 0.1); // cap at 100 ms
      this._lastTime = now;
      this.tick(dt);
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  /** Stop continuous emission (existing particles finish their life) */
  stop(): void {
    this._running = false;
    cancelAnimationFrame(this._rafId);
  }

  /**
   * One-shot burst: emit `count` particles instantly without starting the
   * continuous loop.  The caller is responsible for calling tick/draw.
   */
  burst(count: number): void {
    const cfg = this._config;
    for (let i = 0; i < count; i++) {
      if (this._particles.length >= cfg.maxParticles) break;
      this._spawnParticle();
    }
  }

  /** Reposition the emitter origin */
  setPosition(x: number, y: number): void {
    this._config.x = x;
    this._config.y = y;
  }

  /** Advance simulation by dt seconds */
  update(dt: number): void {
    const cfg = this._config;

    // Spawn new particles according to rate
    if (this._running) {
      this._accumulator += cfg.rate * dt;
      const toSpawn = Math.floor(this._accumulator);
      this._accumulator -= toSpawn;
      for (let i = 0; i < toSpawn; i++) {
        if (this._particles.length < cfg.maxParticles) {
          this._spawnParticle();
        }
      }
    }

    // Integrate physics + lifecycle
    for (let i = this._particles.length - 1; i >= 0; i--) {
      const p = this._particles[i];

      // Gravity + wind
      p.vy += cfg.gravity * dt;
      p.vx += cfg.wind * dt;

      // Turbulence: random impulse
      if (cfg.turbulence > 0) {
        p.vx += (Math.random() - 0.5) * cfg.turbulence * dt * 60;
        p.vy += (Math.random() - 0.5) * cfg.turbulence * dt * 60;
      }

      // Move
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Rotate
      if (cfg.rotate) {
        p.rotation += p.rotationSpeed * dt;
      }

      // Age
      p.age += dt;
      p.life = 1 - p.age / p.lifetime;

      // Opacity: fade-in / fade-out
      const lifeProgress = p.age / p.lifetime; // 0 → 1
      let opacity = 1;
      if (cfg.fadeIn > 0 && lifeProgress < cfg.fadeIn) {
        opacity = lifeProgress / cfg.fadeIn;
      }
      if (cfg.fadeOut > 0 && lifeProgress > 1 - cfg.fadeOut) {
        opacity = (1 - lifeProgress) / cfg.fadeOut;
      }
      p.opacity = Math.max(0, Math.min(1, opacity));

      // Shrink
      if (cfg.shrink) {
        p.size = p.baseSize * p.life;
      }

      // Kill dead particles
      if (p.life <= 0) {
        this._particles.splice(i, 1);
      }
    }
  }

  /** Render all particles to canvas */
  draw(): void {
    const ctx = this._ctx;
    const cfg = this._config;

    for (const p of this._particles) {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      if (cfg.rotate) {
        ctx.rotate(p.rotation);
      }

      if (cfg.drawParticle) {
        cfg.drawParticle(ctx, p);
      } else {
        // Default: filled circle
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0, p.size), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.restore();
    }
  }

  /** Convenience: update + draw in one call */
  tick(dt: number): void {
    this.update(dt);
    this.draw();
  }

  // -------------------------------------------------------------------------
  // Accessors
  // -------------------------------------------------------------------------

  get particles(): Particle[] {
    return this._particles;
  }

  get count(): number {
    return this._particles.length;
  }

  // -------------------------------------------------------------------------
  // Internal
  // -------------------------------------------------------------------------

  private _normalise(config: EmitterConfig): Required<EmitterConfig> {
    return {
      x: config.x,
      y: config.y,
      rate: config.rate,
      lifetime: config.lifetime,
      speed: config.speed,
      angle: config.angle,
      size: config.size,
      color: config.color,
      gravity: config.gravity ?? 0,
      wind: config.wind ?? 0,
      turbulence: config.turbulence ?? 0,
      fadeIn: config.fadeIn ?? 0,
      fadeOut: config.fadeOut ?? 0.3,
      shrink: config.shrink ?? false,
      rotate: config.rotate ?? false,
      maxParticles: config.maxParticles ?? 2000,
      drawParticle: config.drawParticle ?? (null as unknown as Required<EmitterConfig>["drawParticle"]),
    };
  }

  private _spawnParticle(): void {
    const cfg = this._config;
    const lifetime = rand(cfg.lifetime.min, cfg.lifetime.max);
    const speed = rand(cfg.speed.min, cfg.speed.max);
    const angleDeg = rand(cfg.angle.min, cfg.angle.max);
    const angleRad = degToRad(angleDeg);
    const size = rand(cfg.size.min, cfg.size.max);

    const p: Particle = {
      x: cfg.x,
      y: cfg.y,
      vx: Math.cos(angleRad) * speed,
      vy: Math.sin(angleRad) * speed,
      life: 1,
      age: 0,
      lifetime,
      size,
      baseSize: size,
      opacity: cfg.fadeIn > 0 ? 0 : 1,
      color: pickColor(cfg.color),
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * Math.PI * 4, // ±2π rad/s
    };

    this._particles.push(p);
  }
}
