import type { Engine } from '../Engine';
import type { VisualScene, SceneObject } from '@/types/explainer';
import { Canvas2DRenderer } from '../renderer/canvas2d';
import { SVGLoader } from '../renderer/svg-loader';
import { matchSvgKind } from '@/components/whiteboard/PremiumObjectSvgs';
import { fetchIconifyIcon } from '@/lib/explainer/iconify';

const FALLBACK_ICONS: Record<string, { collection: string; icon: string; color: string }> = {
  "server": { collection: "mdi", icon: "server", color: "#D4AF37" },
  "database": { collection: "mdi", icon: "database", color: "#D4AF37" },
  "phone": { collection: "mdi", icon: "cellphone", color: "#D4AF37" },
  "computer": { collection: "mdi", icon: "computer", color: "#D4AF37" },
  "api": { collection: "mdi", icon: "api", color: "#D4AF37" },
  "robot": { collection: "mdi", icon: "robot", color: "#D4AF37" },
  "cabinet": { collection: "mdi", icon: "file-cabinet", color: "#D4AF37" },
  "document": { collection: "mdi", icon: "file-document-multiple", color: "#D4AF37" },
  "box": { collection: "mdi", icon: "cube-outline", color: "#D4AF37" }
};

export class XplainerAdapter {
  private renderTickFn: () => void;
  private objectsToRender: SceneObject[] = [];
  private imageCache: Map<string, HTMLImageElement> = new Map();

  constructor(private engine: Engine) {
    this.renderTickFn = () => this.draw();
    // Hook into the engine's tick loop
    this.engine.on('tick', this.renderTickFn);
  }

  private flowConnections: VisualScene['flowConnections'] = [];
  private spotlightId?: string;
  private targetPositions: Map<string, {x: number, y: number}> = new Map();
  private objectTargets: Map<string, string> = new Map();
  private physicsState: Map<string, {x: number, y: number, vx: number, vy: number}> = new Map();

  public async loadScene(scene: VisualScene, isPlaying: boolean, allScenes: VisualScene[], sceneIndex: number) {
    this.engine.stop();
    this.engine.timeline.clearTracks();
    this.objectsToRender = scene?.objects || [];
    this.flowConnections = scene?.flowConnections || [];
    this.spotlightId = scene.spotlightObjectId;

    // Distribute objects
    let time = 0;
    this.objectTargets.clear();
    this.physicsState.clear();
    
    (scene?.actions || []).forEach((action) => {
      this.engine.timeline.addTrack(action.subject + '_opacity', [
        { time, value: 0, easing: 'easeOut' },
        { time: time + 0.3, value: 1 }
      ]);
      this.engine.timeline.addTrack(action.subject + '_scale', [
        { time, value: 0, easing: 'spring' },
        { time: time + 0.8, value: 1 }
      ]);
      
      if (action.action === 'move' && action.target) {
        this.objectTargets.set(action.subject, action.target);
        this.engine.timeline.addTrack(action.subject + '_moveProgress', [
          { time: time, value: 0, easing: 'easeInOut' },
          { time: time + 1.2, value: 1, easing: 'easeInOut' }
        ]);
        this.engine.timeline.addTrack(action.subject + '_shrink', [
          { time: time, value: 1, easing: 'easeOut' },
          { time: time + 1.2, value: 0.35, easing: 'easeInOut' }
        ]);
      }
      time += 1.0;
    });

    if (isPlaying) {
      this.engine.play();
    } else {
      this.engine.timeline.seek(100);
    }
    
    // Animate camera to spotlight object if it exists
    if (this.spotlightId) {
      // Find the object to guess its position, or let it pan naturally
      this.engine.camera.flyTo({ x: 0, y: 0, zoom: 1.1 }, 1.5, 'spring');
    } else {
      this.engine.camera.flyTo({ x: 0, y: 0, zoom: 1 }, 1.5, 'easeInOut');
    }
    
    await this.preloadIcons();
    this.draw();
  }
  
