"use client";

import { motion } from "framer-motion";

/**
 * Rich animated SVG scene illustrations.
 *
 * Each scene is a full-bleed illustration with multiple animated elements
 * (smoke, water, moving characters, glowing lights, etc.) that demonstrate
 * a real-world concept. These replace icon-only diagrams as the PRIMARY
 * visual, making concepts instantly understandable.
 *
 * Style: flat illustration, bold outlines, warm palette — inspired by
 * Kurzgesagt / Branch Education / TED-Ed.
 */

export type SceneType =
  | "kitchen"
  | "library"
  | "post-office"
  | "classroom"
  | "factory"
  | "city-street"
  | "hospital"
  | "bank"
  | "office-desk"
  | "garden"
  | "ocean"
  | "mountain"
  | "space"
  | "computer-screen"
  | "network-cables"
  | "warehouse"
  | "restaurant"
  | "train-station"
  | "power-plant"
  | "farm"
  | "castle"
  | "laboratory"
  | "default-flow";

interface SceneProps {
  className?: string;
}

const STROKE = 2.5;
const COLORS = {
  black: "#0F172A",
  white: "#FFFFFF",
  warm1: "#FEF3C7", // cream
  warm2: "#FBBF24", // amber
  warm3: "#F59E0B", // amber dark
  warm4: "#F97316", // orange
  cool1: "#DBEAFE", // light blue
  cool2: "#3B82F6", // blue
  cool3: "#1E40AF", // blue dark
  green1: "#D1FAE5",
  green2: "#10B981",
  green3: "#047857",
  red1: "#FEE2E2",
  red2: "#EF4444",
  red3: "#B91C1C",
  violet1: "#EDE9FE",
  violet2: "#8B5CF6",
  sky1: "#E0F2FE",
  sky2: "#0EA5E9",
  skin: "#FDE0C2",
  brown: "#92400E",
  gray1: "#F3F4F6",
  gray2: "#9CA3AF",
  pink: "#F472B6",
};


