"use client";

import { motion, AnimatePresence } from "framer-motion";
import { SceneIllustration } from "./SceneLibrary";
import type { SceneType } from "./SceneLibrary";
import { HandDrawnCanvas, type HandDrawnCanvasHandle } from "./HandDrawnCanvas";
import { SketchFilters } from "./SketchFilters";
import { AmbientLayer } from "./AmbientLayer";
import { KeyTermCallouts } from "./KeyTermCallouts";
import { useRef, useEffect, useState } from "react";
import type { FlowNode, FlowEdge } from "@/types/explainer";
import { Sparkles, ArrowRight } from "lucide-react";

interface SceneCanvasProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  stepKey: number;
  isPlaying: boolean;
  newNodes?: string[];
  activeNodeId?: string;
  sceneType?: SceneType;
  analogy?: string;
  keyTerms?: string[];
  soundEnabled?: boolean;
}

/**
 * SceneCanvas — split-view visualization.
 *
 * Left half:  Illustrated real-world analogy scene (animated SVG)
 * Right half: Technical flow diagram (badge nodes + arrows + spotlight)
 *
 * Both panels are large and readable — no tiny insets. A center divider
 * with a "→" arrow shows the mapping from real-world → technical concept.
 */
export function SceneCanvas({
  nodes,
  edges,
  stepKey,
  isPlaying,
  newNodes,
  activeNodeId,
  sceneType = "default-flow",
  analogy,
  keyTerms,
  soundEnabled = true,
}: SceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HandDrawnCanvasHandle>(null);
  const [showDiagram, setShowDiagram] = useState(false);

  useEffect(() => {
    setShowDiagram(false);
    const t = window.setTimeout(() => setShowDiagram(true), 300);
    return () => window.clearTimeout(t);
  }, [stepKey]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full rounded-2xl overflow-hidden bg-[#FDFCF7] border border-slate-200 shadow-[0_10px_40px_-10px_rgba(15,23,42,0.15)]"
    >
      <SketchFilters />
      <AmbientLayer />

      {/* Subtle grid background */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Split layout: left = scene, right = diagram */}
      <div className="absolute inset-0 flex z-10">
        {/* LEFT — Illustrated scene (50%) */}
        <div className="relative w-1/2 h-full flex flex-col">
          {/* Scene header */}
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-violet-500/10 to-transparent border-b border-slate-200">
            <motion.div
              className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white"
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-3 w-3" />
            </motion.div>
            <span
              className="text-xs font-bold uppercase tracking-wider text-violet-700"
              style={{ fontFamily: "var(--font-caveat), cursive", fontWeight: 700, fontSize: "14px" }}
            >
              Real-World Analogy
            </span>
          </div>

          {/* Scene illustration */}
          <div className="flex-1 relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${stepKey}-${sceneType}`}
                className="absolute inset-0 flex items-center justify-center p-2"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.05, filter: "blur(6px)" }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <SceneIllustration type={sceneType} className="w-full h-full max-w-[480px] max-h-[360px]" />
              </motion.div>
            </AnimatePresence>

            {/* Analogy caption — bottom of scene panel */}
            {analogy && (
              <motion.div
                className="absolute bottom-2 left-2 right-2 px-3 py-2 rounded-xl bg-violet-50/95 backdrop-blur-sm border-2 border-violet-300 shadow-md"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 180 }}
              >
                <p
                  className="text-sm sm:text-base text-slate-700 leading-snug text-center"
                  style={{ fontFamily: "var(--font-caveat), cursive", fontWeight: 500 }}
                >
                  {analogy}
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* CENTER DIVIDER — arrow showing real-world → technical mapping */}
        <div className="relative w-10 h-full flex items-center justify-center bg-gradient-to-b from-transparent via-slate-100 to-transparent">
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-300" />
          <motion.div
            className="relative z-10 w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-lg border-2 border-white"
            animate={{ x: [0, 4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowRight className="h-4 w-4" />
          </motion.div>
        </div>

        {/* RIGHT — Technical diagram (50%) */}
        <div className="relative w-[calc(50%-10px)] h-full flex flex-col">
          {/* Diagram header */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-900 text-white">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
              <ArrowRight className="h-3 w-3 text-orange-400" />
              Technical Diagram
            </span>
            <span className="font-mono text-[10px] opacity-70 bg-slate-800 px-2 py-0.5 rounded-full">
              {nodes.length} nodes · {edges.length} edges
            </span>
          </div>

          {/* Diagram canvas — large and readable */}
          <div className="flex-1 relative">
            <AnimatePresence>
              {showDiagram && nodes.length > 0 && (
                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                >
                  <HandDrawnCanvas
                    ref={diagramRef}
                    nodes={nodes}
                    edges={edges}
                    stepKey={stepKey}
                    isPlaying={isPlaying}
                    newNodes={newNodes}
                    activeNodeId={activeNodeId}
                    soundEnabled={soundEnabled}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {nodes.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
                Building diagram…
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key term callouts — top right of whole canvas */}
      <KeyTermCallouts terms={keyTerms} stepId={stepKey} />

      {/* Corner clips */}
      <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-orange-300/50 rounded-tl-lg pointer-events-none z-25" />
      <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-emerald-300/50 rounded-tr-lg pointer-events-none z-25" />
      <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-pink-300/50 rounded-bl-lg pointer-events-none z-25" />
      <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-300/50 rounded-br-lg pointer-events-none z-25" />
    </div>
  );
}
