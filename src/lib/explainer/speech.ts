"use client";

/**
 * Lightweight wrapper around the browser's built-in SpeechSynthesis API.
 * This is FREE TTS — no API calls, instant response, perfect for syncing with animations.
 *
 * Voice availability varies by browser/OS. We try to pick an English voice
 * and gracefully degrade to whatever the platform offers.
 */

export interface SpeakOptions {
  rate?: number; // 0.5 – 2.0
  pitch?: number; // 0 – 2
  volume?: number; // 0 – 1
  voiceURI?: string; // preferred voice
  onBoundary?: (charIndex: number) => void;
  onStart?: () => void;
  onEnd?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onError?: (err: SpeechSynthesisErrorEvent | Error) => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  if (cachedVoices.length === 0) {
    cachedVoices = window.speechSynthesis.getVoices();
  }
  return cachedVoices;
}

export function refreshVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!isSpeechSupported()) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      cachedVoices = existing;
      resolve(existing);
      return;
    }
    // Voices load async in some browsers
    let resolved = false;
    const handler = () => {
      if (resolved) return;
      resolved = true;
      cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener("voiceschanged", handler);
      resolve(cachedVoices);
    };
    window.speechSynthesis.addEventListener("voiceschanged", handler);
    // Safety timeout
    setTimeout(() => {
      if (resolved) return;
      resolved = true;
      cachedVoices = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener("voiceschanged", handler);
      resolve(cachedVoices);
    }, 1200);
  });
}

/** Pick a reasonable default voice — prefer native English voices. */
export function pickDefaultVoice(): SpeechSynthesisVoice | null {
  const voices = getVoices();
  if (voices.length === 0) return null;
  // Preference order: en-US local > en-GB local > any en-* local > any en-* > first voice
  const preferences = [
    (v: SpeechSynthesisVoice) => v.lang === "en-US" && v.localService,
    (v: SpeechSynthesisVoice) => v.lang === "en-GB" && v.localService,
    (v: SpeechSynthesisVoice) => v.lang === "en-US",
    (v: SpeechSynthesisVoice) => v.lang === "en-GB",
    (v: SpeechSynthesisVoice) => v.lang.startsWith("en"),
    () => true,
  ];
  for (const pref of preferences) {
    const match = voices.find(pref);
    if (match) return match;
  }
  return voices[0];
}

export interface SpeechController {
  /** Promise that resolves when the utterance finishes naturally or is cancelled. */
  done: Promise<void>;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
}

/**
 * Speak a string. Returns a controller. Only one utterance should be active at a time —
 * the caller is responsible for cancelling previous ones.
 */
export function speak(text: string, opts: SpeakOptions = {}): SpeechController {
  if (!isSpeechSupported()) {
    // No speech available — resolve immediately so animations still progress.
    const noOp: SpeechController = {
      done: Promise.resolve(),
      cancel: () => {},
      pause: () => {},
      resume: () => {},
    };
    return noOp;
  }

  // Cancel anything currently speaking
  window.speechSynthesis.cancel();

  let cancelled = false;
  let resolveDone: () => void;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = opts.rate ?? 1;
  utterance.pitch = opts.pitch ?? 1;
  utterance.volume = opts.volume ?? 1;

  const voice = opts.voiceURI
    ? getVoices().find((v) => v.voiceURI === opts.voiceURI) ?? null
    : pickDefaultVoice();
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

  utterance.onstart = () => opts.onStart?.();
  utterance.onend = () => {
    if (!cancelled) opts.onEnd?.();
    resolveDone();
  };
  utterance.onpause = () => opts.onPause?.();
  utterance.onresume = () => opts.onResume?.();
  utterance.onerror = (e) => {
    if (cancelled) {
      resolveDone();
      return;
    }
    // "interrupted" / "canceled" are expected when we cancel manually
    const errType = (e as SpeechSynthesisErrorEvent).error;
    if (errType === "interrupted" || errType === "canceled") {
      resolveDone();
      return;
    }
    opts.onError?.(e as SpeechSynthesisErrorEvent);
    resolveDone();
  };
  utterance.onboundary = (e) => opts.onBoundary?.(e.charIndex);

  // Some browsers (Chrome) have a long-utterance bug where speech stops after ~15s.
  // Workaround: resume periodically.
  const keepAlive = window.setInterval(() => {
    if (cancelled) {
      window.clearInterval(keepAlive);
      return;
    }
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      // pause+resume kick-starts the queue if it stalled
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 10000);

  window.speechSynthesis.speak(utterance);

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    window.clearInterval(keepAlive);
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    resolveDone();
  };

  return {
    done,
    cancel,
    pause: () => {
      try {
        window.speechSynthesis.pause();
      } catch {
        /* ignore */
      }
    },
    resume: () => {
      try {
        window.speechSynthesis.resume();
      } catch {
        /* ignore */
      }
    },
  };
}

