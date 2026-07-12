import { SceneScript } from './script-parser';

export interface SpatialLayout {
  objects: { id: string; type: string; x: number; y: number; scale: number; zIndex: number }[];
  camera: { x: number; y: number; zoom: number };
}

export class ScenePlanner {
  planLayout(scene: SceneScript, canvasWidth: number, canvasHeight: number): SpatialLayout {
    // Basic AI layout engine rule-based stub
    const layout: SpatialLayout = { objects: [], camera: { x: 0, y: 0, zoom: 1 } };
    
    // Distribute objects evenly for now
    const count = scene.objects.length;
    scene.objects.forEach((obj, i) => {
      layout.objects.push({
        id: obj,
        type: this.inferType(obj),
        x: (canvasWidth / (count + 1)) * (i + 1),
        y: canvasHeight / 2,
        scale: 1,
        zIndex: i
      });
    });

    return layout;
  }

  private inferType(objStr: string): string {
    const s = objStr.toLowerCase();
    if (s.includes('phone')) return 'device-phone';
    if (s.includes('server')) return 'device-server';
    if (s.includes('database') || s.includes('db')) return 'database';
    if (s.includes('api')) return 'api-gear';
    if (s.includes('browser')) return 'browser-window';
    return 'box';
  }
}
