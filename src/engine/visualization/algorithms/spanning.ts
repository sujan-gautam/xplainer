import { GraphVisualizer, AlgorithmPlayer } from './graph';

export class SpanningTreeVisualizer extends GraphVisualizer {
  prim(startId: string): AlgorithmPlayer { return this.createStubPlayer(); }
  kruskal(): AlgorithmPlayer { return this.createStubPlayer(); }
  floydWarshall(): AlgorithmPlayer { return this.createStubPlayer(); }
  topologicalSort(): AlgorithmPlayer { return this.createStubPlayer(); }
  unionFind(pairs: [string,string][]): AlgorithmPlayer { return this.createStubPlayer(); }

  private createStubPlayer(): AlgorithmPlayer {
    return {
      stepForward: () => false,
      stepBack: () => false,
      play: async () => {},
      pause: () => {},
      reset: () => {},
      step: 0,
      totalSteps: 0,
      isDone: true
    };
  }
}
