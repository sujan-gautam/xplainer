import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ZAI from "z-ai-web-dev-sdk";
import type {
  ExplainerPayload,
  ExplainApiError,
  SceneObject,
  SceneAction,
  VisualScene,
  ReadingLevel,
  FlowConnection,
} from "@/types/explainer";
import type { SceneType } from "@/components/whiteboard/SceneLibrary";


export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Build the system prompt. Enforces SIMPLE, STRUCTURED, TEACHABLE scenes
 * designed for the Cinematic Visualization Engine v3.
 */
function buildSystemPrompt(level: ReadingLevel): string {
  const levelGuidance: Record<ReadingLevel, string> = {
    simple:
      "READING LEVEL: SIMPLE. Write for a curious 10-year-old. Use very short sentences (max 14 words). No jargon. Narration max 120 chars.",
    standard:
      "READING LEVEL: STANDARD. Write for a general audience. Clear, short sentences (max 18 words). Define any new term briefly. Narration max 160 chars.",
    detailed:
      "READING LEVEL: DETAILED. Write for a technically-curious adult. You may use precise terms but define them briefly. Sentences max 22 words. Narration max 200 chars.",
  };

  return `You are a storyboard director creating a CONTINUOUS educational animation for a cinematic whiteboard engine.

YOUR JOB: Produce a 5–7 scene storyboard where objects persist, positions are stable, and every action drives a camera movement or data animation.

${levelGuidance[level]}

══════════════════════════════════════════════════════
 CINEMATIC ENGINE — HOW IT WORKS (follow this to get great visuals)
══════════════════════════════════════════════════════

The visualization engine has a CINEMATIC CAMERA + SPOTLIGHT:
1. SINGLE FOCUS: When an action has no "target", camera ZOOMS IN (1.35×) on that object and a spotlight dims everything else.
2. TWO-OBJECT PAN: When an action has a "target" field, camera PANS to frame both objects (1.12× wide shot).
3. DATA PACKETS: Every flowConnection entry spawns a glowing animated dot traveling the path in real time.
4. SPRING PHYSICS: All camera moves use spring physics for a buttery feel.

TO TRIGGER CINEMATIC PAN SHOTS → always add "target" on highlight/move:
  ✅ {"subject": "client", "action": "highlight", "target": "server", "description": "client sends a request"}
  ❌ {"subject": "client", "action": "highlight", "description": "client does something"}

TO GET ANIMATED DATA PACKETS → always include flowConnections:
  ✅ "flowConnections": [{"from": "client", "to": "server", "label": "HTTP request"}]
  ❌ creating objects with type "arrow" — FORBIDDEN, engine ignores them

══════════════════════════════════════════════════════
 THE 9-SLOT SPATIAL GRID
══════════════════════════════════════════════════════

  [top-left] ────── [top] ────── [top-right]
       │                              │
    [left] ─────── [center] ─────── [right]
       │                              │
  [bottom-left] ─ [bottom] ─ [bottom-right]

- LEFT: sources (user, browser, client, input, sender)
- RIGHT: destinations (server, database, output, receiver)
- CENTER: intermediaries (API, processor, transformer)
- TOP: environmental context, ambient elements
- BOTTOM: results, outputs, ground-level elements
- Place objects FAR APART for dramatic pan shots

STRICT RULES:
1. Each scene explains ONE idea only.
2. Narration: 1–2 short sentences, present tense.
3. REUSE existing objects across scenes — same id, same position.
4. Only add actions for things that CHANGE.
5. Use ONLY: enter, move, draw, fade_in, fade_out, highlight, morph, remove
6. Object descriptions: 2–5 plain words. Concrete nouns only.
7. 3–6 objects per scene.
8. ALWAYS include flowConnections (1–3) for scenes with data/energy flow.
9. ALWAYS set spotlightObjectId to the scene's most important object.
10. NEVER create type "arrow", "line", or "ray" objects — use flowConnections instead.
11. ALWAYS add "target" field on highlight/move actions that involve two objects.

OUTPUT FORMAT — return ONLY valid JSON, no markdown fences:

{
  "title": "Short title (max 50 chars)",
  "summary": "One-sentence summary (max 120 chars)",
  "scenes": [
    {
      "id": 1,
      "caption": "2-4 word title",
      "narration": "1-2 short sentences. Present tense. Plain.",
      "takeaway": "One clear lesson (max 60 chars)",
      "sceneType": "computer-screen",
      "spotlightObjectId": "api",
      "analogy": "Think of an API like a waiter — it takes your order and brings back food.",
      "keyTerms": ["API", "request"],
      "objects": [
        {"id": "user",   "type": "person", "description": "a web user",       "position": "left"},
        {"id": "app",    "type": "object", "description": "a web application", "position": "center"},
        {"id": "api",    "type": "object", "description": "an API endpoint",   "position": "right"},
        {"id": "server", "type": "object", "description": "a backend server",  "position": "top-right"}
      ],
      "actions": [
        {"subject": "user",   "action": "enter",     "description": "user appears on the left"},
        {"subject": "app",    "action": "fade_in",   "description": "app appears in center"},
        {"subject": "api",    "action": "fade_in",   "description": "API appears on the right"},
        {"subject": "server", "action": "fade_in",   "description": "server appears top right"},
        {"subject": "user",   "action": "highlight", "target": "app",    "description": "user opens the app"},
        {"subject": "app",    "action": "highlight", "target": "api",    "description": "app calls the API"},
        {"subject": "api",    "action": "highlight", "target": "server", "description": "API forwards to server"}
      ],
      "flowConnections": [
        {"from": "user",   "to": "app",    "label": "opens"},
        {"from": "app",    "to": "api",    "label": "calls"},
        {"from": "api",    "to": "server", "label": "requests"}
      ]
    }
  ]
}

SCENE TYPES — pick best match:
- "kitchen": sequential processing (CPU, pipelines, queues)
- "library": storage/retrieval (databases, file systems)
- "post-office": routing (networking, packets, DNS)
- "office-desk": working memory vs storage (RAM vs disk)
- "garden": natural processes (photosynthesis, biology)
- "computer-screen": software concepts (programming, browsers, APIs)
- "network-cables": connectivity (internet, services)
- "default-flow": fallback

ANALOGY RULES:
- "Think of X like Y — it does Z" format. Concrete and vivid.
- One per scene, freshly relevant to THAT scene's concept.

FLOW CONNECTIONS (always include):
- 1–3 directed connections per scene for data/energy/information flow
- label: max 12 chars
- Only connect objects visible in this scene

LEARNING FLOW:
- Scene 1: Introduce ALL main objects. Position far apart. All enter/fade_in.
- Scenes 2-N: Build step by step. REUSE same ids and positions.
- Last scene: The satisfying payoff — show the final outcome.

Return ONLY the JSON. No prose, no markdown fences.`;
}

