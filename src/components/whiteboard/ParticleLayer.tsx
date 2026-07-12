"use client";

import { useEffect, useRef } from "react";
import { ParticleSystem } from "@/lib/explainer/particles";

interface ParticleLayerProps {
  /** Imperative API exposed by the layer so the parent can emit particles */
  onReady?: (system: ParticleSystem) => void;
}

/**
 * Full-canvas overlay that hosts the particle system.
 * Pointer-events disabled so it never blocks interaction.
 */
export function ParticleLayer({ onReady }: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const systemRef = useRef<ParticleSystem | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let system: ParticleSystem | null = null;
    try {
      system = new ParticleSystem(canvas);
      systemRef.current = system;
      system.start();
      onReady?.(system);
    } catch (err) {
      console.warn("Particle system unavailable:", err);
    }

    const handleResize = () => system?.resize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      system?.stop();
      systemRef.current = null;
    };
  }, [onReady]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
      aria-hidden
    />
  );
}
