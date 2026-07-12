import { ScriptParser } from './script-parser';
import { ScenePlanner } from './scene-planner';
import { AnimationPlanner } from './animation-planner';
import { Engine } from '../Engine';

export class AIOrchestrator {
  private parser = new ScriptParser();
  private scenePlanner = new ScenePlanner();
  private animPlanner = new AnimationPlanner();
  
  constructor(private engine: Engine) {}

  async ingestScript(rawText: string) {
    const script = this.parser.parse(rawText);
    
    // Convert AI script to engine timeline commands
    let globalTime = 0;
    
    for (const scene of script.scenes) {
      const layout = this.scenePlanner.planLayout(scene, this.engine.width, this.engine.height);
      const anims = this.animPlanner.planAnimations(scene, layout);
      
      // Inject layout into engine
      // (This would interface with the renderer to spawn SVG/Canvas objects)
      
      // Inject animations into engine timeline
      for (const anim of anims) {
        this.engine.timeline.addTrack(anim.targetId, [
          { time: globalTime + anim.time, value: anim.value, easing: anim.easing as any },
          { time: globalTime + anim.time + anim.duration, value: anim.value }
        ]);
      }
      
      globalTime += (scene.durationEstimate || 5.0);
    }
    
    return script;
  }
}
