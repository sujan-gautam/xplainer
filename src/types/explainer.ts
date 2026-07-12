// Shared types for the whiteboard explainer — VISUAL STORYBOARD EDITION

import type { SceneType } from "@/components/whiteboard/SceneLibrary";

/** Reading level controls the complexity of narration vocabulary. */
export type ReadingLevel = "simple" | "standard" | "detailed";

/**
 * A single object/character/element that appears in the animated scene.
 * The visualization engine uses this to know WHAT to render.
 */
export interface SceneObject {
  /** Unique ID, e.g. "child", "apple1", "envelope", "mailTruck" */
  id: string;
  /** What kind of object: person, object, environment, label, arrow, counter */
  type: "person" | "object" | "environment" | "label" | "arrow" | "counter" | "transformation";
  /** Human description: "a young child", "a red apple", "a white envelope" */
  description: string;
  /** Where it appears: a named region like "center", "left", "right", "top", "bottom" */
  position: "center" | "left" | "right" | "top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

/**
 * A movement or change that happens during the scene.
 * The visualization engine uses this to know HOW things animate.
 */
export interface SceneAction {
  /** What moves: the object ID, or "camera", or "all" */
  subject: string;
  /** The type of movement/change — continuous animation verbs */
  action:
    | "enter"      // object fades/slides in (for NEW objects only)
    | "move"       // object moves to a new position
    | "draw"       // object is drawn on screen (path animation)
    | "fade_in"    // object slowly appears
    | "fade_out"   // object slowly disappears
    | "highlight"  // object glows/pulses to draw attention
    | "morph"      // object transforms into something else
    | "remove";    // object is removed from scene
  /** Where the action happens / target position */
  target?: string;
  /** Short description of the visual change */
  description: string;
}

/**
 * A simple directional connection between two objects, used to render
 * the mini flow diagram inside a scene.
 */
export interface FlowConnection {
  /** Source object ID */
  from: string;
  /** Target object ID */
  to: string;
  /** Optional short label on the arrow (max 12 chars) */
  label?: string;
}

/**
 * A single scene in the storyboard. This is the core unit the visualization
 * engine consumes. Every field is designed to give the engine enough info
 * to render a premium animated scene without guessing.
 */
export interface VisualScene {
  /** 1-indexed scene number */
  id: number;
  /** Short scene label (2-4 words), e.g. "The Mail Journey" */
  caption: string;
  /**
   * The spoken narration — ONE or TWO short sentences, teacher-style.
   * Warm and conversational, like a good teacher explaining to students.
   * Example: "Let's see how a request travels from your browser to the server."
   */
  narration: string;
  /** One-line plain-English takeaway of what this scene teaches */
  takeaway: string;
  /** The real-world scene illustration type that best matches this scene */
  sceneType: SceneType;
  /** The concrete objects/characters/elements that appear in this scene */
  objects: SceneObject[];
  /** The movements/changes that happen during this scene, in order */
  actions: SceneAction[];
  /** What changes from the previous scene — helps the engine transition smoothly */
  transitionFromPrevious?: string;
  /** Key terms introduced — shown as floating callout labels */
  keyTerms?: string[];
  /**
   * Teacher analogy — a relatable everyday comparison for the main idea.
   * Example: "Think of a server like a restaurant kitchen — it processes orders."
   * Shown as a warm callout card on screen while narration plays.
   */
  analogy?: string;
  /**
   * Ordered list of object IDs specifying the DRAW sequence.
   * The hand cursor draws objects one at a time in this order.
   * If omitted, falls back to the objects array order.
   */
  drawOrder?: string[];
  /**
   * Simple connections between objects — used to render the mini flow
   * diagram panel showing how objects relate in this scene.
   */
  flowConnections?: FlowConnection[];
  /**
   * Which object ID should receive the camera spotlight in this scene.
   * A dark overlay dims everything else; this object glows brightly.
   */
  spotlightObjectId?: string;
}

export interface ExplainerPayload {
  /** Title of the explainer */
  title: string;
  /** One-sentence summary */
  summary: string;
  /** Ordered list of visual scenes (6–8 recommended) */
  scenes: VisualScene[];
}

export interface ExplainApiResponse {
  ok: true;
  data: ExplainerPayload;
}

export interface ExplainApiError {
  ok: false;
  error: string;
  detail?: string;
}

/** State machine for the explainer UI */
export type ExplainerPhase =
  | "idle"
  | "loading"
  | "ready"
  | "playing"
  | "paused"
  | "ended"
  | "error";

/** Granular loading stage shown to the user while the LLM is working */
export type LoadingStage =
  | "queued"
  | "analyzing-topic"
  | "writing-script"
  | "designing-diagram"
  | "validating"
  | "done";

// ─── Legacy types (HandDrawnCanvas / MermaidCanvas flow diagram support) ───

export interface FlowNode {
  id: string;
  label: string;
  icon: string;
  description?: string;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}