interface RawFlowConnection {
  from?: string;
  to?: string;
  label?: string;
}
interface RawSceneObject {
  id?: string;
  type?: string;
  description?: string;
  position?: string;
}
interface RawSceneAction {
  subject?: string;
  action?: string;
  target?: string;
  description?: string;
}
interface RawScene {
  id?: number;
  caption?: string;
  narration?: string;
  takeaway?: string;
  sceneType?: string;
  objects?: RawSceneObject[];
  actions?: RawSceneAction[];
  transitionFromPrevious?: string;
  keyTerms?: string[];
  analogy?: string;
  drawOrder?: string[];
  flowConnections?: RawFlowConnection[];
  spotlightObjectId?: string;
}
interface RawPayload {
  title?: string;
  summary?: string;
  scenes?: RawScene[];
}

const VALID_SCENE_TYPES = new Set<SceneType>([
  "kitchen","library","post-office","office-desk","garden",
  "computer-screen","network-cables","default-flow",
  "classroom","factory","city-street","hospital","bank",
  "ocean","mountain","space","warehouse","restaurant",
  "train-station","power-plant","farm","castle","laboratory",
]);

const VALID_OBJECT_TYPES = new Set([
  "person","object","environment","label","arrow","counter",
]);

const VALID_ACTION_TYPES = new Set([
  "enter","move","draw","fade_in","fade_out","highlight","morph","remove",
]);