export function cancelAllSpeech() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
  // Also stop any premium audio element
  if (typeof window !== "undefined") {
    const existing = document.getElementById("premium-tts-audio") as HTMLAudioElement | null;
    if (existing) {
      existing.pause();
      existing.currentTime = 0;
    }
  }
}

/**
 * Speak using a premium Z-AI TTS voice.
 * Fetches MP3 audio from /api/tts and plays it via an HTMLAudioElement.
 */
export function speakPremium(
  text: string,
  voiceId: string,
  opts: SpeakOptions = {}
): SpeechController {
  let cancelled = false;
  let resolveDone: () => void;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  // Create or reuse a dedicated audio element
  let audioEl = document.getElementById("premium-tts-audio") as HTMLAudioElement | null;
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.id = "premium-tts-audio";
    audioEl.style.display = "none";
    document.body.appendChild(audioEl);
  }
  audioEl.pause();
  audioEl.currentTime = 0;

  // Fetch the audio
  fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice: voiceId, speed: opts.rate ?? 1.0 }),
  })
    .then((resp) => {
      if (!resp.ok) throw new Error(`TTS API returned ${resp.status}`);
      return resp.blob();
    })
    .then((blob) => {
      if (cancelled) {
        resolveDone();
        return;
      }
      const url = URL.createObjectURL(blob);
      audioEl!.src = url;

      audioEl!.onplay = () => opts.onStart?.();
      audioEl!.onended = () => {
        URL.revokeObjectURL(url);
        if (!cancelled) opts.onEnd?.();
        resolveDone();
      };
      audioEl!.onerror = (e) => {
        URL.revokeObjectURL(url);
        if (cancelled) {
          resolveDone();
          return;
        }
        opts.onError?.(new Error(`Audio playback error: ${e}`));
        resolveDone();
      };

      audioEl!.play().catch((err) => {
        if (cancelled) {
          resolveDone();
          return;
        }
        opts.onError?.(err instanceof Error ? err : new Error(String(err)));
        resolveDone();
      });
    })
    .catch((err) => {
      if (cancelled) {
        resolveDone();
        return;
      }
      opts.onError?.(err instanceof Error ? err : new Error(String(err)));
      resolveDone();
    });

  return {
    done,
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      if (audioEl) {
        audioEl.pause();
        audioEl.currentTime = 0;
      }
      resolveDone();
    },
    pause: () => {
      try {
        audioEl?.pause();
        opts.onPause?.();
      } catch {
        /* ignore */
      }
    },
    resume: () => {
      try {
        audioEl?.play();
        opts.onResume?.();
      } catch {
        /* ignore */
      }
    },
  };
}

/**
 * Unified speak function that picks the right engine based on the voice tier.
 * - "premium" voices use Z-AI TTS (fetches audio from /api/tts)
 * - "browser" voices use the Web Speech API (instant, free)
 */
export function speakWithVoice(
  text: string,
  voiceId: string,
  voiceTier: "premium" | "browser",
  voiceMatchPatterns?: string[],
  opts: SpeakOptions = {}
): SpeechController {
  if (voiceTier === "premium") {
    return speakPremium(text, voiceId, opts);
  }

  // Browser voice — find the best matching system voice
  if (voiceMatchPatterns && voiceMatchPatterns.length > 0) {
    const allVoices = getVoices();
    const matched = allVoices.find((v) => {
      const name = v.name.toLowerCase();
      return voiceMatchPatterns.some((p) => name.includes(p.toLowerCase()));
    });
    return speak(text, { ...opts, voiceURI: matched?.voiceURI });
  }

  return speak(text, opts);
}