  private async preloadIcons() {
    for (const obj of this.objectsToRender) {
      try {
        let svgString = await fetchIconifyIcon(obj.description);
        let color = undefined;
        
        // If not found, use a fallback
        if (!svgString) {
          const kind = matchSvgKind(obj.description, obj.type);
          const iconDef = FALLBACK_ICONS[kind] || FALLBACK_ICONS["box"];
          const colorParam = iconDef.color ? `?color=${encodeURIComponent(iconDef.color)}` : "";
          const resp = await fetch(`https://api.iconify.design/${iconDef.collection}/${iconDef.icon}.svg${colorParam}`);
          if (resp.ok) {
            svgString = await resp.text();
            color = iconDef.color;
          }
        }
        
        if (svgString) {
          const img = await SVGLoader.loadSvgString(obj.id, svgString, color);
          this.imageCache.set(obj.id, img);
        }
      } catch (e) {
        console.warn('Failed to load icon for', obj.id);
      }
    }
  }

  private draw() {
    const renderer = this.engine.renderer;
    if (!(renderer instanceof Canvas2DRenderer)) return;

    renderer.clear();
    const ctx = renderer.ctx;
    
    // 0. Dynamically calculate layout to respond to CSS flex/grid resizing
    this.targetPositions.clear();
    const columns: Record<'left' | 'center' | 'right', SceneObject[]> = { left: [], center: [], right: [] };
    
    this.objectsToRender.forEach(obj => {
      const pos = obj.position || 'center';
      if (pos.includes('left')) columns.left.push(obj);
      else if (pos.includes('right')) columns.right.push(obj);
      else columns.center.push(obj);
    });
    
    const paddingX = Math.min(180, renderer.width * 0.2);
    Object.entries(columns).forEach(([colName, items]) => {
      let x = renderer.width / 2;
      if (colName === 'left') x = paddingX;
      if (colName === 'right') x = renderer.width - paddingX;
      
      items.sort((a, b) => {
        const p1 = a.position || 'center';
        const p2 = b.position || 'center';
        const score = (p: string) => p.includes('top') ? -1 : p.includes('bottom') ? 1 : 0;
        return score(p1) - score(p2);
      });
      
      items.forEach((obj, index) => {
        const y = renderer.height * (index + 1) / (items.length + 1);
        this.targetPositions.set(obj.id, { x, y });
      });
    });
    
    // 1. Apply Camera Transform
    ctx.save();
    const cam = this.engine.camera.state;
    // Camera is centered on (cam.x, cam.y), so we translate the canvas to follow it
    ctx.translate(renderer.width / 2, renderer.height / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-renderer.width / 2 - cam.x, -renderer.height / 2 - cam.y);
    
    // 2. Draw Flow Connections (Underneath objects)
    this.flowConnections?.forEach(conn => {
      const fromPos = this.targetPositions.get(conn.from);
      const toPos = this.targetPositions.get(conn.to);
      if (!fromPos || !toPos) return;
      
      const fromOpacity = this.engine.timeline.getValue(conn.from + '_opacity') ?? 1;
      const toOpacity = this.engine.timeline.getValue(conn.to + '_opacity') ?? 1;
      const connOpacity = Math.min(fromOpacity, toOpacity);
      if (connOpacity <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = connOpacity * 0.6;
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -this.engine.timeline.currentTime * 20; // Animate dash
      
      ctx.beginPath();
      ctx.moveTo(fromPos.x, fromPos.y);
      
      // Calculate proper arc using normal vector to avoid squashed interpolations on vertical lines
      const dx = toPos.x - fromPos.x;
      const dy = toPos.y - fromPos.y;
      const midX = (fromPos.x + toPos.x) / 2;
      const midY = (fromPos.y + toPos.y) / 2;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      
      // Bow the curve slightly. nx, ny is the normal vector.
      const bow = 40;
      const nx = -dy / len;
      const ny = dx / len;
      const cpX = midX + nx * bow;
      const cpY = midY + ny * bow;
      
      ctx.quadraticCurveTo(cpX, cpY, toPos.x, toPos.y);
      ctx.stroke();
      
      // Draw label on connection
      if (conn.label) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = '14px "Inter", sans-serif';
        ctx.textAlign = 'center';
        
        // At t=0.5, a quadratic bezier evaluates to exactly: mid + 0.5 * normal * bow
        const lx = midX + nx * bow * 0.5;
        const ly = midY + ny * bow * 0.5;
        
        ctx.fillText(conn.label, lx, ly - 10);
      }
      ctx.restore();
    });

    // 3. Calculate ideal positions and apply physics collision engine
    const idealPositions = new Map<string, { x: number, y: number, size: number, opacity: number, count: number, img: any, baseSize: number }>();
    
    this.objectsToRender.forEach((obj) => {
      const basePos = this.targetPositions.get(obj.id) || { x: renderer.width/2, y: renderer.height/2 };
      let idealX = basePos.x;
      let idealY = basePos.y;
      
      const moveProgress = this.engine.timeline.getValue(obj.id + '_moveProgress');
      if (moveProgress !== undefined) {
        const targetId = this.objectTargets.get(obj.id);
        if (targetId) {
          const targetPos = this.targetPositions.get(targetId);
          if (targetPos) {
            // Offset the target position so it acts like a badge on the bottom right
            idealX = basePos.x + (targetPos.x + 25 - basePos.x) * moveProgress;
            idealY = basePos.y + (targetPos.y + 25 - basePos.y) * moveProgress;
          }
        }
      }
      
      idealX += (this.engine.timeline.getValue(obj.id + '_x') ?? 0);
      idealY += (this.engine.timeline.getValue(obj.id + '_y') ?? 0);
      
      const opacity = this.engine.timeline.getValue(obj.id + '_opacity') ?? 1;
      const scale = this.engine.timeline.getValue(obj.id + '_scale') ?? 1;
      const shrink = this.engine.timeline.getValue(obj.id + '_shrink') ?? 1;
      
      const maxItemsInColumn = Math.max(columns.left.length, columns.center.length, columns.right.length, 1);
      const maxAvailableHeight = renderer.height / (maxItemsInColumn + 1);
      const maxAvailableWidth = renderer.width / 4;
      const baseSize = Math.min(90, maxAvailableHeight * 0.4, maxAvailableWidth * 0.4);
      const size = baseSize * scale * shrink;
      
      let count = 1;
      const desc = (obj.description || "").toLowerCase();
      const numMap: Record<string, number> = {
        'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
      };
      
      const words = desc.split(/[\s_-]+/);
      let isJustNumber = false;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        let c = 0;
        if (numMap[w]) c = numMap[w];
        else {
          const parsedInt = parseInt(w);
          if (!isNaN(parsedInt) && parsedInt > 0 && parsedInt <= 10) c = parsedInt;
        }
        
        if (c > 0) {
          count = c;
          if (i === words.length - 1 || (words.length > i+1 && ['number', 'total', 'sum', 'count'].includes(words[i+1]))) isJustNumber = true;
          if (i > 0 && ['number', 'total', 'sum', 'count'].includes(words[i-1])) isJustNumber = true;
          break;
        }
      }
      
      if (isJustNumber) count = 1;
      count = Math.min(count, 5);
      
      idealPositions.set(obj.id, { x: idealX, y: idealY, size, opacity, count, img: this.imageCache.get(obj.id), baseSize });
      
      if (!this.physicsState.has(obj.id)) {
        this.physicsState.set(obj.id, { x: idealX, y: idealY, vx: 0, vy: 0 });
      }
    });

