"use client";

import { useEffect, useRef, useState } from "react";
import type { VisualScene } from "@/types/explainer";
import { Engine } from "../../engine/Engine";
import { XplainerAdapter } from "../../engine/adapters/xplainer";
import { SketchFilters } from "./SketchFilters";

interface TeacherSceneCanvasProps {
  scene: VisualScene;
  isPlaying: boolean;
  soundEnabled?: boolean;
  allScenes?: VisualScene[];
  sceneIndex?: number;
}

export function TeacherSceneCanvas({
  scene, isPlaying, soundEnabled = true,
  allScenes = [], sceneIndex = 0,
}: TeacherSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [adapter, setAdapter] = useState<XplainerAdapter | null>(null);

  // Initialize the Vanilla JS Engine
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Create the engine orchestrator
    const eng = new Engine({
      container: containerRef.current,
      width: 800,
      height: 450, // 16:9 ratio approximately
      renderer: 'canvas2d',
      physics: true,
      fps: 60
    });
    
    // Create the adapter to bridge React props to the Engine
    const xplAdapter = new XplainerAdapter(eng);
    
    setEngine(eng);
    setAdapter(xplAdapter);

    return () => {
      eng.dispose();
    };
  }, []); // Run once on mount

  // Sync React props to the Engine
  useEffect(() => {
    if (!adapter) return;
    adapter.loadScene(scene, isPlaying, allScenes, sceneIndex);
  }, [scene, isPlaying, adapter, allScenes, sceneIndex]);

  return (
    <div
      className="relative w-full h-full rounded-2xl overflow-hidden flex justify-center items-center"
      style={{
        background: "var(--pro-surface-solid)",
        border: "1px solid var(--pro-border)",
        boxShadow: "var(--pro-shadow-lg)",
      }}
    >
      <SketchFilters />
      
      {/* ── Engine mount point ── */}
      <div 
        ref={containerRef} 
        style={{ width: '100%', height: '100%' }}
        className="engine-container"
      />
      
    </div>
  );
}
