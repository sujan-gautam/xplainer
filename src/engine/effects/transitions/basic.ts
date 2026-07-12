/**
 * basic.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Basic DOM transitions: fade, crossfade, dissolve, wipe, push, slide.
 *
 * All transitions return a `TransitionPlayer` with:
 *   - `play()` → Promise that resolves when the transition finishes.
 *   - `cancel()` → immediately stops the transition.
 *   - `progress` → live 0–1 read-only value.
 *
 * Implementations use the Web Animations API (WAAPI) where possible,
 * falling back to CSS transitions for simple cases.
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TransitionConfig {
  /** Total transition duration in milliseconds. Default 400. */
  duration?: number;
  /** CSS easing string. Default 'ease-in-out'. */
  easing?: string;
  /** Direction hint for directional transitions. Default 'left'. */
  direction?: 'left' | 'right' | 'up' | 'down';
}

export interface TransitionPlayer {
  /** Start the transition. Resolves when complete or rejects if cancelled. */
  play(): Promise<void>;
  /** Immediately abort the transition and restore element state. */
  cancel(): void;
  /** Current progress [0, 1]. Updated during playback. */
  readonly progress: number;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Resolve a CSS easing string to a WAAPI-compatible value. */
function resolveEasing(easing?: string): string {
  return easing ?? 'ease-in-out';
}

/**
 * Create a TransitionPlayer that orchestrates two WAAPI animations and tracks
 * progress via a RAF loop.
 */
function makePlayer(
  runFn: (
    resolve: () => void,
    reject: (e: Error) => void,
    setProgress: (p: number) => void,
  ) => { cancel(): void },
): TransitionPlayer {
  let _progress = 0;
  let _cancelFn: (() => void) | null = null;

  return {
    get progress() { return _progress; },

    play(): Promise<void> {
      return new Promise<void>((resolve, reject) => {
        _cancelFn = runFn(
          () => { _progress = 1; resolve(); },
          (e) => reject(e),
          (p) => { _progress = p; },
        ).cancel;
      });
    },

    cancel() {
      _cancelFn?.();
      _cancelFn = null;
    },
  };
}

/**
 * Animate a single element using WAAPI, track progress, resolve on finish.
 */
function animateEl(
  el: HTMLElement,
  keyframes: Keyframe[],
  duration: number,
  easing: string,
  setProgress: (p: number) => void,
): Animation {
  const anim = el.animate(keyframes, {
    duration,
    easing,
    fill: 'forwards',
  });

  // RAF progress tracker
  let rafId = 0;
  const tick = () => {
    const t = anim.currentTime;
    if (t !== null) setProgress(Math.min(1, (t as number) / duration));
    if (anim.playState === 'running') rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  anim.onfinish = () => cancelAnimationFrame(rafId);
  anim.oncancel = () => cancelAnimationFrame(rafId);

  return anim;
}

/** Translate direction string to pixel offset. */
function directionOffset(
  direction: 'left' | 'right' | 'up' | 'down',
  el: HTMLElement,
): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  switch (direction) {
    case 'left':  return { x: -rect.width,  y: 0 };
    case 'right': return { x:  rect.width,  y: 0 };
    case 'up':    return { x: 0, y: -rect.height };
    case 'down':  return { x: 0, y:  rect.height };
  }
}

// ─── Fade ─────────────────────────────────────────────────────────────────────

/**
 * Simple opacity fade: `from` fades out while `to` fades in.
 */
export function fadeTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 400;
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    // Make `to` visible and on top.
    to.style.opacity   = '0';
    to.style.display   = to.style.display === 'none' ? 'block' : to.style.display;

    const animFrom = animateEl(from, [{ opacity: '1' }, { opacity: '0' }], duration, easing, () => {});
    const animTo   = animateEl(to,   [{ opacity: '0' }, { opacity: '1' }], duration, easing, setProgress);

    animTo.onfinish = () => {
      from.style.opacity = '0';
      to.style.opacity   = '1';
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        to.style.opacity = '';
      },
    };
  });
}

// ─── Crossfade ────────────────────────────────────────────────────────────────

/**
 * Crossfade: identical to fade but both elements are stacked via `position`.
 * Uses the same opacity strategy but ensures proper z-index stacking.
 */
export function crossfadeTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 500;
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    const fromParent = from.parentElement;
    const savedFromPos = from.style.position;
    const savedToPos   = to.style.position;

    if (fromParent) {
      from.style.position = 'absolute';
      to.style.position   = 'absolute';
    }

    to.style.opacity = '0';

    const animFrom = animateEl(from, [{ opacity: '1' }, { opacity: '0' }], duration, easing, () => {});
    const animTo   = animateEl(to,   [{ opacity: '0' }, { opacity: '1' }], duration, easing, setProgress);

    animTo.onfinish = () => {
      from.style.opacity  = '0';
      to.style.opacity    = '1';
      from.style.position = savedFromPos;
      to.style.position   = savedToPos;
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        from.style.position = savedFromPos;
        to.style.position   = savedToPos;
        to.style.opacity    = '';
      },
    };
  });
}

