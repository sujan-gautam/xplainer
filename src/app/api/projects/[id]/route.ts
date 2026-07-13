import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { Project } from "@/lib/models";

/** GET /api/projects/[id] — fetch a single project */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const project = await Project.findOne({ _id: id, userEmail: session.user.email }).lean();

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ project });
  } catch (err) {
    console.error("GET /api/projects/[id] failed:", err);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

/** DELETE /api/projects/[id] — delete a project */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const result = await Project.deleteOne({ _id: id, userEmail: session.user.email });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/projects/[id] failed:", err);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}

/** PUT /api/projects/[id] — update an existing project */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { title, summary, topic, readingLevel, scenes, thumbnailUrl } = body;

    // Sanitize scenes: parse any fields that came in as JSON strings
    const tryParse = (val: unknown): unknown => {
      if (typeof val === "string") {
        try { return JSON.parse(val); } catch { return val; }
      }
      return val;
    };

    const sanitizedScenes = Array.isArray(scenes) ? scenes.map((s) => ({
      ...s,
      objects: Array.isArray(s.objects) ? s.objects.map(tryParse) : tryParse(s.objects) ?? [],
      actions: Array.isArray(s.actions) ? s.actions.map(tryParse) : tryParse(s.actions) ?? [],
      keyTerms: Array.isArray(s.keyTerms) ? s.keyTerms : [],
    })) : undefined;

    await connectDB();
    const updateData: any = {};
    if (title) updateData.title = title;
    if (summary !== undefined) updateData.summary = summary;
    if (topic) updateData.topic = topic;
    if (readingLevel) updateData.readingLevel = readingLevel;
    if (thumbnailUrl) updateData.thumbnailUrl = thumbnailUrl;
    if (sanitizedScenes) updateData.scenes = sanitizedScenes;
    updateData.updatedAt = new Date();

    const result = await Project.findOneAndUpdate(
      { _id: id, userEmail: session.user.email },
      { $set: updateData },
      { new: true }
    );

    if (!result) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ project: result, ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("PUT /api/projects/[id] failed:", msg);
    return NextResponse.json(
      { error: "Failed to update project", detail: msg },
      { status: 500 }
    );
  }
}