/** Kitchen scene — chef cooking, steam rising, demonstrating sequential processing */
export function KitchenScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Background wall */}
      <rect x="0" y="0" width="400" height="200" fill={COLORS.warm1} />
      {/* Floor */}
      <rect x="0" y="200" width="400" height="100" fill={COLORS.brown} opacity="0.2" />
      {/* Floor tiles */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={i} x1={i * 50} y1="200" x2={i * 50} y2="300" stroke={COLORS.brown} strokeWidth="0.5" opacity="0.3" />
      ))}

      {/* Window with sky */}
      <rect x="40" y="30" width="100" height="70" rx="4" fill={COLORS.sky1} stroke={COLORS.black} strokeWidth={STROKE} />
      <line x1="90" y1="30" x2="90" y2="100" stroke={COLORS.black} strokeWidth="1.5" />
      <line x1="40" y1="65" x2="140" y2="65" stroke={COLORS.black} strokeWidth="1.5" />
      {/* Sun in window */}
      <motion.circle cx="65" cy="50" r="10" fill={COLORS.warm2} stroke={COLORS.black} strokeWidth="1.5"
        animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity }} />
      {/* Sun rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = 14;
        return <motion.line key={a} x1={65 + Math.cos(a * Math.PI / 180) * r} y1={50 + Math.sin(a * Math.PI / 180) * r}
          x2={65 + Math.cos(a * Math.PI / 180) * (r + 5)} y2={50 + Math.sin(a * Math.PI / 180) * (r + 5)}
          stroke={COLORS.warm2} strokeWidth="2" strokeLinecap="round"
          animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity, delay: a * 0.05 }} />;
      })}

      {/* Hanging pots */}
      <line x1="180" y1="0" x2="180" y2="40" stroke={COLORS.black} strokeWidth="2" />
      <motion.g animate={{ rotate: [0, 3, -3, 0] }} transition={{ duration: 4, repeat: Infinity }} style={{ transformOrigin: "180px 40px" }}>
        <path d="M 165 40 L 195 40 L 190 65 L 170 65 Z" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth={STROKE} />
      </motion.g>
      <line x1="240" y1="0" x2="240" y2="40" stroke={COLORS.black} strokeWidth="2" />
      <motion.g animate={{ rotate: [0, -3, 3, 0] }} transition={{ duration: 4, repeat: Infinity, delay: 1 }} style={{ transformOrigin: "240px 40px" }}>
        <path d="M 225 40 L 255 40 L 250 60 L 230 60 Z" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth={STROKE} />
      </motion.g>

      {/* Counter */}
      <rect x="0" y="180" width="400" height="20" fill={COLORS.warm1} stroke={COLORS.black} strokeWidth={STROKE} />
      <rect x="0" y="180" width="400" height="6" fill={COLORS.warm3} />

      {/* Stove */}
      <rect x="250" y="150" width="100" height="30" rx="3" fill={COLORS.gray1} stroke={COLORS.black} strokeWidth={STROKE} />
      <circle cx="275" cy="165" r="8" fill={COLORS.red2} stroke={COLORS.black} strokeWidth="1.5" />
      <motion.circle cx="275" cy="165" r="8" fill={COLORS.warm2} opacity="0.6"
        animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
      <circle cx="325" cy="165" r="8" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth="1.5" />

      {/* Pot on stove with bubbling water */}
      <path d="M 260 130 L 290 130 L 295 155 L 255 155 Z" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth={STROKE} />
      <ellipse cx="275" cy="132" rx="15" ry="3" fill={COLORS.cool2} stroke={COLORS.black} strokeWidth="1.5" />
      {/* Bubbles */}
      {[0, 1, 2].map((i) => (
        <motion.circle key={i} cx={270 + i * 5} cy="132" r="2" fill={COLORS.white} opacity="0.8"
          animate={{ cy: [132, 120, 132], opacity: [0, 0.9, 0], scale: [0.5, 1.2, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }} />
      ))}

      {/* Steam rising */}
      {[0, 1, 2].map((i) => (
        <motion.path key={i}
          d={`M ${270 + i * 8} 125 Q ${265 + i * 8} 110 ${272 + i * 8} 95 Q ${278 + i * 8} 80 ${270 + i * 8} 65`}
          stroke={COLORS.white} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6"
          animate={{ opacity: [0, 0.6, 0], pathLength: [0, 1, 0] }}
          transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }} />
      ))}

      {/* Chef */}
      <g>
        {/* Body */}
        <path d="M 140 180 L 140 140 Q 140 120 160 120 Q 180 120 180 140 L 180 180 Z" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
        {/* Apron strings */}
        <line x1="145" y1="120" x2="140" y2="110" stroke={COLORS.black} strokeWidth="1.5" />
        <line x1="175" y1="120" x2="180" y2="110" stroke={COLORS.black} strokeWidth="1.5" />
        {/* Buttons */}
        <circle cx="160" cy="140" r="1.5" fill={COLORS.black} />
        <circle cx="160" cy="155" r="1.5" fill={COLORS.black} />
        {/* Head */}
        <circle cx="160" cy="105" r="15" fill={COLORS.skin} stroke={COLORS.black} strokeWidth={STROKE} />
        {/* Chef hat */}
        <path d="M 145 95 Q 145 80 160 80 Q 175 80 175 95 Z" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
        <ellipse cx="160" cy="78" rx="14" ry="8" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
        {/* Eyes */}
        <circle cx="155" cy="105" r="1.5" fill={COLORS.black} />
        <circle cx="165" cy="105" r="1.5" fill={COLORS.black} />
        {/* Smile */}
        <motion.path d="M 155 112 Q 160 116 165 112" stroke={COLORS.black} strokeWidth="1.5" fill="none" strokeLinecap="round"
          animate={{ d: ["M 155 112 Q 160 114 165 112", "M 155 112 Q 160 116 165 112", "M 155 112 Q 160 114 165 112"] }}
          transition={{ duration: 2, repeat: Infinity }} />
        {/* Arm stirring */}
        <motion.g style={{ transformOrigin: "180px 145px" }}
          animate={{ rotate: [0, 15, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <path d="M 180 145 L 215 140 L 220 150 L 185 155 Z" fill={COLORS.white} stroke={COLORS.black} strokeWidth={STROKE} />
          <line x1="215" y1="135" x2="225" y2="125" stroke={COLORS.brown} strokeWidth="3" strokeLinecap="round" />
        </motion.g>
      </g>

      {/* Cutting board with veggies */}
      <rect x="40" y="170" width="60" height="10" rx="2" fill={COLORS.brown} stroke={COLORS.black} strokeWidth="1.5" />
      <circle cx="55" cy="168" r="6" fill={COLORS.red2} stroke={COLORS.black} strokeWidth="1.5" />
      <circle cx="75" cy="168" r="5" fill={COLORS.green2} stroke={COLORS.black} strokeWidth="1.5" />
      <circle cx="90" cy="168" r="4" fill={COLORS.warm4} stroke={COLORS.black} strokeWidth="1.5" />
    </svg>
  );
}

/** Library scene — librarian fetching books, demonstrating data storage/retrieval */
export function LibraryScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Background wall */}
      <rect x="0" y="0" width="400" height="300" fill={COLORS.warm1} />
      {/* Floor */}
      <rect x="0" y="240" width="400" height="60" fill={COLORS.brown} opacity="0.15" />

      {/* Bookshelves */}
      {[0, 1, 2].map((shelf) => (
        <g key={shelf}>
          <rect x={20 + shelf * 130} y="30" width="110" height="200" fill={COLORS.brown} opacity="0.1" stroke={COLORS.black} strokeWidth={STROKE} />
          {/* Shelves */}
          {[0, 1, 2, 3].map((row) => (
            <g key={row}>
              <line x1={20 + shelf * 130} y1={70 + row * 40} x2={130 + shelf * 130} y2={70 + row * 40} stroke={COLORS.black} strokeWidth="1.5" />
              {/* Books */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((b) => {
                const bookColors = [COLORS.red2, COLORS.cool2, COLORS.green2, COLORS.warm2, COLORS.violet2, COLORS.warm4];
                const c = bookColors[(shelf + row + b) % bookColors.length];
                const bw = 12;
                const bh = 32;
                return (
                  <motion.rect key={b}
                    x={24 + shelf * 130 + b * bw} y={36 + row * 40} width={bw - 1} height={bh}
                    fill={c} stroke={COLORS.black} strokeWidth="0.8"
                    animate={{ y: [36 + row * 40, 36 + row * 40 - 1, 36 + row * 40] }}
                    transition={{ duration: 2, repeat: Infinity, delay: (shelf + row + b) * 0.1 }} />
                );
              })}
            </g>
          ))}
        </g>
      ))}

      {/* Librarian at desk */}
      <g>
        {/* Desk */}
        <rect x="160" y="200" width="100" height="40" fill={COLORS.brown} opacity="0.3" stroke={COLORS.black} strokeWidth={STROKE} />
        <rect x="160" y="200" width="100" height="6" fill={COLORS.brown} opacity="0.5" />
        {/* Librarian body */}
        <path d="M 195 200 L 195 175 Q 195 160 210 160 Q 225 160 225 175 L 225 200 Z" fill={COLORS.cool2} stroke={COLORS.black} strokeWidth={STROKE} />
        {/* Head */}
        <circle cx="210" cy="150" r="12" fill={COLORS.skin} stroke={COLORS.black} strokeWidth={STROKE} />
        {/* Glasses */}
        <circle cx="206" cy="150" r="3" fill="none" stroke={COLORS.black} strokeWidth="1.5" />
        <circle cx="214" cy="150" r="3" fill="none" stroke={COLORS.black} strokeWidth="1.5" />
        <line x1="209" y1="150" x2="211" y2="150" stroke={COLORS.black} strokeWidth="1" />
        {/* Smile */}
        <path d="M 206 156 Q 210 159 214 156" stroke={COLORS.black} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {/* Arm reaching for book */}
        <motion.g style={{ transformOrigin: "195px 180px" }}
          animate={{ rotate: [0, -20, 0] }} transition={{ duration: 3, repeat: Infinity }}>
          <path d="M 195 180 L 165 175 L 168 185 L 198 188 Z" fill={COLORS.cool2} stroke={COLORS.black} strokeWidth={STROKE} />
          {/* Book in hand */}
          <motion.rect x="155" y="170" width="14" height="18" fill={COLORS.red2} stroke={COLORS.black} strokeWidth="1.5"
            animate={{ y: [170, 165, 170] }} transition={{ duration: 3, repeat: Infinity }} />
        </motion.g>
      </g>

      {/* Flying book with motion trail */}
      <motion.g
        animate={{ x: [0, 80, 160, 240, 320], y: [0, -20, 0, -15, 0], rotate: [0, 10, -10, 5, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <rect x="50" y="100" width="20" height="25" fill={COLORS.green2} stroke={COLORS.black} strokeWidth="1.5" />
        <line x1="60" y1="100" x2="60" y2="125" stroke={COLORS.black} strokeWidth="0.8" />
      </motion.g>
      {/* Motion trail */}
      <motion.path d="M 50 112 Q 90 105 130 112" stroke={COLORS.green2} strokeWidth="2" fill="none" opacity="0.3" strokeLinecap="round"
        animate={{ opacity: [0, 0.4, 0], pathLength: [0, 1, 0] }} transition={{ duration: 4, repeat: Infinity }} />
    </svg>
  );
}

/** Post office scene — letters being sorted, demonstrating packet routing */
export function PostOfficeScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="300" fill={COLORS.warm1} />
      <rect x="0" y="240" width="400" height="60" fill={COLORS.brown} opacity="0.15" />

      {/* Sorting counter */}
      <rect x="50" y="180" width="300" height="60" fill={COLORS.warm3} opacity="0.3" stroke={COLORS.black} strokeWidth={STROKE} />
      <rect x="50" y="180" width="300" height="6" fill={COLORS.warm3} />

      {/* Mailboxes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={70 + i * 55} y="120" width="45" height="55" fill={COLORS.gray1} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x={70 + i * 55} y="120" width="45" height="12" fill={COLORS.brown} opacity="0.3" />
          <motion.rect x={75 + i * 55} y="138" width="35" height="3" fill={COLORS.black}
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }} />
        </g>
      ))}

      {/* Letters flying through */}
      {[0, 1, 2, 3].map((i) => (
        <motion.g key={i}
          animate={{
            x: [-20, 100, 200, 300, 420],
            y: [0, i % 2 === 0 ? -30 : 30, i % 2 === 0 ? 10 : -20, i % 2 === 0 ? -25 : 15, 0],
            rotate: [0, 15, -10, 8, 0],
          }}
          transition={{ duration: 5, repeat: Infinity, delay: i * 1.2, ease: "easeInOut" }}>
          <rect x="0" y="80" width="24" height="16" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" />
          <line x1="3" y1="84" x2="20" y2="84" stroke={COLORS.gray2} strokeWidth="0.5" />
          <line x1="3" y1="88" x2="20" y2="88" stroke={COLORS.gray2} strokeWidth="0.5" />
          <line x1="3" y1="92" x2="16" y2="92" stroke={COLORS.gray2} strokeWidth="0.5" />
          {/* Stamp */}
          <rect x="16" y="82" width="6" height="5" fill={COLORS.red2} stroke={COLORS.black} strokeWidth="0.5" />
        </motion.g>
      ))}

      {/* Mail truck (right side) */}
      <g>
        <rect x="320" y="200" width="60" height="35" rx="3" fill={COLORS.warm2} stroke={COLORS.black} strokeWidth={STROKE} />
        <rect x="325" y="207" width="20" height="15" fill={COLORS.sky1} stroke={COLORS.black} strokeWidth="1" />
        <circle cx="335" cy="240" r="8" fill={COLORS.black} />
        <circle cx="335" cy="240" r="3" fill={COLORS.gray1} />
        <circle cx="365" cy="240" r="8" fill={COLORS.black} />
        <circle cx="365" cy="240" r="3" fill={COLORS.gray1} />
        <text x="350" y="222" textAnchor="middle" fontSize="10" fontWeight="bold" fill={COLORS.black}>MAIL</text>
      </g>

      {/* Postal worker */}
      <g>
        <path d="M 130 200 L 130 175 Q 130 160 145 160 Q 160 160 160 175 L 160 200 Z" fill={COLORS.cool3} stroke={COLORS.black} strokeWidth={STROKE} />
        <circle cx="145" cy="150" r="12" fill={COLORS.skin} stroke={COLORS.black} strokeWidth={STROKE} />
        {/* Cap */}
        <path d="M 133 145 Q 133 138 145 138 Q 157 138 157 145 Z" fill={COLORS.cool3} stroke={COLORS.black} strokeWidth={STROKE} />
        <rect x="140" y="135" width="10" height="4" fill={COLORS.cool3} stroke={COLORS.black} strokeWidth="1" />
        {/* Eyes */}
        <circle cx="141" cy="150" r="1.5" fill={COLORS.black} />
        <circle cx="149" cy="150" r="1.5" fill={COLORS.black} />
        {/* Sorting motion */}
        <motion.g style={{ transformOrigin: "160px 175px" }}
          animate={{ rotate: [0, -25, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <path d="M 160 175 L 195 170 L 198 180 L 163 185 Z" fill={COLORS.cool3} stroke={COLORS.black} strokeWidth={STROKE} />
          <rect x="190" y="165" width="12" height="8" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1" />
        </motion.g>
      </g>
    </svg>
  );
}

/** Office desk scene — papers on desk (RAM) vs drawer (storage) */
export function OfficeDeskScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="300" fill={COLORS.warm1} />
      {/* Wall */}
      <rect x="0" y="0" width="400" height="160" fill={COLORS.cool1} opacity="0.3" />

      {/* Desk */}
      <rect x="30" y="170" width="340" height="12" fill={COLORS.brown} stroke={COLORS.black} strokeWidth={STROKE} />
      <rect x="30" y="182" width="340" height="6" fill={COLORS.brown} opacity="0.6" />
      {/* Desk legs */}
      <rect x="35" y="188" width="10" height="80" fill={COLORS.brown} stroke={COLORS.black} strokeWidth="1.5" />
      <rect x="355" y="188" width="10" height="80" fill={COLORS.brown} stroke={COLORS.black} strokeWidth="1.5" />

      {/* Drawer (storage) */}
      <rect x="250" y="190" width="120" height="70" fill={COLORS.brown} opacity="0.4" stroke={COLORS.black} strokeWidth={STROKE} />
      <rect x="255" y="195" width="110" height="60" fill={COLORS.gray1} stroke={COLORS.black} strokeWidth="1.5" />
      <circle cx="310" cy="225" r="4" fill={COLORS.black} />
      <text x="310" y="250" textAnchor="middle" fontSize="9" fontWeight="bold" fill={COLORS.black}>DRAWER</text>

      {/* Papers on desk (RAM — currently being worked on) */}
      <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity }}>
        <rect x="80" y="155" width="50" height="18" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" transform="rotate(-5 105 164)" />
        <line x1="85" y1="160" x2="125" y2="160" stroke={COLORS.gray2} strokeWidth="0.5" />
        <line x1="85" y1="164" x2="125" y2="164" stroke={COLORS.gray2} strokeWidth="0.5" />
      </motion.g>
      <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}>
        <rect x="100" y="150" width="55" height="20" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" transform="rotate(3 127 160)" />
        <line x1="105" y1="155" x2="150" y2="155" stroke={COLORS.gray2} strokeWidth="0.5" />
        <line x1="105" y1="159" x2="150" y2="159" stroke={COLORS.gray2} strokeWidth="0.5" />
      </motion.g>
      <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}>
        <rect x="130" y="148" width="50" height="22" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" transform="rotate(-2 155 159)" />
        <line x1="135" y1="153" x2="175" y2="153" stroke={COLORS.gray2} strokeWidth="0.5" />
        <line x1="135" y1="157" x2="175" y2="157" stroke={COLORS.gray2} strokeWidth="0.5" />
      </motion.g>

      {/* Coffee mug */}
      <g>
        <ellipse cx="200" cy="165" rx="12" ry="4" fill={COLORS.warm4} stroke={COLORS.black} strokeWidth="1.5" />
        <path d="M 188 165 L 190 175 Q 200 180 210 175 L 212 165 Z" fill={COLORS.warm4} stroke={COLORS.black} strokeWidth="1.5" />
        <path d="M 212 168 Q 220 170 220 175 Q 220 178 212 178" stroke={COLORS.black} strokeWidth="1.5" fill="none" />
        {/* Steam */}
        <motion.path d="M 195 160 Q 192 150 197 140 Q 202 130 198 120" stroke={COLORS.gray2} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5"
          animate={{ opacity: [0, 0.5, 0], pathLength: [0, 1, 0] }} transition={{ duration: 2, repeat: Infinity }} />
      </g>

      {/* Lamp */}
      <g>
        <rect x="40" y="160" width="20" height="8" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth="1.5" />
        <line x1="50" y1="160" x2="50" y2="100" stroke={COLORS.black} strokeWidth="2" />
        <line x1="50" y1="100" x2="80" y2="110" stroke={COLORS.black} strokeWidth="2" />
        <path d="M 75 105 L 95 110 L 90 125 L 70 120 Z" fill={COLORS.warm2} stroke={COLORS.black} strokeWidth="1.5" />
        {/* Light glow */}
        <motion.ellipse cx="82" cy="140" rx="40" ry="20" fill={COLORS.warm2} opacity="0.2"
          animate={{ opacity: [0.15, 0.25, 0.15] }} transition={{ duration: 3, repeat: Infinity }} />
      </g>

      {/* Labels */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
        <rect x="70" y="135" width="60" height="14" rx="7" fill={COLORS.green2} stroke={COLORS.black} strokeWidth="1" />
        <text x="100" y="145" textAnchor="middle" fontSize="8" fontWeight="bold" fill={COLORS.white}>DESK = RAM</text>
      </motion.g>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
        <rect x="270" y="265" width="80" height="14" rx="7" fill={COLORS.cool2} stroke={COLORS.black} strokeWidth="1" />
        <text x="310" y="275" textAnchor="middle" fontSize="8" fontWeight="bold" fill={COLORS.white}>DRAWER = STORAGE</text>
      </motion.g>
    </svg>
  );
}

