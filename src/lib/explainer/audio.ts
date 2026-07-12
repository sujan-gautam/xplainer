"use client";

/**
 * Procedural audio engine for the whiteboard.
 *
 * All sounds are synthesized at runtime via the Web Audio API — no audio files,
 * no network, instant playback. Perfectly synced to drawing animations.
 *
 * Sounds:
 *  - penScratch(): short filtered-noise burst when a stroke is being drawn
 *  - chime(): gentle bell tone when a step completes
 *  - pageTurn(): soft swoosh when transitioning between steps
 *  - pop(): subtle pop when a new node appears
 *  - scribble(): continuous low-amplitude scratch loop while drawing
 */

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.6;
      masterGain.connect(audioCtx.destination);
    } catch {
      return null;
    }
  }
  // Resume on demand (browsers suspend until user gesture)
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function setAudioMuted(m: boolean) {
  muted = m;
  if (masterGain) {
    masterGain.gain.value = m ? 0 : 0.6;
  }
}

export function isAudioMuted() {
  return muted;
}

/** Call this from a user gesture (click) to unlock audio on iOS/Safari. */
export function unlockAudio() {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
}

/** Short filtered-noise pen scratch. durationMs ~ 60-180ms. */
export function penScratch(durationMs = 100, intensity = 0.25) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const dur = durationMs / 1000;

  // White noise buffer
  const bufferSize = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    // Fade in/out envelope on the noise itself
    const t = i / bufferSize;
    const env = Math.sin(t * Math.PI); // 0→1→0
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  // Bandpass filter → scratchy paper sound
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2400 + Math.random() * 800;
  bp.Q.value = 0.8;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1200;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(intensity, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  noise.connect(bp);
  bp.connect(hp);
  hp.connect(gain);
  gain.connect(masterGain);

  noise.start(now);
  noise.stop(now + dur + 0.02);
}

/** Gentle bell chime — plays when a step completes. */
export function chime(note = 880) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.value = note;
  osc2.type = "sine";
  osc2.frequency.value = note * 1.5; // perfect fifth

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(masterGain);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 1.3);
  osc2.stop(now + 1.3);
}

/** Soft swoosh for step transitions. */
export function pageTurn() {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const dur = 0.5;

  const bufferSize = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(400, now);
  bp.frequency.exponentialRampToValueAtTime(2000, now + dur);
  bp.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

  noise.connect(bp);
  bp.connect(gain);
  gain.connect(masterGain);

  noise.start(now);
  noise.stop(now + dur + 0.05);
}

/** Subtle pop when a new node appears. */
export function pop(pitch = 600) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(pitch * 1.6, now);
  osc.frequency.exponentialRampToValueAtTime(pitch, now + 0.08);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(now);
  osc.stop(now + 0.3);
}

/** Quick ascending arpeggio for the final "explainer complete" moment. */
export function successFanfare() {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((n, i) => {
    setTimeout(() => chime(n), i * 110);
  });
}

/**
 * Continuous scribble loop — call startScribble() when a stroke begins,
 * stopScribble() when it ends. Returns nothing; sound is auto-managed.
 */
let scribbleNodes: {
  noise: AudioBufferSourceNode;
  gain: GainNode;
  bp: BiquadFilterNode;
} | null = null;

export function startScribble(intensity = 0.08) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx || !masterGain) return;
  if (scribbleNodes) stopScribble();

  const bufferSize = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1800;
  bp.Q.value = 0.6;

  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(intensity, ctx.currentTime + 0.05);

  noise.connect(bp);
  bp.connect(gain);
  gain.connect(masterGain);

  noise.start();
  scribbleNodes = { noise, gain, bp };
}

export function stopScribble() {
  if (!scribbleNodes) return;
  const ctx = getCtx();
  if (!ctx) {
    scribbleNodes = null;
    return;
  }
  const { noise, gain } = scribbleNodes;
  try {
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.05);
    noise.stop(ctx.currentTime + 0.08);
  } catch {
    /* ignore */
  }
  scribbleNodes = null;
}
