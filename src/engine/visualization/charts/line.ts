import * as d3 from 'd3';

export interface LineChartConfig {
  data: { x: number | string; y: number }[];
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
  showArea?: boolean;
  showDots?: boolean;
  showGrid?: boolean;
  showAxes?: boolean;
  animate?: boolean;
  duration?: number;
  label?: string;
}

export class LineChart {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private path: d3.Selection<SVGPathElement, unknown, null, undefined> | null = null;
  private areaPath: d3.Selection<SVGPathElement, unknown, null, undefined> | null = null;

  constructor(container: HTMLElement | SVGSVGElement, public config: LineChartConfig) {
    if (container instanceof SVGSVGElement) {
      this.svg = d3.select(container);
    } else {
      this.svg = d3.select(container).append('svg')
        .attr('width', config.width)
        .attr('height', config.height);
    }
    this.render();
  }

  render() {
    this.svg.selectAll('*').remove();
    
    const margin = { top: 20, right: 20, bottom: 30, left: 40 };
    const width = this.config.width - margin.left - margin.right;
    const height = this.config.height - margin.top - margin.bottom;

    const g = this.svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Setup Scales
    const x = d3.scalePoint()
      .domain(this.config.data.map(d => String(d.x)))
      .range([0, width]);

    const y = d3.scaleLinear()
      .domain([0, d3.max(this.config.data, d => d.y) || 0])
      .range([height, 0]);

    // Axes
    if (this.config.showAxes !== false) {
      g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x));

      g.append('g')
        .call(d3.axisLeft(y));
    }

    // Grid
    if (this.config.showGrid) {
      g.append('g')
        .attr('class', 'grid')
        .call(d3.axisLeft(y).tickSize(-width).tickFormat(() => ''))
        .style('stroke', '#e0e0e0')
        .style('stroke-dasharray', '3,3')
        .style('opacity', 0.5);
    }

    // Line generator
    const line = d3.line<{ x: number | string; y: number }>()
      .x(d => x(String(d.x))!)
      .y(d => y(d.y))
      .curve(d3.curveMonotoneX);

    // Area
    if (this.config.showArea) {
      const area = d3.area<{ x: number | string; y: number }>()
        .x(d => x(String(d.x))!)
        .y0(height)
        .y1(d => y(d.y))
        .curve(d3.curveMonotoneX);

      this.areaPath = g.append('path')
        .datum(this.config.data)
        .attr('fill', this.config.color || 'steelblue')
        .attr('fill-opacity', 0.3)
        .attr('d', area);
    }

    // Draw Line
    this.path = g.append('path')
      .datum(this.config.data)
      .attr('fill', 'none')
      .attr('stroke', this.config.color || 'steelblue')
      .attr('stroke-width', this.config.strokeWidth || 2)
      .attr('d', line);

    // Dots
    if (this.config.showDots) {
      g.selectAll('.dot')
        .data(this.config.data)
        .enter().append('circle')
        .attr('class', 'dot')
        .attr('cx', d => x(String(d.x))!)
        .attr('cy', d => y(d.y))
        .attr('r', 4)
        .attr('fill', this.config.color || 'steelblue');
    }

    if (this.config.animate) {
      this.animateDraw(this.config.duration);
    }
  }

  update(data: LineChartConfig['data'], duration: number = 750) {
    this.config.data = data;
    this.render(); // Simple re-render for now
  }

  async animateDraw(duration: number = 1000): Promise<void> {
    if (!this.path) return;
    const totalLength = (this.path.node() as SVGPathElement).getTotalLength();

    this.path
      .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
      .attr('stroke-dashoffset', totalLength)
      .transition()
      .duration(duration)
      .ease(d3.easeLinear)
      .attr('stroke-dashoffset', 0);
      
    if (this.areaPath) {
       this.areaPath
         .style('opacity', 0)
         .transition()
         .delay(duration * 0.5)
         .duration(duration * 0.5)
         .style('opacity', 1);
    }

    return new Promise(resolve => setTimeout(resolve, duration));
  }

  destroy() {
    this.svg.remove();
  }
}
