/**
 * effects/particles/presets.ts
 * Ready-to-use EmitterConfig presets for common visual effects.
 * Each preset is a fully-specified EmitterConfig — import and use directly
 * or pass to createEmitter() with optional overrides.
 */

import { EmitterConfig, ParticleEmitter } from "./emitter";

// ---------------------------------------------------------------------------
// 🔥 Fire
// ---------------------------------------------------------------------------
export const FirePreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 60,
  lifetime: { min: 0.6, max: 1.2 },
  speed: { min: 80, max: 160 },
  // Upward (-90°) with a spread of ±20°
  angle: { min: -110, max: -70 },
  size: { min: 4, max: 14 },
  color: ["#ff4500", "#ff6a00", "#ffaa00", "#ffcc00", "#ff2200"],
  gravity: -20,   // slight upward "pull" reinforcing angle
  turbulence: 2,
  fadeIn: 0.05,
  fadeOut: 0.45,
  shrink: true,
  maxParticles: 400,
};

// ---------------------------------------------------------------------------
// 💨 Smoke
// ---------------------------------------------------------------------------
export const SmokePreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 8,
  lifetime: { min: 3, max: 5 },
  speed: { min: 20, max: 50 },
  angle: { min: -100, max: -80 },
  size: { min: 12, max: 30 },
  color: ["#888888", "#999999", "#aaaaaa", "#777777"],
  gravity: -5,
  wind: 5,
  turbulence: 1,
  fadeIn: 0.15,
  fadeOut: 0.5,
  shrink: false,
  rotate: true,
  maxParticles: 200,
};

// ---------------------------------------------------------------------------
// 🌫️ Dust
// ---------------------------------------------------------------------------
export const DustPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 20,
  lifetime: { min: 1.5, max: 3 },
  speed: { min: 15, max: 40 },
  angle: { min: -20, max: 20 },   // horizontal drift
  size: { min: 1, max: 4 },
  color: ["#c8a96e", "#b8946a", "#d4b483", "#a08060"],
  gravity: 8,
  wind: 15,
  turbulence: 1.5,
  fadeIn: 0.1,
  fadeOut: 0.4,
  shrink: true,
  maxParticles: 300,
};

// ---------------------------------------------------------------------------
// ❄️ Snow
// ---------------------------------------------------------------------------
export const SnowPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 30,
  lifetime: { min: 4, max: 8 },
  speed: { min: 20, max: 60 },
  angle: { min: 80, max: 100 },   // downward
  size: { min: 2, max: 6 },
  color: ["#ffffff", "#e8f0ff", "#ddeeff"],
  gravity: 20,
  wind: 8,
  turbulence: 2.5,
  fadeIn: 0.05,
  fadeOut: 0.1,
  shrink: false,
  rotate: true,
  maxParticles: 600,
};

// ---------------------------------------------------------------------------
// 🌧️ Rain
// ---------------------------------------------------------------------------
export const RainPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 150,
  lifetime: { min: 0.4, max: 0.8 },
  speed: { min: 400, max: 700 },
  angle: { min: 85, max: 95 },    // near-vertical
  size: { min: 1, max: 2 },
  color: ["#6699cc", "#88aadd", "#5588bb"],
  gravity: 300,
  wind: 10,
  turbulence: 0,
  fadeIn: 0,
  fadeOut: 0.1,
  shrink: false,
  maxParticles: 1000,
  // Draw as elongated streaks
  drawParticle: (ctx, p) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p.vx * 0.008, p.vy * 0.008);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.size;
    ctx.stroke();
  },
};

// ---------------------------------------------------------------------------
// ✨ Sparks
// ---------------------------------------------------------------------------
export const SparksPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 40,
  lifetime: { min: 0.5, max: 1.2 },
  speed: { min: 100, max: 300 },
  angle: { min: -150, max: -30 },
  size: { min: 1, max: 3 },
  color: ["#ffffaa", "#ffee44", "#ffcc00", "#ff9900", "#ffffff"],
  gravity: 200,
  turbulence: 1,
  fadeIn: 0,
  fadeOut: 0.5,
  shrink: true,
  maxParticles: 300,
};

// ---------------------------------------------------------------------------
// 🪄 Magic / Glitter
// ---------------------------------------------------------------------------
export const MagicPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 50,
  lifetime: { min: 0.8, max: 2 },
  speed: { min: 20, max: 90 },
  angle: { min: 0, max: 360 },
  size: { min: 2, max: 6 },
  color: [
    "#ff55ff", "#aa55ff", "#55aaff", "#55ffaa",
    "#ffff55", "#ff55aa", "#ffffff",
  ],
  gravity: -10,
  turbulence: 2,
  fadeIn: 0.1,
  fadeOut: 0.5,
  shrink: true,
  rotate: true,
  maxParticles: 400,
  drawParticle: (ctx, p) => {
    // 4-pointed star
    const r = p.size;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const radius = i % 2 === 0 ? r : r * 0.4;
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
  },
};

