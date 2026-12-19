import { Easing, interpolate, spring } from "remotion";
import timeline from "./timeline.json";

export const FPS = timeline.fps;
export const W = 1080;
export const H = 1920;
export const TOTAL_FRAMES = Math.round(timeline.duration * FPS);

export type SceneId = keyof typeof timeline.scenes;
const order = Object.keys(timeline.scenes) as SceneId[];

/** Frame where a scene starts. */
export const sceneStart = (id: SceneId) =>
  Math.round(timeline.scenes[id] * FPS);

/** Length of a scene in frames (until the next one starts). */
export const sceneLength = (id: SceneId) => {
  const i = order.indexOf(id);
  const next =
    i + 1 < order.length
      ? timeline.scenes[order[i + 1]]
      : timeline.duration;
  return Math.round((next - timeline.scenes[id]) * FPS);
};

/** Seconds (absolute, as in words.json) to frames relative to a scene. */
export const at = (id: SceneId, seconds: number) =>
  Math.round(seconds * FPS) - sceneStart(id);

export const INK = "#17141f";
export const OUTLINE = 7;

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** Tween between two values over [from, to] frames with smooth easing. */
export const tween = (
  frame: number,
  from: number,
  to: number,
  a: number,
  b: number,
  easing = ease,
) => interpolate(frame, [from, to], [a, b], { ...clamp, easing });

/** Bouncy 0→1 pop-in starting at `delay`. */
export const pop = (frame: number, delay: number, damping = 11) =>
  spring({
    frame: frame - delay,
    fps: FPS,
    config: { damping, stiffness: 160, mass: 0.7 },
  });

/** Gentle idle oscillation. */
export const wobble = (frame: number, speed = 1, amp = 1, phase = 0) =>
  Math.sin((frame / FPS) * Math.PI * 2 * speed + phase) * amp;

/** Deterministic pseudo random in [0,1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
