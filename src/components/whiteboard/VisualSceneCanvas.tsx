"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState, useMemo } from "react";
import type { VisualScene, SceneObject, SceneAction } from "@/types/explainer";
import { PremiumObjectSvg, matchSvgKind } from "./PremiumObjectSvgs";
import { Eye, PenTool, Sparkles } from "lucide-react";

interface VisualSceneCanvasProps {
  scene: VisualScene;
  isPlaying: boolean;
  soundEnabled?: boolean;
}

// ─── Layout: logical left-to-right grid flow ───

const ANCHORS: Record<string, { x: number; y: number }> = {
  "left":         { x: 18, y: 50 },
  "right":        { x: 82, y: 50 },
  "center":       { x: 50, y: 50 },
  "top":          { x: 50, y: 22 },
  "bottom":       { x: 50, y: 72 },
  "top-left":     { x: 18, y: 22 },
  "top-right":    { x: 82, y: 22 },
  "bottom-left":  { x: 18, y: 72 },
  "bottom-right": { x: 82, y: 72 },
};

interface PositionedObj { id: string; x: number; y: number; }

function computeLayout(objects: SceneObject[]): Map<string, PositionedObj> {
  const positions = new Map<string, PositionedObj>();
  if (!objects.length) return positions;

  const groups = new Map<string, SceneObject[]>();
  objects.forEach((o) => {
    const key = o.position in ANCHORS ? o.position : "center";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(o);
  });

  groups.forEach((objs, hint) => {
    const anchor = ANCHORS[hint] ?? ANCHORS.center;
    if (objs.length === 1) {
      positions.set(objs[0].id, { id: objs[0].id, x: anchor.x, y: anchor.y });
    } else {
      const isVertical = hint.includes("left") || hint.includes("right");
      const spacing = isVertical ? 28 : 24;
      const total = (objs.length - 1) * spacing;
      objs.forEach((o, i) => {
        if (isVertical) {
          positions.set(o.id, { id: o.id, x: anchor.x, y: anchor.y - total / 2 + i * spacing });
        } else {
          positions.set(o.id, { id: o.id, x: anchor.x - total / 2 + i * spacing, y: anchor.y });
        }
      });
    }
  });

  return positions;
}

// ─── Animated hand-drawn pen cursor ───

function PenCursor({ x, y, visible }: { x: number; y: number; visible: boolean }) {
  return (
    <motion.div
      className="absolute pointer-events-none z-50"
      style={{ left: `${x}%`, top: `${y}%` }}
      animate={{
        x: 0,
        y: 0,
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <path d="M8 30 L12 26 L26 12 L30 8 L32 10 L28 14 L14 28 L10 32 Z" fill="#1F2937" stroke="#1F2937" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="9" cy="31" r="2" fill="#F59E0B" />
      </svg>
    </motion.div>
  );
}

// ─── Single object with premium draw-on animation ───

function VisualSceneObjectCard({
  object,
  pos,
  revealed,
  isActive,
  index,
  isDrawAction,
}: {
  object: SceneObject;
  pos: PositionedObj;
  revealed: boolean;
  isActive: boolean;
  index: number;
  isDrawAction: boolean;
}) {
  const kind = matchSvgKind(object.description, object.type);
  const label = object.id.replace(/([A-Z])/g, " $1").trim();


  return (
    <motion.div
      className="absolute flex flex-col items-center"
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: "translate(-50%, -50%)", zIndex: isActive ? 30 : 10 }}
      initial={{ opacity: 0, scale: 0.2, y: 25, rotate: -8 }}
      animate={{
        opacity: revealed ? 1 : 0,
        scale: revealed ? (isActive ? 1.12 : 1) : 0.2,
        y: revealed ? 0 : 25,
        rotate: revealed ? 0 : -8,
      }}
      transition={{
        type: "spring",
        stiffness: isDrawAction ? 160 : 220,
        damping: isDrawAction ? 12 : 18,
        delay: 0.04 * index,
      }}
    >
      {/* Active glow ring */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            className="absolute rounded-3xl pointer-events-none"
            style={{ width: 150, height: 150, top: -25, left: -25, background: "radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 65%)" }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.7, 1.2, 0.7], opacity: [0.3, 0.6, 0.3] }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        )}
      </AnimatePresence>

      {/* Draw-on stroke ring — simulates pen tracing the outline */}
      {revealed && isDrawAction && (
        <motion.div
          className="absolute rounded-3xl pointer-events-none"
          style={{ width: 110, height: 110, top: -15, left: -15, border: "2px dashed #10B981" }}
          initial={{ opacity: 0, scale: 1.3, rotate: 0 }}
          animate={{ opacity: [0, 0.6, 0], scale: [1.3, 1, 0.95], rotate: 360 }}
          transition={{ duration: 1.2 }}
        />
      )}

      {/* White card panel */}
      <motion.div
        style={{
          background: "#FFFFFF",
          borderRadius: 18,
          padding: "12px 14px",
          boxShadow: isActive
            ? "0 8px 28px rgba(16,185,129,0.2)"
            : "0 3px 14px rgba(0,0,0,0.06)",
          border: isActive ? "2.5px solid #10B981" : "1px solid #E8F0EC",
        }}
        animate={isActive ? { y: [0, -4, 0] } : {}}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <PremiumObjectSvg kind={kind} size={72} isHighlighted={isActive} animate={true} description={object.description} />
      </motion.div>

      {/* Label */}
      <motion.div
        className="mt-2 px-3 py-1 rounded-lg"
        style={{
          background: isActive ? "#10B981" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(4px)",
          boxShadow: isActive ? "0 2px 8px rgba(16,185,129,0.3)" : "0 1px 4px rgba(0,0,0,0.05)",
        }}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: revealed ? 1 : 0, y: revealed ? 0 : -4 }}
        transition={{ delay: 0.1 * index + 0.15 }}
      >
        <span className="text-xs font-semibold capitalize" style={{ color: isActive ? "#FFF" : "#4B5563" }}>{label}</span>
      </motion.div>
    </motion.div>
  );
}

