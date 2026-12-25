import React, { useId } from "react";
import { Easing, interpolate } from "remotion";
import lines from "../haiti-words.json";

export const INK = "#170d14";
export const FONT = "Baloo2";

/** Instante (s) en que se pronuncia la n-ésima aparición de una palabra. */
export const at = (line: string, word: string, n = 0): number => {
  const l = lines.find((x) => x.id === line);
  const w = l?.words.filter((x) => x.w === word)[n];
  if (!w) throw new Error(`No existe "${word}" en ${line}`);
  return w.s;
};
export const lineStart = (id: string) => lines.find((l) => l.id === id)!.start;

/** Progreso 0..1 entre a y b con suavizado. */
export const pr = (
  t: number,
  a: number,
  b: number,
  ease: (x: number) => number = Easing.inOut(Easing.cubic),
) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
export const out = Easing.out(Easing.cubic);
export const lin = (x: number) => x;
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Aparición elástica con rebote. */
export const pop = (t: number, a: number, d = 0.45) => {
  const x = (t - a) / d;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(2, -9 * x) * Math.cos(x * 9.5);
};
export const wob = (t: number, hz: number, amp: number, ph = 0) =>
  Math.sin(t * hz * Math.PI * 2 + ph) * amp;
export const shake = (t: number, a: number, amp: number, d = 0.45) => {
  const k = t < a || t > a + d ? 0 : 1 - (t - a) / d;
  return [Math.sin(t * 97) * amp * k, Math.cos(t * 83) * amp * k] as const;
};
export const useUid = () => "u" + useId().replace(/[^a-zA-Z0-9]/g, "");

export type SP = React.SVGProps<SVGPathElement>;
/** Trazo con contorno negro grueso, base de todo el estilo. */
export const P: React.FC<SP> = (p) => (
  <path stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" {...p} />
);

export const Cam: React.FC<{
  x?: number;
  y?: number;
  z?: number;
  r?: number;
  children: React.ReactNode;
}> = ({ x = 540, y = 960, z = 1, r = 0, children }) => (
  <g transform={`translate(540 960) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}>
    {children}
  </g>
);

export const Txt: React.FC<{
  x: number;
  y: number;
  size: number;
  fill?: string;
  sw?: number;
  rot?: number;
  scale?: number;
  anchor?: "middle" | "start" | "end";
  opacity?: number;
  stroke?: string;
  children: React.ReactNode;
}> = ({ x, y, size, fill = "#fff", sw = 0, rot = 0, scale = 1, anchor = "middle", opacity = 1, stroke = INK, children }) => (
  <text
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}
    textAnchor={anchor}
    fontFamily={FONT}
    fontWeight={800}
    fontSize={size}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
    paintOrder="stroke"
    opacity={opacity}
  >
    {children}
  </text>
);

/** Halo de luz volumétrica. */
export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 1 }) => {
  const id = useUid();
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={o}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c} stopOpacity={0.95} />
        <stop offset="0.4" stopColor={c} stopOpacity={0.4} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
};

/** Rayos de luz que giran lentamente. */
export const Rays: React.FC<{ x: number; y: number; t: number; c?: string; n?: number; r?: number; o?: number }> = ({
  x, y, t, c = "#fff3c4", n = 12, r = 1700, o = 0.35,
}) => {
  const id = useUid();
  return (
    <g opacity={o} style={{ mixBlendMode: "screen" }}>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={r}>
        <stop offset="0" stopColor={c} stopOpacity={0.9} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </radialGradient>
      <g transform={`translate(${x} ${y}) rotate(${t * 7})`} fill={`url(#${id})`}>
        {new Array(n).fill(0).map((_, i) => (
          <path key={i} transform={`rotate(${(i * 360) / n})`} d={`M0 0L${r} ${-r * 0.13}L${r} ${r * 0.13}Z`} />
        ))}
      </g>
    </g>
  );
};

export const Sky: React.FC<{ c: [string, string, string]; h?: number }> = ({ c, h = 1300 }) => {
  const id = useUid();
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={-100} x2={0} y2={h}>
        <stop offset="0" stopColor={c[0]} />
        <stop offset="0.55" stopColor={c[1]} />
        <stop offset="1" stopColor={c[2]} />
      </linearGradient>
      <rect x={-900} y={-900} width={2900} height={3800} fill={`url(#${id})`} />
    </>
  );
};

/** Relleno con degradado vertical en coordenadas del objeto. */
export const Grad: React.FC<{ id: string; a: string; b: string; h?: boolean }> = ({ id, a, b, h }) => (
  <linearGradient id={id} x1="0" y1="0" x2={h ? "1" : "0"} y2={h ? "0" : "1"}>
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);
