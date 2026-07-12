/**
 * SVGL Brand Icons — real brand SVGs for tech companies and tools.
 * These are simplified brand path data used for realistic visualizations.
 * When the narration mentions "Google", "JavaScript", "React", etc.,
 * the engine shows the actual brand logo.
 */

export interface BrandIcon {
  id: string;
  name: string;
  keywords: string[];
  svg: string; // raw SVG string
}

export const BRAND_ICONS: BrandIcon[] = [
  {
    id: "google",
    name: "Google",
    keywords: ["google", "search engine", "google search"],
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>`,
  },
  {
    id: "javascript",
    name: "JavaScript",
    keywords: ["javascript", "js", "javascript code"],
    svg: `<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#F7DF1E" rx="2"/><path d="M7.5 18.5l1.5-.9c.3.5.5.9 1.1.9.6 0 .9-.2.9-1.1v-5.4h1.8v5.4c0 1.9-1.1 2.7-2.7 2.7-1.5 0-2.3-.7-2.6-1.6m6.2-.2l1.5-.9c.4.6.9 1.1 1.8 1.1.8 0 1.2-.4 1.2-.9 0-.6-.5-.9-1.4-1.2l-.5-.2c-1.3-.6-2.2-1.3-2.2-2.8 0-1.4 1-2.4 2.7-2.4 1.2 0 2 .4 2.6 1.4l-1.4.9c-.3-.5-.6-.8-1.2-.8s-.9.3-.9.8c0 .5.3.7 1.2 1l.5.2c1.5.6 2.4 1.3 2.4 2.9 0 1.7-1.3 2.6-3.1 2.6-1.7 0-2.9-.8-3.4-1.9" fill="#000"/></svg>`,
  },
  {
    id: "react",
    name: "React",
    keywords: ["react", "react.js", "reactjs"],
    svg: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" fill="#61DAFB"/><g stroke="#61DAFB" stroke-width="1" fill="none"><ellipse cx="12" cy="12" rx="11" ry="4"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(120 12 12)"/></g></svg>`,
  },
  {
    id: "nodejs",
    name: "Node.js",
    keywords: ["node", "nodejs", "node.js", "backend"],
    svg: `<svg viewBox="0 0 24 24" fill="#339933"><path d="M12 1.5c-.4 0-.8.1-1.1.3L3 6.4c-.7.4-1.1 1.1-1.1 1.9v7.4c0 .8.4 1.5 1.1 1.9l7.9 4.6c.7.4 1.5.4 2.2 0l7.9-4.6c.7-.4 1.1-1.1 1.1-1.9V8.3c0-.8-.4-1.5-1.1-1.9l-7.9-4.6c-.3-.2-.7-.3-1.1-.3zm0 4.5c2.5 0 4.5 2 4.5 4.5s-2 4.5-4.5 4.5-4.5-2-4.5-4.5 2-4.5 4.5-4.5z"/></svg>`,
  },
  {
    id: "python",
    name: "Python",
    keywords: ["python", "django", "flask"],
    svg: `<svg viewBox="0 0 24 24"><path d="M12 2C8 2 8 4 8 4v3h4v1H6s-2 0-2 4 2 4 2 4h2v-2c0-2 2-2 2-2h4s2 0 2-2V4s0-2-4-2zm-1 2.5a1 1 0 110 2 1 1 0 010-2z" fill="#3776AB"/><path d="M12 22c4 0 4-2 4-2v-3h-4v-1h4s2 0 2-4-2-4-2-4h-2v2c0 2-2 2-2 2H8s-2 0-2 2v4s0 2 4 2zm1-2.5a1 1 0 110-2 1 1 0 010 2z" fill="#FFD43B"/></svg>`,
  },
  {
    id: "html5",
    name: "HTML5",
    keywords: ["html", "html5", "web page"],
    svg: `<svg viewBox="0 0 24 24"><path d="M3 2l2 18 7 2 7-2 2-18H3zm14 6H9l.2 2H17l-.5 6-4.5 1.2-4.5-1.2-.3-3h2l.2 1.5 2.6.7 2.6-.7.3-3H7.5L7 4h10l-.2 2H9l.2 2H17z" fill="#E34F26"/></svg>`,
  },
  {
    id: "css3",
    name: "CSS3",
    keywords: ["css", "css3", "stylesheet"],
    svg: `<svg viewBox="0 0 24 24"><path d="M3 2l2 18 7 2 7-2 2-18H3zm14 6H9l.2 2H17l-.5 6-4.5 1.2-4.5-1.2-.3-3h2l.2 1.5 2.6.7 2.6-.7.3-3H7.5L7 4h10l-.2 2H9l.2 2H17z" fill="#1572B6"/></svg>`,
  },
  {
    id: "typescript",
    name: "TypeScript",
    keywords: ["typescript"],
    svg: `<svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#3178C6" rx="2"/><path d="M9 10h5v1.3h-1.8V18H10.8v-6.7H9V10zm6.5 6.8c.3.2.7.4 1.2.5.5.1 1 .1 1.5.1.5 0 1 0 1.4-.1.4-.1.8-.3 1.1-.5.3-.2.5-.5.7-.8.2-.3.2-.7.2-1.1 0-.3 0-.6-.1-.8-.1-.2-.2-.4-.4-.6-.2-.2-.4-.3-.6-.5-.2-.1-.5-.3-.8-.4l-1.2-.5c-.1-.1-.2-.1-.3-.2-.1-.1-.2-.1-.3-.2-.1-.1-.1-.2-.2-.3 0-.1-.1-.2-.1-.3 0-.1 0-.2.1-.3 0-.1.1-.2.2-.3.1-.1.2-.1.4-.2.2-.1.4-.1.6-.1.2 0 .4 0 .6.1.2 0 .4.1.5.2.2.1.3.2.4.3.1.1.2.2.3.3l1.1-.9c-.2-.2-.3-.4-.5-.5-.2-.1-.4-.3-.6-.3-.2-.1-.4-.2-.7-.2-.2 0-.5-.1-.8-.1-.4 0-.8 0-1.1.1-.3.1-.6.2-.9.4-.3.2-.5.4-.6.7-.2.3-.2.6-.2 1 0 .3.1.6.2.8.1.2.3.4.5.6.2.2.4.3.7.4.3.1.5.2.8.3l1.2.5c.2.1.3.1.4.2.1.1.2.1.3.2.1.1.1.2.2.3 0 .1.1.2.1.3 0 .2-.1.4-.2.5-.1.1-.3.2-.4.3-.2.1-.4.1-.6.1h-.6c-.2 0-.4 0-.6-.1-.2-.1-.4-.1-.5-.2-.2-.1-.3-.2-.5-.4l-1.2 1z" fill="#FFFFFF"/></svg>`,
  },
  {
    id: "docker",
    name: "Docker",
    keywords: ["docker", "kubernetes"],
    svg: `<svg viewBox="0 0 24 24"><path d="M22 10.5c-.3-.2-1.4-.4-2.3-.3-.2-.8-.7-1.5-1.5-2.1l-.5-.4-.4.5c-.6.8-.8 1.8-.6 2.7-.5.3-1.3.4-2.2.4H2.3c-.1 2.5.3 5.2 2.2 7.2C6.2 20.7 9 21.5 12.5 21.5c7.3 0 12.5-3.4 14.3-9.5.8 0 1.7-.2 2.2-.7l.5-.4-.4-.4zM9 11H7v2H9v-2zm3 0h-2v2h2v-2zm3 0h-2v2h2v-2z" fill="#2496ED"/></svg>`,
  },
  {
    id: "github",
    name: "GitHub",
    keywords: ["github", "repository"],
    svg: `<svg viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12c0 4.4 2.9 8.2 6.8 9.5.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.7 1 .8-.2 1.7-.3 2.5-.3.8 0 1.7.1 2.5.3 1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .3.3.6.9.6 1.9v2.8c0 .3.2.6.7.5C19.1 20.2 22 16.4 22 12c0-5.5-4.5-10-10-10z" fill="#181717"/></svg>`,
  },
  {
    id: "figma",
    name: "Figma",
    keywords: ["figma"],
    svg: `<svg viewBox="0 0 24 24"><path d="M8.5 2h3.5v6H8.5C6.6 8 5 6.4 5 4.5S6.6 2 8.5 2z" fill="#F24E1E"/><path d="M12 2h3.5C17.4 2 19 3.6 19 5.5S17.4 9 15.5 9H12V2z" fill="#FF7262"/><path d="M12 9h3.5c1.9 0 3.5 1.6 3.5 3.5S17.4 16 15.5 16H12V9z" fill="#A259FF"/><path d="M8.5 16H12v3.5c0 1.9-1.6 3.5-3.5 3.5S5 21.4 5 19.5 6.6 16 8.5 16z" fill="#1ABCFE"/><path d="M8.5 9H12v6H8.5C6.6 15 5 13.4 5 11.5S6.6 9 8.5 9z" fill="#0ACF83"/></svg>`,
  },
  {
    id: "aws",
    name: "AWS",
    keywords: ["aws", "amazon web services"],
    svg: `<svg viewBox="0 0 24 24"><path d="M5 12c0 .4.1.7.2 1 .1.2.2.3.3.4.1.1.2.1.3.2.1 0 .2.1.3.1.2 0 .4 0 .5-.1.2-.1.3-.2.5-.3l.3.4c-.1.1-.2.2-.3.3-.1.1-.3.1-.4.2-.2 0-.3.1-.5.1-.3 0-.6-.1-.8-.2-.2-.1-.5-.3-.6-.5-.2-.2-.3-.5-.4-.8-.1-.3-.1-.6-.1-1s0-.7.1-1c.1-.3.2-.6.4-.8.2-.2.4-.4.6-.5.2-.1.5-.2.8-.2.2 0 .4 0 .6.1.2.1.3.2.4.3.1.1.2.3.3.5.1.2.1.4.1.7l-.5.1c0 .1-.1.2-.1.3l-.4-.1c-.1-.1-.2-.1-.3-.2-.1-.1-.2-.1-.4-.1-.1 0-.3 0-.4.1-.1.1-.2.2-.3.3-.1.1-.1.3-.2.4-.1.2-.1.4-.1.6z" fill="#FF9900"/><text x="12" y="18" font-size="10" font-weight="bold" fill="#232F3E" text-anchor="middle">aws</text></svg>`,
  },
  {
    id: "firebase",
    name: "Firebase",
    keywords: ["firebase", "firestore"],
    svg: `<svg viewBox="0 0 24 24"><path d="M4 20l4-16 4 8-4 8H4zm8-16l4 16-4-8" fill="#FFCA28" stroke="#FF6D00" stroke-width="0.5"/></svg>`,
  },
  {
    id: "mongodb",
    name: "MongoDB",
    keywords: ["mongodb", "mongo"],
    svg: `<svg viewBox="0 0 24 24"><path d="M12 2c-1 3-4 6-4 10 0 4 2 7 4 8 2-1 4-4 4-8 0-4-3-7-4-10zm0 4c.5 2 2 4 2 6 0 2-1 4-2 5-1-1-2-3-2-5 0-2 1.5-4 2-6z" fill="#47A248"/></svg>`,
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    keywords: ["tailwind", "tailwindcss"],
    svg: `<svg viewBox="0 0 24 24"><path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.8 2 1.5 1 1 2.2 2 4.5 2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.8-2-1.5-1-1-2.2-2-4.5-2zM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.8 2 1.5 1 1 2.2 2 4.5 2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.8-2-1.5-1-1-2.2-2-4.5-2z" fill="#06B6D4"/></svg>`,
  },
  {
    id: "nextjs",
    name: "Next.js",
    keywords: ["nextjs", "next.js"],
    svg: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#000000"/><path d="M8 7v10M8 7l8 10M16 7v7" stroke="#FFFFFF" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`,
  },
  {
    id: "vue",
    name: "Vue",
    keywords: ["vue.js", "vuejs"],
    svg: `<svg viewBox="0 0 24 24"><path d="M2 3h4l6 10 6-10h4L12 21 2 3zm4.5 0h3L12 8l2.5-5h3L12 13 6.5 3z" fill="#42B883"/></svg>`,
  },
  {
    id: "apple",
    name: "Apple",
    keywords: ["iphone", "macbook", "apple inc"],
    svg: `<svg viewBox="0 0 24 24"><path d="M17 12c0-2 1.5-3 1.5-3s-1-1.5-2.5-1.5c-1.2 0-2 .7-2.5.7s-1.3-.7-2.3-.7c-1.5 0-3 1.3-3 4 0 2.5 1.5 5 2.5 5 .5 0 1-.5 2-.5s1.5.5 2 .5c1 0 2-1.5 2.5-3-.5-.5-1.5-1.5-1.5-3zM15 4.5c.5-.5 1-1.5 1-2.5-.5 0-1.5.5-2 1s-1 1.5-1 2.5c1 0 1.5-.5 2-1z" fill="#000000"/></svg>`,
  },
  {
    id: "android",
    name: "Android",
    keywords: ["android", "kotlin"],
    svg: `<svg viewBox="0 0 24 24"><path d="M6 10v6c0 .6.4 1 1 1h1v3c0 .6.4 1 1 1s1-.4 1-1v-3h4v3c0 .6.4 1 1 1s1-.4 1-1v-3h1c.6 0 1-.4 1-1v-6H6zm-2 0c-.6 0-1 .4-1 1v4c0 .6.4 1 1 1s1-.4 1-1v-4c0-.6-.4-1-1-1zm16 0c-.6 0-1 .4-1 1v4c0 .6.4 1 1 1s1-.4 1-1v-4c0-.6-.4-1-1-1zM8.5 5l-1-1.5c-.2-.2-.1-.5.1-.5.2 0 .3.1.4.2L9 4.5C9.6 4.2 10.3 4 12 4s2.4.2 3 .5l1-1.3c.1-.1.2-.2.4-.2.2 0 .3.3.1.5L15.5 5C16.5 5.5 17 6.5 17 8H7c0-1.5.5-2.5 1.5-3zM9 6.5c0 .3.2.5.5.5s.5-.2.5-.5-.2-.5-.5-.5-.5.2-.5.5zm5 0c0 .3.2.5.5.5s.5-.2.5-.5-.2-.5-.5-.5-.5.2-.5.5z" fill="#3DDC84"/></svg>`,
  },
  {
    id: "redis",
    name: "Redis",
    keywords: ["redis"],
    svg: `<svg viewBox="0 0 24 24"><path d="M12 4L2 8l10 4 10-4-10-4zM2 12l10 4 10-4M2 16l10 4 10-4" stroke="#DC382D" stroke-width="1.5" fill="none" stroke-linejoin="round"/></svg>`,
  },
  {
    id: "graphql",
    name: "GraphQL",
    keywords: ["graphql"],
    svg: `<svg viewBox="0 0 24 24"><g fill="none" stroke="#E10098" stroke-width="1"><polygon points="12,3 21,8 21,16 12,21 3,16 3,8" /><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="8" x2="21" y2="16"/><line x1="21" y1="8" x2="3" y2="16"/></g><circle cx="12" cy="3" r="1.5" fill="#E10098"/><circle cx="21" cy="8" r="1.5" fill="#E10098"/><circle cx="21" cy="16" r="1.5" fill="#E10098"/><circle cx="12" cy="21" r="1.5" fill="#E10098"/><circle cx="3" cy="16" r="1.5" fill="#E10098"/><circle cx="3" cy="8" r="1.5" fill="#E10098"/></svg>`,
  },
];

/** Match a description to a brand icon — uses word-boundary matching to prevent false positives */
export function matchBrandIcon(description: string): BrandIcon | null {
  const d = description.toLowerCase();
  for (const brand of BRAND_ICONS) {
    for (const keyword of brand.keywords) {
      // Use word-boundary regex to prevent "roots" matching "ts", "digit" matching "git", etc.
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(d)) return brand;
    }
  }
  return null;
}
