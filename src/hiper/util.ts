import tl from "./timeline.json";
import { Easing, interpolate } from "remotion";

export const INK = "#1b1016";
export const FPS = 30;
export const DURATION = tl.duration;

type Word = { t: number; e: number; w: string };
export const lines = tl.lines as { id: string; start: number; end: number; words: Word[] }[];
export const env = tl.env as number[];

/** Segundo absoluto en que se pronuncia la palabra n de una frase. */
export const at = (id: string, n = 0) => {
  const l = lines.find((x) => x.id === id);
  if (!l) throw new Error(`Frase inexistente: ${id}`);
  return Math.max(0, l.words[n].t);
};

const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const io = Easing.inOut(Easing.cubic);
export const out = Easing.out(Easing.cubic);
export const inn = Easing.in(Easing.cubic);
/** Interpolación con límites y suavizado. */
export const m = (t: number, a: number, b: number, from: number, to: number, e = io) =>
  interpolate(t, [a, Math.max(a + 0.0001, b)], [from, to], { ...c, easing: e });
/** Aparición elástica 0→1 con rebote. */
export const pop = (t: number, a: number, d = 0.45) => {
  if (t <= a) return 0;
  const x = (t - a) / d;
  return 1 - Math.exp(-6 * x) * Math.cos(9 * x);
};
export const sin = (t: number, hz: number, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
