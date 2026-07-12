"use client";

/**
 * Iconify integration — 200,000+ open-license icons via free REST API.
 * https://api.iconify.design
 *
 * Fetches SVG icons by keyword/name client-side. No API key needed.
 * Falls back to local SVGs if the API is unavailable.
 */

const ICONIFY_BASE = "https://api.iconify.design";



/** In-memory cache for fetched icons */
const iconCache = new Map<string, string | null>();

/** Map common object descriptions to Iconify icon collections + names */
const ICON_MAP: Record<string, { collection: string; icon: string; color?: string }> = {
  // People
  "person": { collection: "mdi", icon: "account", color: "#3B82F6" },
  "user": { collection: "mdi", icon: "account", color: "#3B82F6" },
  "people": { collection: "mdi", icon: "account-group", color: "#3B82F6" },
  "child": { collection: "mdi", icon: "account-child", color: "#10B981" },
  "chef": { collection: "mdi", icon: "chef-hat", color: "#EF4444" },
  "worker": { collection: "mdi", icon: "account-hard-hat", color: "#F59E0B" },

  // Tech
  "server": { collection: "mdi", icon: "server", color: "#6366F1" },
  "database": { collection: "mdi", icon: "database", color: "#8B5CF6" },
  "computer": { collection: "mdi", icon: "computer", color: "#3B82F6" },
  "laptop": { collection: "mdi", icon: "laptop", color: "#3B82F6" },
  "robot": { collection: "mdi", icon: "robot", color: "#F59E0B" },
  "crawler": { collection: "mdi", icon: "robot", color: "#F59E0B" },
  "cabinet": { collection: "mdi", icon: "file-cabinet", color: "#8B5CF6" },
  "phone": { collection: "mdi", icon: "cellphone", color: "#10B981" },
  "screen": { collection: "mdi", icon: "monitor", color: "#3B82F6" },
  "button": { collection: "mdi", icon: "cursor-default-click", color: "#F59E0B" },
  "router": { collection: "mdi", icon: "router-wireless", color: "#6366F1" },
  "firewall": { collection: "mdi", icon: "shield-check", color: "#EF4444" },
  "code": { collection: "mdi", icon: "code-tags", color: "#10B981" },
  "api": { collection: "mdi", icon: "api", color: "#3B82F6" },
  "cloud": { collection: "mdi", icon: "cloud", color: "#0EA5E9" },

  // Communication
  "message": { collection: "mdi", icon: "message-text", color: "#3B82F6" },
  "email": { collection: "mdi", icon: "email", color: "#EF4444" },
  "chat": { collection: "mdi", icon: "chat", color: "#10B981" },
  "letter": { collection: "mdi", icon: "email-open", color: "#F59E0B" },
  "envelope": { collection: "mdi", icon: "email", color: "#F59E0B" },
  "mail": { collection: "mdi", icon: "mailbox", color: "#F59E0B" },

  // Documents
  "document": { collection: "mdi", icon: "file-document", color: "#3B82F6" },
  "file": { collection: "mdi", icon: "file", color: "#3B82F6" },
  "folder": { collection: "mdi", icon: "folder", color: "#F59E0B" },
  "book": { collection: "mdi", icon: "book", color: "#8B5CF6" },
  "calendar": { collection: "mdi", icon: "calendar", color: "#EF4444" },

  // Media
  "video": { collection: "mdi", icon: "video", color: "#EF4444" },
  "player": { collection: "mdi", icon: "play-circle", color: "#EF4444" },
  "thumbnail": { collection: "mdi", icon: "image", color: "#10B981" },
  "image": { collection: "mdi", icon: "image", color: "#10B981" },
  "play": { collection: "mdi", icon: "play", color: "#3B82F6" },

  // Search
  "searchbar": { collection: "mdi", icon: "magnify", color: "#3B82F6" },
  "query": { collection: "mdi", icon: "text-search", color: "#3B82F6" },
  "search": { collection: "mdi", icon: "magnify", color: "#3B82F6" },

  // Web
  "webpage": { collection: "mdi", icon: "web", color: "#3B82F6" },
  "browser": { collection: "mdi", icon: "web-box", color: "#3B82F6" },
  "url": { collection: "mdi", icon: "link", color: "#3B82F6" },
  "request": { collection: "mdi", icon: "arrow-right", color: "#3B82F6" },
  "response": { collection: "mdi", icon: "arrow-left", color: "#10B981" },

  // Security
  "lock": { collection: "mdi", icon: "lock", color: "#EF4444" },
  "key": { collection: "mdi", icon: "key", color: "#F59E0B" },
  "shield": { collection: "mdi", icon: "shield", color: "#10B981" },
  "password": { collection: "mdi", icon: "form-textbox-password", color: "#EF4444" },

  // Misc
  "gear": { collection: "mdi", icon: "cog", color: "#6B7280" },
  "clock": { collection: "mdi", icon: "clock", color: "#6B7280" },
  "lightbulb": { collection: "mdi", icon: "lightbulb", color: "#F59E0B" },
  "bell": { collection: "mdi", icon: "bell", color: "#F59E0B" },
  "cart": { collection: "mdi", icon: "cart", color: "#10B981" },
  "basket": { collection: "mdi", icon: "basket", color: "#F59E0B" },
  "chart": { collection: "mdi", icon: "chart-bar", color: "#3B82F6" },
  "list": { collection: "mdi", icon: "format-list-bulleted", color: "#3B82F6" },
  "star": { collection: "mdi", icon: "star", color: "#F59E0B" },
  "heart": { collection: "mdi", icon: "heart", color: "#EF4444" },
  "check": { collection: "mdi", icon: "check-circle", color: "#10B981" },
  "warning": { collection: "mdi", icon: "alert", color: "#F59E0B" },
  "arrow": { collection: "mdi", icon: "arrow-right", color: "#000000" },
  "counter": { collection: "mdi", icon: "counter", color: "#000000" },

  // Math
  "plus": { collection: "mdi", icon: "plus-circle", color: "#3B82F6" },
  "minus": { collection: "mdi", icon: "minus-circle", color: "#EF4444" },
  "equals": { collection: "mdi", icon: "equal", color: "#10B981" },
  "number": { collection: "mdi", icon: "numeric", color: "#F59E0B" },
  "result": { collection: "mdi", icon: "equal-box", color: "#10B981" },
  "one": { collection: "mdi", icon: "numeric-1", color: "#F59E0B" },
  "two": { collection: "mdi", icon: "numeric-2", color: "#F59E0B" },
  "three": { collection: "mdi", icon: "numeric-3", color: "#F59E0B" },
  "four": { collection: "mdi", icon: "numeric-4", color: "#F59E0B" },
  "five": { collection: "mdi", icon: "numeric-5", color: "#F59E0B" },
  "six": { collection: "mdi", icon: "numeric-6", color: "#F59E0B" },
  "seven": { collection: "mdi", icon: "numeric-7", color: "#F59E0B" },
  "eight": { collection: "mdi", icon: "numeric-8", color: "#F59E0B" },
  "nine": { collection: "mdi", icon: "numeric-9", color: "#F59E0B" },
  "ten": { collection: "mdi", icon: "numeric-10", color: "#F59E0B" },
  "1": { collection: "mdi", icon: "numeric-1", color: "#F59E0B" },
  "2": { collection: "mdi", icon: "numeric-2", color: "#F59E0B" },
  "3": { collection: "mdi", icon: "numeric-3", color: "#F59E0B" },
  "4": { collection: "mdi", icon: "numeric-4", color: "#F59E0B" },
  "5": { collection: "mdi", icon: "numeric-5", color: "#F59E0B" },
  "6": { collection: "mdi", icon: "numeric-6", color: "#F59E0B" },
  "7": { collection: "mdi", icon: "numeric-7", color: "#F59E0B" },
  "8": { collection: "mdi", icon: "numeric-8", color: "#F59E0B" },
  "9": { collection: "mdi", icon: "numeric-9", color: "#F59E0B" },
  "10": { collection: "mdi", icon: "numeric-10", color: "#F59E0B" },

  // Nature / Science
  "apple": { collection: "mdi", icon: "food-apple", color: "#EF4444" },
  "plant": { collection: "mdi", icon: "sprout", color: "#10B981" },
  "tree": { collection: "mdi", icon: "tree", color: "#10B981" },
  "flower": { collection: "mdi", icon: "flower", color: "#EC4899" },
  "sun": { collection: "mdi", icon: "white-balance-sunny", color: "#F59E0B" },
  "sunlight": { collection: "mdi", icon: "white-balance-sunny", color: "#F59E0B" },
  "light": { collection: "mdi", icon: "white-balance-sunny", color: "#F59E0B" },
  "ray": { collection: "mdi", icon: "white-balance-sunny", color: "#F59E0B" },
  "water": { collection: "mdi", icon: "water", color: "#3B82F6" },
  "rain": { collection: "mdi", icon: "weather-rainy", color: "#3B82F6" },
  "leaf": { collection: "mdi", icon: "leaf", color: "#10B981" },
  "leaves": { collection: "mdi", icon: "leaf", color: "#10B981" },
  "root": { collection: "mdi", icon: "source-branch", color: "#92400E" },
  "roots": { collection: "mdi", icon: "source-branch", color: "#92400E" },
  "soil": { collection: "mdi", icon: "layers", color: "#92400E" },
  "ground": { collection: "mdi", icon: "layers", color: "#92400E" },
  "seed": { collection: "mdi", icon: "seed", color: "#92400E" },
  "fruit": { collection: "mdi", icon: "food-apple", color: "#EF4444" },
  "oxygen": { collection: "mdi", icon: "molecule-co", color: "#3B82F6" },
  "o2": { collection: "mdi", icon: "molecule-co", color: "#3B82F6" },
  "co2": { collection: "mdi", icon: "molecule-co2", color: "#6B7280" },
  "carbon dioxide": { collection: "mdi", icon: "molecule-co2", color: "#6B7280" },
  "carbon": { collection: "mdi", icon: "molecule", color: "#6B7280" },
  "glucose": { collection: "mdi", icon: "molecule", color: "#10B981" },
  "sugar": { collection: "mdi", icon: "molecule", color: "#10B981" },
  "energy": { collection: "mdi", icon: "lightning-bolt", color: "#F59E0B" },
  "chlorophyll": { collection: "mdi", icon: "leaf", color: "#10B981" },
  "chloroplast": { collection: "mdi", icon: "leaf", color: "#10B981" },
  "photosynthesis": { collection: "mdi", icon: "leaf", color: "#10B981" },
  "molecule": { collection: "mdi", icon: "molecule", color: "#6366F1" },
  "atom": { collection: "mdi", icon: "atom", color: "#6366F1" },
  "stomata": { collection: "mdi", icon: "circle-small", color: "#10B981" },
  "pore": { collection: "mdi", icon: "circle-small", color: "#10B981" },
  "cell": { collection: "mdi", icon: "circle-outline", color: "#8B5CF6" },
  "nucleus": { collection: "mdi", icon: "circle-double", color: "#8B5CF6" },
  "bacteria": { collection: "mdi", icon: "bacteria", color: "#10B981" },
  "virus": { collection: "mdi", icon: "virus", color: "#EF4444" },
  "dna": { collection: "mdi", icon: "dna", color: "#3B82F6" },
  "blood": { collection: "mdi", icon: "water", color: "#EF4444" },
  "bone": { collection: "mdi", icon: "bone", color: "#D1D5DB" },
  "muscle": { collection: "mdi", icon: "arm-flex", color: "#EF4444" },
  "lung": { collection: "mdi", icon: "lungs", color: "#EC4899" },
  "brain": { collection: "mdi", icon: "brain", color: "#EC4899" },
  "eye": { collection: "mdi", icon: "eye", color: "#3B82F6" },
  "earth": { collection: "mdi", icon: "earth", color: "#3B82F6" },
  "globe": { collection: "mdi", icon: "earth", color: "#3B82F6" },
  "fire": { collection: "mdi", icon: "fire", color: "#EF4444" },
  "wind": { collection: "mdi", icon: "weather-windy", color: "#6B7280" },
  "air": { collection: "mdi", icon: "weather-windy", color: "#6B7280" },
  "ice": { collection: "mdi", icon: "snowflake", color: "#0EA5E9" },
  "snow": { collection: "mdi", icon: "snowflake", color: "#0EA5E9" },
  "wave": { collection: "mdi", icon: "sine-wave", color: "#3B82F6" },
  "magnet": { collection: "mdi", icon: "magnet", color: "#EF4444" },
  "battery": { collection: "mdi", icon: "battery", color: "#10B981" },
  "electricity": { collection: "mdi", icon: "flash", color: "#F59E0B" },
  "lightning": { collection: "mdi", icon: "flash", color: "#F59E0B" },
  "thermometer": { collection: "mdi", icon: "thermometer", color: "#EF4444" },
  "temperature": { collection: "mdi", icon: "thermometer", color: "#EF4444" },
  "microscope": { collection: "mdi", icon: "microscope", color: "#6366F1" },
  "telescope": { collection: "mdi", icon: "telescope", color: "#6366F1" },
  "flask": { collection: "mdi", icon: "flask", color: "#8B5CF6" },
  "beaker": { collection: "mdi", icon: "beaker", color: "#8B5CF6" },
  "test tube": { collection: "mdi", icon: "test-tube", color: "#8B5CF6" },
  "absorption": { collection: "mdi", icon: "arrow-collapse-down", color: "#3B82F6" },
  "pipe": { collection: "mdi", icon: "pipe", color: "#6B7280" },
  "tank": { collection: "mdi", icon: "propane-tank", color: "#6B7280" },

  // Buildings
  "house": { collection: "mdi", icon: "home", color: "#F59E0B" },
  "building": { collection: "mdi", icon: "office-building", color: "#6B7280" },
  "factory": { collection: "mdi", icon: "factory", color: "#6B7280" },
  "hospital": { collection: "mdi", icon: "hospital-building", color: "#EF4444" },
  "school": { collection: "mdi", icon: "school", color: "#3B82F6" },

  // Money
  "money": { collection: "mdi", icon: "cash", color: "#10B981" },
  "coin": { collection: "mdi", icon: "circle-multiple", color: "#F59E0B" },
  "card": { collection: "mdi", icon: "credit-card", color: "#3B82F6" },

  // Transport
  "car": { collection: "mdi", icon: "car", color: "#3B82F6" },
  "truck": { collection: "mdi", icon: "truck", color: "#6B7280" },
  "airplane": { collection: "mdi", icon: "airplane", color: "#3B82F6" },
  "rocket": { collection: "mdi", icon: "rocket", color: "#EF4444" },
  "satellite": { collection: "mdi", icon: "satellite-variant", color: "#6366F1" },
};

