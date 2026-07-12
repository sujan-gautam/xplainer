/**
 * Layered topological layout engine for flow diagrams.
 *
 * Implements a simplified Sugiyama-style algorithm:
 * 1. Assign nodes to layers (topological rank)
 * 2. Order nodes within layers to minimize edge crossings
 * 3. Assign coordinates with proper spacing
 * 4. Center the whole layout in the container
 *
 * This produces clean, professional diagrams that match how a human
 * designer would arrange a flowchart — instead of the naive grid wrap.
 */

export interface LayoutNode {
  id: string;
  x: number;
  y: number;
  layer: number;
}

export interface LayoutResult {
  nodes: Map<string, LayoutNode>;
  width: number;
  height: number;
  layers: number;
}

export interface LayoutOptions {
  nodeSize: number;
  gapX: number; // horizontal gap between nodes in same layer
  gapY: number; // vertical gap between layers
  padding: number;
  direction: "LR" | "TB"; // left-to-right or top-to-bottom
}

/**
 * Compute the layered layout for a set of nodes and edges.
 */
export function computeLayout(
  nodeIds: string[],
  edges: { from: string; to: string }[],
  options: LayoutOptions
): LayoutResult {
  const { nodeSize, gapX, gapY, padding, direction } = options;

  if (nodeIds.length === 0) {
    return { nodes: new Map(), width: padding * 2, height: padding * 2, layers: 0 };
  }

  // --- Step 1: Assign layers via longest-path topological rank ---
  // A node's layer = longest path from any root (node with no incoming edges)
  const inDegree = new Map<string, number>();
  const outEdges = new Map<string, string[]>();
  const inEdges = new Map<string, string[]>();
  nodeIds.forEach((id) => {
    inDegree.set(id, 0);
    outEdges.set(id, []);
    inEdges.set(id, []);
  });
  edges.forEach((e) => {
    if (inDegree.has(e.from) && inDegree.has(e.to)) {
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
      outEdges.get(e.from)?.push(e.to);
      inEdges.get(e.to)?.push(e.from);
    }
  });

  // For nodes with no incoming edges, layer = 0.
  // For others, layer = max(layer of all predecessors) + 1.
  // Handle cycles gracefully by falling back to insertion order.
  const layer = new Map<string, number>();
  const queue: string[] = [];
  nodeIds.forEach((id) => {
    if ((inDegree.get(id) ?? 0) === 0) {
      layer.set(id, 0);
      queue.push(id);
    }
  });

  // If no roots (cycle), pick the first node as root
  if (queue.length === 0 && nodeIds.length > 0) {
    layer.set(nodeIds[0], 0);
    queue.push(nodeIds[0]);
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const curLayer = layer.get(cur) ?? 0;
    outEdges.get(cur)?.forEach((next) => {
      const proposed = curLayer + 1;
      if ((layer.get(next) ?? -1) < proposed) {
        layer.set(next, proposed);
      }
      // Only enqueue once all predecessors have been processed
      const remaining = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, remaining);
      if (remaining <= 0 && !queue.includes(next)) {
        queue.push(next);
      }
    });
  }

  // Any node not yet assigned (disconnected or cycle residue) → max layer + 1
  const maxLayerSoFar = Math.max(-1, ...Array.from(layer.values()));
  nodeIds.forEach((id) => {
    if (!layer.has(id)) {
      layer.set(id, maxLayerSoFar + 1);
    }
  });

  // --- Step 2: Group nodes by layer ---
  const layers = new Map<number, string[]>();
  layer.forEach((l, id) => {
    if (!layers.has(l)) layers.set(l, []);
    layers.get(l)!.push(id);
  });

  const layerCount = layers.size;

  // --- Step 3: Order nodes within each layer to minimize crossings ---
  // Simple heuristic: order by the average position of connected nodes
  // in the previous layer. For the first layer, keep insertion order.
  const orderedLayers: string[][] = [];
  const layerNums = Array.from(layers.keys()).sort((a, b) => a - b);

  layerNums.forEach((ln, idx) => {
    const nodesInLayer = layers.get(ln)!;
    if (idx === 0) {
      orderedLayers.push(nodesInLayer);
      return;
    }
    // Order by average index of predecessors in the previous layer
    const prevOrder = new Map<string, number>();
    orderedLayers[idx - 1].forEach((id, i) => prevOrder.set(id, i));

    const scored = nodesInLayer
      .map((id) => {
        const preds = inEdges.get(id) ?? [];
        const scores = preds
          .map((p) => prevOrder.get(p))
          .filter((s): s is number => s !== undefined);
        const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 999;
        return { id, score: avg };
      })
      .sort((a, b) => a.score - b.score)
      .map((s) => s.id);

    orderedLayers.push(scored);
  });

  // --- Step 4: Assign coordinates ---
  const result = new Map<string, LayoutNode>();
  const cellW = nodeSize + gapX;
  const cellH = nodeSize + gapY + 30; // extra for label

  let maxCols = 0;
  orderedLayers.forEach((nodesInLayer) => {
    maxCols = Math.max(maxCols, nodesInLayer.length);
  });

  const totalW = maxCols * cellW;
  const totalH = layerCount * cellH;

  orderedLayers.forEach((nodesInLayer, layerIdx) => {
    const layerW = nodesInLayer.length * cellW;
    const startX = (totalW - layerW) / 2; // center this layer

    nodesInLayer.forEach((id, colIdx) => {
      if (direction === "LR") {
        // Left-to-right: layers go horizontally
        result.set(id, {
          id,
          x: padding + layerIdx * cellW + (cellW - nodeSize) / 2,
          y: padding + colIdx * cellH + (cellH - nodeSize) / 2,
          layer: layerIdx,
        });
      } else {
        // Top-to-bottom: layers go vertically
        result.set(id, {
          id,
          x: padding + colIdx * cellW + (cellW - nodeSize) / 2,
          y: padding + layerIdx * cellH + (cellH - nodeSize) / 2,
          layer: layerIdx,
        });
      }
    });
  });

  const fullW = (direction === "LR" ? layerCount : maxCols) * cellW + padding * 2;
  const fullH = (direction === "LR" ? maxCols : layerCount) * cellH + padding * 2;

  return {
    nodes: result,
    width: fullW,
    height: fullH,
    layers: layerCount,
  };
}

/**
 * Compute a scale-to-fit transform so the layout fits inside a container
 * while preserving aspect ratio.
 */
export function computeFitTransform(
  layoutWidth: number,
  layoutHeight: number,
  containerWidth: number,
  containerHeight: number,
  padding: number
): { scale: number; offsetX: number; offsetY: number } {
  const availW = Math.max(containerWidth - padding * 2, 100);
  const availH = Math.max(containerHeight - padding * 2, 100);
  const scale = Math.min(availW / layoutWidth, availH / layoutHeight, 1.3);
  const scaledW = layoutWidth * scale;
  const scaledH = layoutHeight * scale;
  const offsetX = (containerWidth - scaledW) / 2;
  const offsetY = (containerHeight - scaledH) / 2;
  return { scale, offsetX, offsetY };
}