// ---------------------------------------------------------------------------
// 🎉 Confetti
// ---------------------------------------------------------------------------
export const ConfettiPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 40,
  lifetime: { min: 2, max: 4 },
  speed: { min: 80, max: 250 },
  angle: { min: -130, max: -50 },
  size: { min: 4, max: 9 },
  color: [
    "#ff4444", "#ff9900", "#ffff00", "#44ff44",
    "#4444ff", "#ff44ff", "#44ffff", "#ffffff",
  ],
  gravity: 120,
  wind: 15,
  turbulence: 3,
  fadeIn: 0,
  fadeOut: 0.2,
  shrink: false,
  rotate: true,
  maxParticles: 500,
  drawParticle: (ctx, p) => {
    // Rectangle tumbling confetti
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
  },
};

// ---------------------------------------------------------------------------
// 🫧 Bubbles
// ---------------------------------------------------------------------------
export const BubblePreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 5,
  lifetime: { min: 3, max: 6 },
  speed: { min: 30, max: 70 },
  angle: { min: -100, max: -80 },
  size: { min: 6, max: 20 },
  color: ["rgba(150,200,255,0.4)", "rgba(180,220,255,0.35)", "rgba(200,230,255,0.3)"],
  gravity: -20,
  turbulence: 1.5,
  fadeIn: 0.1,
  fadeOut: 0.25,
  shrink: false,
  maxParticles: 100,
  drawParticle: (ctx, p) => {
    // Hollow circle with specular highlight
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Highlight
    ctx.beginPath();
    ctx.arc(-p.size * 0.3, -p.size * 0.3, p.size * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fill();
  },
};

// ---------------------------------------------------------------------------
// 💥 Explosion
// ---------------------------------------------------------------------------
export const ExplosionPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 0, // burst-only
  lifetime: { min: 0.3, max: 0.9 },
  speed: { min: 150, max: 500 },
  angle: { min: 0, max: 360 },
  size: { min: 3, max: 12 },
  color: ["#ff4400", "#ff8800", "#ffcc00", "#ffffff", "#ff2200"],
  gravity: 80,
  turbulence: 3,
  fadeIn: 0,
  fadeOut: 0.6,
  shrink: true,
  maxParticles: 300,
};

// ---------------------------------------------------------------------------
// 🌁 Fog
// ---------------------------------------------------------------------------
export const FogPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 2,
  lifetime: { min: 6, max: 10 },
  speed: { min: 5, max: 20 },
  angle: { min: -15, max: 15 },
  size: { min: 40, max: 100 },
  color: ["rgba(200,210,220,0.12)", "rgba(190,200,215,0.1)", "rgba(210,215,225,0.09)"],
  gravity: 0,
  wind: 8,
  turbulence: 0.5,
  fadeIn: 0.3,
  fadeOut: 0.4,
  shrink: false,
  rotate: true,
  maxParticles: 60,
};

// ---------------------------------------------------------------------------
// ☁️ Clouds
// ---------------------------------------------------------------------------
export const CloudsPreset: EmitterConfig = {
  x: 0,
  y: 0,
  rate: 0.5,
  lifetime: { min: 8, max: 14 },
  speed: { min: 10, max: 30 },
  angle: { min: -8, max: 8 },
  size: { min: 60, max: 140 },
  color: ["rgba(255,255,255,0.18)", "rgba(240,245,255,0.14)", "rgba(230,240,255,0.12)"],
  gravity: 0,
  wind: 12,
  turbulence: 0.2,
  fadeIn: 0.4,
  fadeOut: 0.35,
  shrink: false,
  rotate: false,
  maxParticles: 20,
  drawParticle: (ctx, p) => {
    // Multi-circle cloud puff
    const r = p.size;
    ctx.fillStyle = p.color;
    const puffs = [
      { dx: 0, dy: 0, r: r },
      { dx: r * 0.6, dy: r * 0.1, r: r * 0.75 },
      { dx: -r * 0.55, dy: r * 0.15, r: r * 0.7 },
      { dx: r * 0.25, dy: -r * 0.4, r: r * 0.6 },
    ];
    for (const puff of puffs) {
      ctx.beginPath();
      ctx.arc(puff.dx, puff.dy, puff.r, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * Create a ParticleEmitter from a preset config with optional overrides.
 *
 * @example
 * const emitter = createEmitter(canvas, FirePreset, { x: 400, y: 500 });
 * emitter.start();
 */
export function createEmitter(
  canvas: HTMLCanvasElement,
  preset: EmitterConfig,
  overrides?: Partial<EmitterConfig>
): ParticleEmitter {
  const merged: EmitterConfig = { ...preset, ...overrides };
  return new ParticleEmitter(canvas, merged);
}
