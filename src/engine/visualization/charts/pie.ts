import * as d3 from 'd3';

export interface PieData {
  label: string;
  value: number;
  color?: string;
}

export interface PieChartConfig {
  data: PieData[];
  width: number;
  height: number;
  innerRadius?: number; // >0 makes it a donut chart
  colors?: string[];
  showLabels?: boolean;
  animate?: boolean;
}

export class PieChart {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private arcsGroup: d3.Selection<SVGGElement, unknown, null, undefined> | null = null;
  private arcGenerator: d3.Arc<any, d3.PieArcDatum<PieData>>;
  private pieGenerator: d3.Pie<any, PieData>;

  constructor(container: HTMLElement | SVGSVGElement, public config: PieChartConfig) {
    if (container instanceof SVGSVGElement) {
      this.svg = d3.select(container);
    } else {
      this.svg = d3.select(container).append('svg')
        .attr('width', config.width)
        .attr('height', config.height);
    }

    const radius = Math.min(config.width, config.height) / 2 - 20;
    this.arcGenerator = d3.arc<d3.PieArcDatum<PieData>>()
      .innerRadius(config.innerRadius || 0)
      .outerRadius(radius);

    this.pieGenerator = d3.pie<PieData>()
      .value(d => d.value)
      .sort(null);

    this.render();
  }

  render() {
    this.svg.selectAll('*').remove();
    
    const width = this.config.width;
    const height = this.config.height;

    this.arcsGroup = this.svg.append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const colorScale = d3.scaleOrdinal<string>()
      .domain(this.config.data.map(d => d.label))
      .range(this.config.colors || d3.schemeCategory10);

    const arcs = this.arcsGroup.selectAll('.arc')
      .data(this.pieGenerator(this.config.data))
      .enter().append('g')
      .attr('class', 'arc');

    const paths = arcs.append('path')
      .attr('d', this.arcGenerator)
      .attr('fill', d => d.data.color || colorScale(d.data.label))
      .attr('stroke', 'white')
      .style('stroke-width', '2px')
      .style('opacity', 0.8);

    if (this.config.showLabels) {
      arcs.append('text')
        .attr('transform', d => `translate(${this.arcGenerator.centroid(d)})`)
        .attr('dy', '0.35em')
        .style('text-anchor', 'middle')
        .style('font-size', '12px')
        .style('fill', '#fff')
        .text(d => d.data.label);
    }

    if (this.config.animate) {
      this.animateReveal(1000);
    }
  }

  update(data: PieData[], duration: number = 750) {
    this.config.data = data;
    this.render(); // Simple re-render, can be upgraded to transition
  }

  async animateReveal(duration: number = 1000): Promise<void> {
    if (!this.arcsGroup) return;
    
    this.arcsGroup.selectAll('path')
      .transition()
      .duration(duration)
      .attrTween('d', (d: any) => {
        const i = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return (t: number) => this.arcGenerator(i(t))!;
      });

    return new Promise(resolve => setTimeout(resolve, duration));
  }

  highlight(index: number) {
    if (!this.arcsGroup) return;
    this.arcsGroup.selectAll('.arc')
      .style('opacity', (_, i) => i === index ? 1 : 0.3)
      .selectAll('path')
      .transition().duration(200)
      .attr('transform', (_, i) => i === index ? 'scale(1.05)' : 'scale(1)');
  }

  destroy() {
    this.svg.remove();
  }
}
