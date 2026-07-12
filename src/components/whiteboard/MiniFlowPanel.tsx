"use client";

import { motion } from "framer-motion";
import type { FlowConnection } from "@/types/explainer";

interface MiniFlowPanelProps {
  connections: FlowConnection[];
  objectLabels: Record<string, string>; // id → display label
  visible: boolean;
}

/**
 * A compact flow diagram that lives in the bottom-right corner of the scene.
 * Shows the key object relationships as animated arrows — like the teacher
 * drawing a quick "box-and-arrow" diagram while explaining.
 */
export function MiniFlowPanel({ connections, objectLabels, visible }: MiniFlowPanelProps) {
  if (!visible || connections.length === 0) return null;

  // Deduplicate nodes
  const nodeIds = Array.from(
    new Set(connections.flatMap((c) => [c.from, c.to]))
  ).slice(0, 4); // max 4 nodes for readability

  // Simple linear layout: nodes spaced horizontally
  const nodeWidth = 52;
  const nodeHeight = 28;
  const hGap = 60;
  const totalW = nodeIds.length * nodeWidth + (nodeIds.length - 1) * hGap + 24;
  const totalH = nodeHeight + 40;

  const nodeX = (idx: number) => 12 + idx * (nodeWidth + hGap);
  const nodeY = 8;
  const nodeCX = (idx: number) => nodeX(idx) + nodeWidth / 2;
  const nodeCY = (idx: number) => nodeY + nodeHeight / 2;

  const nodeIndex = (id: string) => nodeIds.indexOf(id);

  return (
    <motion.div
      className="absolute bottom-16 right-3 z-30 rounded-xl overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.92)",
        border: "1.5px solid #E5E7EB",
        boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
        backdropFilter: "blur(8px)",
      }}
      initial={{ opacity: 0, scale: 0.85, y: 10 }}
      animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.85, y: visible ? 0 : 10 }}
      transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.5 }}
    >
      <div className="px-2 pt-1.5 pb-0.5">
        <span
          className="text-[9px] font-bold uppercase tracking-widest block mb-1"
          style={{ color: "#9CA3AF", letterSpacing: "0.12em" }}
        >
          Connections
        </span>
      </div>

      <svg
        width={totalW}
        height={totalH}
        viewBox={`0 0 ${totalW} ${totalH}`}
        style={{ display: "block" }}
      >
        <defs>
          <marker
            id="mini-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1 L 7 4 L 1 7 Z" fill="#6B7280" />
          </marker>
          <marker
            id="mini-arrow-active"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1 L 7 4 L 1 7 Z" fill="#10B981" />
          </marker>
        </defs>

        {/* Node boxes */}
        {nodeIds.map((id, i) => (
          <motion.g
            key={id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i + 0.55, type: "spring", stiffness: 300, damping: 20 }}
          >
            <rect
              x={nodeX(i)}
              y={nodeY}
              width={nodeWidth}
              height={nodeHeight}
              rx={6}
              fill="#F9FAFB"
              stroke="#E5E7EB"
              strokeWidth="1.5"
            />
            <text
              x={nodeCX(i)}
              y={nodeCY(i) + 4}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#374151"
              fontFamily="var(--font-caveat), cursive"
            >
              {(objectLabels[id] ?? id).slice(0, 8)}
            </text>
          </motion.g>
        ))}


        {/* Arrows */}
        {connections.slice(0, 3).map((conn, i) => {
          const fromIdx = nodeIndex(conn.from);
          const toIdx = nodeIndex(conn.to);
          if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return null;
          const x1 = fromIdx < toIdx ? nodeX(fromIdx) + nodeWidth : nodeX(fromIdx);
          const x2 = fromIdx < toIdx ? nodeX(toIdx) : nodeX(toIdx) + nodeWidth;
          const y1 = nodeCY(fromIdx);
          const y2 = nodeCY(toIdx);
          const midX = (x1 + x2) / 2;
          const midY = y1 - 6;
          const path = `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;
          const labelX = midX;
          const labelY = midY - 4;

          return (
            <motion.g key={`conn-${i}`}>
              <motion.path
                d={path}
                stroke="#10B981"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                markerEnd="url(#mini-arrow-active)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.9 }}
                transition={{ duration: 0.6, delay: 0.7 + i * 0.15, ease: "easeOut" }}
              />
              {conn.label && (
                <motion.text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#6B7280"
                  fontFamily="var(--font-caveat), cursive"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 + i * 0.15 }}
                >
                  {conn.label}
                </motion.text>
              )}
            </motion.g>
          );
        })}
      </svg>
    </motion.div>
  );
}
