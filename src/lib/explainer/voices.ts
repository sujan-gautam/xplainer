/**
 * Voice catalog — defines all available TTS voices.
 *
 * Two tiers:
 * 1. "premium" — Z-AI TTS voices (high quality, realistic, require API call)
 * 2. "browser" — Web Speech API voices (free, instant, quality varies by OS)
 */

export type VoiceTier = "premium" | "browser";

export interface VoiceOption {
  id: string;
  /** Display name */
  name: string;
  /** Voice engine */
  tier: VoiceTier;
  /** Gender for filtering */
  gender: "female" | "male" | "neutral";
  /** Short style description */
  style: string;
  /** Longer description for the selector */
  description: string;
  /** Emoji for quick visual identification */
  emoji: string;
  /** Z-AI voice ID (for premium voices) */
  zaiVoiceId?: string;
  /** Web Speech voice URI substring to match (for browser voices) */
  browserVoiceMatch?: string[];
  /** Suggested speech rate */
  rate?: number;
}

export const VOICE_CATALOG: VoiceOption[] = [
  // ── Premium Z-AI Voices (realistic, high quality) ──
  {
    id: "tongtong",
    name: "Tongtong",
    tier: "premium",
    gender: "female",
    style: "Warm & friendly",
    description: "Sweet, warm female voice — perfect for educational content",
    emoji: "🌸",
    zaiVoiceId: "tongtong",
    rate: 1.0,
  },
  {
    id: "chuichui",
    name: "Chuichui",
    tier: "premium",
    gender: "female",
    style: "Lively & cute",
    description: "Energetic young female voice — engaging and playful",
    emoji: "✨",
    zaiVoiceId: "chuichui",
    rate: 1.0,
  },
  {
    id: "xiaochen",
    name: "Xiaochen",
    tier: "premium",
    gender: "female",
    style: "Calm & professional",
    description: "Smooth, composed female voice — clear and authoritative",
    emoji: "🎙️",
    zaiVoiceId: "xiaochen",
    rate: 1.0,
  },
  {
    id: "luodo",
    name: "Luodo",
    tier: "premium",
    gender: "female",
    style: "Expressive",
    description: "Emotive female voice — great for storytelling",
    emoji: "🎭",
    zaiVoiceId: "luodo",
    rate: 1.0,
  },
  {
    id: "douji",
    name: "Douji",
    tier: "premium",
    gender: "female",
    style: "Natural & fluent",
    description: "Natural-sounding female voice — conversational and smooth",
    emoji: "💬",
    zaiVoiceId: "douji",
    rate: 1.0,
  },
  {
    id: "kazi",
    name: "Kazi",
    tier: "premium",
    gender: "neutral",
    style: "Clear & standard",
    description: "Clear, neutral voice — easy to understand",
    emoji: "📢",
    zaiVoiceId: "kazi",
    rate: 1.0,
  },
  {
    id: "jam",
    name: "Jam",
    tier: "premium",
    gender: "male",
    style: "British gentleman",
    description: "Refined British male voice — sophisticated and calm",
    emoji: "🎩",
    zaiVoiceId: "jam",
    rate: 1.0,
  },
  // ── Browser Voices (free, instant) ──
  {
    id: "browser-female",
    name: "Browser Female",
    tier: "browser",
    gender: "female",
    style: "System default",
    description: "Your device's built-in female voice — instant, no network",
    emoji: "🔊",
    browserVoiceMatch: ["female", "samantha", "victoria", "karen", "tessa", "fiona", "moira", "zira", "google uk english female", "google us english"],
    rate: 1.0,
  },
  {
    id: "browser-male",
    name: "Browser Male",
    tier: "browser",
    gender: "male",
    style: "System default",
    description: "Your device's built-in male voice — instant, no network",
    emoji: "🔉",
    browserVoiceMatch: ["male", "daniel", "alex", "fred", "david", "george", "google uk english male", "google us english male"],
    rate: 1.0,
  },
];

/** Get a voice by ID, with fallback to the default */
export function getVoiceById(id: string): VoiceOption {
  return VOICE_CATALOG.find((v) => v.id === id) ?? VOICE_CATALOG[0];
}

/** The default voice — sweet female */
export const DEFAULT_VOICE_ID = "tongtong";