    // Run Physics Engine
    this.objectsToRender.forEach(obj => {
       const phys = this.physicsState.get(obj.id)!;
       const ideal = idealPositions.get(obj.id)!;
       
       phys.vx += (ideal.x - phys.x) * 0.15;
       phys.vy += (ideal.y - phys.y) * 0.15;
       
       this.objectsToRender.forEach(other => {
          if (other.id !== obj.id) {
             // Skip collision if one object is targeting the other (merging)
             if (this.objectTargets.get(obj.id) === other.id || this.objectTargets.get(other.id) === obj.id) {
               return;
             }
             
             const pOther = this.physicsState.get(other.id)!;
             const iOther = idealPositions.get(other.id)!;
             
             let distX = phys.x - pOther.x;
             let distY = phys.y - pOther.y;
             
             if (Math.abs(distX) < 0.1 && Math.abs(distY) < 0.1) {
                distX = (Math.random() - 0.5) * 2;
                distY = (Math.random() - 0.5) * 2;
             }
             
             const distSq = distX * distX + distY * distY;
             const myRadius = ideal.size * 0.5 + ((ideal.count - 1) * ideal.size * 0.75) * 0.5;
             const otherRadius = iOther.size * 0.5 + ((iOther.count - 1) * iOther.size * 0.75) * 0.5;
             const minSpace = myRadius + otherRadius + 45; // padding for labels
             
             if (distSq < minSpace * minSpace && distSq > 0) {
                const dist = Math.sqrt(distSq);
                const force = (minSpace - dist) / dist * 0.3;
                phys.vx += distX * force;
                phys.vy += distY * force;
             }
          }
       });
       
       phys.vx *= 0.65;
       phys.vy *= 0.65;
       
       phys.x += phys.vx;
       phys.y += phys.vy;
    });