/** Garden scene — plants growing, demonstrating natural processes */
export function GardenScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Sky */}
      <rect x="0" y="0" width="400" height="200" fill={COLORS.sky1} />
      {/* Sun */}
      <motion.circle cx="340" cy="50" r="20" fill={COLORS.warm2} stroke={COLORS.black} strokeWidth={STROKE}
        animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 3, repeat: Infinity }} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r1 = 25, r2 = 32;
        return <line key={a}
          x1={340 + Math.cos(a * Math.PI / 180) * r1} y1={50 + Math.sin(a * Math.PI / 180) * r1}
          x2={340 + Math.cos(a * Math.PI / 180) * r2} y2={50 + Math.sin(a * Math.PI / 180) * r2}
          stroke={COLORS.warm2} strokeWidth="3" strokeLinecap="round" />;
      })}
      {/* Clouds */}
      <motion.g animate={{ x: [0, 30, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>
        <ellipse cx="80" cy="60" rx="25" ry="12" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" />
        <ellipse cx="95" cy="55" rx="18" ry="10" fill={COLORS.white} stroke={COLORS.black} strokeWidth="1.5" />
      </motion.g>

      {/* Ground */}
      <rect x="0" y="200" width="400" height="100" fill={COLORS.brown} opacity="0.3" />
      <rect x="0" y="200" width="400" height="10" fill={COLORS.green2} opacity="0.6" />

      {/* Growing plants */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          {/* Stem */}
          <motion.path d={`M ${80 + i * 60} 210 Q ${78 + i * 60} 180 ${80 + i * 60} 150`}
            stroke={COLORS.green3} strokeWidth="3" fill="none" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, delay: i * 0.3 }} />
          {/* Leaves */}
          <motion.ellipse cx={73 + i * 60} cy="185" rx="8" ry="4" fill={COLORS.green2} stroke={COLORS.black} strokeWidth="1"
            transform={`rotate(-30 ${73 + i * 60} 185)`}
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.3 + 0.8, type: "spring" }} />
          <motion.ellipse cx={87 + i * 60} cy="170" rx="8" ry="4" fill={COLORS.green2} stroke={COLORS.black} strokeWidth="1"
            transform={`rotate(30 ${87 + i * 60} 170)`}
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.3 + 1, type: "spring" }} />
          {/* Flower */}
          <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.3 + 1.5, type: "spring" }}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={80 + i * 60 + Math.cos(a * Math.PI / 180) * 8} cy={150 + Math.sin(a * Math.PI / 180) * 8}
                rx="6" ry="4" fill={[COLORS.red2, COLORS.warm2, COLORS.violet2, COLORS.warm4, COLORS.pink || COLORS.red2][i % 5]}
                stroke={COLORS.black} strokeWidth="1"
                transform={`rotate(${a} ${80 + i * 60} 150)`} />
            ))}
            <circle cx={80 + i * 60} cy="150" r="4" fill={COLORS.warm2} stroke={COLORS.black} strokeWidth="1" />
          </motion.g>
        </g>
      ))}

      {/* Watering can */}
      <g>
        <path d="M 30 250 L 30 230 Q 30 220 40 220 L 60 220 Q 70 220 70 230 L 70 250 Z" fill={COLORS.cool3} stroke={COLORS.black} strokeWidth={STROKE} />
        <path d="M 70 230 L 85 225 L 85 240 L 70 245 Z" fill={COLORS.cool3} stroke={COLORS.black} strokeWidth={STROKE} />
        <path d="M 30 235 Q 20 230 25 220" stroke={COLORS.black} strokeWidth="2" fill="none" />
        {/* Water drops */}
        {[0, 1, 2].map((i) => (
          <motion.circle key={i} cx={90 + i * 3} cy="240" r="2" fill={COLORS.cool2}
            animate={{ cy: [240, 260, 240], opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.3 }} />
        ))}
      </g>
    </svg>
  );
}

