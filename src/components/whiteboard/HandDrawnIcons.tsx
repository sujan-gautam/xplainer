"use client";

import { motion } from "framer-motion";

/**
 * Hand-drawn cartoon icon library — bold black outlines, flat colors,
 * matching the playful instructional style of the reference images.
 *
 * Each icon is a self-contained SVG sized to a 64x64 viewBox.
 * The `sketch` prop applies the wb-roughen filter for a hand-drawn wobble.
 */

export type IconName =
  | "tv"
  | "phone"
  | "server"
  | "database"
  | "cloud"
  | "browser"
  | "user"
  | "users"
  | "agent"
  | "mail"
  | "chat"
  | "search"
  | "lock"
  | "shield"
  | "key"
  | "gear"
  | "code"
  | "terminal"
  | "wifi"
  | "network"
  | "check"
  | "warning"
  | "clock"
  | "file"
  | "folder"
  | "cart"
  | "brain"
  | "lightbulb"
  | "rocket"
  | "star"
  | "phone-call"
  | "notebook"
  | "arrow-right"
  | "play"
  | "money"
  | "heart"
  | "eye"
  | "globe"
  | "battery"
  | "camera"
  | "music"
  | "package"
  | "truck"
  | "map"
  | "fire"
  | "gift"
  | "target";

interface IconProps {
  name: IconName;
  size?: number;
  /** Apply the hand-drawn roughen filter */
  sketch?: boolean;
  /** Trigger the appearance wiggle animation */
  animate?: boolean;
  className?: string;
}

const COLORS = {
  blue: "#3B82F6",
  blueDark: "#1E40AF",
  yellow: "#FBBF24",
  yellowDark: "#D97706",
  red: "#EF4444",
  redDark: "#B91C1C",
  green: "#10B981",
  greenDark: "#047857",
  purple: "#A855F7",
  pink: "#EC4899",
  gray: "#9CA3AF",
  grayDark: "#374151",
  grayLight: "#E5E7EB",
  beige: "#FEF3C7",
  cream: "#FFFBEB",
  orange: "#F97316",
  teal: "#14B8A6",
  black: "#0F172A",
  white: "#FFFFFF",
  brown: "#92400E",
  skin: "#FDE0C2",
};

const STROKE = 2.5;

function IconWrapper({
  size,
  sketch,
  animate,
  children,
  className,
}: {
  size: number;
  sketch?: boolean;
  animate?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const filter = sketch ? "url(#wb-roughen)" : undefined;
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      filter={filter}
      initial={animate ? { scale: 0, rotate: -8, opacity: 0 } : false}
      animate={
        animate
          ? {
              scale: 1,
              rotate: 0,
              opacity: 1,
            }
          : undefined
      }
      transition={
        animate
          ? {
              type: "spring",
              stiffness: 220,
              damping: 12,
              mass: 0.8,
            }
          : undefined
      }
    >
      {children}
    </motion.svg>
  );
}

