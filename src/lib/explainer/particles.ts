"use client";

/**
 * Canvas-based particle system for the whiteboard.
 *
 * Why canvas? SVG particles get expensive fast (>100 elements = jank).
 * Canvas lets us render thousands of particles cheaply.
 *
 * Particle types:
 *  - chalk: tiny dust specks that drift up & fade (emitted along strokes)
 *  - ink: short-lived bloom of dark dots (emitted at stroke start/end)
 *  - sparkle: yellow/orange 4-point stars (emitted on node pop-in)
 *  - confetti: small colored squares (emitted on step complete)
 */

export type ParticleKind = "chalk" | "ink" | "sparkle" | "confetti";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 0 → 1, where 1 is fully alive
  decay: number; // life decrease per second
  size: number;
  rotation: number;
  rotationSpeed: number;
  kind: ParticleKind;
  color: string;
  gravity: number;
}

const PALETTE = {
  chalk: ["#F8FAFC", "#E2E8F0", "#CBD5E1", "#F1F5F9"],
  ink: ["#1F2937", "#374151", "#0F172A"],
  sparkle: ["#FCD34D", "#F97316", "#FBBF24", "#F59E0B"],
  confetti: ["#F97316", "#10B981", "#EC4899", "#FBBF24", "#14B8A6"],
};

export class ParticleSystem {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private rafId: number | null = null;
  private lastFrame: number = 0;
  private dpr: number = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas context unavailable");
    this.ctx = ctx;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  start() {
    if (this.rafId !== null) return;
    this.lastFrame = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.step(dt);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  clear() {
    this.particles = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Emit `count` particles of a given kind at (x, y) in CSS pixels. */
  emit(kind: ParticleKind, x: number, y: number, count = 8) {
    const palette = PALETTE[kind];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = this.initialSpeed(kind);
      const color = palette[Math.floor(Math.random() * palette.length)];

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + this.initialVy(kind),
        life: 1,
        decay: this.decayRate(kind),
        size: this.initialSize(kind),
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 6,
        kind,
        color,
        gravity: this.gravity(kind),
      });
    }
    // Cap to prevent runaway
    if (this.particles.length > 600) {
      this.particles.splice(0, this.particles.length - 600);
    }
  }

  /** Continuous emission along a stroke — call per frame while drawing. */
  emitAlongStroke(x: number, y: number) {
    if (Math.random() < 0.7) {
      this.emit("chalk", x + (Math.random() - 0.5) * 4, y + (Math.random() - 0.5) * 4, 1);
    }
  }

  private initialSpeed(kind: ParticleKind): number {
    switch (kind) {
      case "chalk":
        return 8 + Math.random() * 24;
      case "ink":
        return 30 + Math.random() * 50;
      case "sparkle":
        return 40 + Math.random() * 80;
      case "confetti":
        return 80 + Math.random() * 120;
    }
  }

  private initialVy(kind: ParticleKind): number {
    switch (kind) {
      case "chalk":
        return -20 - Math.random() * 15; // drift upward
      case "ink":
        return -10;
      case "sparkle":
        return -30 - Math.random() * 20;
      case "confetti":
        return -150 - Math.random() * 80; // shoot up
    }
  }

  private initialSize(kind: ParticleKind): number {
    switch (kind) {
      case "chalk":
        return 1 + Math.random() * 2;
      case "ink":
        return 1.5 + Math.random() * 2;
      case "sparkle":
        return 3 + Math.random() * 4;
      case "confetti":
        return 4 + Math.random() * 5;
    }
  }

  private decayRate(kind: ParticleKind): number {
    switch (kind) {
      case "chalk":
        return 0.6 + Math.random() * 0.4;
      case "ink":
        return 1.8 + Math.random() * 0.6;
      case "sparkle":
        return 1.2 + Math.random() * 0.4;
      case "confetti":
        return 0.5 + Math.random() * 0.3;
    }
  }

  private gravity(kind: ParticleKind): number {
    switch (kind) {
      case "chalk":
        return -8; // floats up
      case "ink":
        return 40;
      case "sparkle":
        return 20;
      case "confetti":
        return 200;
    }
  }

  private step(dt: number) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Update + draw
    const remaining: Particle[] = [];
    for (const p of this.particles) {
      p.life -= p.decay * dt;
      if (p.life <= 0) continue;

      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotationSpeed * dt;
      p.vx *= 1 - 1.2 * dt; // air drag

      const alpha = Math.max(0, Math.min(1, p.life));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      switch (p.kind) {
        case "chalk":
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "ink":
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "sparkle":
          this.drawSparkle(ctx, p.size, p.color);
          break;
        case "confetti":
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          break;
      }
      ctx.restore();

      remaining.push(p);
    }
    this.particles = remaining;
  }

  private drawSparkle(ctx: CanvasRenderingContext2D, size: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    // 4-point star
    const s = size;
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.lineTo(s, 0);
    ctx.lineTo(s * 0.35, s * 0.35);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.35, s * 0.35);
    ctx.lineTo(-s, 0);
    ctx.lineTo(-s * 0.35, -s * 0.35);
    ctx.closePath();
    ctx.fill();
    // Inner bright dot
    ctx.fillStyle = "#FFFFFF";
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}