/** Computer screen scene — showing UI mockups, browser, code */
export function ComputerScreenScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="300" fill={COLORS.warm1} />
      {/* Desk */}
      <rect x="0" y="250" width="400" height="50" fill={COLORS.brown} opacity="0.2" />

      {/* Monitor */}
      <rect x="80" y="30" width="240" height="160" rx="6" fill={COLORS.black} stroke={COLORS.black} strokeWidth={STROKE} />
      <rect x="88" y="38" width="224" height="144" rx="2" fill={COLORS.sky1} />
      {/* Stand */}
      <rect x="180" y="190" width="40" height="20" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth="1.5" />
      <rect x="160" y="208" width="80" height="8" rx="2" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth="1.5" />

      {/* Browser chrome */}
      <rect x="88" y="38" width="224" height="18" fill={COLORS.gray1} />
      <circle cx="96" cy="47" r="3" fill={COLORS.red2} />
      <circle cx="106" cy="47" r="3" fill={COLORS.warm2} />
      <circle cx="116" cy="47" r="3" fill={COLORS.green2} />
      <rect x="128" y="43" width="170" height="8" rx="4" fill={COLORS.white} stroke={COLORS.gray2} strokeWidth="0.5" />

      {/* Animated content — typing code */}
      <motion.rect x="98" y="65" width="60" height="4" rx="1" fill={COLORS.green3}
        animate={{ width: [0, 60, 60, 0] }} transition={{ duration: 3, repeat: Infinity }} />
      <rect x="98" y="73" width="40" height="4" rx="1" fill={COLORS.cool3} opacity="0.7" />
      <motion.rect x="106" y="81" width="80" height="4" rx="1" fill={COLORS.violet2}
        animate={{ width: [0, 80, 80, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }} />
      <rect x="106" y="89" width="50" height="4" rx="1" fill={COLORS.warm4} opacity="0.7" />
      <motion.rect x="98" y="97" width="70" height="4" rx="1" fill={COLORS.green3}
        animate={{ width: [0, 70, 70, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 1 }} />
      <rect x="98" y="105" width="45" height="4" rx="1" fill={COLORS.cool3} opacity="0.7" />

      {/* Cursor blink */}
      <motion.rect x="170" y="97" width="2" height="6" fill={COLORS.black}
        animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />

      {/* Loading bar */}
      <rect x="98" y="160" width="200" height="8" rx="4" fill={COLORS.gray1} stroke={COLORS.black} strokeWidth="0.5" />
      <motion.rect x="98" y="160" width="0" height="8" rx="4" fill={COLORS.green2}
        animate={{ width: [0, 200] }} transition={{ duration: 4, repeat: Infinity }} />

      {/* Keyboard */}
      <rect x="120" y="230" width="160" height="20" rx="3" fill={COLORS.gray1} stroke={COLORS.black} strokeWidth="1.5" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <rect key={i} x={125 + i * 15} y="234" width="12" height="6" rx="1" fill={COLORS.white} stroke={COLORS.gray2} strokeWidth="0.5" />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <rect key={`r2-${i}`} x={132 + i * 15} y="242" width="12" height="6" rx="1" fill={COLORS.white} stroke={COLORS.gray2} strokeWidth="0.5" />
      ))}

      {/* Coffee */}
      <g>
        <ellipse cx="60" cy="265" rx="10" ry="3" fill={COLORS.warm4} stroke={COLORS.black} strokeWidth="1" />
        <path d="M 50 265 L 52 275 Q 60 280 68 275 L 70 265 Z" fill={COLORS.warm4} stroke={COLORS.black} strokeWidth="1" />
        <motion.path d="M 55 260 Q 53 250 57 240" stroke={COLORS.gray2} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.4"
          animate={{ opacity: [0, 0.4, 0] }} transition={{ duration: 2, repeat: Infinity }} />
      </g>
    </svg>
  );
}

