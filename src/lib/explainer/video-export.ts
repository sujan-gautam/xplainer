"use client";

/**
 * Video export — records the visualization canvas + TTS audio
 * into a downloadable WebM video using MediaRecorder API.
 *
 * This is the "HTML5 Canvas + Puppeteer-free" approach:
 * - Captures the DOM canvas element via canvas.captureStream()
 * - Captures TTS audio via AudioContext
 * - Stitches them with MediaRecorder
 * - Exports as WebM (can be converted to MP4 with ffmpeg)
 */

interface ExportOptions {
  canvas: HTMLCanvasElement;
  audioElement?: HTMLAudioElement | null;
  durationMs: number;
  fps?: number;
  onProgress?: (progress: number) => void;
}

interface ExportResult {
  blob: Blob;
  url: string;
  duration: number;
  mimeType: string;
}

/**
 * Record a canvas + audio stream into a video blob.
 * Returns a promise that resolves with the recorded video.
 */
export async function recordCanvasVideo(opts: ExportOptions): Promise<ExportResult> {
  const { canvas, audioElement, durationMs, fps = 30, onProgress } = opts;

  // Get canvas video stream
  const videoStream = canvas.captureStream(fps);

  // Try to add audio if available
  let combinedStream = videoStream;
  if (audioElement) {
    try {
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(audioElement);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);
      source.connect(audioCtx.destination);
      const audioTracks = dest.stream.getAudioTracks();
      audioTracks.forEach((track) => videoStream.addTrack(track));
    } catch {
      // Audio capture failed — continue with video only
      console.warn("Audio capture failed, exporting video only");
    }
  }

  // Set up MediaRecorder
  const mimeType = MediaRecorder.isTypeSupported("video/mp4")
    ? "video/mp4"
    : MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
    ? "video/webm;codecs=vp9,opus"
    : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
    ? "video/webm;codecs=vp8,opus"
    : "video/webm";

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 5_000_000, // 5 Mbps for good quality
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<ExportResult>((resolve, reject) => {
    const startTime = Date.now();

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const duration = (Date.now() - startTime) / 1000;
      resolve({ blob, url, duration, mimeType });
    };

    recorder.onerror = (e) => reject(e);

    recorder.start(100); // collect data every 100ms

    // Progress tracking
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      onProgress?.(progress);
      if (elapsed >= durationMs) {
        clearInterval(progressInterval);
        recorder.stop();
      }
    }, 100);
  });
}

/**
 * Download a video blob as a file.
 */
export function downloadVideo(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Capture the current state of a DOM element as a canvas snapshot.
 * Useful for creating thumbnail images.
 */
export function captureElementSnapshot(element: HTMLElement): string | null {
  try {
    // Use html2canvas-like approach: create a canvas, draw the SVG
    const canvas = document.createElement("canvas");
    const rect = element.getBoundingClientRect();
    canvas.width = rect.width * 2; // 2x for retina
    canvas.height = rect.height * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Fill background
    ctx.fillStyle = "#E8F5F0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Convert SVG to image
    const svgs = element.querySelectorAll("svg");
    svgs.forEach((svg) => {
      const svgRect = svg.getBoundingClientRect();
      const svgData = new XMLSerializer().serializeToString(svg);
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(
          img,
          (svgRect.left - rect.left) * 2,
          (svgRect.top - rect.top) * 2,
          svgRect.width * 2,
          svgRect.height * 2
        );
      };
      img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    });

    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

/**
 * Check if video recording is supported in the current browser.
 */
export function isVideoRecordingSupported(): boolean {
  return (
    typeof MediaRecorder !== "undefined" &&
    HTMLCanvasElement.prototype.captureStream !== undefined
  );
}