const VALID_POSITIONS = new Set([
  "center","left","right","top","bottom",
  "top-left","top-right","bottom-left","bottom-right",
]);

function extractJson(text: string): unknown {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return JSON.parse(cleaned);
}

function sanitizeObject(raw: RawSceneObject, fallbackId: string): SceneObject | null {
  if (!raw) return null;
  const id = (raw.id ?? fallbackId).toString().trim();
  const type = (raw.type ?? "object").toString().trim();
  const position = (raw.position ?? "center").toString().trim();
  return {
    id,
    type: (VALID_OBJECT_TYPES.has(type) ? type : "object") as SceneObject["type"],
    description: (raw.description ?? id).toString().trim().slice(0, 120),
    position: (VALID_POSITIONS.has(position) ? position : "center") as SceneObject["position"],
  };
}

function sanitizeAction(raw: RawSceneAction): SceneAction | null {
  if (!raw) return null;
  const subject = (raw.subject ?? "").toString().trim();
  const action = (raw.action ?? "enter").toString().trim();
  if (!subject) return null;
  return {
    subject,
    action: (VALID_ACTION_TYPES.has(action) ? action : "enter") as SceneAction["action"],
    target: raw.target ? raw.target.toString().trim() : undefined,
    description: (raw.description ?? "").toString().trim().slice(0, 140),
  };
}

function sanitizeFlowConnection(raw: RawFlowConnection): FlowConnection | null {
  if (!raw) return null;
  const from = (raw.from ?? "").toString().trim();
  const to = (raw.to ?? "").toString().trim();
  if (!from || !to) return null;
  return {
    from,
    to,
    label: raw.label ? raw.label.toString().trim().slice(0, 20) : undefined,
  };
}

function sanitizePayload(raw: RawPayload, topic: string): ExplainerPayload {
  const allObjects = new Map<string, SceneObject>();

  const scenes = Array.isArray(raw.scenes)
    ? raw.scenes
        .map((s, idx): VisualScene | null => {
          if (!s) return null;
          const narration = (s.narration ?? "").trim();
          const caption = (s.caption ?? `Scene ${idx + 1}`).trim();
          if (!narration) return null;

          const currentObjects = Array.isArray(s.objects)
            ? s.objects
                .map((o, i) => sanitizeObject(o, `obj${idx}_${i}`))
                .filter((o): o is SceneObject => o !== null)
            : [];
          
          // Merge new objects into the persistent state
          currentObjects.forEach(o => allObjects.set(o.id, o));

          const actions = Array.isArray(s.actions)
            ? s.actions
                .map((a) => sanitizeAction(a))
                .filter((a): a is SceneAction => a !== null)
            : [];

          // Auto-vivify any subjects mentioned in actions that we don't have objects for
          actions.forEach((a) => {
            if (!allObjects.has(a.subject) && a.subject !== "camera" && a.subject !== "all") {
              allObjects.set(a.subject, {
                id: a.subject,
                type: "object",
                description: a.subject,
                position: "center",
              });
            }
          });

          // The objects array for THIS scene contains all currently known objects
          const objectsForScene = Array.from(allObjects.values());

          // Process 'remove' actions so they are gone in the NEXT scene
          actions.forEach(a => {
            if (a.action === "remove") {
              allObjects.delete(a.subject);
            }
          });

          const flowConnections = Array.isArray(s.flowConnections)
            ? s.flowConnections
                .map((fc) => sanitizeFlowConnection(fc))
                .filter((fc): fc is FlowConnection => fc !== null)
            : undefined;

          const drawOrder = Array.isArray(s.drawOrder)
            ? s.drawOrder.filter((id): id is string => typeof id === "string")
            : undefined;

          const st = (s.sceneType ?? "").toString().trim() as SceneType;
          const sceneType: SceneType = VALID_SCENE_TYPES.has(st) ? st : "default-flow";

          const spotlightObjectId = s.spotlightObjectId
            ? s.spotlightObjectId.toString().trim()
            : objectsForScene[0]?.id;

          return {
            id: typeof s.id === "number" ? s.id : idx + 1,
            caption,
            narration,
            takeaway: (s.takeaway ?? caption).toString().trim().slice(0, 140),
            sceneType,
            objects: objectsForScene,
            actions,
            transitionFromPrevious: s.transitionFromPrevious?.toString().trim().slice(0, 200) || undefined,
            keyTerms: Array.isArray(s.keyTerms)
              ? s.keyTerms.filter((t) => typeof t === "string").slice(0, 6)
              : undefined,
            analogy: s.analogy ? s.analogy.toString().trim().slice(0, 200) : undefined,
            drawOrder,
            flowConnections,
            spotlightObjectId,
          };
        })
        .filter((s): s is VisualScene => s !== null)
    : [];

  return {
    title: (raw.title ?? topic).trim().slice(0, 80),
    summary: (raw.summary ?? "").trim().slice(0, 200),
    scenes,
  };
}