    // 4. Draw Objects using phys.x and phys.y
    this.objectsToRender.forEach((obj) => {
      const ideal = idealPositions.get(obj.id)!;
      const phys = this.physicsState.get(obj.id)!;
      
      const x = phys.x;
      const y = phys.y;
      const size = ideal.size;
      const count = ideal.count;
      const img = ideal.img;
      const opacity = ideal.opacity;
      const baseSize = ideal.baseSize;
      
      ctx.save();
      ctx.globalAlpha = Math.max(0, opacity);

      if (img) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
        ctx.shadowBlur = 25;
        ctx.shadowOffsetY = 12;
        
        // Draw multiple if count > 1
        const spacing = size * 0.75; // overlap by 25%
        const totalWidth = size + (count - 1) * spacing;
        const startX = x - totalWidth / 2 + size / 2;
        
        for (let i = 0; i < count; i++) {
          ctx.drawImage(img, startX + i * spacing - size/2, y - size/2, size, size);
        }
      } else {
        renderer.drawRect(x - size/2, y - size/2, size, size, {
          fill: 'rgba(212,175,55,0.2)',
          stroke: '#D4AF37',
          strokeWidth: 4
        });
      }
      
      // Only draw text if it's not fully merged into another object
      const moveProgress = this.engine.timeline.getValue(obj.id + '_moveProgress') ?? 0;
      if (moveProgress < 0.8) {
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = `#E5E7EB`;
        // Scale font size slightly as well
        const fontSize = Math.max(12, Math.min(20, baseSize * 0.25));
        ctx.font = `bold ${fontSize}px "Caveat", cursive`;
        ctx.textAlign = 'center';
        
        // If spotlighted, highlight the label
        if (this.spotlightId === obj.id) {
          ctx.fillStyle = '#D4AF37';
        }
        // Keep label tight to the icon
        ctx.fillText(obj.id, x, y + size/2 + fontSize + 4);
      }
      
      ctx.restore();
    });
    
    // Restore Camera Transform
    ctx.restore();
  }

  public dispose() {
    this.engine.off('tick', this.renderTickFn);
  }
}
