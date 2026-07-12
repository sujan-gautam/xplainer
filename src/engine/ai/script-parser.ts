export interface NarrationScript {
  title: string;
  hook: string;
  scenes: SceneScript[];
}

export interface SceneScript {
  id: string;
  takeaway: string;
  narration: string;
  objects: string[];
  actions: string[];
  durationEstimate?: number;
}

export class ScriptParser {
  parse(rawText: string): NarrationScript {
    // Basic parser for the prompt format
    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
    const script: NarrationScript = { title: '', hook: '', scenes: [] };
    
    let currentScene: SceneScript | null = null;
    let mode = 'meta'; // meta, scene, objects, actions

    for (const line of lines) {
      if (line.toLowerCase().startsWith('title:')) {
        script.title = line.substring(6).trim();
      } else if (line.toLowerCase().startsWith('hook:')) {
        script.hook = line.substring(5).trim();
      } else if (line.toLowerCase().startsWith('scene ')) {
        if (currentScene) script.scenes.push(currentScene);
        currentScene = { id: line, takeaway: '', narration: '', objects: [], actions: [] };
        mode = 'scene';
      } else if (line.toLowerCase().startsWith('takeaway:')) {
        if (currentScene) currentScene.takeaway = line.substring(9).trim();
      } else if (line.toLowerCase().startsWith('objects:')) {
        mode = 'objects';
        if (currentScene) currentScene.objects = line.substring(8).split(',').map(s => s.trim());
      } else if (line.toLowerCase().startsWith('actions:')) {
        mode = 'actions';
      } else {
        if (mode === 'scene' && currentScene) {
          currentScene.narration += line + ' ';
        } else if (mode === 'actions' && currentScene) {
          currentScene.actions.push(line);
        }
      }
    }
    
    if (currentScene) script.scenes.push(currentScene);
    
    return script;
  }
}