/**
 * ═══════════════════════════════════════════════════════════
 * VISUAL SENSE PIPELINE (same as explain-gemini route)
 * ═══════════════════════════════════════════════════════════
 */
const KNOWN_ICON_KEYWORDS = new Set([
  "apple","letter","envelope","mail","package","person","child","chef","worker","librarian",
  "server","database","computer","laptop","phone","screen","button","message","email","chat",
  "searchbar","query","webpage","browser","request","response","router","firewall","code","api","url",
  "thumbnail","video","player","image","play","pause","stop","text","input","form","menu","icon",
  "notification","bell","document","file","folder","calendar","chart","graph","cart","store","shop",
  "tag","price","receipt","book","shelf","desk","drawer","table","chair","pot","pan","kitchen",
  "food","cup","plate","plant","tree","flower","leaf","sun","sunlight","light","ray","water","cloud",
  "rain","root","soil","seed","fruit","oxygen","o2","co2","carbon","glucose","sugar","energy",
  "electricity","lightning","chlorophyll","chloroplast","photosynthesis","stomata","pore","cell",
  "nucleus","bacteria","virus","dna","gene","blood","bone","muscle","lung","breath","brain","mind",
  "earth","globe","world","fire","flame","wind","air","ice","snow","wave","magnet","battery",
  "thermometer","temperature","microscope","telescope","flask","beaker","molecule","atom",
  "car","truck","house","building","door","window","money","coin","card","wallet","lock","key",
  "shield","password","gear","clock","lightbulb","star","heart","eye","arrow","label","counter",
  "check","warning","info","plus","minus","equals","number","result","sum","total","basket",
  "group","sign","list","map","box",
]);

function descriptionMatchesIcon(description: string): boolean {
  const d = description.toLowerCase();
  for (const kw of KNOWN_ICON_KEYWORDS) {
    if (d.includes(kw)) return true;
  }
  return false;
}