// ─── Animated connecting arrow ───

function FlowArrow({ from, to, delay }: { from: PositionedObj; to: PositionedObj; delay: number }) {
  const dx = Math.abs(to.x - from.x);
  if (dx < 15) return null;
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const path = `M ${from.x} ${from.y} Q ${midX} ${midY - 5} ${to.x} ${to.y}`;
  return (
    <motion.path
      d={path}
      stroke="#10B981"
      strokeWidth="0.6"
      fill="none"
      strokeLinecap="round"
      strokeDasharray="1.5 1"
      markerEnd="url(#arrow-head)"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.55 }}
      transition={{ duration: 0.7, delay, ease: "easeOut" }}
    />
  );
}

// ─── Main canvas with camera focus + premium transitions ───

export function VisualSceneCanvas({ scene, isPlaying }: VisualSceneCanvasProps) {
  const [step, setStep] = useState(0);
  const timerRef = useRef<number | null>(null);
  const positions = useMemo(() => computeLayout(scene.objects), [scene.objects]);

  // Reset + timeline progression
  useEffect(() => {
    setStep(0);
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (!isPlaying) return;
    let s = 0;
    timerRef.current = window.setInterval(() => {
      s++;
      if (s >= scene.actions.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        return;
      }
      setStep(s);
    }, 1800);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [scene.id, isPlaying, scene.actions.length]);

  // Revealed objects
  const revealedIds = useMemo(() => {
    const ids = new Set<string>();
    for (let i = 0; i <= step && i < scene.actions.length; i++) {
      const a = scene.actions[i];
      if (["enter", "fade_in", "draw", "morph"].includes(a.action)) ids.add(a.subject);
      if (["fade_out", "remove"].includes(a.action)) ids.delete(a.subject);
    }
    scene.objects.forEach((o) => {
      const hasEnter = scene.actions.some((a) => a.subject === o.id && ["enter", "fade_in", "draw"].includes(a.action));
      if (!hasEnter) ids.add(o.id);
    });
    return ids;
  }, [step, scene.actions, scene.objects]);

  const currentAction = isPlaying && step < scene.actions.length ? scene.actions[step] : null;
  const activeId = currentAction?.subject ?? null;
  const activePos = activeId ? positions.get(activeId) : null;

  // Camera focus — subtly zoom toward active object
  const cameraX = activePos ? (50 - activePos.x) * 0.08 : 0;
  const cameraY = activePos ? (50 - activePos.y) * 0.08 : 0;
  const cameraScale = activePos ? 1.03 : 1;

  const visibleForArrows = scene.objects
    .filter((o) => revealedIds.has(o.id))
    .map((o) => ({ obj: o, pos: positions.get(o.id)! }))
    .filter((v) => v.pos);

  // Check if current action is a draw action
  const isDrawing = currentAction?.action === "draw";

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden" style={{ background: "linear-gradient(180deg, #E8F5F0 0%, #F0FAF7 100%)", border: "1px solid #D1E8E0", boxShadow: "0 4px 20px -4px rgba(0,0,0,0.06)" }}>
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-2.5" style={{ background: "rgba(255,255,255,0.95)", borderBottom: "1px solid #E8F0EC", backdropFilter: "blur(8px)" }}>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center rounded-md text-white text-xs font-bold" style={{ width: 22, height: 22, background: "#10B981" }}>{scene.id}</div>
          <span className="text-sm font-semibold truncate" style={{ color: "#1F2937" }}>{scene.caption}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {scene.actions.length > 0 && (
            <div className="flex items-center gap-1 ml-1">
              {scene.actions.map((_, i) => (
                <div key={i} className="rounded-full transition-all duration-300" style={{ width: i === step && isPlaying ? 16 : 5, height: 5, background: i <= step ? "#10B981" : "#D1E8E0" }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Play area with camera focus transform */}
      <motion.div
        className="absolute inset-0 overflow-hidden"
        style={{ top: 42, bottom: 56 }}
        animate={{ x: `${cameraX}%`, y: `${cameraY}%`, scale: cameraScale }}
        transition={{ type: "spring", stiffness: 80, damping: 18 }}
      >
        {/* Subtle grid */}
        <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "linear-gradient(to right, #D1E8E0 1px, transparent 1px), linear-gradient(to bottom, #D1E8E0 1px, transparent 1px)", backgroundSize: "44px 44px" }} />

        {/* Arrows + connection lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-5" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <marker id="arrow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 Z" fill="#10B981" opacity="0.6" />
            </marker>
          </defs>
          {/* Persistent thin connection lines between ALL visible objects */}
          {visibleForArrows.map((v, i) => {
            if (i >= visibleForArrows.length - 1) return null;
            const next = visibleForArrows[i + 1];
            const dx = Math.abs(next.pos.x - v.pos.x);
            if (dx < 15) return null; // skip vertically aligned
            return (
              <line
                key={`line-${v.obj.id}-${next.obj.id}`}
                x1={v.pos.x} y1={v.pos.y} x2={next.pos.x} y2={next.pos.y}
                stroke="#D1E8E0" strokeWidth="0.3" strokeDasharray="0.5 0.5"
              />
            );
          })}
          {/* Animated flow arrows */}
          {visibleForArrows.map((v, i) => {
            if (i >= visibleForArrows.length - 1) return null;
            const next = visibleForArrows[i + 1];
            return <FlowArrow key={`arr-${v.obj.id}-${next.obj.id}`} from={v.pos} to={next.pos} delay={0.25 + i * 0.08} />;
          })}
        </svg>

        {/* On-screen takeaway text */}
        {scene.takeaway && (
          <motion.div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg z-35"
            style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", backdropFilter: "blur(4px)" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <span className="text-xs font-medium" style={{ color: "#065F46", fontFamily: "var(--font-caveat), cursive", fontWeight: 600, fontSize: "14px" }}>
              {scene.takeaway}
            </span>
          </motion.div>
        )}

        {/* Pen cursor near active object */}
        {activePos && (
          <PenCursor x={activePos.x + 5} y={activePos.y - 8} visible={isPlaying && !!currentAction} />
        )}

        {/* Objects */}
        <div className="relative w-full h-full">
          {scene.objects.map((obj, i) => {
            const pos = positions.get(obj.id);
            if (!pos) return null;
            return (
              <VisualSceneObjectCard
                key={obj.id}
                object={obj}
                pos={pos}
                revealed={revealedIds.has(obj.id)}
                isActive={activeId === obj.id}
                index={i}
                isDrawAction={isDrawing && activeId === obj.id}
              />
            );

          })}
        </div>
      </motion.div>

      {/* Bottom bar — narration subtitle + action description */}
      <div className="absolute bottom-0 left-0 right-0 z-40" style={{ background: "rgba(255,255,255,0.96)", borderTop: "1px solid #E8F0EC", backdropFilter: "blur(8px)" }}>
        {/* Narration — subtitle style, synced to scene */}
        <div className="px-4 pt-2.5 pb-1.5">
          <AnimatePresence mode="wait">
            <motion.p
              key={scene.id}
              className="text-center leading-relaxed"
              style={{ color: "#1F2937", fontFamily: "var(--font-caveat), cursive", fontWeight: 600, fontSize: "16px" }}
              initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={{ duration: 0.35 }}
            >
              {scene.narration}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Action description bar */}
        <div className="px-4 py-1.5 flex items-center justify-between" style={{ borderTop: "1px solid #F3F4F6" }}>
          <AnimatePresence mode="wait">
            {currentAction ? (
              <motion.div key={`act-${step}`} className="flex items-center gap-1.5" initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 4 }} transition={{ duration: 0.2 }}>
                {isDrawing ? <PenTool className="h-3 w-3" style={{ color: "#10B981" }} /> : <Sparkles className="h-3 w-3" style={{ color: "#10B981" }} />}
                <span className="text-xs" style={{ color: "#6B7280" }}>
                  <span className="font-semibold capitalize" style={{ color: "#10B981" }}>{currentAction.subject.replace(/([A-Z])/g, " $1").trim()}</span>
                  {" — "}{currentAction.description}
                </span>
              </motion.div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Eye className="h-3 w-3" style={{ color: "#9CA3AF" }} />
                <span className="text-xs" style={{ color: "#6B7280" }}>{isPlaying ? "Scene complete" : step > 0 ? "Paused" : "Press play to start"}</span>
              </div>
            )}
          </AnimatePresence>
          <span className="text-[10px] font-mono" style={{ color: "#9CA3AF" }}>
            {Math.min(step + 1, scene.actions.length)} / {scene.actions.length}
          </span>
        </div>
      </div>
    </div>
  );
}
