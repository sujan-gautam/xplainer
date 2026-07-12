import * as d3 from 'd3';

export interface TreeNode {
  value: number | string;
  left?: TreeNode;
  right?: TreeNode;
  highlighted?: boolean;
  color?: string;
}

export class BinaryTreeViz {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private root: d3.HierarchyPointNode<TreeNode> | null = null;
  private g: d3.Selection<SVGGElement, unknown, null, undefined>;
  
  constructor(container: SVGSVGElement, private data: TreeNode, public config?: any) {
    this.svg = d3.select(container);
    this.g = this.svg.append('g').attr('transform', 'translate(0, 40)');
    this.render();
  }

  render() {
    const width = +this.svg.attr('width') || 800;
    const height = +this.svg.attr('height') || 600;

    const rootHierarchy = d3.hierarchy(this.data, d => {
      const children = [];
      if (d.left) children.push(d.left);
      if (d.right) children.push(d.right);
      return children.length > 0 ? children : null;
    });

    const treeLayout = d3.tree<TreeNode>().size([width, height - 100]);
    this.root = treeLayout(rootHierarchy);

    // Links
    const links = this.g.selectAll('.link')
      .data(this.root.links());

    links.enter().append('path')
      .attr('class', 'link')
      .attr('fill', 'none')
      .attr('stroke', '#ccc')
      .attr('stroke-width', 2)
      .attr('d', d3.linkVertical<any, any>()
        .x(d => d.x)
        .y(d => d.y)
      );
      
    links.attr('d', d3.linkVertical<any, any>()
        .x(d => d.x)
        .y(d => d.y)
      );

    links.exit().remove();

    // Nodes
    const nodes = this.g.selectAll('.node')
      .data(this.root.descendants());

    const nodeEnter = nodes.enter().append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    nodeEnter.append('circle')
      .attr('r', 20)
      .attr('fill', d => d.data.color || '#fff')
      .attr('stroke', d => d.data.highlighted ? '#ff0000' : 'steelblue')
      .attr('stroke-width', 3);

    nodeEnter.append('text')
      .attr('dy', 5)
      .attr('text-anchor', 'middle')
      .text(d => String(d.data.value))
      .style('font-family', 'var(--font-caveat), cursive')
      .style('font-size', '16px')
      .style('font-weight', 'bold');
      
    nodes.attr('transform', d => `translate(${d.x},${d.y})`);
    nodes.select('circle')
      .attr('fill', d => d.data.color || '#fff')
      .attr('stroke', d => d.data.highlighted ? '#ff0000' : 'steelblue');
      
    nodes.exit().remove();
  }

  async insert(value: number | string): Promise<void> {
    // animate insertion traversal
  }

  async delete(value: number | string): Promise<void> {
    // animate deletion
  }

  async search(value: number | string): Promise<boolean> {
    // animate search
    return true;
  }

  highlight(values: (number|string)[], color?: string) {
    this.g.selectAll('.node')
      .filter((d: any) => values.includes(d.data.value))
      .select('circle')
      .transition().duration(300)
      .attr('stroke', color || 'red')
      .attr('fill', '#ffebee');
  }

  update(root: TreeNode) {
    this.data = root;
    this.render();
  }

  destroy() {
    this.g.remove();
  }
}