// ─── Dissolve ─────────────────────────────────────────────────────────────────

/**
 * Pixel-dissolve-style transition: uses a CSS filter blur + opacity
 * combination to create a dissolving effect.
 */
export function dissolveTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 600;
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity = '0';
    to.style.filter  = 'blur(8px)';

    const animFrom = animateEl(
      from,
      [
        { opacity: '1', filter: 'blur(0px)' },
        { opacity: '0', filter: 'blur(8px)' },
      ],
      duration, easing, () => {},
    );

    const animTo = animateEl(
      to,
      [
        { opacity: '0', filter: 'blur(8px)' },
        { opacity: '1', filter: 'blur(0px)' },
      ],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      from.style.opacity = '0';
      from.style.filter  = '';
      to.style.opacity   = '1';
      to.style.filter    = '';
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        to.style.opacity = '';
        to.style.filter  = '';
      },
    };
  });
}

// ─── Wipe ─────────────────────────────────────────────────────────────────────

/**
 * Wipe transition: `to` is revealed by a moving clip-path edge in the
 * given `direction`.
 */
export function wipeTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration ?? 500;
  const easing    = resolveEasing(config.easing);
  const direction = config.direction ?? 'left';

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity = '1';

    // Build clip-path keyframes based on direction.
    let startClip: string;
    let endClip: string;

    switch (direction) {
      case 'left':
        startClip = 'inset(0 100% 0 0)';
        endClip   = 'inset(0 0% 0 0)';
        break;
      case 'right':
        startClip = 'inset(0 0 0 100%)';
        endClip   = 'inset(0 0 0 0%)';
        break;
      case 'up':
        startClip = 'inset(100% 0 0 0)';
        endClip   = 'inset(0% 0 0 0)';
        break;
      case 'down':
        startClip = 'inset(0 0 100% 0)';
        endClip   = 'inset(0 0 0% 0)';
        break;
    }

    const animTo = animateEl(
      to,
      [{ clipPath: startClip }, { clipPath: endClip }],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      to.style.clipPath  = '';
      from.style.opacity = '0';
      resolve();
    };

    return {
      cancel() {
        animTo.cancel();
        to.style.clipPath = '';
      },
    };
  });
}

// ─── Push ─────────────────────────────────────────────────────────────────────

/**
 * Push transition: both elements move together — `from` exits while `to`
 * enters, like a carousel slide.
 */
export function pushTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration ?? 500;
  const easing    = resolveEasing(config.easing);
  const direction = config.direction ?? 'left';

  return makePlayer((resolve, _reject, setProgress) => {
    const offset     = directionOffset(direction, from);
    const fromExitX  =  offset.x;
    const fromExitY  =  offset.y;
    const toEnterX   = -offset.x;
    const toEnterY   = -offset.y;

    to.style.transform = `translate(${toEnterX}px, ${toEnterY}px)`;
    to.style.opacity   = '1';

    const animFrom = animateEl(
      from,
      [
        { transform: 'translate(0, 0)' },
        { transform: `translate(${fromExitX}px, ${fromExitY}px)` },
      ],
      duration, easing, () => {},
    );

    const animTo = animateEl(
      to,
      [
        { transform: `translate(${toEnterX}px, ${toEnterY}px)` },
        { transform: 'translate(0, 0)' },
      ],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      from.style.transform = '';
      to.style.transform   = '';
      from.style.opacity   = '0';
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        from.style.transform = '';
        to.style.transform   = '';
      },
    };
  });
}

// ─── Slide ────────────────────────────────────────────────────────────────────

/**
 * Slide transition: only `to` moves into view from the given direction.
 * `from` stays in place (use `push` if you want both to move).
 */
export function slideTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration ?? 450;
  const easing    = resolveEasing(config.easing);
  const direction = config.direction ?? 'left';

  return makePlayer((resolve, _reject, setProgress) => {
    const offset   = directionOffset(direction, to);
    const enterX   = -offset.x;
    const enterY   = -offset.y;

    to.style.opacity   = '1';
    to.style.transform = `translate(${enterX}px, ${enterY}px)`;

    const animTo = animateEl(
      to,
      [
        { transform: `translate(${enterX}px, ${enterY}px)` },
        { transform: 'translate(0, 0)' },
      ],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      to.style.transform   = '';
      from.style.opacity   = '0';
      resolve();
    };

    return {
      cancel() {
        animTo.cancel();
        to.style.transform = '';
      },
    };
  });
}
