"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
  useMemo,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SketchFilters } from "./SketchFilters";
import { PremiumHand } from "./PremiumHand";
import { ParticleLayer } from "./ParticleLayer";
import { AmbientLayer } from "./AmbientLayer";
import { HandDrawnIcon } from "./HandDrawnIcons";
import {
  penScratch,
  startScribble,
  stopScribble,
  pop as popSound,
} from "@/lib/explainer/audio";
import type { ParticleSystem } from "@/lib/explainer/particles";
import type { FlowNode, FlowEdge } from "@/types/explainer";
import { computeLayout, computeFitTransform } from "@/lib/explainer/layout";
import { getIconColorScheme } from "@/lib/explainer/icon-colors";
import { Loader2 } from "lucide-react";

interface HandDrawnCanvasProps {
  nodes: FlowNode[];
  edges: FlowEdge[];
  stepKey: number;
  isPlaying: boolean;
  newNodes?: string[];
  activeNodeId?: string;
  soundEnabled?: boolean;
}

export interface HandDrawnCanvasHandle {
  redraw: () => void;
}

interface RenderNode extends FlowNode {
  x: number;
  y: number;
  isNew: boolean;
  isActive: boolean;
  colorScheme: ReturnType<typeof getIconColorScheme>;
}

interface RenderEdge extends FlowEdge {
  pathD: string;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  midX: number;
  midY: number;
  isNew: boolean;
  touchesActive: boolean;
}

const NODE_SIZE = 104;
const LABEL_HEIGHT = 32;
const PADDING = 40;

/**
 * Premium hand-drawn flow renderer with:
 *  - Layered topological layout (Sugiyama-style)
 *  - Scale-to-fit transform so any diagram fits the container
 *  - Badge-style nodes with colored accent stripes
 *  - Thick double-stroke arrows with proper markers
 *  - Animated flow particles traveling along edges
 *  - Active-node spotlight with pulsing glow
 */
export const HandDrawnCanvas = forwardRef<
  HandDrawnCanvasHandle,
  HandDrawnCanvasProps
