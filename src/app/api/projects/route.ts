import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { Project, IScene } from "@/lib/models";
import type { ExplainerPayload } from "@/types/explainer";

/** GET /api/projects — list all projects for the logged-in user */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const projects = await Project.find({ userEmail: session.user.email })
      .sort({ updatedAt: -1 })
      .lean();

    // Strip scene data but keep count for display
    const projectList = projects.map((p) => ({
      ...p,
      sceneCount: Array.isArray(p.scenes) ? p.scenes.length : 0,
      scenes: undefined,
    }));

    return NextResponse.json({ projects: projectList });
  } catch (err) {
    console.error("GET /api/projects failed:", err);
    return NextResponse.json(
      { error: "Failed to fetch projects", detail: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

/** POST /api/projects — create a new project */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, summary, topic, readingLevel, scenes, thumbnailUrl } = body as ExplainerPayload & {
      topic?: string;
      readingLevel?: string;
      thumbnailUrl?: string;
    };


    if (!title || !scenes || scenes.length === 0) {
      return NextResponse.json({ error: "Missing required fields (title, scenes)" }, { status: 400 });
    }

    // Sanitize scenes: parse any fields that came in as JSON strings
    const tryParse = (val: unknown): unknown => {
      if (typeof val === "string") {
        try { return JSON.parse(val); } catch { return val; }
      }
      return val;
    };

    const sanitizedScenes = (scenes as IScene[]).map((s) => ({
      ...s,
      objects: Array.isArray(s.objects) ? s.objects.map(tryParse) : tryParse(s.objects) ?? [],
      actions: Array.isArray(s.actions) ? s.actions.map(tryParse) : tryParse(s.actions) ?? [],
      keyTerms: Array.isArray(s.keyTerms) ? s.keyTerms : [],
    }));

    await connectDB();
    const project = await Project.create({
      userId: (session.user as { id?: string }).id || session.user.email!,
      userEmail: session.user.email,
      title,
      summary: summary || "",
      topic: topic || title,
      readingLevel: readingLevel || "standard",
      scenes: sanitizedScenes,
      thumbnailUrl,
    });

    return NextResponse.json({ project, ok: true }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("POST /api/projects failed:", msg);
    return NextResponse.json(
      { error: "Failed to save project", detail: msg },
      { status: 500 }
    );
  }
}
