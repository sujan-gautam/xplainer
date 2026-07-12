/**
 * morph.ts — SVG Path Morphing
 *
 * Interpolates between SVG path `d` attribute strings to produce smooth
 * shape morphing. Paths must have the same number of commands and coordinates
 * for accurate interpolation. Also supports multi-state shape interpolation.
 */

// ---------------------------------------------------------------------------
// Low-level path parsing / interpolation
// ---------------------------------------------------------------------------

/** A single parsed path command with its letter and numeric arguments. */
interface PathCommand {
  letter: string;
  args: number[];
}

/**
 * Naïve SVG path parser. Extracts commands and their numeric arguments.
 * Handles absolute + relative commands, implicit lineto repetitions.
 */
function parsePath(d: string): PathCommand[] {
  // Tokenize: split on command letters while keeping them
  const tokens = d.trim().match(/[MmZzLlHhVvCcSsQqTtAa][^MmZzLlHhVvCcSsQqTtAa]*/g);
  if (!tokens) return [];

  const commands: PathCommand[] = [];
  for (const token of tokens) {
    const letter = token[0];
    const rest = token.slice(1).trim();
    // Parse all numbers (including negative, scientific notation)
    const nums = rest.match(/-?[0-9]*\.?[0-9]+(?:[eE][+-]?[0-9]+)?/g);
    const args = nums ? nums.map(Number) : [];
    commands.push({ letter, args });
  }
  return commands;
}

/** Serialize parsed commands back to a path `d` string. */
function serializePath(commands: PathCommand[]): string {
  return commands
    .map((cmd) =>
      cmd.args.length > 0
        ? `${cmd.letter} ${cmd.args.map((n) => n.toFixed(4)).join(' ')}`
        : cmd.letter
    )
    .join(' ');
}

/**
 * Linearly interpolate two parsed path command arrays at t (0–1).
 * Both arrays must have the same structure.
 */
function interpolateCommands(
  from: PathCommand[],
  to: PathCommand[],
  t: number
): PathCommand[] {
  const len = Math.min(from.length, to.length);
  const result: PathCommand[] = [];
  for (let i = 0; i < len; i++) {
    const fc = from[i];
    const tc = to[i];
    const argLen = Math.min(fc.args.length, tc.args.length);
    const args = [];
    for (let j = 0; j < argLen; j++) {
      args.push(fc.args[j] + (tc.args[j] - fc.args[j]) * t);
    }
    // Keep the letter from the "from" path (they should match)
    result.push({ letter: fc.letter, args });
  }
  return result;
}

