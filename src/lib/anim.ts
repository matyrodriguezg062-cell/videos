import { Easing, interpolate, spring } from "remotion";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const INK = "#16131c";

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Interpola con easing suave y valores fijos fuera del rango. */
export const ease = (f: number, from: number, to: number, a = 0, b = 1, e = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [from, to], [a, b], { ...clampOpts, easing: e });

export const lin = (f: number, input: number[], output: number[]) => interpolate(f, input, output, clampOpts);

/** Resorte que arranca en `start` (pop-in con rebote). */
export const pop = (f: number, start: number, damping = 11, mass = 0.6) =>
  spring({ frame: f - start, fps: FPS, config: { damping, mass, stiffness: 140 } });

/** Oscilación senoidal para movimiento ambiental continuo. */
export const wave = (f: number, period: number, amp = 1, phase = 0) => Math.sin((f / period) * Math.PI * 2 + phase) * amp;

/** Parpadeo natural: devuelve escala Y de los ojos (1 abierto, ~0.1 cerrado). */
export const blink = (f: number, seed = 0) => {
  const cycle = 96 + (seed % 5) * 17;
  const p = (f + seed * 31) % cycle;
  return p < 3 ? 0.12 + Math.abs(p - 1.5) * 0.4 : 1;
};

/** Hablar: apertura de boca 0..1 pseudoaleatoria y orgánica. */
export const talk = (f: number, active: boolean) =>
  active ? Math.max(0, 0.45 + 0.35 * Math.sin(f * 1.9) + 0.25 * Math.sin(f * 3.3 + 1)) : 0;

export const msToFrame = (ms: number) => Math.round((ms / 1000) * FPS);

export const safeId = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "");
