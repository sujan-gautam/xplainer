import * as d3 from 'd3';

export interface FlowNode { id: string; label: string; type: 'start'|'end'|'process'|'decision'|'io'|'connector'; }
export interface FlowEdge { from: string; to: string; label?: string; condition?: 'yes'|'no'; }

export function Flowchart(container: SVGSVGElement, nodes: FlowNode[], edges: FlowEdge[], config?: any) {
  // Stub
  return {
    render: () => {},
    animateExecution: async (path: string[], speed?: number) => {},
    highlight: (nodeId: string, color?: string) => {},
    destroy: () => {}
  };
}

export function SequenceDiagram(container: SVGSVGElement, participants: string[], messages: {from: string, to: string, label: string, type?: 'sync'|'async'|'return'}[], config?: any) {
  // Stub
  return {
    render: () => {},
    animate: async (speed?: number) => {},
    destroy: () => {}
  };
}