// ---------------------------------------------------------------------------
// Easing helpers
// ---------------------------------------------------------------------------

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeIn(t: number): number {
  return t * t * t;
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function applyEasing(t: number, easing?: string): number {
  switch (easing) {
    case 'ease-in': return easeIn(t);
    case 'ease-out': return easeOut(t);
    case 'ease-in-out': return easeInOut(t);
    case 'linear': return t;
    default: return easeInOut(t);
  }
}

// ---------------------------------------------------------------------------
// Helpers to resolve elements from string or element references
// ---------------------------------------------------------------------------

function resolvePathEl(ref: SVGPathElement | string): SVGPathElement {
  if (typeof ref === 'string') {
    const el = document.querySelector<SVGPathElement>(ref);
    if (!el) throw new Error(`[morph] Element not found: "${ref}"`);
    return el;
  }
  return ref;
}

// ---------------------------------------------------------------------------
// morphPaths
// ---------------------------------------------------------------------------

export interface MorphPathsConfig {
  /** Duration in milliseconds. Default: 800 */
  duration?: number;
  /** CSS easing string. Default: 'ease-in-out' */
  easing?: string;
  /** If true, does not replace fromEl's path but animates a clone. Default: false */
  additive?: boolean;
}

export interface MorphPathsController {
  play(): Promise<void>;
  reverse(): Promise<void>;
}

/**
 * Morphs an SVG path from one shape to another by interpolating the `d` attribute.
 *
 * The source and target must have the same number of path commands and parameters.
 * Both `fromEl` and `toEl` can be selectors or SVGPathElement references.
 *
 * The animation updates `fromEl`'s `d` attribute in place.
 *
 * @param fromEl - The path element to animate (mutated in place)
 * @param toEl   - The target path element (used as reference only, not mutated)
 * @param config - Morph configuration
 */
export function morphPaths(
  fromEl: SVGPathElement | string,
  toEl: SVGPathElement | string,
  config: MorphPathsConfig = {}
): MorphPathsController {
  const { duration = 800, easing = 'ease-in-out' } = config;

  let rafId: number | null = null;

  function doMorph(from: SVGPathElement, to: SVGPathElement, forward: boolean): Promise<void> {
    const fromD = from.getAttribute('d') ?? '';
    const toD = to.getAttribute('d') ?? '';

    const fromCmds = parsePath(forward ? fromD : toD);
    const toCmds = parsePath(forward ? toD : fromD);

    if (fromCmds.length === 0 || toCmds.length === 0) {
      return Promise.reject(new Error('[morphPaths] One or both paths have no commands'));
    }

    return new Promise<void>((resolve) => {
      const startTime = performance.now();

      function frame(now: number): void {
        const elapsed = now - startTime;
        const rawT = Math.min(elapsed / duration, 1);
        const t = applyEasing(rawT, easing);

        const interpolated = interpolateCommands(fromCmds, toCmds, t);
        from.setAttribute('d', serializePath(interpolated));

        if (rawT < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          // Commit final state
          from.setAttribute('d', to.getAttribute('d') ?? serializePath(toCmds));
          rafId = null;
          resolve();
        }
      }

      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(frame);
    });
  }

  return {
    play(): Promise<void> {
      const from = resolvePathEl(fromEl);
      const to = resolvePathEl(toEl);
      return doMorph(from, to, true);
    },
    reverse(): Promise<void> {
      const from = resolvePathEl(fromEl);
      const to = resolvePathEl(toEl);
      return doMorph(from, to, false);
    },
  };
}

// ---------------------------------------------------------------------------
// shapeInterpolation — multi-state path morphing
// ---------------------------------------------------------------------------

export interface ShapeInterpolationConfig {
  /** Default transition duration in ms. Default: 600 */
  duration?: number;
  /** Default easing. Default: 'ease-in-out' */
  easing?: string;
  /** Delay between each state during playSequence, in ms. Default: 0 */
  statePause?: number;
}

export interface ShapeInterpolationController {
  /** Animate to the state at a given index. */
  goTo(index: number, duration?: number): Promise<void>;
  /** Play through all states in sequence, optionally looping. */
  playSequence(loop?: boolean): void;
  /** Stop any running sequence. */
  stop(): void;
}

/**
 * Manages transitions between multiple path shape states for a single element.
 * Each state is a `d` attribute string. The element transitions smoothly
 * between states on demand.
 *
 * @param el     - The SVG path element to animate
 * @param states - Array of `d` attribute strings representing shape states
 * @param config - Interpolation configuration
 */
export function shapeInterpolation(
  el: SVGPathElement,
  states: string[],
  config: ShapeInterpolationConfig = {}
): ShapeInterpolationController {
  const {
    duration: defaultDuration = 600,
    easing: defaultEasing = 'ease-in-out',
    statePause = 0,
  } = config;

  if (states.length < 2) throw new Error('[shapeInterpolation] Need at least 2 states');

  let rafId: number | null = null;
  let sequenceRunning = false;

  function morphTo(fromD: string, toD: string, dur: number, ease: string): Promise<void> {
    const fromCmds = parsePath(fromD);
    const toCmds = parsePath(toD);

    return new Promise<void>((resolve) => {
      const startTime = performance.now();

      function frame(now: number): void {
        const elapsed = now - startTime;
        const rawT = Math.min(elapsed / dur, 1);
        const t = applyEasing(rawT, ease);
        el.setAttribute('d', serializePath(interpolateCommands(fromCmds, toCmds, t)));

        if (rawT < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          el.setAttribute('d', toD);
          rafId = null;
          resolve();
        }
      }

      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(frame);
    });
  }

  let currentIndex = 0;

  return {
    async goTo(index: number, duration = defaultDuration): Promise<void> {
      if (index < 0 || index >= states.length) {
        throw new RangeError(`[shapeInterpolation] Index ${index} out of range`);
      }
      const fromD = el.getAttribute('d') ?? states[currentIndex];
      const toD = states[index];
      await morphTo(fromD, toD, duration, defaultEasing);
      currentIndex = index;
    },

    playSequence(loop = false): void {
      if (sequenceRunning) return;
      sequenceRunning = true;

      async function run(): Promise<void> {
        let idx = 0;
        while (sequenceRunning) {
          const nextIdx = (idx + 1) % states.length;
          const fromD = states[idx];
          const toD = states[nextIdx];
          await morphTo(fromD, toD, defaultDuration, defaultEasing);
          currentIndex = nextIdx;

          if (statePause > 0) {
            await new Promise<void>((r) => setTimeout(r, statePause));
          }

          idx = nextIdx;
          if (!loop && idx === 0) {
            sequenceRunning = false;
          }
        }
      }

      run();
    },

    stop(): void {
      sequenceRunning = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
}