/** Network cables scene — data flowing through cables */
export function NetworkCablesScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="300" fill={COLORS.gray1} />
      {/* Server rack (left) */}
      <rect x="20" y="60" width="60" height="180" rx="4" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth={STROKE} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x="25" y={70 + i * 28} width="50" height="22" fill={COLORS.cool1} stroke={COLORS.black} strokeWidth="1" />
          <motion.circle cx="32" cy={81 + i * 28} r="2" fill={COLORS.green2}
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} />
          <rect x="40" y={78 + i * 28} width="30" height="3" fill={COLORS.gray2} />
          <rect x="40" y={84 + i * 28} width="25" height="2" fill={COLORS.gray2} />
        </g>
      ))}

      {/* Server rack (right) */}
      <rect x="320" y="60" width="60" height="180" rx="4" fill={COLORS.gray2} stroke={COLORS.black} strokeWidth={STROKE} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x="325" y={70 + i * 28} width="50" height="22" fill={COLORS.cool1} stroke={COLORS.black} strokeWidth="1" />
          <motion.circle cx="332" cy={81 + i * 28} r="2" fill={COLORS.green2}
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 + 0.5 }} />
          <rect x="340" y={78 + i * 28} width="30" height="3" fill={COLORS.gray2} />
          <rect x="340" y={84 + i * 28} width="25" height="2" fill={COLORS.gray2} />
        </g>
      ))}

      {/* Cables connecting */}
      {[0, 1, 2, 3].map((i) => {
        const colors = [COLORS.warm4, COLORS.cool2, COLORS.green2, COLORS.violet2];
        const y1 = 100 + i * 40;
        const y2 = 100 + i * 40;
        return (
          <g key={i}>
            <path d={`M 80 ${y1} Q 200 ${y1 - 20 + i * 10} 320 ${y2}`}
              stroke={colors[i]} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.4" />
            <path d={`M 80 ${y1} Q 200 ${y1 - 20 + i * 10} 320 ${y2}`}
              stroke={colors[i]} strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray="6 4"
              opacity="0.8" />
            {/* Data packets traveling */}
            <motion.circle r="4" fill={colors[i]} stroke={COLORS.black} strokeWidth="1"
              animate={{ offsetDistance: ["0%", "100%"] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
              style={{ offsetPath: `path("M 80 ${y1} Q 200 ${y1 - 20 + i * 10} 320 ${y2}")` }} />
          </g>
        );
      })}

      {/* Cable labels */}
      <text x="200" y="40" textAnchor="middle" fontSize="12" fontWeight="bold" fill={COLORS.black}
        fontFamily="var(--font-caveat), cursive">Data flowing through cables</text>
    </svg>
  );
}

