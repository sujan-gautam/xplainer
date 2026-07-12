import * as d3 from 'd3';

export interface TreemapData {
  name: string;
  value?: number;
  children?: TreemapData[];
}

export class TreemapLayout {
  static compute(data: TreemapData, width: number, height: number): d3.HierarchyRectangularNode<TreemapData> {
    const root = d3.hierarchy(data)
      .sum(d => d.value || 0)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    d3.treemap<TreemapData>()
      .size([width, height])
      .padding(4)
      (root);
      
    return root;
  }
}