>(function HandDrawnCanvas(
  { nodes, edges, stepKey, isPlaying, newNodes, activeNodeId, soundEnabled = true },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cursorPos, setCursorPos] = useState({
    x: 0,
    y: 0,
    visible: false,
    drawing: false,
    angle: 0,
  });
  const [drawVersion, setDrawVersion] = useState(0);
  const [containerSize, setContainerSize] = useState({ w: 800, h: 500 });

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

  // Measure container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setContainerSize({ w: rect.width, h: rect.height });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Compute layout + fit transform
  const { renderNodes, renderEdges, transform } = useMemo(() => {
    const newNodeSet = new Set(newNodes ?? []);
    const nodeIds = nodes.map((n) => n.id);

    // Decide direction: if there are many layers and few nodes per layer, use TB
    const layoutResult = computeLayout(nodeIds, edges, {
      nodeSize: NODE_SIZE,
      gapX: 100,
      gapY: 80,
      padding: 0,
      direction: "TB", // top-to-bottom for better readability
    });

    const fit = computeFitTransform(
      layoutResult.width,
      layoutResult.height,
      containerSize.w,
      containerSize.h,
      PADDING
    );

    const rNodes: RenderNode[] = nodes.map((n) => {
      const pos = layoutResult.nodes.get(n.id);
      const x = (pos?.x ?? 0) * fit.scale + fit.offsetX;
      const y = (pos?.y ?? 0) * fit.scale + fit.offsetY;
      return {
        ...n,
        x,
        y,
        isNew: newNodeSet.has(n.id),
        isActive: activeNodeId === n.id,
        colorScheme: getIconColorScheme(n.icon),
      };
    });

    const nodePosMap = new Map<string, { x: number; y: number }>();
    rNodes.forEach((n) => nodePosMap.set(n.id, { x: n.x, y: n.y }));

    const scaledNodeSize = NODE_SIZE * fit.scale;

    const rEdges: RenderEdge[] = edges
      .map((e) => {
        const from = nodePosMap.get(e.from);
        const to = nodePosMap.get(e.to);
        if (!from || !to) return null;
        const fromCX = from.x + scaledNodeSize / 2;
        const fromCY = from.y + scaledNodeSize / 2;
        const toCX = to.x + scaledNodeSize / 2;
        const toCY = to.y + scaledNodeSize / 2;

        const dx = toCX - fromCX;
        const dy = toCY - fromCY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const offset = scaledNodeSize / 2 + 8;
        const sx = fromCX + ux * offset;
        const sy = fromCY + uy * offset;
        const ex = toCX - ux * offset;
        const ey = toCY - uy * offset;

        // Curved path — perpendicular offset for organic feel
        const midX = (sx + ex) / 2;
        const midY = (sy + ey) / 2;
        const curveAmount = Math.min(24, dist * 0.12);
        const perpX = -uy * curveAmount;
        const perpY = ux * curveAmount;
        const cx = midX + perpX;
        const cy = midY + perpY;
        const pathD = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;

        const touchesActive =
          !!activeNodeId &&
          (e.from === activeNodeId || e.to === activeNodeId);

        return {
          ...e,
          pathD,
          sx,
          sy,
          ex,
          ey,
          midX,
          midY,
          isNew: newNodeSet.has(e.to),
          touchesActive,
        };
      })
      .filter((e): e is RenderEdge => e !== null);

    return {
      renderNodes: rNodes,
      renderEdges: rEdges,
      transform: { ...fit, scaledNodeSize },
    };
  }, [nodes, edges, newNodes, activeNodeId, containerSize]);

  const scaledNodeSize = transform.scaledNodeSize;

  // Animate edges drawing in + cursor + sounds
  useEffect(() => {
    if (renderEdges.length === 0) {
      const newNodesList = renderNodes.filter((n) => n.isNew);
      newNodesList.forEach((n, idx) => {
        const cx = n.x + scaledNodeSize / 2;
        const cy = n.y + scaledNodeSize / 2;
        if (soundEnabledRef.current) {
          window.setTimeout(() => popSound(660 + idx * 80), idx * 120);
        }
        const ps = particleSystemRef.current;
        if (ps) {
          window.setTimeout(() => {
            ps.emit("sparkle", cx, cy, 10);
            ps.emit("confetti", cx, cy - 8, 6);
          }, idx * 120);
        }
      });
      return;
    }

    let cancelled = false;
    const cleanup: (() => void)[] = [];

    (async () => {
      if (soundEnabledRef.current) startScribble(0.06);

      for (let i = 0; i < renderEdges.length; i++) {
        if (cancelled) {
          stopScribble();
          return;
        }
        const edge = renderEdges[i];
        const fromX = edge.sx;
        const fromY = edge.sy;
        const toX = edge.ex;
        const toY = edge.ey;
        const dx = toX - fromX;
        const dy = toY - fromY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        const dur = Math.min(900, Math.max(280, dist * 2));
        const delay = i * 160;

        setCursorPos({ x: fromX, y: fromY, visible: true, drawing: true, angle });
        const midX = edge.midX;
        const midY = edge.midY;
        window.setTimeout(() => {
          if (!cancelled) {
            setCursorPos({ x: midX, y: midY, visible: true, drawing: true, angle });
          }
        }, delay + dur * 0.5);
        window.setTimeout(() => {
          if (!cancelled) {
            setCursorPos({ x: toX, y: toY, visible: true, drawing: true, angle });
            const ps = particleSystemRef.current;
            if (ps) ps.emit("chalk", toX, toY, 4);
          }
        }, delay + dur);

        const emitInterval = window.setInterval(() => {
          if (cancelled || !particleSystemRef.current) return;
          particleSystemRef.current.emitAlongStroke(midX, midY);
        }, 60);
        window.setTimeout(() => window.clearInterval(emitInterval), delay + dur);
        cleanup.push(() => window.clearInterval(emitInterval));

        if (soundEnabledRef.current) {
          window.setTimeout(() => penScratch(80, 0.18), delay);
          window.setTimeout(() => penScratch(60, 0.12), delay + dur * 0.5);
        }

        if (edge.isNew) {
          window.setTimeout(() => {
            if (cancelled) return;
            if (soundEnabledRef.current) popSound(700);
            const ps = particleSystemRef.current;
            if (ps) {
              ps.emit("sparkle", toX, toY, 8);
              ps.emit("confetti", toX, toY - 10, 5);
            }
          }, delay + dur + 50);
        }

        await new Promise<void>((resolve) =>
          window.setTimeout(resolve, delay + dur)
        );
      }

      stopScribble();
      setCursorPos((p) => ({ ...p, drawing: false }));
      const t2 = window.setTimeout(() => {
        setCursorPos((p) => ({ ...p, visible: false }));
      }, 600);
      cleanup.push(() => window.clearTimeout(t2));
    })();

    return () => {
      cancelled = true;
      stopScribble();
      cleanup.forEach((fn) => fn());
    };
  }, [renderEdges, renderNodes, stepKey, drawVersion, scaledNodeSize]);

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

      {/* Whiteboard grid */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #E5E7EB 1px, transparent 1px), linear-gradient(to bottom, #E5E7EB 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        className="absolute inset-0 opacity-30 pointer-events-none mix-blend-multiply"
        style={{
          background:
            "radial-gradient(circle at 20% 10%, rgba(249,115,22,0.04) 0%, transparent 40%), radial-gradient(circle at 80% 90%, rgba(16,185,129,0.04) 0%, transparent 40%)",
        }}
      />

      {/* SVG layer for arrows + flow particles */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-15"
        aria-hidden
      >
        <defs>
          {/* Standard arrowhead */}
          <marker
            id="hd-arrow-v2"
            viewBox="0 0 14 14"
            refX="11"
            refY="7"
            markerWidth="10"
            markerHeight="10"
            orient="auto-start-reverse"
          >
            <path
              d="M 2 2 L 12 7 L 2 12 Z"
              fill="#0F172A"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </marker>
          {/* Active/new edge arrowhead (orange) */}
          <marker
            id="hd-arrow-active-v2"
            viewBox="0 0 14 14"
            refX="11"
            refY="7"
            markerWidth="10"
            markerHeight="10"
            orient="auto-start-reverse"
          >
            <path
              d="M 2 2 L 12 7 L 2 12 Z"
              fill="#F97316"
              stroke="#0F172A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </marker>
          {/* Flow particle gradient */}
          <radialGradient id="flow-particle-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="40%" stopColor="#FCD34D" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Render edges */}
        {renderEdges.map((edge, i) => {
          const edgeOpacity =
            activeNodeId && !edge.touchesActive ? 0.3 : 1;
          const strokeColor = edge.isNew
            ? "#F97316"
            : edge.touchesActive
            ? "#F97316"
            : "#0F172A";
          const strokeWidth = edge.isNew || edge.touchesActive ? 4 : 3;

          return (
            <g key={`edge-${edge.from}-${edge.to}-${i}`}>
              {/* Edge path — animated draw-in */}
              <motion.path
                d={edge.pathD}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                filter="url(#wb-sketchy)"
                markerEnd={
                  edge.isNew || edge.touchesActive
                    ? "url(#hd-arrow-active-v2)"
                    : "url(#hd-arrow-v2)"
                }
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: edgeOpacity }}
                transition={{
                  pathLength: { duration: 0.8, delay: i * 0.16, ease: "easeOut" },
                  opacity: { duration: 0.4, delay: i * 0.16 },
                }}
              />

              {/* Flow particle — travels along the path when edge is active */}
              {(edge.touchesActive || edge.isNew) && (
                <motion.circle
                  r="5"
                  fill="url(#flow-particle-grad)"
                  initial={{ offsetDistance: "0%" }}
                  animate={{ offsetDistance: ["0%", "100%"] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.16 + 0.5,
                  }}
                  style={{
                    offsetPath: `path("${edge.pathD}")`,
                    offsetRotate: "0deg",
                  }}
                />
              )}

              {/* Edge label */}
              {edge.label && (
                <motion.g
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: edgeOpacity, scale: 1 }}
                  transition={{
                    delay: i * 0.16 + 0.5,
                    type: "spring",
                    stiffness: 200,
                    opacity: { duration: 0.4 },
                  }}
                >
                  <rect
                    x={edge.midX - (edge.label.length * 5 + 10)}
                    y={edge.midY - 13}
                    width={edge.label.length * 10 + 20}
                    height={26}
                    rx={13}
                    fill="#FFFBEB"
                    stroke={edge.touchesActive ? "#F97316" : "#0F172A"}
                    strokeWidth={2}
                    filter="url(#wb-sketchy)"
                  />
                  <text
                    x={edge.midX}
                    y={edge.midY + 5}
                    textAnchor="middle"
                    fontFamily="var(--font-caveat), cursive"
                    fontSize="17"
                    fontWeight="700"
                    fill={edge.touchesActive ? "#F97316" : "#0F172A"}
                  >
                    {edge.label}
                  </text>
                </motion.g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Node layer — premium badge-style nodes */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {renderNodes.map((node, i) => {
          const isActive = node.isActive;
          const hasActive = !!activeNodeId;
          const dimOpacity = hasActive && !isActive ? 0.4 : 1;
          const activeScale = isActive ? 1.15 : 1;
          const cs = node.colorScheme;

          return (
            <motion.div
              key={node.id}
              className="absolute flex flex-col items-center"
              style={{
                left: node.x,
                top: node.y,
                width: scaledNodeSize,
              }}
              initial={{ scale: 0, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 14,
                delay: i * 0.1,
              }}
            >
              {/* Active-node spotlight glow */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    className="absolute rounded-full pointer-events-none"
                    style={{
                      width: scaledNodeSize + 56,
                      height: scaledNodeSize + 56,
                      top: -28,
                      left: -28,
                      background: `radial-gradient(circle, ${cs.accent}55 0%, ${cs.accent}22 40%, transparent 70%)`,
                    }}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.6, 1, 0.6] }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
              </AnimatePresence>

              {/* New-node highlight ring (one-shot) */}
              {node.isNew && (
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: scaledNodeSize + 16,
                    height: scaledNodeSize + 16,
                    top: -8,
                    left: -8,
                    background: `radial-gradient(circle, ${cs.accent}44 0%, transparent 70%)`,
                  }}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: [0.5, 1.4, 1], opacity: [0, 0.8, 0] }}
                  transition={{ duration: 1.5, delay: i * 0.1 + 0.2 }}
                />
              )}

              {/* Node badge — rounded square with accent stripe + shadow */}
              <motion.div
                className="relative rounded-2xl flex items-center justify-center overflow-hidden"
                style={{
                  width: scaledNodeSize,
                  height: scaledNodeSize,
                  background: `linear-gradient(135deg, ${cs.tint} 0%, #FFFFFF 60%)`,
                  border: isActive
                    ? `4px solid ${cs.accent}`
                    : `3px solid #0F172A`,
                  boxShadow: isActive
                    ? `0 0 0 4px ${cs.accent}33, 0 6px 0 0 ${cs.accent}, 0 12px 24px ${cs.accent}44`
                    : `0 4px 0 0 #0F172A, 0 6px 14px rgba(15,23,42,0.18)`,
                }}
                animate={{
                  opacity: dimOpacity,
                  scale: activeScale,
                  y: node.isNew && !isActive ? [0, -3, 0] : 0,
                  rotate: node.isNew && !isActive ? [0, -2, 2, 0] : 0,
                }}
                transition={
                  node.isNew && !isActive
                    ? {
                        duration: 1.8,
                        repeat: Infinity,
                        repeatDelay: 1.5,
                        delay: i * 0.1 + 0.5,
                        opacity: { duration: 0.4 },
                        scale: { duration: 0.4 },
                      }
                    : {
                        opacity: { duration: 0.4 },
                        scale: { type: "spring", stiffness: 200, damping: 15 },
                      }
                }
              >
                {/* Accent stripe — left vertical bar matching icon color */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ background: cs.accent }}
                />

                <HandDrawnIcon
                  name={node.icon as any}
                  size={scaledNodeSize - 28}
                  sketch
                  animate
                />


                {/* "You are here" pointer for active node */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap"
                      initial={{ opacity: 0, y: 8, scale: 0.5 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.5 }}
                      transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    >
                      <div
                        className="relative text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg"
                        style={{ background: cs.accent }}
                      >
                        You are here
                        <div
                          className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45"
                          style={{ background: cs.accent }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Label */}
              <motion.div
                className="mt-2 px-3 py-0.5 rounded-full border-2"
                style={{
                  fontFamily: "var(--font-caveat), cursive",
                  fontWeight: 700,
                  background: isActive ? cs.tint : "#FFFFFF",
                  borderColor: isActive ? cs.accent : "#0F172A",
                }}
                animate={{ opacity: dimOpacity }}
                transition={{ duration: 0.4 }}
                initial={{ opacity: 0, y: -6 }}
              >
                <span
                  className="text-base sm:text-lg uppercase tracking-wide"
                  style={{
                    letterSpacing: "0.05em",
                    color: isActive ? cs.dark : "#0F172A",
                  }}
                >
                  {node.label}
                </span>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty state */}
      {renderNodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Building diagram…</span>
          </div>
        </div>
      )}

      <ParticleLayer onReady={handleParticlesReady} />

      <PremiumHand
        x={cursorPos.x}
        y={cursorPos.y}
        visible={cursorPos.visible}
        drawing={cursorPos.drawing}
        angle={cursorPos.angle}
      />

      {/* Corner clips */}
      <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-orange-300/50 rounded-tl-lg pointer-events-none z-25" />
      <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-emerald-300/50 rounded-tr-lg pointer-events-none z-25" />
      <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-pink-300/50 rounded-bl-lg pointer-events-none z-25" />
      <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-300/50 rounded-br-lg pointer-events-none z-25" />
    </div>
  );
});
