"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Play, Square } from "lucide-react";
import { VOICE_CATALOG, getVoiceById, type VoiceOption } from "@/lib/explainer/voices";
import { speakWithVoice, cancelAllSpeech } from "@/lib/explainer/speech";

interface VoiceSelectorProps {
  value: string;
  onChange: (voiceId: string) => void;
  disabled?: boolean;
}

export function VoiceSelector({ value, onChange, disabled }: VoiceSelectorProps) {
  const [open, setOpen] = useState(false);
  const [previewing, setPreviewing] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedVoice = getVoiceById(value);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
        setPreviewing(null);
        cancelAllSpeech();
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handlePreview = (voice: VoiceOption) => {
    // Toggle off if already previewing this voice
    if (previewing === voice.id) {
      cancelAllSpeech();
      setPreviewing(null);
      return;
    }

    cancelAllSpeech();
    setPreviewing(voice.id);

    const sampleText =
      voice.gender === "female"
        ? "Hi there! I'm your narrator. Let me explain this topic in a clear and friendly way."
        : voice.gender === "male"
        ? "Hello! I'll be your guide through this explanation. Let's get started."
        : "Welcome! I'll walk you through this topic step by step.";

    const controller = speakWithVoice(
      sampleText,
      voice.id,
      voice.tier,
      voice.browserVoiceMatch,
      { rate: voice.rate ?? 1.0 }
    );

    controller.done.then(() => {
      setPreviewing((p) => (p === voice.id ? null : p));
    });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setOpen((o) => !o)}
        disabled={disabled}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm transition-colors disabled:opacity-50"
        style={{
          background: "var(--pro-surface)",
          border: "1px solid var(--pro-border)",
          color: "var(--pro-text)",
        }}
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-base flex-shrink-0">{selectedVoice.emoji}</span>
          <span className="flex flex-col items-start min-w-0">
            <span className="font-medium truncate">{selectedVoice.name}</span>
            <span className="text-[10px] truncate" style={{ color: "var(--pro-text-muted)" }}>
              {selectedVoice.style}
            </span>
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          style={{ color: "var(--pro-text-muted)" }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute z-50 mt-1 w-full rounded-md overflow-hidden"
            style={{
              background: "var(--pro-bg)",
              border: "1px solid var(--pro-border)",
              boxShadow: "var(--pro-shadow-lg)",
              maxHeight: "360px",
              overflowY: "auto",
            }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            <div className="py-1">
              {/* Premium voices section */}
              <div
                className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--pro-text-muted)" }}
              >
                Premium Voices
              </div>
              {VOICE_CATALOG.filter((v) => v.tier === "premium").map((voice) => (
                <VoiceRow
                  key={voice.id}
                  voice={voice}
                  selected={voice.id === value}
                  previewing={previewing === voice.id}
                  onSelect={() => {
                    onChange(voice.id);
                    cancelAllSpeech();
                    setPreviewing(null);
                    setOpen(false);
                  }}
                  onPreview={() => handlePreview(voice)}
                />
              ))}

              {/* Browser voices section */}
              <div
                className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider mt-1"
                style={{ color: "var(--pro-text-muted)", borderTop: "1px solid var(--pro-border)" }}
              >
                Browser Voices
              </div>
              {VOICE_CATALOG.filter((v) => v.tier === "browser").map((voice) => (
                <VoiceRow
                  key={voice.id}
                  voice={voice}
                  selected={voice.id === value}
                  previewing={previewing === voice.id}
                  onSelect={() => {
                    onChange(voice.id);
                    cancelAllSpeech();
                    setPreviewing(null);
                    setOpen(false);
                  }}
                  onPreview={() => handlePreview(voice)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VoiceRow({
  voice,
  selected,
  previewing,
  onSelect,
  onPreview,
}: {
  voice: VoiceOption;
  selected: boolean;
  previewing: boolean;
  onSelect: () => void;
  onPreview: () => void;
}) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors group"
      style={{
        background: selected ? "var(--pro-accent-light)" : "transparent",
      }}
      onClick={onSelect}
      onMouseEnter={(e) => {
        if (!selected) e.currentTarget.style.background = "var(--pro-surface-solid)";
      }}
      onMouseLeave={(e) => {
        if (!selected) e.currentTarget.style.background = "transparent";
      }}
    >
      <span className="text-base flex-shrink-0">{voice.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium truncate" style={{ color: "var(--pro-text)" }}>
            {voice.name}
          </span>
          {voice.gender === "female" && (
            <span
              className="text-[9px] px-1 py-0.5 rounded font-medium flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.05)", color: "var(--pro-text)" }}
            >
              F
            </span>
          )}
          {voice.gender === "male" && (
            <span
              className="text-[9px] px-1 py-0.5 rounded font-medium flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.05)", color: "var(--pro-text)" }}
            >
              M
            </span>
          )}
        </div>
        <p className="text-[11px] truncate" style={{ color: "var(--pro-text-muted)" }}>
          {voice.description}
        </p>
      </div>

      {/* Preview button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        className="flex-shrink-0 p-1.5 rounded transition-colors"
        style={{ color: previewing ? "var(--pro-accent)" : "var(--pro-text-muted)" }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--pro-surface-solid)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
        title={previewing ? "Stop preview" : "Preview voice"}
      >
        {previewing ? (
          <Square className="h-3.5 w-3.5" fill="currentColor" />
        ) : (
          <Play className="h-3.5 w-3.5" fill="currentColor" />
        )}
      </button>

      {/* Selected checkmark */}
      {selected && (
        <Check className="h-4 w-4 flex-shrink-0" style={{ color: "var(--pro-accent)" }} />
      )}
    </div>
  );
}