function validatePayload(payload: ExplainerPayload): string[] {
  const errors: string[] = [];
  
  let totalFlows = 0;
  const scenesWithoutFlows: number[] = [];
  payload.scenes.forEach(s => {
    const flowCount = s.flowConnections?.length || 0;
    totalFlows += flowCount;
    if (flowCount === 0) scenesWithoutFlows.push(s.id);
  });
  if (totalFlows === 0) {
    errors.push("CRITICAL: No flowConnections in ANY scene. Every scene MUST have 1-3 flowConnections.");
  } else if (scenesWithoutFlows.length > 0) {
    errors.push(`Scenes ${scenesWithoutFlows.join(', ')} have no flowConnections.`);
  }
  
  const unmatchableObjects: string[] = [];
  const shortDescriptions: string[] = [];
  payload.scenes.forEach(s => {
    s.objects.forEach(o => {
      const words = o.description.split(" ").filter(Boolean);
      if (words.length < 2) shortDescriptions.push(`'${o.id}' → '${o.description}'`);
      if (!descriptionMatchesIcon(o.description)) unmatchableObjects.push(`'${o.id}' → '${o.description}'`);
    });
  });
  if (shortDescriptions.length > 0) errors.push(`Descriptions too short: ${shortDescriptions.join(', ')}.`);
  if (unmatchableObjects.length > 0) errors.push(`Unmatchable descriptions: ${unmatchableObjects.join(', ')}. Use concrete nouns.`);
  
  // ═══ CHECK 2.5: No Action Objects ═══
  const actionObjects: string[] = [];
  payload.scenes.forEach(s => {
    s.objects.forEach(o => {
      const typeLow = (o.type || "").toLowerCase();
      const idLow = (o.id || "").toLowerCase();
      if (typeLow.includes("arrow") || typeLow.includes("line") || idLow.includes("arrow") || idLow.includes("line")) {
        actionObjects.push(`'${o.id}'`);
      }
    });
  });
  if (actionObjects.length > 0) {
    errors.push(`CRITICAL: Do NOT create objects to represent actions or connections (e.g. arrows, lines, flows). Remove these objects: ${actionObjects.join(', ')}. Use the 'flowConnections' array instead.`);
  }
  payload.scenes.forEach(s => {
    const objectIds = new Set(s.objects.map(o => o.id));
    s.actions.forEach(a => {
      if (!objectIds.has(a.subject) && a.subject !== 'camera' && a.subject !== 'all')
        errors.push(`Scene ${s.id}: Action subject '${a.subject}' not in objects.`);
    });
    (s.flowConnections || []).forEach(fc => {
      if (!objectIds.has(fc.from)) errors.push(`Scene ${s.id}: flow.from='${fc.from}' not in objects.`);
      if (!objectIds.has(fc.to)) errors.push(`Scene ${s.id}: flow.to='${fc.to}' not in objects.`);
    });
    if (s.objects.length < 2) errors.push(`Scene ${s.id}: Need at least 2 objects.`);
    if (s.actions.length === 0) errors.push(`Scene ${s.id}: Need at least 1 action.`);
  });
  
  return errors;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json<ExplainApiError>(
      { ok: false, error: "Authentication required. Please sign in using the button on the bottom left." },
      { status: 401 }
    );
  }
  let topic: string;
  let readingLevel: ReadingLevel = "standard";
  let geminiApiKey: string = "";
  try {
    const body = await req.json();
    topic = (body?.topic ?? "").toString().trim();
    const lvl = (body?.readingLevel ?? "standard").toString();
    if (lvl === "simple" || lvl === "standard" || lvl === "detailed") {
      readingLevel = lvl;
    }
    geminiApiKey = (body?.apiKey ?? "").toString().trim();
  } catch {
    return NextResponse.json<ExplainApiError>(
      { ok: false, error: "Invalid request body. Send JSON with a 'topic' field." },
      { status: 400 }
    );
  }

  if (!topic) {
    return NextResponse.json<ExplainApiError>(
      { ok: false, error: "Topic is required. Try something like 'explain how backends work'." },
      { status: 400 }
    );
  }
  if (topic.length > 300) {
    return NextResponse.json<ExplainApiError>(
      { ok: false, error: "Topic is too long (max 300 characters). Please shorten it." },
      { status: 400 }
    );
  }

  const userPrompt = `Create a 6-8 scene teacher-style whiteboard explainer for this topic: "${topic}"\n\nReturn only the JSON object as specified.`;
  const systemPrompt = buildSystemPrompt(readingLevel);

  let geminiError: string | null = null;

  // ── 1. Try Gemini 3.5 Flash first (if user provided an API key) ──
  if (geminiApiKey) {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: geminiApiKey });

      let promptHistory: any[] = [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }];
      let finalPayload: ExplainerPayload | null = null;
      let attempt = 1;
      const MAX_ATTEMPTS = 3;

      while (attempt <= MAX_ATTEMPTS) {
        console.log(`[explain] Trying Gemini 3.5 Flash (Attempt ${attempt})...`);
        const GEMINI_TIMEOUT = 55_000;
        
        const geminiPromise = ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: promptHistory,
        });

        const result = await Promise.race([
          geminiPromise,
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("GEMINI_TIMEOUT")), GEMINI_TIMEOUT)
          ),
        ]) as any;

        const rawText: string =
          result?.candidates?.[0]?.content?.parts?.[0]?.text ?? result?.text ?? "";

        if (rawText.trim()) {
          const parsed = extractJson(rawText);
          const payload = sanitizePayload(parsed as RawPayload, topic);
          
          if (payload.scenes.length >= 2) {
            const validationErrors = validatePayload(payload);
            if (validationErrors.length === 0) {
              console.log("[explain] Gemini 3.5 Flash succeeded and validated!");
              finalPayload = payload;
              break;
            } else {
              console.warn(`[explain] Validation failed on attempt ${attempt}:`, validationErrors);
              geminiError = `Validation failed (Attempt ${attempt}): ${validationErrors.join("; ")}`;
              if (attempt === MAX_ATTEMPTS) {
                console.warn("[explain] Max attempts reached, using invalid payload anyway.");
                finalPayload = payload;
                break;
              }
              promptHistory.push({ role: "model", parts: [{ text: rawText }] });
              promptHistory.push({ 
                role: "user", 
                parts: [{ text: `Your JSON payload failed validation with the following errors:\n${validationErrors.join("\n")}\n\nPlease fix these errors and return the FULL corrected JSON payload.` }]
              });
            }
          } else {
            console.warn(`[explain] Gemini returned too few scenes on attempt ${attempt}.`);
            geminiError = `Too few scenes returned (Attempt ${attempt}): Only ${payload.scenes.length} returned.`;
            if (attempt === MAX_ATTEMPTS) break;
            promptHistory.push({ role: "model", parts: [{ text: rawText }] });
            promptHistory.push({ role: "user", parts: [{ text: "You returned too few scenes. Please provide 6-8 scenes in the JSON array." }] });
          }
        } else {
          console.warn(`[explain] Gemini returned empty response on attempt ${attempt}.`);
          geminiError = `Empty response from Gemini (Attempt ${attempt}).`;
          if (attempt === MAX_ATTEMPTS) break;
          promptHistory.push({ role: "user", parts: [{ text: "You returned an empty response. Please provide the JSON payload." }] });
        }
        attempt++;
      }

      if (finalPayload) {
        return NextResponse.json({ ok: true, data: finalPayload });
      }
      
      console.warn("[explain] Gemini failed to produce a valid payload, trying Z-AI fallback.");
    } catch (err: any) {
      const msg = err?.message ?? String(err);
      geminiError = `Gemini API Exception: ${msg}`;
      if (msg === "GEMINI_TIMEOUT") {
        console.warn("[explain] Gemini timed out after 30s. Trying Z-AI fallback.");
      } else if (msg.includes("API_KEY_INVALID") || msg.includes("invalid") || msg.includes("401")) {
        // Invalid key — no point falling back, tell the user immediately
        return NextResponse.json<ExplainApiError>(
          {
            ok: false,
            error: "Invalid Gemini API key. Please check your key in the settings panel.",
            detail: msg,
          },
          { status: 401 }
        );
      } else {
        console.warn("[explain] Gemini failed:", msg, "— trying Z-AI fallback.");
      }
    }
  }

  // ── 2. Fallback: Z-AI (only if no key was given, or Gemini failed non-fatally) ──
  let zai;
  try {
    zai = await ZAI.create();
  } catch (err) {
    // Z-AI is not configured — if user has a key but Gemini also failed, surface a helpful error
    const detail = err instanceof Error ? err.message : String(err);
    console.error("[explain] Z-AI unavailable:", detail);

    if (geminiApiKey) {
      return NextResponse.json<ExplainApiError>(
        {
          ok: false,
          error: "Gemini returned an insufficient response and the fallback AI is unavailable. Please try again.",
          detail: `Fallback error: ${detail}. Gemini error: ${geminiError ?? "Unknown error"}`,
        },
        { status: 503 }
      );
    }

    return NextResponse.json<ExplainApiError>(
      {
        ok: false,
        error: "No AI service available. Please enter your Gemini API key in the settings panel.",
        detail: `Fallback error: ${detail}. Gemini error: ${geminiError ?? "API key not provided"}`,
      },
      { status: 503 }
    );
  }

  async function callLLM(attemptLabel: string) {
    const LLM_TIMEOUT_MS = 30_000;
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("LLM_TIMEOUT")), LLM_TIMEOUT_MS)
    );
    console.log(`[explain] Z-AI attempt: ${attemptLabel}`);
    return (await Promise.race([
      zai!.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        thinking: { type: "disabled" },
      }),
      timeoutPromise,
    ])) as Awaited<ReturnType<typeof zai.chat.completions.create>>;
  }

  let completion;
  let lastError: unknown = null;
  const MAX_ATTEMPTS = 3;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      completion = await callLLM(`attempt ${attempt}/${MAX_ATTEMPTS}`);
      lastError = null;
      break;
    } catch (err) {
      lastError = err;
      const isTimeout = err instanceof Error && err.message === "LLM_TIMEOUT";
      console.error(`[explain] Z-AI attempt ${attempt} failed: ${isTimeout ? "TIMEOUT" : err}`);
      if (attempt < MAX_ATTEMPTS) {
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  }

  if (!completion || lastError) {
    const err = lastError;
    const isTimeout = err instanceof Error && err.message === "LLM_TIMEOUT";
    const baseDetail = isTimeout
      ? `Timed out after ${MAX_ATTEMPTS} attempts`
      : err instanceof Error ? err.message : String(err);
    return NextResponse.json<ExplainApiError>(
      {
        ok: false,
        error: isTimeout
          ? "The AI service is taking longer than usual. Please try again in a moment."
          : "Failed to generate the explainer. Please try again.",
        detail: geminiApiKey
          ? `Fallback error: ${baseDetail}. Gemini error: ${geminiError ?? "Unknown error"}`
          : baseDetail,
      },
      { status: isTimeout ? 504 : 502 }
    );
  }

  const rawText = completion?.choices?.[0]?.message?.content ?? "";
  if (!rawText.trim()) {
    return NextResponse.json<ExplainApiError>(
      { ok: false, error: "The AI returned an empty response. Please try a different topic." },
      { status: 502 }
    );
  }

  let parsed: unknown;
  try {
    parsed = extractJson(rawText);
  } catch (err) {
    return NextResponse.json<ExplainApiError>(
      {
        ok: false,
        error: "The AI returned a malformed response. Please try again.",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 502 }
    );
  }

  const payload = sanitizePayload(parsed as RawPayload, topic);

  if (payload.scenes.length < 2) {
    return NextResponse.json<ExplainApiError>(
      {
        ok: false,
        error: "Not enough scenes generated. Please try again.",
        detail: `Only ${payload.scenes.length} scene(s) were generated.`,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, data: payload });
}

