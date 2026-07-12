/**
 * scale.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Scale, zoom, spin, and blur DOM transitions.
 * All return a `TransitionPlayer` compatible with the transitions module.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { TransitionConfig, TransitionPlayer } from './basic';

// ─── Internal helpers (duplicated so scale.ts is self-contained) ──────────────

function resolveEasing(easing?: string): string {
  return easing ?? 'ease-in-out';
}

function animateEl(
  el: HTMLElement,
  keyframes: Keyframe[],
  duration: number,
  easing: string,
  setProgress: (p: number) => void,
): Animation {
  const anim = el.animate(keyframes, { duration, easing, fill: 'forwards' });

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
    cancel() { _cancelFn?.(); _cancelFn = null; },
  };
}

// ─── Scale Transition ─────────────────────────────────────────────────────────

/**
 * Scale transition: `from` scales down to 0 while `to` scales up from 0.
 * Both animate opacity simultaneously for a clean feel.
 */
export function scaleTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: TransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 400;
  const easing   = resolveEasing(config.easing);

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity   = '0';
    to.style.transform = 'scale(0)';

    const animFrom = animateEl(
      from,
      [
        { transform: 'scale(1)', opacity: '1' },
        { transform: 'scale(0)', opacity: '0' },
      ],
      duration, easing, () => {},
    );

    const animTo = animateEl(
      to,
      [
        { transform: 'scale(0)', opacity: '0' },
        { transform: 'scale(1)', opacity: '1' },
      ],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      from.style.opacity   = '0';
      from.style.transform = '';
      to.style.opacity     = '1';
      to.style.transform   = '';
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        from.style.transform = '';
        to.style.opacity     = '';
        to.style.transform   = '';
      },
    };
  });
}

// ─── Zoom Transition ──────────────────────────────────────────────────────────

/** Extended config for zoom. */
export interface ZoomTransitionConfig extends TransitionConfig {
  /** Starting scale of the incoming element. Default 1.4 (zoom out). */
  fromScale?: number;
}

/**
 * Zoom transition: the incoming element starts large and zooms to normal size,
 * while the outgoing element fades away.
 */
export function zoomTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: ZoomTransitionConfig = {},
): TransitionPlayer {
  const duration  = config.duration  ?? 500;
  const easing    = resolveEasing(config.easing);
  const fromScale = config.fromScale ?? 1.4;

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity   = '0';
    to.style.transform = `scale(${fromScale})`;

    const animFrom = animateEl(
      from,
      [{ opacity: '1' }, { opacity: '0' }],
      duration, easing, () => {},
    );

    const animTo = animateEl(
      to,
      [
        { transform: `scale(${fromScale})`, opacity: '0' },
        { transform: 'scale(1)',             opacity: '1' },
      ],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      from.style.opacity = '0';
      to.style.opacity   = '1';
      to.style.transform = '';
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        to.style.opacity   = '';
        to.style.transform = '';
      },
    };
  });
}

// ─── Spin Transition ──────────────────────────────────────────────────────────

/** Extended config for spin. */
export interface SpinTransitionConfig extends TransitionConfig {
  /** Total rotation in degrees. Default 360. */
  degrees?: number;
}

/**
 * Spin transition: `from` rotates and fades out; `to` rotates in from opposite
 * direction and fades in.
 */
export function spinTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: SpinTransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 600;
  const easing   = resolveEasing(config.easing);
  const deg      = config.degrees ?? 360;

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity   = '0';
    to.style.transform = `rotate(${-deg * 0.5}deg) scale(0.8)`;

    const animFrom = animateEl(
      from,
      [
        { transform: 'rotate(0deg) scale(1)',           opacity: '1' },
        { transform: `rotate(${deg}deg) scale(0.8)`,   opacity: '0' },
      ],
      duration, easing, () => {},
    );

    const animTo = animateEl(
      to,
      [
        { transform: `rotate(${-deg * 0.5}deg) scale(0.8)`, opacity: '0' },
        { transform: 'rotate(0deg) scale(1)',                 opacity: '1' },
      ],
      duration, easing, setProgress,
    );

    animTo.onfinish = () => {
      from.style.opacity   = '0';
      from.style.transform = '';
      to.style.opacity     = '1';
      to.style.transform   = '';
      resolve();
    };

    return {
      cancel() {
        animFrom.cancel();
        animTo.cancel();
        from.style.transform = '';
        to.style.opacity     = '';
        to.style.transform   = '';
      },
    };
  });
}

// ─── Blur Transition ──────────────────────────────────────────────────────────

/** Extended config for blur. */
export interface BlurTransitionConfig extends TransitionConfig {
  /** Maximum blur radius in pixels. Default 20. */
  maxBlur?: number;
}

/**
 * Blur transition: `from` blurs out and fades; `to` un-blurs and fades in.
 */
export function blurTransition(
  from: HTMLElement,
  to: HTMLElement,
  config: BlurTransitionConfig = {},
): TransitionPlayer {
  const duration = config.duration ?? 500;
  const easing   = resolveEasing(config.easing);
  const maxBlur  = config.maxBlur ?? 20;

  return makePlayer((resolve, _reject, setProgress) => {
    to.style.opacity = '0';
    to.style.filter  = `blur(${maxBlur}px)`;

    const animFrom = animateEl(
      from,
      [
        { filter: 'blur(0px)', opacity: '1' },
        { filter: `blur(${maxBlur}px)`, opacity: '0' },
      ],
      duration, easing, () => {},
    );

    const animTo = animateEl(
      to,
      [
        { filter: `blur(${maxBlur}px)`, opacity: '0' },
        { filter: 'blur(0px)',           opacity: '1' },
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
