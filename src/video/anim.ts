import { Easing, interpolate, spring } from "remotion";

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** smooth 0..1 between frames a and b */
export const prog = (f: number, a: number, b: number, e = ease) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: e,
  });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** keyframes: [[frame, value], ...] eased */
export const kf = (f: number, keys: [number, number][], e = ease) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1] = keys[i + 1];
    if (f <= f1) return lerp(v0, v1, prog(f, f0, f1, e));
  }
  return keys[keys.length - 1][1];
};

export const pop = (f: number, at: number, fps = 30, damping = 11) =>
  spring({ frame: f - at, fps, config: { damping, stiffness: 170, mass: 0.7 } });

export const wobble = (f: number, speed = 0.08, amp = 1, phase = 0) =>
  Math.sin(f * speed + phase) * amp;

/** talking mouth amount 0..1 */
export const talk = (f: number, on: boolean) =>
  on ? Math.max(0, Math.sin(f * 0.9) * 0.6 + Math.sin(f * 1.7) * 0.4) : 0;

/** blink: returns eye openness 0..1 */
export const blink = (f: number, offset = 0) => {
  const p = (f + offset) % 97;
  return p < 3 ? Math.abs(p - 1.5) / 1.5 : 1;
};