/**
 * Fetch an SVG icon from Iconify by description keyword.
 * Returns the raw SVG string, or null if not found.
 */
export async function fetchIconifyIcon(description: string): Promise<string | null> {
  // Check cache first
  if (iconCache.has(description)) {
    return iconCache.get(description) ?? null;
  }

  // Match description to an icon using word-boundary matching
  const d = description.toLowerCase();
  
  const colorNames = new Set(['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'black', 'white', 'gray', 'grey', 'brown', 'pink']);
  let overrideColor: string | undefined;
  for (const w of d.split(/[\s_-]+/)) {
    if (colorNames.has(w)) {
      overrideColor = w;
      break;
    }
  }

  let matched: { collection: string; icon: string; color?: string } | null = null;

  // Try word-boundary match to prevent false positives
  for (const [key, val] of Object.entries(ICON_MAP)) {
    const regex = new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(d)) {
      // Clone it so we don't mutate the global ICON_MAP
      matched = { ...val };
      break;
    }
  }

  if (!matched) {
    // Extract base noun to improve search hit rate
    const stopwords = new Set([
      'a', 'an', 'the', 'some', 'many', 'few', 'all', 'any', 'each', 'every',
      'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'black', 'white', 'gray', 'grey', 'brown', 'pink',
      'big', 'small', 'large', 'tiny', 'huge', 'short', 'tall', 'long', 'fat', 'thin',
      'empty', 'full', 'glowing', 'bright', 'dark', 'shiny', 'dull', 'clean', 'dirty',
      'wooden', 'metal', 'plastic', 'glass', 'stone', 'paper', 'cloth'
    ]);
    const words = d.split(/[\s_-]+/);
    const filtered = words.filter(w => !stopwords.has(w));
    let baseNoun = d;
    if (filtered.length > 0) {
      baseNoun = filtered[filtered.length - 1];
    }

    // Try finding the base noun in ICON_MAP before falling back to API
    const singularBaseNoun = baseNoun.endsWith('s') && !baseNoun.endsWith('ss') ? baseNoun.slice(0, -1) : baseNoun;
    
    if (ICON_MAP[baseNoun]) {
      matched = ICON_MAP[baseNoun];
    } else if (ICON_MAP[singularBaseNoun]) {
      matched = ICON_MAP[singularBaseNoun];
    }

    if (!matched) {
      // Fallback: Query the Iconify Search API dynamically using base noun
      try {
        const searchUrl = `${ICONIFY_BASE}/search?query=${encodeURIComponent(baseNoun)}&limit=1`;
        const searchResp = await fetch(searchUrl);
        if (searchResp.ok) {
          const data = await searchResp.json();
          if (data && data.icons && data.icons.length > 0) {
            const [collection, iconName] = data.icons[0].split(':');
            matched = { collection, icon: iconName, color: "#3B82F6" }; // Default brand color for dynamic icons
          }
        }
      } catch (e) {
        console.warn('Iconify search API failed for', description);
      }
    }
  }

  if (!matched) {
    iconCache.set(description, null);
    return null;
  }

  if (overrideColor) {
    matched.color = overrideColor;
  }

  try {
    const colorParam = matched.color ? `?color=${encodeURIComponent(matched.color)}` : "";
    const url = `${ICONIFY_BASE}/${matched.collection}/${matched.icon}.svg${colorParam}`;
    const resp = await fetch(url);
    if (!resp.ok) {
      iconCache.set(description, null);
      return null;
    }
    const svg = await resp.text();
    iconCache.set(description, svg);
    return svg;
  } catch {
    iconCache.set(description, null);
    return null;
  }
}

/**
 * Preload icons for all objects in a scene (called when scene changes).
 * This populates the cache so icons appear instantly during animation.
 */
export async function preloadSceneIcons(descriptions: string[]): Promise<void> {
  await Promise.all(descriptions.map((d) => fetchIconifyIcon(d)));
}
