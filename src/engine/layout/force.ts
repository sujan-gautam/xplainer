import * as d3 from 'd3';

export interface ForceNode extends d3.SimulationNodeDatum {
  id: string;
  group?: number;
  radius?: number;
}

export interface ForceEdge extends d3.SimulationLinkDatum<ForceNode> {
  value?: number;
}

export class ForceLayout {
  private simulation: d3.Simulation<ForceNode, ForceEdge>;
  
  constructor(
    public nodes: ForceNode[], 
    public edges: ForceEdge[], 
    public width: number, 
    public height: number
  ) {
    this.simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(edges).id((d: any) => d.id).distance(50))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.radius || 10));
  }
  
  onTick(fn: () => void) {
    this.simulation.on('tick', fn);
  }
  
  stop() {
    this.simulation.stop();
  }
  
  restart() {
    this.simulation.alpha(1).restart();
  }
}
