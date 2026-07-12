"use client";

/**
 * Caption/subtitle generator — creates WebVTT and SRT files from
 * TTS narration text with estimated word timings.
 */

interface CaptionCue {
  startTime: number; // seconds
  endTime: number; // seconds
  text: string;
}

/** Format seconds as SRT timestamp (00:00:00,000) */
function formatSrtTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

/** Format seconds as WebVTT timestamp (00:00:00.000) */
function formatVttTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

/**
 * Generate caption cues from narration text.
 * Splits by sentence and distributes timing based on word count.
 */
export function generateCues(narration: string, durationSec: number): CaptionCue[] {
  const sentences = narration.match(/[^.!?]+[.!?]*/g) ?? [narration];
  const cues: CaptionCue[] = [];
  let currentTime = 0;

  const totalWords = sentences.reduce((sum, s) => sum + s.trim().split(/\s+/).length, 0);
  const wordsPerSec = totalWords / durationSec;

  for (const sentence of sentences) {
    const text = sentence.trim();
    if (!text) continue;
    const wordCount = text.split(/\s+/).length;
    const cueDuration = wordCount / wordsPerSec;
    cues.push({
      startTime: currentTime,
      endTime: currentTime + cueDuration,
      text,
    });
    currentTime += cueDuration;
  }

  return cues;
}

/** Generate SRT subtitle file from cues */
export function generateSrt(cues: CaptionCue[]): string {
  return cues
    .map((cue, i) => {
      return `${i + 1}\n${formatSrtTime(cue.startTime)} --> ${formatSrtTime(cue.endTime)}\n${cue.text}\n`;
    })
    .join("\n");
}

/** Generate WebVTT subtitle file from cues */
export function generateVtt(cues: CaptionCue[]): string {
  const body = cues
    .map((cue) => {
      return `${formatVttTime(cue.startTime)} --> ${formatVttTime(cue.endTime)}\n${cue.text}\n`;
    })
    .join("\n");
  return `WEBVTT\n\n${body}`;
}

/**
 * Generate captions for all scenes in an explainer.
 * Each scene's narration becomes a caption cue.
 */
export function generateSceneCaptions(
  scenes: Array<{ narration: string; caption: string }>,
  sceneDurations: number[]
): CaptionCue[] {
  const cues: CaptionCue[] = [];
  let currentTime = 0;

  scenes.forEach((scene, i) => {
    const duration = sceneDurations[i] ?? 5;
    cues.push({
      startTime: currentTime,
      endTime: currentTime + duration,
      text: scene.narration,
    });
    currentTime += duration;
  });

  return cues;
}

/** Download a text file (SRT/VTT) */
export function downloadSubtitleFile(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
