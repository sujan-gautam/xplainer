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
  "person": { collection: "mdi", icon: "account", color: "#D4AF37" },
  "user": { collection: "mdi", icon: "account", color: "#D4AF37" },
  "people": { collection: "mdi", icon: "account-group", color: "#D4AF37" },
  "child": { collection: "mdi", icon: "account-child", color: "#D4AF37" },
  "chef": { collection: "mdi", icon: "chef-hat", color: "#D4AF37" },
  "worker": { collection: "mdi", icon: "account-hard-hat", color: "#D4AF37" },

  // Tech
  "server": { collection: "mdi", icon: "server", color: "#D4AF37" },
  "database": { collection: "mdi", icon: "database", color: "#D4AF37" },
  "computer": { collection: "mdi", icon: "computer", color: "#D4AF37" },
  "laptop": { collection: "mdi", icon: "laptop", color: "#D4AF37" },
  "robot": { collection: "mdi", icon: "robot", color: "#D4AF37" },
  "crawler": { collection: "mdi", icon: "robot", color: "#D4AF37" },
  "cabinet": { collection: "mdi", icon: "file-cabinet", color: "#D4AF37" },
  "phone": { collection: "mdi", icon: "cellphone", color: "#D4AF37" },
  "screen": { collection: "mdi", icon: "monitor", color: "#D4AF37" },
  "button": { collection: "mdi", icon: "cursor-default-click", color: "#D4AF37" },
  "router": { collection: "mdi", icon: "router-wireless", color: "#D4AF37" },
  "firewall": { collection: "mdi", icon: "shield-check", color: "#D4AF37" },
  "code": { collection: "mdi", icon: "code-tags", color: "#D4AF37" },
  "api": { collection: "mdi", icon: "api", color: "#D4AF37" },
  "cloud": { collection: "mdi", icon: "cloud", color: "#D4AF37" },

  // Communication
  "message": { collection: "mdi", icon: "message-text", color: "#D4AF37" },
  "email": { collection: "mdi", icon: "email", color: "#D4AF37" },
  "chat": { collection: "mdi", icon: "chat", color: "#D4AF37" },
  "letter": { collection: "mdi", icon: "email-open", color: "#D4AF37" },
  "envelope": { collection: "mdi", icon: "email", color: "#D4AF37" },
  "mail": { collection: "mdi", icon: "mailbox", color: "#D4AF37" },

  // Documents
  "document": { collection: "mdi", icon: "file-document", color: "#D4AF37" },
  "file": { collection: "mdi", icon: "file", color: "#D4AF37" },
  "folder": { collection: "mdi", icon: "folder", color: "#D4AF37" },
  "book": { collection: "mdi", icon: "book", color: "#D4AF37" },
  "calendar": { collection: "mdi", icon: "calendar", color: "#D4AF37" },

  // Media
  "video": { collection: "mdi", icon: "video", color: "#D4AF37" },
  "player": { collection: "mdi", icon: "play-circle", color: "#D4AF37" },
  "thumbnail": { collection: "mdi", icon: "image", color: "#D4AF37" },
  "image": { collection: "mdi", icon: "image", color: "#D4AF37" },
  "play": { collection: "mdi", icon: "play", color: "#D4AF37" },

  // Search
  "searchbar": { collection: "mdi", icon: "magnify", color: "#D4AF37" },
  "query": { collection: "mdi", icon: "text-search", color: "#D4AF37" },
  "search": { collection: "mdi", icon: "magnify", color: "#D4AF37" },

  // Web
  "webpage": { collection: "mdi", icon: "web", color: "#D4AF37" },
  "browser": { collection: "mdi", icon: "web-box", color: "#D4AF37" },
  "url": { collection: "mdi", icon: "link", color: "#D4AF37" },
  "request": { collection: "mdi", icon: "arrow-right", color: "#D4AF37" },
  "response": { collection: "mdi", icon: "arrow-left", color: "#D4AF37" },

  // Security
  "lock": { collection: "mdi", icon: "lock", color: "#D4AF37" },
  "key": { collection: "mdi", icon: "key", color: "#D4AF37" },
  "shield": { collection: "mdi", icon: "shield", color: "#D4AF37" },
  "password": { collection: "mdi", icon: "form-textbox-password", color: "#D4AF37" },

  // Misc
  "gear": { collection: "mdi", icon: "cog", color: "#D4AF37" },
  "clock": { collection: "mdi", icon: "clock", color: "#D4AF37" },
  "lightbulb": { collection: "mdi", icon: "lightbulb", color: "#D4AF37" },
  "bell": { collection: "mdi", icon: "bell", color: "#D4AF37" },
  "cart": { collection: "mdi", icon: "cart", color: "#D4AF37" },
  "basket": { collection: "mdi", icon: "basket", color: "#D4AF37" },
  "chart": { collection: "mdi", icon: "chart-bar", color: "#D4AF37" },
  "list": { collection: "mdi", icon: "format-list-bulleted", color: "#D4AF37" },
  "star": { collection: "mdi", icon: "star", color: "#D4AF37" },
  "heart": { collection: "mdi", icon: "heart", color: "#D4AF37" },
  "check": { collection: "mdi", icon: "check-circle", color: "#D4AF37" },
  "warning": { collection: "mdi", icon: "alert", color: "#D4AF37" },
  "arrow": { collection: "mdi", icon: "arrow-right", color: "#D4AF37" },
  "counter": { collection: "mdi", icon: "counter", color: "#D4AF37" },

  // Math
  "plus": { collection: "mdi", icon: "plus-circle", color: "#D4AF37" },
  "minus": { collection: "mdi", icon: "minus-circle", color: "#D4AF37" },
  "equals": { collection: "mdi", icon: "equal", color: "#D4AF37" },
  "number": { collection: "mdi", icon: "numeric", color: "#D4AF37" },
  "result": { collection: "mdi", icon: "equal-box", color: "#D4AF37" },
  "one": { collection: "mdi", icon: "numeric-1", color: "#D4AF37" },
  "two": { collection: "mdi", icon: "numeric-2", color: "#D4AF37" },
  "three": { collection: "mdi", icon: "numeric-3", color: "#D4AF37" },
  "four": { collection: "mdi", icon: "numeric-4", color: "#D4AF37" },
  "five": { collection: "mdi", icon: "numeric-5", color: "#D4AF37" },
  "six": { collection: "mdi", icon: "numeric-6", color: "#D4AF37" },
  "seven": { collection: "mdi", icon: "numeric-7", color: "#D4AF37" },
  "eight": { collection: "mdi", icon: "numeric-8", color: "#D4AF37" },
  "nine": { collection: "mdi", icon: "numeric-9", color: "#D4AF37" },
  "ten": { collection: "mdi", icon: "numeric-10", color: "#D4AF37" },
  "1": { collection: "mdi", icon: "numeric-1", color: "#D4AF37" },
  "2": { collection: "mdi", icon: "numeric-2", color: "#D4AF37" },
  "3": { collection: "mdi", icon: "numeric-3", color: "#D4AF37" },
  "4": { collection: "mdi", icon: "numeric-4", color: "#D4AF37" },
  "5": { collection: "mdi", icon: "numeric-5", color: "#D4AF37" },
  "6": { collection: "mdi", icon: "numeric-6", color: "#D4AF37" },
  "7": { collection: "mdi", icon: "numeric-7", color: "#D4AF37" },
  "8": { collection: "mdi", icon: "numeric-8", color: "#D4AF37" },
  "9": { collection: "mdi", icon: "numeric-9", color: "#D4AF37" },
  "10": { collection: "mdi", icon: "numeric-10", color: "#D4AF37" },

  // Nature / Science
  "apple": { collection: "mdi", icon: "food-apple", color: "#D4AF37" },
  "plant": { collection: "mdi", icon: "sprout", color: "#D4AF37" },
  "tree": { collection: "mdi", icon: "tree", color: "#D4AF37" },
  "flower": { collection: "mdi", icon: "flower", color: "#D4AF37" },
  "sun": { collection: "mdi", icon: "white-balance-sunny", color: "#D4AF37" },
  "sunlight": { collection: "mdi", icon: "white-balance-sunny", color: "#D4AF37" },
  "light": { collection: "mdi", icon: "white-balance-sunny", color: "#D4AF37" },
  "ray": { collection: "mdi", icon: "white-balance-sunny", color: "#D4AF37" },
  "water": { collection: "mdi", icon: "water", color: "#D4AF37" },
  "rain": { collection: "mdi", icon: "weather-rainy", color: "#D4AF37" },
  "leaf": { collection: "mdi", icon: "leaf", color: "#D4AF37" },
  "leaves": { collection: "mdi", icon: "leaf", color: "#D4AF37" },
  "root": { collection: "mdi", icon: "source-branch", color: "#D4AF37" },
  "roots": { collection: "mdi", icon: "source-branch", color: "#D4AF37" },
  "soil": { collection: "mdi", icon: "layers", color: "#D4AF37" },
  "ground": { collection: "mdi", icon: "layers", color: "#D4AF37" },
  "seed": { collection: "mdi", icon: "seed", color: "#D4AF37" },
  "fruit": { collection: "mdi", icon: "food-apple", color: "#D4AF37" },
  "oxygen": { collection: "mdi", icon: "molecule-co", color: "#D4AF37" },
  "o2": { collection: "mdi", icon: "molecule-co", color: "#D4AF37" },
  "co2": { collection: "mdi", icon: "molecule-co2", color: "#D4AF37" },
  "carbon dioxide": { collection: "mdi", icon: "molecule-co2", color: "#D4AF37" },
  "carbon": { collection: "mdi", icon: "molecule", color: "#D4AF37" },
  "glucose": { collection: "mdi", icon: "molecule", color: "#D4AF37" },
  "sugar": { collection: "mdi", icon: "molecule", color: "#D4AF37" },
  "energy": { collection: "mdi", icon: "lightning-bolt", color: "#D4AF37" },
  "chlorophyll": { collection: "mdi", icon: "leaf", color: "#D4AF37" },
  "chloroplast": { collection: "mdi", icon: "leaf", color: "#D4AF37" },
  "photosynthesis": { collection: "mdi", icon: "leaf", color: "#D4AF37" },
  "molecule": { collection: "mdi", icon: "molecule", color: "#D4AF37" },
  "atom": { collection: "mdi", icon: "atom", color: "#D4AF37" },
  "stomata": { collection: "mdi", icon: "circle-small", color: "#D4AF37" },
  "pore": { collection: "mdi", icon: "circle-small", color: "#D4AF37" },
  "cell": { collection: "mdi", icon: "circle-outline", color: "#D4AF37" },
  "nucleus": { collection: "mdi", icon: "circle-double", color: "#D4AF37" },
  "bacteria": { collection: "mdi", icon: "bacteria", color: "#D4AF37" },
  "virus": { collection: "mdi", icon: "virus", color: "#D4AF37" },
  "dna": { collection: "mdi", icon: "dna", color: "#D4AF37" },
  "blood": { collection: "mdi", icon: "water", color: "#D4AF37" },
  "bone": { collection: "mdi", icon: "bone", color: "#D4AF37" },
  "muscle": { collection: "mdi", icon: "arm-flex", color: "#D4AF37" },
  "lung": { collection: "mdi", icon: "lungs", color: "#D4AF37" },
  "brain": { collection: "mdi", icon: "brain", color: "#D4AF37" },
  "eye": { collection: "mdi", icon: "eye", color: "#D4AF37" },
  "earth": { collection: "mdi", icon: "earth", color: "#D4AF37" },
  "globe": { collection: "mdi", icon: "earth", color: "#D4AF37" },
  "fire": { collection: "mdi", icon: "fire", color: "#D4AF37" },
  "wind": { collection: "mdi", icon: "weather-windy", color: "#D4AF37" },
  "air": { collection: "mdi", icon: "weather-windy", color: "#D4AF37" },
  "ice": { collection: "mdi", icon: "snowflake", color: "#D4AF37" },
  "snow": { collection: "mdi", icon: "snowflake", color: "#D4AF37" },
  "wave": { collection: "mdi", icon: "sine-wave", color: "#D4AF37" },
  "magnet": { collection: "mdi", icon: "magnet", color: "#D4AF37" },
  "battery": { collection: "mdi", icon: "battery", color: "#D4AF37" },
  "electricity": { collection: "mdi", icon: "flash", color: "#D4AF37" },
  "lightning": { collection: "mdi", icon: "flash", color: "#D4AF37" },
  "thermometer": { collection: "mdi", icon: "thermometer", color: "#D4AF37" },
  "temperature": { collection: "mdi", icon: "thermometer", color: "#D4AF37" },
  "microscope": { collection: "mdi", icon: "microscope", color: "#D4AF37" },
  "telescope": { collection: "mdi", icon: "telescope", color: "#D4AF37" },
  "flask": { collection: "mdi", icon: "flask", color: "#D4AF37" },
  "beaker": { collection: "mdi", icon: "beaker", color: "#D4AF37" },
  "test tube": { collection: "mdi", icon: "test-tube", color: "#D4AF37" },
  "absorption": { collection: "mdi", icon: "arrow-collapse-down", color: "#D4AF37" },
  "pipe": { collection: "mdi", icon: "pipe", color: "#D4AF37" },
  "tank": { collection: "mdi", icon: "propane-tank", color: "#D4AF37" },

  // Buildings
  "house": { collection: "mdi", icon: "home", color: "#D4AF37" },
  "building": { collection: "mdi", icon: "office-building", color: "#D4AF37" },
  "factory": { collection: "mdi", icon: "factory", color: "#D4AF37" },
  "hospital": { collection: "mdi", icon: "hospital-building", color: "#D4AF37" },
  "school": { collection: "mdi", icon: "school", color: "#D4AF37" },

  // Money
  "money": { collection: "mdi", icon: "cash", color: "#D4AF37" },
  "coin": { collection: "mdi", icon: "circle-multiple", color: "#D4AF37" },
  "card": { collection: "mdi", icon: "credit-card", color: "#D4AF37" },

  // Transport
  "car": { collection: "mdi", icon: "car", color: "#D4AF37" },
  "truck": { collection: "mdi", icon: "truck", color: "#D4AF37" },
  "airplane": { collection: "mdi", icon: "airplane", color: "#D4AF37" },
  "rocket": { collection: "mdi", icon: "rocket", color: "#D4AF37" },
  "satellite": { collection: "mdi", icon: "satellite-variant", color: "#D4AF37" },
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
            matched = { collection, icon: iconName, color: "#D4AF37" }; // Default brand color for dynamic icons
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
