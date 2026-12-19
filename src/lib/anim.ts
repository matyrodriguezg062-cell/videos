import { Easing, interpolate, spring } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Clamped interpolate with optional easing */
export const tween = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = Easing.bezier(0.45, 0, 0.2, 1),
) => interpolate(f, input, output, { ...clamp, easing });

export const pop = (f: number, at: number, fps = 30, damping = 11, stiffness = 170) =>
  spring({ frame: f - at, fps, config: { damping, stiffness, mass: 0.7 } });

export const soft = (f: number, at: number, fps = 30) =>
  spring({ frame: f - at, fps, config: { damping: 200, stiffness: 80 } });

/** Smooth organic wobble */
export const wob = (f: number, speed = 1, amp = 1, phase = 0) =>
  (Math.sin(f * 0.07 * speed + phase) * 0.6 + Math.sin(f * 0.031 * speed + phase * 1.7) * 0.4) * amp;

/** Mouth opening driven by narration words in [startFrame, endFrame] */
export const talk = (f: number, from: number, to: number) => {
  if (f < from || f > to) return 0;
  const v = Math.abs(Math.sin(f * 0.9)) * 0.7 + Math.abs(Math.sin(f * 0.37)) * 0.3;
  return v;
};

/** Pseudo-random deterministic number */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 9301.17 + 49297.3) * 233280.1;
  return x - Math.floor(x);
};

export const ease = Easing;
