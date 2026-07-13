"use client";

import { motion } from "framer-motion";
import { Baby, User, GraduationCap } from "lucide-react";
import type { ReadingLevel } from "@/types/explainer";

interface ReadingLevelSelectorProps {
  value: ReadingLevel;
  onChange: (level: ReadingLevel) => void;
  disabled?: boolean;
}

const LEVELS: {
  value: ReadingLevel;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    value: "simple",
    label: "Simple",
    icon: Baby,
    description: "For kids & beginners",
  },
  {
    value: "standard",
    label: "Standard",
    icon: User,
    description: "General audience",
  },
  {
    value: "detailed",
    label: "Detailed",
    icon: GraduationCap,
    description: "Technical depth",
  },
];

export function ReadingLevelSelector({
  value,
  onChange,
  disabled,
}: ReadingLevelSelectorProps) {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-md bg-[var(--pro-surface)] border border-[var(--pro-border)] ${
        disabled ? "opacity-50 pointer-events-none" : ""
      }`}
      role="radiogroup"
      aria-label="Reading level"
    >
      {LEVELS.map((lvl) => {
        const isActive = value === lvl.value;
        const Icon = lvl.icon;
        return (
          <button
            key={lvl.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(lvl.value)}
            disabled={disabled}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
            title={lvl.description}
          >
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-md"
                style={{ background: "var(--pro-accent)", boxShadow: "var(--pro-shadow-sm)" }}
                layoutId="reading-level-pill"
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Icon
                className="h-3.5 w-3.5"
                style={{ color: isActive ? "#000000" : "var(--pro-text-muted)" }}
              />
              <span
                style={{ color: isActive ? "#000000" : "var(--pro-text-muted)" }}
              >
                {lvl.label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
