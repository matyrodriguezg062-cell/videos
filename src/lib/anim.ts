import { Easing, interpolate, random, spring } from "remotion";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const CLAMP = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const easeInOut = Easing.bezier(0.45, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.5, 0, 0.75, 0);

/** Clamped, eased interpolation between two frames. */
export const lerp = (
  frame: number,
  from: number,
  to: number,
  a: number,
  b: number,
  easing: (t: number) => number = easeInOut,
) => interpolate(frame, [from, to], [a, b], { ...CLAMP, easing });

/** Springy 0→1 starting at `at`. Overshoots a bit — good for pop-ins. */
export const pop = (
  frame: number,
  at: number,
  config: { damping?: number; mass?: number; stiffness?: number } = {},
) =>
  spring({
    frame: frame - at,
    fps: FPS,
    config: { damping: 10, mass: 0.6, stiffness: 120, ...config },
  });

/** Smooth 0→1 without overshoot. */
export const settle = (frame: number, at: number, dur = 12) =>
  lerp(frame, at, at + dur, 0, 1, easeOut);

/** Value from keyframes: [[frame, value], ...] with easing per segment. */
export const track = (
  frame: number,
  keys: Array<[number, number]>,
  easing: (t: number) => number = easeInOut,
) => {
  if (keys.length === 1) return keys[0][1];
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (frame <= f1) {
      return interpolate(frame, [f0, f1], [v0, v1], { ...CLAMP, easing });
    }
  }
  return keys[keys.length - 1][1];
};

export const wave = (frame: number, speed = 0.1, amp = 1, phase = 0) =>
  Math.sin(frame * speed + phase) * amp;

/** Deterministic camera-shake offset that decays after `at`. */
export const shake = (frame: number, at: number, dur = 12, amp = 18) => {
  const t = frame - at;
  if (t < 0 || t > dur) return { x: 0, y: 0, r: 0 };
  const k = (1 - t / dur) * amp;
  return {
    x: (random(`sx${frame}`) - 0.5) * 2 * k,
    y: (random(`sy${frame}`) - 0.5) * 2 * k,
    r: (random(`sr${frame}`) - 0.5) * 0.08 * k,
  };
};

export const seeded = (seed: string | number) => random(seed);