/** Default flow scene — falls back to the technical diagram */
export function DefaultFlowScene({ className }: SceneProps) {
  return (
    <svg viewBox="0 0 400 300" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="300" fill={COLORS.warm1} opacity="0" />
    </svg>
  );
}

/** Scene registry — maps scene types to components */
const SCENE_REGISTRY: Record<SceneType, React.FC<SceneProps>> = {
  kitchen: KitchenScene,
  library: LibraryScene,
  "post-office": PostOfficeScene,
  "classroom": KitchenScene, // reuse
  "factory": KitchenScene, // reuse
  "city-street": PostOfficeScene, // reuse
  "hospital": LibraryScene, // reuse
  "bank": LibraryScene, // reuse
  "office-desk": OfficeDeskScene,
  "garden": GardenScene,
  "ocean": GardenScene, // reuse
  "mountain": GardenScene, // reuse
  "space": ComputerScreenScene, // reuse
  "computer-screen": ComputerScreenScene,
  "network-cables": NetworkCablesScene,
  "warehouse": PostOfficeScene, // reuse
  "restaurant": KitchenScene, // reuse
  "train-station": PostOfficeScene, // reuse
  "power-plant": NetworkCablesScene, // reuse
  "farm": GardenScene, // reuse
  "castle": LibraryScene, // reuse
  "laboratory": ComputerScreenScene, // reuse
  "default-flow": DefaultFlowScene,
};

export function SceneIllustration({
  type,
  className,
}: {
  type: SceneType;
  className?: string;
}) {
  const Component = SCENE_REGISTRY[type] ?? DefaultFlowScene;
  return <Component className={className} />;
}

export const ALL_SCENE_TYPES: SceneType[] = [
  "kitchen", "library", "post-office", "office-desk", "garden",
  "computer-screen", "network-cables",
];
