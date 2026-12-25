import narration from "../data/narration.json";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const INK = "#17111f";
export const DURATION = narration.duration;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Ease = (x: number) => number;
export const linear: Ease = (x) => x;
export const inOut: Ease = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const out: Ease = (x) => 1 - Math.pow(1 - x, 3);
export const inn: Ease = (x) => x * x * x;

/** Progreso 0..1 entre dos instantes. */
export const prog = (t: number, a: number, b: number, e: Ease = inOut) =>
  e(clamp((t - a) / (b - a)));

/** Aparición elástica (0 → rebote → 1). */
export const pop = (t: number, at: number, speed = 1) => {
  const x = (t - at) * speed;
  return x <= 0 ? 0 : 1 - Math.exp(-9 * x) * Math.cos(15 * x);
};

/** Oscilación orgánica: suma de senos con fases distintas. */
export const wob = (t: number, f = 1, seed = 0) =>
  Math.sin(t * f * 6.283 + seed) * 0.65 +
  Math.sin(t * f * 6.283 * 0.53 + seed * 2.3) * 0.35;

export const shake = (t: number, at: number, amp = 26, dur = 0.45) => {
  const x = (t - at) / dur;
  if (x < 0 || x > 1) return [0, 0] as const;
  const k = amp * (1 - x) * (1 - x);
  return [Math.sin(t * 91) * k, Math.cos(t * 77) * k] as const;
};

const lines = Object.fromEntries(narration.lines.map((l) => [l.id, l]));
export type LineId = (typeof narration.lines)[number]["id"];
export const line = (id: LineId) => lines[id];
/** Instante en que se pronuncia la palabra `i` de una línea. */
export const cue = (id: LineId, i = 0) => lines[id].words[i].s;

export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
