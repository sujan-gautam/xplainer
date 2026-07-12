import * as d3 from 'd3';

export interface BarData {
  label: string;
  value: number;
  color?: string;
}

export interface BarChartConfig {
  data: BarData[];
  width: number;
  height: number;
  color?: string;
  showAxes?: boolean;
  showGrid?: boolean;
  orientation?: 'vertical' | 'horizontal';
  padding?: number;
  animate?: boolean;
}

export class BarChart {
  private svg: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private barsGroup: d3.Selection<SVGGElement, unknown, null, undefined> | null = null;

  constructor(container: HTMLElement | SVGSVGElement, public config: BarChartConfig) {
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
    
    const margin = { top: 20, right: 20, bottom: 40, left: 50 };
    const width = this.config.width - margin.left - margin.right;
    const height = this.config.height - margin.top - margin.bottom;
    const isHoriz = this.config.orientation === 'horizontal';

    const g = this.svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);
      
    this.barsGroup = g.append('g').attr('class', 'bars');

    const x = isHoriz 
      ? d3.scaleLinear().domain([0, d3.max(this.config.data, d => d.value) || 0]).range([0, width])
      : d3.scaleBand().domain(this.config.data.map(d => d.label)).range([0, width]).padding(this.config.padding || 0.1);

    const y = isHoriz
      ? d3.scaleBand().domain(this.config.data.map(d => d.label)).range([0, height]).padding(this.config.padding || 0.1)
      : d3.scaleLinear().domain([0, d3.max(this.config.data, d => d.value) || 0]).range([height, 0]);

    if (this.config.showAxes !== false) {
      g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(isHoriz ? d3.axisBottom(x as d3.ScaleLinear<number, number>) : d3.axisBottom(x as d3.ScaleBand<string>))
        .selectAll("text")  
          .style("text-anchor", isHoriz ? "middle" : "end")
          .attr("dx", isHoriz ? "0em" : "-.8em")
          .attr("dy", isHoriz ? "0.15em" : ".15em")
          .attr("transform", isHoriz ? "" : "rotate(-45)");

      g.append('g')
        .call(isHoriz ? d3.axisLeft(y as d3.ScaleBand<string>) : d3.axisLeft(y as d3.ScaleLinear<number, number>));
    }
    
    if (this.config.showGrid) {
        g.append('g')
          .attr('class', 'grid')
          .call(isHoriz 
                ? d3.axisBottom(x as d3.ScaleLinear<number, number>).tickSize(height).tickFormat(() => '') 
                : d3.axisLeft(y as d3.ScaleLinear<number, number>).tickSize(-width).tickFormat(() => ''))
          .style('stroke', '#e0e0e0')
          .style('stroke-dasharray', '3,3')
          .style('opacity', 0.5);
    }

    const bars = this.barsGroup.selectAll('.bar')
      .data(this.config.data)
      .enter().append('rect')
      .attr('class', 'bar')
      .attr('fill', d => d.color || this.config.color || 'steelblue');

    if (isHoriz) {
      bars
        .attr('x', 0)
        .attr('y', d => (y as d3.ScaleBand<string>)(d.label)!)
        .attr('width', d => (x as d3.ScaleLinear<number, number>)(d.value))
        .attr('height', (y as d3.ScaleBand<string>).bandwidth());
    } else {
      bars
        .attr('x', d => (x as d3.ScaleBand<string>)(d.label)!)
        .attr('y', d => (y as d3.ScaleLinear<number, number>)(d.value))
        .attr('width', (x as d3.ScaleBand<string>).bandwidth())
        .attr('height', d => height - (y as d3.ScaleLinear<number, number>)(d.value));
    }

    if (this.config.animate) {
       this.animateGrow(100);
    }
  }

  update(data: BarData[], duration: number = 750) {
     this.config.data = data;
     this.render();
  }

  async animateGrow(stagger: number = 50): Promise<void> {
    if (!this.barsGroup) return;
    const isHoriz = this.config.orientation === 'horizontal';
    const margin = { top: 20, right: 20, bottom: 40, left: 50 };
    const height = this.config.height - margin.top - margin.bottom;

    if (isHoriz) {
       this.barsGroup.selectAll('rect')
         .attr('width', 0)
         .transition()
         .duration(800)
         .delay((_, i) => i * stagger)
         .ease(d3.easeCubicOut)
         .attr('width', (d: any) => d3.scaleLinear().domain([0, d3.max(this.config.data, d => d.value) || 0]).range([0, this.config.width - margin.left - margin.right])(d.value));
    } else {
       this.barsGroup.selectAll('rect')
         .attr('y', height)
         .attr('height', 0)
         .transition()
         .duration(800)
         .delay((_, i) => i * stagger)
         .ease(d3.easeCubicOut)
         .attr('y', (d: any) => d3.scaleLinear().domain([0, d3.max(this.config.data, d => d.value) || 0]).range([height, 0])(d.value))
         .attr('height', (d: any) => height - d3.scaleLinear().domain([0, d3.max(this.config.data, d => d.value) || 0]).range([height, 0])(d.value));
    }
    
    return new Promise(resolve => setTimeout(resolve, 800 + this.config.data.length * stagger));
  }

  async race(frames: BarData[][], interval: number = 1000): Promise<void> {
     // implementation for race chart
  }

  destroy() {
    this.svg.remove();
  }
}
