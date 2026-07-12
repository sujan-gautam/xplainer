export interface FlexNode {
  id: string;
  width: number;
  height: number;
  x?: number;
  y?: number;
  flexGrow?: number;
  margin?: { top: number, right: number, bottom: number, left: number };
}

export interface FlexContainer {
  x: number;
  y: number;
  width: number;
  height: number;
  direction: 'row' | 'column';
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around';
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch';
  gap?: number;
}

export class FlexLayout {
  static compute(container: FlexContainer, nodes: FlexNode[]): void {
    if (nodes.length === 0) return;
    
    const isRow = container.direction === 'row';
    const gap = container.gap || 0;
    
    // Simple layout calculation
    let totalFixedSize = gap * (nodes.length - 1);
    let totalFlexGrow = 0;
    
    for (const node of nodes) {
      totalFixedSize += isRow ? node.width : node.height;
      if (node.flexGrow) totalFlexGrow += node.flexGrow;
    }
    
    const containerSize = isRow ? container.width : container.height;
    const remainingSpace = Math.max(0, containerSize - totalFixedSize);
    
    let currentPos = isRow ? container.x : container.y;
    
    for (const node of nodes) {
      let size = isRow ? node.width : node.height;
      if (node.flexGrow && totalFlexGrow > 0) {
        size += (node.flexGrow / totalFlexGrow) * remainingSpace;
      }
      
      if (isRow) {
        node.x = currentPos;
        node.y = container.y + (container.height - node.height) / 2; // Default align center
        node.width = size;
      } else {
        node.x = container.x + (container.width - node.width) / 2;
        node.y = currentPos;
        node.height = size;
      }
      
      currentPos += size + gap;
    }
  }
}
