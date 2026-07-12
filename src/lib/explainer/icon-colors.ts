/**
 * Maps icon names to accent colors for node badges.
 * Each icon gets a semantic color that matches its meaning.
 */

export interface IconColorScheme {
  /** Primary accent color (for the badge stripe + active border) */
  accent: string;
  /** Light tint background (for the badge background) */
  tint: string;
  /** Darker shade (for text on accent) */
  dark: string;
}

const SCHEMES: Record<string, IconColorScheme> = {
  // Devices — blue family
  tv: { accent: "#3B82F6", tint: "#DBEAFE", dark: "#1E40AF" },
  phone: { accent: "#3B82F6", tint: "#DBEAFE", dark: "#1E40AF" },
  browser: { accent: "#3B82F6", tint: "#DBEAFE", dark: "#1E40AF" },
  server: { accent: "#6366F1", tint: "#E0E7FF", dark: "#4338CA" },
  database: { accent: "#8B5CF6", tint: "#EDE9FE", dark: "#6D28D9" },
  cloud: { accent: "#0EA5E9", tint: "#E0F2FE", dark: "#0369A1" },

  // People — emerald/teal
  user: { accent: "#10B981", tint: "#D1FAE5", dark: "#047857" },
  users: { accent: "#10B981", tint: "#D1FAE5", dark: "#047857" },
  agent: { accent: "#14B8A6", tint: "#CCFBF1", dark: "#0F766E" },

  // Communication — amber
  mail: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  chat: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  "phone-call": { accent: "#EF4444", tint: "#FEE2E2", dark: "#B91C1C" },

  // Security — red
  lock: { accent: "#EF4444", tint: "#FEE2E2", dark: "#B91C1C" },
  shield: { accent: "#22C55E", tint: "#DCFCE7", dark: "#15803D" },
  key: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },

  // Tech — slate
  gear: { accent: "#64748B", tint: "#F1F5F9", dark: "#334155" },
  code: { accent: "#10B981", tint: "#D1FAE5", dark: "#047857" },
  terminal: { accent: "#374151", tint: "#F3F4F6", dark: "#111827" },
  network: { accent: "#8B5CF6", tint: "#EDE9FE", dark: "#6D28D9" },
  wifi: { accent: "#0EA5E9", tint: "#E0F2FE", dark: "#0369A1" },
  globe: { accent: "#0EA5E9", tint: "#E0F2FE", dark: "#0369A1" },

  // Status — green/red/yellow
  check: { accent: "#22C55E", tint: "#DCFCE7", dark: "#15803D" },
  warning: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  clock: { accent: "#64748B", tint: "#F1F5F9", dark: "#334155" },
  star: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  fire: { accent: "#F97316", tint: "#FFEDD5", dark: "#C2410C" },
  target: { accent: "#EF4444", tint: "#FEE2E2", dark: "#B91C1C" },

  // Commerce
  cart: { accent: "#F97316", tint: "#FFEDD5", dark: "#C2410C" },
  money: { accent: "#22C55E", tint: "#DCFCE7", dark: "#15803D" },
  package: { accent: "#F97316", tint: "#FFEDD5", dark: "#C2410C" },
  truck: { accent: "#F97316", tint: "#FFEDD5", dark: "#C2410C" },
  gift: { accent: "#EC4899", tint: "#FCE7F3", dark: "#BE185D" },

  // Concepts
  brain: { accent: "#EC4899", tint: "#FCE7F3", dark: "#BE185D" },
  lightbulb: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  rocket: { accent: "#6366F1", tint: "#E0E7FF", dark: "#4338CA" },
  heart: { accent: "#EF4444", tint: "#FEE2E2", dark: "#B91C1C" },
  eye: { accent: "#6366F1", tint: "#E0E7FF", dark: "#4338CA" },
  search: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },

  // Documents
  file: { accent: "#64748B", tint: "#F1F5F9", dark: "#334155" },
  folder: { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  notebook: { accent: "#F97316", tint: "#FFEDD5", dark: "#C2410C" },
  map: { accent: "#22C55E", tint: "#DCFCE7", dark: "#15803D" },
  camera: { accent: "#374151", tint: "#F3F4F6", dark: "#111827" },
  music: { accent: "#A855F7", tint: "#FAF5FF", dark: "#7E22CE" },
  battery: { accent: "#22C55E", tint: "#DCFCE7", dark: "#15803D" },

  // UI
  "arrow-right": { accent: "#F59E0B", tint: "#FEF3C7", dark: "#B45309" },
  play: { accent: "#374151", tint: "#F3F4F6", dark: "#111827" },
};

const DEFAULT_SCHEME: IconColorScheme = {
  accent: "#F97316",
  tint: "#FFEDD5",
  dark: "#C2410C",
};

export function getIconColorScheme(icon: string): IconColorScheme {
  return SCHEMES[icon] ?? DEFAULT_SCHEME;
}
