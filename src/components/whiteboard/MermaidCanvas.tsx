"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  renderMermaid,
  getDrawableEdges,
  animatePathDraw,
  finalizePath,
} from "@/lib/explainer/mermaid-renderer";
import { SketchFilters } from "./SketchFilters";
import { PremiumHand } from "./PremiumHand";
import { ParticleLayer } from "./ParticleLayer";
import { AmbientLayer } from "./AmbientLayer";
import {
  penScratch,
  startScribble,
  stopScribble,
  pop as popSound,
} from "@/lib/explainer/audio";
import type { ParticleSystem } from "@/lib/explainer/particles";
import { Loader2, AlertCircle } from "lucide-react";

interface MermaidCanvasProps {
  code: string;
  stepKey: number;
  isPlaying: boolean;
  /** New node IDs that should get a highlight pulse + pop sound */
  newNodes?: string[];
  /** Whether sound effects are enabled */
  soundEnabled?: boolean;
}

export interface MermaidCanvasHandle {
  redraw: () => void;
}

interface RenderState {
  svgHtml: string;
  error: string | null;
  loading: boolean;
}

export const MermaidCanvas = forwardRef<MermaidCanvasHandle, MermaidCanvasProps>(
  function MermaidCanvas(
    { code, stepKey, isPlaying, newNodes, soundEnabled = true },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const svgHostRef = useRef<HTMLDivElement>(null);
    const [state, setState] = useState<RenderState>({
      svgHtml: "",
      error: null,
      loading: true,
    });
    const [cursorPos, setCursorPos] = useState({
      x: 0,
      y: 0,
      visible: false,
      drawing: false,
      angle: 0,
    });
    const [drawVersion, setDrawVersion] = useState(0);
    const [focusBox, setFocusBox] = useState<{
      x: number;
      y: number;
      w: number;
      h: number;
      active: boolean;
    } | null>(null);
    const [highlightPulse, setHighlightPulse] = useState(0);

    const particleSystemRef = useRef<ParticleSystem | null>(null);
    const soundEnabledRef = useRef(soundEnabled);
    useEffect(() => {
      soundEnabledRef.current = soundEnabled;
    }, [soundEnabled]);

    useImperativeHandle(ref, () => ({
      redraw: () => setDrawVersion((v) => v + 1),
    }));

    const handleParticlesReady = useCallback((system: ParticleSystem) => {
      particleSystemRef.current = system;
    }, []);

    const renderCode = useCallback(async (mermaidCode: string) => {
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const { svg } = await renderMermaid(mermaidCode);
        setState({ svgHtml: svg, error: null, loading: false });
      } catch (err) {
        console.error("Mermaid render failed:", err);
        setState({
          svgHtml: "",
          error: err instanceof Error ? err.message : String(err),
          loading: false,
        });
      }
    }, []);

    useEffect(() => {
      if (!code) return;
      void renderCode(code);
    }, [code, renderCode]);

    // Apply the sketch filter to the rendered SVG's edges/shapes
    const applySketchFilter = useCallback((svgEl: SVGSVGElement) => {
      // Apply to all edge paths (stroke elements)
      const edges = svgEl.querySelectorAll("path, line, polyline") as NodeListOf<SVGElement>;
      edges.forEach((e) => {
        if (!e.getAttribute("data-wb-styled")) {
          e.setAttribute("filter", "url(#wb-sketchy)");
          e.setAttribute("data-wb-styled", "1");
        }
      });
      // Apply roughen to node borders (rects/circles/polygons with stroke)
      const nodes = svgEl.querySelectorAll(
        "rect, circle, polygon, ellipse"
      ) as NodeListOf<SVGElement>;
      nodes.forEach((n) => {
        if (!n.getAttribute("data-wb-styled")) {
          // Only style if it has a visible stroke
          const stroke = n.getAttribute("stroke");
          if (stroke && stroke !== "none") {
            n.setAttribute("filter", "url(#wb-roughen)");
          }
          n.setAttribute("data-wb-styled", "1");
        }
      });
    }, []);

    // Highlight new nodes (by ID) with a pulse animation
    const highlightNewNodes = useCallback(
      (svgEl: SVGSVGElement, nodeIds: string[] | undefined) => {
        if (!nodeIds || nodeIds.length === 0) return;
        const containerRect = containerRef.current?.getBoundingClientRect();
        if (!containerRect) return;

        nodeIds.forEach((id, idx) => {
          // Mermaid assigns node IDs as DOM ids like "NodeID-0" — try several selectors
          const selectors = [
            `#${id}`,
            `#${CSS.escape(id)}`,
            `[data-id="${id}"]`,
            `#node-${id}`,
          ];
          let node: Element | null = null;
          for (const sel of selectors) {
            try {
              node = svgEl.querySelector(sel);
              if (node) break;
            } catch {
              /* invalid selector */
            }
          }
          if (!node) return;

          const bbox = (node as SVGGraphicsElement).getBBox?.();
          if (!bbox) return;

          // Trigger pop sound on each new node
          if (soundEnabledRef.current) {
            window.setTimeout(() => popSound(700 + idx * 80), idx * 120);
          }

          // Emit sparkles around the node
          const ctm = (node as SVGGraphicsElement).getScreenCTM?.();
          if (ctm && containerRect) {
            const cx = ctm.e + (bbox.x + bbox.width / 2) * ctm.a - containerRect.left;
            const cy = ctm.f + (bbox.y + bbox.height / 2) * ctm.d - containerRect.top;
            const ps = particleSystemRef.current;
            if (ps) {
              window.setTimeout(() => {
                ps.emit("sparkle", cx, cy, 8);
                ps.emit("confetti", cx, cy - 10, 5);
              }, idx * 120);
            }
          }
        });

        setHighlightPulse((p) => p + 1);
      },
      []
    );

    // After SVG is injected, animate the edges drawing in
    useEffect(() => {
      if (state.loading || state.error || !state.svgHtml) return;
      if (!svgHostRef.current) return;

      // Inject the SVG
      svgHostRef.current.innerHTML = state.svgHtml;
      const svgEl = svgHostRef.current.querySelector("svg");
      if (!svgEl) return;

      // Make sure the SVG scales nicely
      svgEl.style.width = "100%";
      svgEl.style.height = "100%";
      svgEl.style.maxHeight = "100%";

      // Apply the premium sketch filter
      applySketchFilter(svgEl as unknown as SVGSVGElement);

      // Highlight newly-arrived nodes (sparkles + pop sounds)
      highlightNewNodes(svgEl as unknown as SVGSVGElement, newNodes);

      // Animate edges drawing in
      const edges = getDrawableEdges(svgEl as unknown as SVGSVGElement);
      if (edges.length === 0) {
        // No edges (e.g. first node) — still position the cursor on the first shape
        const firstShape = svgEl.querySelector("rect, circle, polygon, ellipse");
        if (firstShape) {
          const bbox = (firstShape as SVGGraphicsElement).getBBox();
          const ctm = (firstShape as SVGGraphicsElement).getScreenCTM();
          const containerRect = containerRef.current?.getBoundingClientRect();
          if (ctm && containerRect) {
            const cx = ctm.e + (bbox.x + bbox.width / 2) * ctm.a - containerRect.left;
            const cy = ctm.f + (bbox.y + bbox.height / 2) * ctm.d - containerRect.top;
            setCursorPos({ x: cx, y: cy, visible: true, drawing: false, angle: 0 });
            if (soundEnabledRef.current) popSound(660);
            const ps = particleSystemRef.current;
            if (ps) {
              ps.emit("sparkle", cx, cy, 10);
              ps.emit("confetti", cx, cy - 8, 6);
            }
            window.setTimeout(() => {
              setCursorPos((p) => ({ ...p, visible: false }));
            }, 1200);
          }
        }
        return;
      }

      let cancelled = false;
      const cleanup: (() => void)[] = [];

      (async () => {
        if (soundEnabledRef.current) startScribble(0.06);

        for (let i = 0; i < edges.length; i++) {
          if (cancelled) {
            stopScribble();
            return;
          }
          const edge = edges[i];
          const len = edge.getTotalLength?.() ?? 200;
          const dur = Math.min(900, Math.max(280, len * 2.2));
          const delay = i * 120;

          // Position cursor at the START of this edge, then move to mid during draw
          try {
            const startPt = edge.getPointAtLength(0);
            const midPt = edge.getPointAtLength(len / 2);
            const endPt = edge.getPointAtLength(len);
            const ctm = edge.getScreenCTM();
            const containerRect = containerRef.current?.getBoundingClientRect();
            if (ctm && containerRect) {
              const startX = ctm.e + startPt.x * ctm.a - containerRect.left;
              const startY = ctm.f + startPt.y * ctm.d - containerRect.top;
              const endX = ctm.e + endPt.x * ctm.a - containerRect.left;
              const endY = ctm.f + endPt.y * ctm.d - containerRect.top;
              const midX = ctm.e + midPt.x * ctm.a - containerRect.left;
              const midY = ctm.f + midPt.y * ctm.d - containerRect.top;
              const angle = Math.atan2(endY - startY, endX - startX);

              // Move cursor to start
              setCursorPos({ x: startX, y: startY, visible: true, drawing: true, angle });
              // After 40% of duration, move to mid (pen "follows" the draw)
              window.setTimeout(() => {
                if (!cancelled) {
                  setCursorPos({ x: midX, y: midY, visible: true, drawing: true, angle });
                }
              }, delay + dur * 0.4);
              // At end, move to end and emit chalk dust
              window.setTimeout(() => {
                if (!cancelled) {
                  setCursorPos({ x: endX, y: endY, visible: true, drawing: true, angle });
                  const ps = particleSystemRef.current;
                  if (ps) ps.emit("chalk", endX, endY, 4);
                }
              }, delay + dur);

              // Continuous chalk dust emission during the stroke
              const emitInterval = window.setInterval(() => {
                if (cancelled || !particleSystemRef.current) return;
                particleSystemRef.current.emitAlongStroke(midX, midY);
              }, 60);
              window.setTimeout(() => window.clearInterval(emitInterval), delay + dur);
              cleanup.push(() => window.clearInterval(emitInterval));

              // Periodic pen scratches
              if (soundEnabledRef.current) {
                window.setTimeout(() => penScratch(80, 0.18), delay);
                window.setTimeout(() => penScratch(60, 0.12), delay + dur * 0.5);
              }
            }
          } catch {
            /* ignore */
          }

          const drawPromise = animatePathDraw(edge, dur, delay);
          cleanup.push(() => finalizePath(edge));
          await drawPromise;
        }

        stopScribble();
        setCursorPos((p) => ({ ...p, drawing: false }));

        // Finalize all paths after a short delay
        const t = window.setTimeout(() => {
          edges.forEach((e) => finalizePath(e));
        }, 400);
        cleanup.push(() => window.clearTimeout(t));

        // Hide cursor after a moment
        const t2 = window.setTimeout(() => {
          setCursorPos((p) => ({ ...p, visible: false }));
        }, 800);
        cleanup.push(() => window.clearTimeout(t2));
      })();

      return () => {
        cancelled = true;
        stopScribble();
        cleanup.forEach((fn) => fn());
      };
    }, [state.svgHtml, state.loading, state.error, stepKey, drawVersion]);

    // Hide cursor when paused
    useEffect(() => {
      if (!isPlaying) {
        setCursorPos((p) => ({ ...p, visible: false, drawing: false }));
        stopScribble();
      }
    }, [isPlaying]);

    return (
      <div
        ref={containerRef}
        className="relative w-full h-full rounded-2xl overflow-hidden bg-[#FDFCF7] border border-slate-200 shadow-[0_10px_40px_-10px_rgba(15,23,42,0.15)]"
      >
        <SketchFilters />
        <AmbientLayer />

        {/* Whiteboard grid background */}
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* Subtle paper texture overlay */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none mix-blend-multiply"
          style={{
            background:
              "radial-gradient(circle at 20% 10%, rgba(249,115,22,0.04) 0%, transparent 40%), radial-gradient(circle at 80% 90%, rgba(16,185,129,0.04) 0%, transparent 40%)",
          }}
        />

        {/* Loading overlay */}
        <AnimatePresence>
          {state.loading && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center bg-[#FDFCF7]/80 backdrop-blur-sm z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                <span className="text-sm font-medium">Rendering diagram…</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Render error overlay */}
        <AnimatePresence>
          {state.error && !state.loading && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center p-6 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="max-w-sm rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                <div className="flex items-center gap-2 text-amber-800 font-semibold mb-1">
                  <AlertCircle className="h-4 w-4" />
                  This step&apos;s diagram couldn&apos;t render
                </div>
                <p className="text-amber-700 text-xs font-mono break-all">
                  {state.error}
                </p>
                <p className="text-amber-700 text-xs mt-2">
                  The narration will continue — try generating a new explainer if this persists.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The SVG host */}
        <div
          ref={svgHostRef}
          className="absolute inset-0 flex items-center justify-center p-6 sm:p-10 z-10"
        />

        {/* Highlight pulse layer — keyed to re-trigger on highlightPulse change */}
        {highlightPulse > 0 && (
          <motion.div
            key={`pulse-${highlightPulse}`}
            className="absolute inset-0 pointer-events-none z-15"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(249,115,22,0.15) 0%, transparent 60%)",
              }}
            />
          </motion.div>
        )}

        {/* Particle layer */}
        <ParticleLayer onReady={handleParticlesReady} />

        {/* Hand cursor overlay (premium) */}
        <PremiumHand
          x={cursorPos.x}
          y={cursorPos.y}
          visible={cursorPos.visible}
          drawing={cursorPos.drawing}
          angle={cursorPos.angle}
        />

        {/* Corner decorative clips */}
        <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-orange-300/50 rounded-tl-lg pointer-events-none z-25" />
        <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-emerald-300/50 rounded-tr-lg pointer-events-none z-25" />
        <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-pink-300/50 rounded-bl-lg pointer-events-none z-25" />
        <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-300/50 rounded-br-lg pointer-events-none z-25" />
      </div>
    );
  }
);