export function HandDrawnIcon({
  name,
  size = 56,
  sketch = true,
  animate = false,
  className,
}: IconProps) {
  const common = { size, sketch, animate, className };

  switch (name) {
    case "tv":
      return (
        <IconWrapper {...common}>
          {/* Screen */}
          <rect
            x="6"
            y="8"
            width="52"
            height="36"
            rx="3"
            fill={COLORS.blue}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          {/* Screen highlight */}
          <path
            d="M 10 12 L 30 12 L 30 30 L 10 30 Z"
            fill={COLORS.white}
            opacity="0.3"
          />
          {/* Stand */}
          <path
            d="M 24 44 L 40 44 L 38 52 L 26 52 Z"
            fill={COLORS.black}
          />
          <rect x="20" y="52" width="24" height="4" rx="1" fill={COLORS.black} />
        </IconWrapper>
      );

    case "phone":
      return (
        <IconWrapper {...common}>
          <rect
            x="20"
            y="6"
            width="24"
            height="52"
            rx="4"
            fill={COLORS.black}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <rect
            x="23"
            y="10"
            width="18"
            height="40"
            rx="2"
            fill={COLORS.blue}
          />
          <circle cx="32" cy="54" r="2" fill={COLORS.gray} />
        </IconWrapper>
      );

    case "server":
      return (
        <IconWrapper {...common}>
          <rect
            x="10"
            y="10"
            width="44"
            height="14"
            rx="2"
            fill={COLORS.grayLight}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <rect
            x="10"
            y="28"
            width="44"
            height="14"
            rx="2"
            fill={COLORS.grayLight}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <rect
            x="10"
            y="46"
            width="44"
            height="10"
            rx="2"
            fill={COLORS.grayLight}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          {/* LEDs */}
          <circle cx="16" cy="17" r="2" fill={COLORS.green} />
          <circle cx="16" cy="35" r="2" fill={COLORS.green} />
          <circle cx="16" cy="51" r="2" fill={COLORS.yellow} />
          <rect x="22" y="15" width="26" height="4" rx="1" fill={COLORS.gray} />
          <rect x="22" y="33" width="26" height="4" rx="1" fill={COLORS.gray} />
        </IconWrapper>
      );

    case "database":
      return (
        <IconWrapper {...common}>
          <ellipse
            cx="32"
            cy="14"
            rx="20"
            ry="7"
            fill={COLORS.beige}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <path
            d="M 12 14 L 12 32 Q 12 39 32 39 Q 52 39 52 32 L 52 14"
            fill={COLORS.beige}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <path
            d="M 12 32 L 12 50 Q 12 57 32 57 Q 52 57 52 50 L 52 32"
            fill={COLORS.beige}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <ellipse cx="32" cy="32" rx="20" ry="7" stroke={COLORS.black} strokeWidth={1.5} fill="none" />
          <ellipse cx="32" cy="50" rx="20" ry="7" stroke={COLORS.black} strokeWidth={1.5} fill="none" />
        </IconWrapper>
      );

    case "cloud":
      return (
        <IconWrapper {...common}>
          <path
            d="M 16 44 Q 6 44 6 34 Q 6 26 16 26 Q 18 16 30 16 Q 42 16 44 26 Q 56 26 56 36 Q 56 46 46 46 L 16 46 Z"
            fill={COLORS.white}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <circle cx="22" cy="36" r="3" fill={COLORS.blue} opacity="0.4" />
          <circle cx="38" cy="36" r="3" fill={COLORS.blue} opacity="0.4" />
        </IconWrapper>
      );

    case "browser":
      return (
        <IconWrapper {...common}>
          <rect
            x="6"
            y="10"
            width="52"
            height="44"
            rx="3"
            fill={COLORS.white}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <rect x="6" y="10" width="52" height="10" rx="3" fill={COLORS.grayLight} />
          <line x1="6" y1="20" x2="58" y2="20" stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="13" cy="15" r="1.5" fill={COLORS.red} />
          <circle cx="19" cy="15" r="1.5" fill={COLORS.yellow} />
          <circle cx="25" cy="15" r="1.5" fill={COLORS.green} />
          <rect x="14" y="28" width="36" height="4" rx="1" fill={COLORS.blue} opacity="0.5" />
          <rect x="14" y="36" width="28" height="3" rx="1" fill={COLORS.gray} />
          <rect x="14" y="42" width="32" height="3" rx="1" fill={COLORS.gray} />
        </IconWrapper>
      );

    case "user":
      return (
        <IconWrapper {...common}>
          <circle
            cx="32"
            cy="22"
            r="12"
            fill={COLORS.skin}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <path
            d="M 12 56 Q 12 38 32 38 Q 52 38 52 56 Z"
            fill={COLORS.blue}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
        </IconWrapper>
      );

    case "users":
      return (
        <IconWrapper {...common}>
          <circle cx="24" cy="22" r="9" fill={COLORS.skin} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 8 52 Q 8 36 24 36 Q 32 36 36 40 L 36 52 Z" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="44" cy="24" r="8" fill={COLORS.skin} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 32 52 Q 32 40 44 40 Q 56 40 56 52 Z" fill={COLORS.green} stroke={COLORS.black} strokeWidth={STROKE} />
        </IconWrapper>
      );

    case "agent":
      return (
        <IconWrapper {...common}>
          {/* Head */}
          <circle cx="32" cy="22" r="11" fill={COLORS.skin} stroke={COLORS.black} strokeWidth={STROKE} />
          {/* Headphones band */}
          <path d="M 18 22 Q 18 8 32 8 Q 46 8 46 22" stroke={COLORS.blueDark} strokeWidth={STROKE + 1} fill="none" strokeLinecap="round" />
          {/* Headphone cups */}
          <rect x="14" y="20" width="8" height="10" rx="2" fill={COLORS.blueDark} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="42" y="20" width="8" height="10" rx="2" fill={COLORS.blueDark} stroke={COLORS.black} strokeWidth={STROKE} />
          {/* Body */}
          <path d="M 14 56 Q 14 38 32 38 Q 50 38 50 56 Z" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          {/* Smile */}
          <path d="M 27 26 Q 32 30 37 26" stroke={COLORS.black} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </IconWrapper>
      );

    case "mail":
      return (
        <IconWrapper {...common}>
          <rect x="6" y="16" width="52" height="34" rx="3" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 6 18 L 32 36 L 58 18" stroke={COLORS.black} strokeWidth={STROKE} fill="none" strokeLinecap="round" />
          <path d="M 6 50 L 24 32 M 58 50 L 40 32" stroke={COLORS.black} strokeWidth="1" opacity="0.3" />
        </IconWrapper>
      );

    case "chat":
      return (
        <IconWrapper {...common}>
          <path
            d="M 8 12 Q 8 8 12 8 L 52 8 Q 56 8 56 12 L 56 38 Q 56 42 52 42 L 24 42 L 14 52 L 16 42 L 12 42 Q 8 42 8 38 Z"
            fill={COLORS.grayLight}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <line x1="18" y1="20" x2="46" y2="20" stroke={COLORS.black} strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="28" x2="40" y2="28" stroke={COLORS.black} strokeWidth="2" strokeLinecap="round" />
        </IconWrapper>
      );

    case "search":
      return (
        <IconWrapper {...common}>
          <circle cx="26" cy="26" r="16" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} />
          <line x1="38" y1="38" x2="54" y2="54" stroke={COLORS.black} strokeWidth={STROKE + 1} strokeLinecap="round" />
          <circle cx="26" cy="26" r="10" fill={COLORS.white} opacity="0.4" />
        </IconWrapper>
      );

    case "lock":
      return (
        <IconWrapper {...common}>
          <rect x="14" y="28" width="36" height="28" rx="3" fill={COLORS.red} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 20 28 L 20 18 Q 20 8 32 8 Q 44 8 44 18 L 44 28" stroke={COLORS.black} strokeWidth={STROKE} fill="none" />
          <circle cx="32" cy="40" r="4" fill={COLORS.white} />
          <rect x="30" y="42" width="4" height="8" fill={COLORS.white} />
        </IconWrapper>
      );

    case "shield":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 6 L 54 14 L 54 32 Q 54 50 32 58 Q 10 50 10 32 L 10 14 Z"
            fill={COLORS.green}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <path d="M 24 32 L 30 38 L 42 24" stroke={COLORS.white} strokeWidth={STROKE + 1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </IconWrapper>
      );

    case "key":
      return (
        <IconWrapper {...common}>
          <circle cx="20" cy="32" r="12" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="20" cy="32" r="4" fill={COLORS.black} />
          <line x1="30" y1="32" x2="56" y2="32" stroke={COLORS.black} strokeWidth={STROKE + 1} strokeLinecap="round" />
          <line x1="48" y1="32" x2="48" y2="40" stroke={COLORS.black} strokeWidth={STROKE + 1} strokeLinecap="round" />
          <line x1="54" y1="32" x2="54" y2="38" stroke={COLORS.black} strokeWidth={STROKE + 1} strokeLinecap="round" />
        </IconWrapper>
      );

    case "gear":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 6 L 36 12 L 44 10 L 46 18 L 54 20 L 52 28 L 58 32 L 52 36 L 54 44 L 46 46 L 44 54 L 36 52 L 32 58 L 28 52 L 20 54 L 18 46 L 10 44 L 12 36 L 6 32 L 12 28 L 10 20 L 18 18 L 20 10 L 28 12 Z"
            fill={COLORS.gray}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <circle cx="32" cy="32" r="9" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
        </IconWrapper>
      );

    case "code":
      return (
        <IconWrapper {...common}>
          <rect x="6" y="10" width="52" height="44" rx="3" fill={COLORS.black} stroke={COLORS.black} strokeWidth={STROKE} />
          <text x="32" y="38" fontFamily="monospace" fontSize="20" fontWeight="bold" fill={COLORS.green} textAnchor="middle">{`</>`}</text>
        </IconWrapper>
      );

    case "terminal":
      return (
        <IconWrapper {...common}>
          <rect x="6" y="10" width="52" height="44" rx="3" fill={COLORS.black} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="6" y="10" width="52" height="8" fill={COLORS.grayDark} />
          <circle cx="12" cy="14" r="1.5" fill={COLORS.red} />
          <circle cx="18" cy="14" r="1.5" fill={COLORS.yellow} />
          <circle cx="24" cy="14" r="1.5" fill={COLORS.green} />
          <path d="M 14 28 L 20 34 L 14 40" stroke={COLORS.green} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="26" y1="42" x2="42" y2="42" stroke={COLORS.green} strokeWidth="2.5" strokeLinecap="round" />
        </IconWrapper>
      );

    case "wifi":
      return (
        <IconWrapper {...common}>
          <path d="M 8 22 Q 32 4 56 22" stroke={COLORS.blue} strokeWidth={STROKE + 1} fill="none" strokeLinecap="round" />
          <path d="M 14 30 Q 32 18 50 30" stroke={COLORS.blue} strokeWidth={STROKE + 1} fill="none" strokeLinecap="round" />
          <path d="M 20 38 Q 32 30 44 38" stroke={COLORS.blue} strokeWidth={STROKE + 1} fill="none" strokeLinecap="round" />
          <circle cx="32" cy="48" r="4" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
        </IconWrapper>
      );

    case "network":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="12" r="7" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="12" cy="44" r="7" fill={COLORS.green} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="52" cy="44" r="7" fill={COLORS.red} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="52" r="7" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} />
          <line x1="32" y1="19" x2="14" y2="38" stroke={COLORS.black} strokeWidth="2" />
          <line x1="32" y1="19" x2="50" y2="38" stroke={COLORS.black} strokeWidth="2" />
          <line x1="32" y1="19" x2="32" y2="45" stroke={COLORS.black} strokeWidth="2" />
          <line x1="18" y1="46" x2="26" y2="50" stroke={COLORS.black} strokeWidth="1.5" />
          <line x1="46" y1="46" x2="38" y2="50" stroke={COLORS.black} strokeWidth="1.5" />
        </IconWrapper>
      );

    case "check":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.green} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 20 32 L 28 40 L 44 24" stroke={COLORS.white} strokeWidth={STROKE + 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </IconWrapper>
      );

    case "warning":
      return (
        <IconWrapper {...common}>
          <path d="M 32 6 L 58 52 L 6 52 Z" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} strokeLinejoin="round" />
          <line x1="32" y1="24" x2="32" y2="40" stroke={COLORS.black} strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="46" r="2.5" fill={COLORS.black} />
        </IconWrapper>
      );

    case "clock":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="32" r="20" fill={COLORS.beige} opacity="0.5" />
          <line x1="32" y1="32" x2="32" y2="16" stroke={COLORS.black} strokeWidth="3" strokeLinecap="round" />
          <line x1="32" y1="32" x2="44" y2="32" stroke={COLORS.black} strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.5" fill={COLORS.black} />
          {/* Tick marks */}
          <line x1="32" y1="10" x2="32" y2="13" stroke={COLORS.black} strokeWidth="2" />
          <line x1="32" y1="51" x2="32" y2="54" stroke={COLORS.black} strokeWidth="2" />
          <line x1="10" y1="32" x2="13" y2="32" stroke={COLORS.black} strokeWidth="2" />
          <line x1="51" y1="32" x2="54" y2="32" stroke={COLORS.black} strokeWidth="2" />
        </IconWrapper>
      );

    case "file":
      return (
        <IconWrapper {...common}>
          <path d="M 14 6 L 40 6 L 54 20 L 54 58 L 14 58 Z" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M 40 6 L 40 20 L 54 20" stroke={COLORS.black} strokeWidth={STROKE} fill="none" strokeLinejoin="round" />
          <line x1="22" y1="32" x2="46" y2="32" stroke={COLORS.gray} strokeWidth="2" strokeLinecap="round" />
          <line x1="22" y1="40" x2="46" y2="40" stroke={COLORS.gray} strokeWidth="2" strokeLinecap="round" />
          <line x1="22" y1="48" x2="38" y2="48" stroke={COLORS.gray} strokeWidth="2" strokeLinecap="round" />
        </IconWrapper>
      );

    case "folder":
      return (
        <IconWrapper {...common}>
          <path d="M 6 16 L 24 16 L 28 22 L 58 22 L 58 54 L 6 54 Z" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M 6 24 L 58 24" stroke={COLORS.black} strokeWidth="1.5" opacity="0.3" />
        </IconWrapper>
      );

    case "cart":
      return (
        <IconWrapper {...common}>
          <path d="M 6 10 L 14 10 L 20 40 L 50 40 L 56 18 L 18 18" stroke={COLORS.black} strokeWidth={STROKE} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="52" r="5" fill={COLORS.black} />
          <circle cx="46" cy="52" r="5" fill={COLORS.black} />
          <circle cx="24" cy="52" r="2" fill={COLORS.gray} />
          <circle cx="46" cy="52" r="2" fill={COLORS.gray} />
        </IconWrapper>
      );

    case "brain":
      return (
        <IconWrapper {...common}>
          <path
            d="M 24 8 Q 14 8 14 18 Q 6 20 8 30 Q 4 38 12 44 Q 12 54 22 54 Q 26 58 32 56 L 32 12 Q 28 8 24 8 Z"
            fill={COLORS.pink}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <path
            d="M 40 8 Q 50 8 50 18 Q 58 20 56 30 Q 60 38 52 44 Q 52 54 42 54 Q 38 58 32 56 L 32 12 Q 36 8 40 8 Z"
            fill={COLORS.pink}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <path d="M 24 20 Q 28 24 26 30 Q 30 34 26 40" stroke={COLORS.redDark} strokeWidth="1.5" fill="none" />
          <path d="M 40 20 Q 36 24 38 30 Q 34 34 38 40" stroke={COLORS.redDark} strokeWidth="1.5" fill="none" />
        </IconWrapper>
      );

    case "lightbulb":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 6 Q 18 6 18 22 Q 18 32 26 38 L 26 46 L 38 46 L 38 38 Q 46 32 46 22 Q 46 6 32 6 Z"
            fill={COLORS.yellow}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <rect x="26" y="46" width="12" height="4" fill={COLORS.gray} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="27" y="50" width="10" height="3" fill={COLORS.gray} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="29" y="53" width="6" height="3" fill={COLORS.gray} stroke={COLORS.black} strokeWidth={STROKE} />
          {/* Rays */}
          <line x1="32" y1="2" x2="32" y2="6" stroke={COLORS.yellowDark} strokeWidth="2" strokeLinecap="round" />
          <line x1="14" y1="10" x2="18" y2="14" stroke={COLORS.yellowDark} strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="10" x2="46" y2="14" stroke={COLORS.yellowDark} strokeWidth="2" strokeLinecap="round" />
          <line x1="8" y1="22" x2="14" y2="22" stroke={COLORS.yellowDark} strokeWidth="2" strokeLinecap="round" />
          <line x1="56" y1="22" x2="50" y2="22" stroke={COLORS.yellowDark} strokeWidth="2" strokeLinecap="round" />
        </IconWrapper>
      );

    case "rocket":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 6 Q 42 14 42 30 L 42 44 L 22 44 L 22 30 Q 22 14 32 6 Z"
            fill={COLORS.white}
            stroke={COLORS.black}
            strokeWidth={STROKE}
          />
          <circle cx="32" cy="24" r="5" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 22 38 L 14 50 L 22 46 Z" fill={COLORS.red} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 42 38 L 50 50 L 42 46 Z" fill={COLORS.red} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 28 46 L 32 56 L 36 46 Z" fill={COLORS.orange} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 30 50 L 32 58 L 34 50" stroke={COLORS.yellow} strokeWidth="2" fill="none" strokeLinecap="round" />
        </IconWrapper>
      );

    case "star":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 4 L 39 24 L 60 24 L 43 36 L 49 56 L 32 44 L 15 56 L 21 36 L 4 24 L 25 24 Z"
            fill={COLORS.yellow}
            stroke={COLORS.black}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
        </IconWrapper>
      );

    case "phone-call":
      return (
        <IconWrapper {...common}>
          <path
            d="M 14 8 Q 24 6 30 16 L 24 22 Q 28 30 36 34 L 42 28 Q 52 34 50 44 Q 48 56 32 56 Q 14 54 10 36 Q 8 20 14 8 Z"
            fill={COLORS.red}
            stroke={COLORS.black}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          {/* Sound waves */}
          <path d="M 38 12 Q 48 14 50 24" stroke={COLORS.black} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M 42 6 Q 56 8 58 22" stroke={COLORS.black} strokeWidth="2" fill="none" strokeLinecap="round" />
        </IconWrapper>
      );

    case "notebook":
      return (
        <IconWrapper {...common}>
          <rect x="12" y="8" width="40" height="48" rx="2" fill={COLORS.beige} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="12" y="8" width="6" height="48" fill={COLORS.orange} />
          <line x1="22" y1="20" x2="46" y2="20" stroke={COLORS.black} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="22" y1="28" x2="46" y2="28" stroke={COLORS.black} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="22" y1="36" x2="46" y2="36" stroke={COLORS.black} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="22" y1="44" x2="40" y2="44" stroke={COLORS.black} strokeWidth="1.5" strokeLinecap="round" />
          {/* Numbers */}
          <text x="18" y="22" fontFamily="monospace" fontSize="6" fill={COLORS.red} fontWeight="bold">1</text>
          <text x="18" y="30" fontFamily="monospace" fontSize="6" fill={COLORS.red} fontWeight="bold">2</text>
          <text x="18" y="38" fontFamily="monospace" fontSize="6" fill={COLORS.red} fontWeight="bold">3</text>
          <text x="18" y="46" fontFamily="monospace" fontSize="6" fill={COLORS.red} fontWeight="bold">4</text>
        </IconWrapper>
      );

    case "arrow-right":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 22 32 L 42 32 M 36 24 L 44 32 L 36 40" stroke={COLORS.black} strokeWidth={STROKE + 1} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </IconWrapper>
      );

    case "play":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.black} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 26 22 L 26 42 L 42 32 Z" fill={COLORS.white} />
        </IconWrapper>
      );

    case "money":
      return (
        <IconWrapper {...common}>
          <rect x="6" y="18" width="52" height="28" rx="3" fill={COLORS.green} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="32" r="9" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <text x="32" y="37" fontFamily="serif" fontSize="12" fontWeight="bold" fill={COLORS.green} textAnchor="middle">$</text>
          <circle cx="14" cy="26" r="2" fill={COLORS.white} />
          <circle cx="50" cy="38" r="2" fill={COLORS.white} />
        </IconWrapper>
      );

    case "heart":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 56 Q 6 40 6 22 Q 6 10 18 10 Q 28 10 32 20 Q 36 10 46 10 Q 58 10 58 22 Q 58 40 32 56 Z"
            fill={COLORS.red}
            stroke={COLORS.black}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
        </IconWrapper>
      );

    case "eye":
      return (
        <IconWrapper {...common}>
          <path d="M 4 32 Q 32 8 60 32 Q 32 56 4 32 Z" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="32" r="10" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="32" r="4" fill={COLORS.black} />
          <circle cx="34" cy="30" r="1.5" fill={COLORS.white} />
        </IconWrapper>
      );

    case "globe":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          <ellipse cx="32" cy="32" rx="24" ry="10" stroke={COLORS.black} strokeWidth="1.5" fill="none" />
          <ellipse cx="32" cy="32" rx="10" ry="24" stroke={COLORS.black} strokeWidth="1.5" fill="none" />
          <path d="M 12 24 Q 32 28 52 24" stroke={COLORS.green} strokeWidth="2" fill="none" />
          <path d="M 12 40 Q 32 36 52 40" stroke={COLORS.green} strokeWidth="2" fill="none" />
        </IconWrapper>
      );

    case "battery":
      return (
        <IconWrapper {...common}>
          <rect x="8" y="22" width="44" height="20" rx="2" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="52" y="28" width="4" height="8" rx="1" fill={COLORS.black} />
          <rect x="12" y="26" width="32" height="12" rx="1" fill={COLORS.green} />
          <line x1="20" y1="26" x2="20" y2="38" stroke={COLORS.black} strokeWidth="1" opacity="0.4" />
          <line x1="28" y1="26" x2="28" y2="38" stroke={COLORS.black} strokeWidth="1" opacity="0.4" />
          <line x1="36" y1="26" x2="36" y2="38" stroke={COLORS.black} strokeWidth="1" opacity="0.4" />
        </IconWrapper>
      );

    case "camera":
      return (
        <IconWrapper {...common}>
          <rect x="6" y="18" width="52" height="34" rx="3" fill={COLORS.black} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="22" y="12" width="20" height="8" rx="1" fill={COLORS.gray} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="35" r="11" fill={COLORS.gray} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="35" r="6" fill={COLORS.blue} />
          <circle cx="29" cy="32" r="2" fill={COLORS.white} opacity="0.6" />
          <circle cx="48" cy="26" r="2" fill={COLORS.red} />
        </IconWrapper>
      );

    case "music":
      return (
        <IconWrapper {...common}>
          <circle cx="20" cy="46" r="8" fill={COLORS.purple} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="44" cy="42" r="8" fill={COLORS.purple} stroke={COLORS.black} strokeWidth={STROKE} />
          <line x1="28" y1="46" x2="28" y2="14" stroke={COLORS.black} strokeWidth={STROKE} />
          <line x1="52" y1="42" x2="52" y2="10" stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 28 14 L 52 10 L 52 18 L 28 22 Z" fill={COLORS.purple} stroke={COLORS.black} strokeWidth={STROKE} />
        </IconWrapper>
      );

    case "package":
      return (
        <IconWrapper {...common}>
          <path d="M 32 6 L 54 18 L 54 46 L 32 58 L 10 46 L 10 18 Z" fill={COLORS.orange} stroke={COLORS.black} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M 10 18 L 32 30 L 54 18" stroke={COLORS.black} strokeWidth={STROKE} fill="none" />
          <line x1="32" y1="30" x2="32" y2="58" stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 22 12 L 44 24" stroke={COLORS.black} strokeWidth="1.5" opacity="0.5" />
        </IconWrapper>
      );

    case "truck":
      return (
        <IconWrapper {...common}>
          <rect x="4" y="18" width="34" height="26" rx="2" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 38 26 L 50 26 L 56 34 L 56 44 L 38 44 Z" fill={COLORS.blue} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="16" cy="48" r="6" fill={COLORS.black} />
          <circle cx="16" cy="48" r="2" fill={COLORS.gray} />
          <circle cx="46" cy="48" r="6" fill={COLORS.black} />
          <circle cx="46" cy="48" r="2" fill={COLORS.gray} />
          <rect x="8" y="22" width="12" height="10" fill={COLORS.blue} opacity="0.3" />
        </IconWrapper>
      );

    case "map":
      return (
        <IconWrapper {...common}>
          <path d="M 6 16 L 22 10 L 42 16 L 58 10 L 58 48 L 42 54 L 22 48 L 6 54 Z" fill={COLORS.beige} stroke={COLORS.black} strokeWidth={STROKE} strokeLinejoin="round" />
          <line x1="22" y1="10" x2="22" y2="48" stroke={COLORS.black} strokeWidth="1.5" />
          <line x1="42" y1="16" x2="42" y2="54" stroke={COLORS.black} strokeWidth="1.5" />
          <path d="M 26 22 L 30 28 L 36 18" stroke={COLORS.red} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </IconWrapper>
      );

    case "fire":
      return (
        <IconWrapper {...common}>
          <path
            d="M 32 6 Q 18 18 22 32 Q 14 30 16 42 Q 18 56 32 58 Q 46 56 48 42 Q 50 30 42 32 Q 46 18 32 6 Z"
            fill={COLORS.orange}
            stroke={COLORS.black}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          <path
            d="M 32 22 Q 26 30 28 38 Q 30 46 32 46 Q 34 46 36 38 Q 38 30 32 22 Z"
            fill={COLORS.yellow}
          />
        </IconWrapper>
      );

    case "gift":
      return (
        <IconWrapper {...common}>
          <rect x="8" y="26" width="48" height="30" rx="2" fill={COLORS.red} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="8" y="20" width="48" height="10" rx="1" fill={COLORS.red} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="28" y="20" width="8" height="36" fill={COLORS.yellow} />
          <path d="M 32 20 Q 24 12 18 18 Q 18 22 28 20" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} />
          <path d="M 32 20 Q 40 12 46 18 Q 46 22 36 20" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={STROKE} />
        </IconWrapper>
      );

    case "target":
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <circle cx="32" cy="32" r="18" fill={COLORS.red} stroke={COLORS.black} strokeWidth="1.5" />
          <circle cx="32" cy="32" r="12" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" />
          <circle cx="32" cy="32" r="6" fill={COLORS.red} />
          <circle cx="32" cy="32" r="2" fill={COLORS.white} />
        </IconWrapper>
      );

    default:
      return (
        <IconWrapper {...common}>
          <circle cx="32" cy="32" r="24" fill={COLORS.grayLight} stroke={COLORS.black} strokeWidth={STROKE} />
          <text x="32" y="38" fontFamily="sans-serif" fontSize="20" fill={COLORS.black} textAnchor="middle" fontWeight="bold">?</text>
        </IconWrapper>
      );
  }
}

export { COLORS as IconColors };
