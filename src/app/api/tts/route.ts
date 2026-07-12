import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const maxDuration = 30;

/** POST /api/tts — generate audio from text using Z-AI TTS voices */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, voice = "tongtong", speed = 1.0 } = body as {
      text: string;
      voice?: string;
      speed?: number;
    };

    if (!text || !text.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    // Z-AI TTS has a 1024 char limit — truncate gracefully
    const truncatedText = text.slice(0, 1000);

    const zai = await ZAI.create();
    const response = await zai.audio.tts.create({
      input: truncatedText,
      voice: voice as string,
      speed: Math.min(Math.max(speed, 0.5), 2.0),
      response_format: "wav",
      stream: false,
    });

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(new Uint8Array(arrayBuffer));

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    console.error("TTS API Error:", err);
    return NextResponse.json(
      {
        error: "TTS generation failed",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}
