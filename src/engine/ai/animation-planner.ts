import { SceneScript } from './script-parser';
import { SpatialLayout } from './scene-planner';

export interface AnimationKeyframe {
  targetId: string;
  property: string;
  value: any;
  time: number;
  duration: number;
  easing?: string;
}

export class AnimationPlanner {
  planAnimations(scene: SceneScript, layout: SpatialLayout): AnimationKeyframe[] {
    const keyframes: AnimationKeyframe[] = [];
    let currentTime = 0;

    for (const action of scene.actions) {
      // Very basic action parser
      // Format: "phone enter: phone appears on the left"
      // or "phone highlight: phone sends request"
      const [actorAndAction] = action.split(':');
      if (!actorAndAction) continue;
      
      const parts = actorAndAction.trim().split(' ');
      const actor = parts[0];
      const animType = parts[1] || 'enter';
      
      if (animType === 'enter') {
        keyframes.push({ targetId: actor, property: 'opacity', value: 1, time: currentTime, duration: 0.5 });
        keyframes.push({ targetId: actor, property: 'scale', value: 1, time: currentTime, duration: 0.5, easing: 'backOut' });
        currentTime += 0.5;
      } else if (animType === 'fade_in') {
        keyframes.push({ targetId: actor, property: 'opacity', value: 1, time: currentTime, duration: 1.0 });
        currentTime += 1.0;
      } else if (animType === 'highlight') {
        keyframes.push({ targetId: actor, property: 'scale', value: 1.2, time: currentTime, duration: 0.2 });
        keyframes.push({ targetId: actor, property: 'scale', value: 1.0, time: currentTime + 0.3, duration: 0.2 });
        currentTime += 0.5;
      }
    }

    return keyframes;
  }
}
