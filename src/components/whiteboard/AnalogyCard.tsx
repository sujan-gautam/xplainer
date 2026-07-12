"use client";

import { motion, AnimatePresence } from "framer-motion";

interface AnalogyCardProps {
  analogy: string | undefined;
  sceneId: number;
  visible: boolean;
}

const EMOJI_MAP: [RegExp, string][] = [
  [/chef|cook|kitchen|restaurant|recipe/i, "🍳"],
  [/library|book|shelf|librarian/i, "📚"],
  [/post.?office|mail|deliver|postal/i, "📮"],
  [/chef|chef/i, "👨‍🍳"],
  [/train|station|rail/i, "🚂"],
  [/bank|money|vault|safe/i, "🏦"],
  [/factory|assembl|manufactur/i, "🏭"],
  [/farm|field|crop|harvest/i, "🌾"],
  [/hospital|doctor|nurse|patient/i, "🏥"],
  [/school|classroom|teacher|student/i, "🏫"],
  [/server|computer|laptop|screen/i, "💻"],
  [/network|cable|wire|internet/i, "🌐"],
  [/garden|plant|flower|tree|seed/i, "🌱"],
  [/water|ocean|lake|river|swim/i, "🌊"],
  [/space|rocket|star|planet|orbit/i, "🚀"],
  [/warehouse|storage|box|container/i, "📦"],
  [/telephone|phone|call|mobile/i, "📱"],
  [/electricity|power|charge|battery/i, "⚡"],
  [/lock|key|password|secure/i, "🔐"],
  [/clock|time|timer|watch/i, "⏱️"],
  [/brain|mind|think|memory/i, "🧠"],
  [/puzzle|piece|solve|fit/i, "🧩"],
  [/road|highway|traffic|lane/i, "🛣️"],
  [/pipe|plumb|flow|tube/i, "🔧"],
  [/supermarket|store|shop|checkout/i, "🛒"],
];

function pickEmoji(text: string): string {
  for (const [pattern, emoji] of EMOJI_MAP) {
    if (pattern.test(text)) return emoji;
  }
  return "💡";
}

export function AnalogyCard({ analogy, sceneId, visible }: AnalogyCardProps) {
  if (!analogy) return null;
  const emoji = pickEmoji(analogy);

  return (
    <AnimatePresence mode="wait">
      {visible && (
        <motion.div
          key={`analogy-${sceneId}`}
          className="absolute bottom-20 left-4 z-30 max-w-[260px]"
          initial={{ opacity: 0, x: -24, y: 8, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -16, scale: 0.94 }}
          transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.3 }}
        >
          {/* Card */}
          <div
            className="relative rounded-2xl px-4 py-3 shadow-xl"
            style={{
              background: "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)",
              border: "2px solid #F59E0B",
              boxShadow: "0 8px 24px rgba(245,158,11,0.18), 0 2px 8px rgba(0,0,0,0.06)",
            }}
          >
            {/* Tape decoration */}
            <div
              className="absolute -top-2 left-1/2 -translate-x-1/2 w-10 h-3 rounded-sm opacity-60"
              style={{ background: "#FCD34D", transform: "translate(-50%, 0) rotate(-2deg)" }}
            />

            {/* Header row */}
            <div className="flex items-center gap-1.5 mb-1.5">
              <motion.span
                className="text-xl leading-none"
                animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
                transition={{ duration: 1.2, delay: 0.6 }}
              >
                {emoji}
              </motion.span>
              <span
                className="text-[10px] font-bold uppercase tracking-widest"
                style={{ color: "#92400E", fontFamily: "var(--font-caveat), cursive", letterSpacing: "0.1em" }}
              >
                Think of it like
              </span>
            </div>

            {/* Analogy text */}
            <p
              className="leading-snug text-sm"
              style={{
                color: "#78350F",
                fontFamily: "var(--font-caveat), cursive",
                fontWeight: 600,
                fontSize: "15px",
              }}
            >
              {analogy}
            </p>

            {/* Corner accent */}
            <div
              className="absolute bottom-0 right-0 w-6 h-6 rounded-br-2xl"
              style={{ background: "rgba(245,158,11,0.12)" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
