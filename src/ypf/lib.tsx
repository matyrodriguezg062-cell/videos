import React, { createContext, useContext, useId } from "react";
import B from "./beats.json";

export { B };
export const INK = "#1a1426";
export const FONT = "Baloo";
export const W = 1080;
export const H = 1920;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** progreso 0..1 entre dos tiempos */
export const p = (t: number, from: number, dur: number) =>
  clamp((t - from) / dur);
export const io = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const out = (k: number) => 1 - Math.pow(1 - k, 3);
export const inn = (k: number) => k * k * k;
export const back = (k: number) =>
  1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
export const elastic = (k: number) =>
  k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -9 * k) * Math.sin(((k * 10 - 0.75) * 2 * Math.PI) / 3) + 1;
/** golpe que decae: 1 en el instante, 0 al terminar */
export const hit = (t: number, at: number, dur = 0.5) =>
  t < at ? 0 : Math.pow(1 - clamp((t - at) / dur), 2);
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const sin = (t: number, hz = 1, ph = 0) =>
  Math.sin(t * hz * Math.PI * 2 + ph);

/* ---------- cámara con parallax ---------- */
type CamState = { x: number; y: number; z: number; r: number };
const CamCtx = createContext<CamState>({ x: 540, y: 960, z: 1, r: 0 });
export const Cam: React.FC<
  Partial<CamState> & { t: number; shake?: number; children: React.ReactNode }
> = ({ x = 540, y = 960, z = 1, r = 0, t, shake = 0, children }) => {
  const s = shake * 34;
  const v = {
    x: x + sin(t, 0.21) * 7 + sin(t, 13.7) * s,
    y: y + sin(t, 0.17, 1) * 7 + sin(t, 11.3, 2) * s,
    z,
    r: r + sin(t, 0.13, 2) * 0.25 + sin(t, 9.1) * shake * 1.2,
  };
  return <CamCtx.Provider value={v}>{children}</CamCtx.Provider>;
};
/** d = cercanía: 1 plano de acción, <1 fondo, >1 primer plano */
export const Layer: React.FC<{ d?: number; children: React.ReactNode }> = ({
  d = 1,
  children,
}) => {
  const c = useContext(CamCtx);
  const z = 1 + (c.z - 1) * (d < 1 ? 0.35 + 0.65 * d : d);
  const x = 540 + (c.x - 540) * d;
  const y = 960 + (c.y - 960) * d;
  return (
    <g
      transform={`translate(540 960) rotate(${c.r}) scale(${z}) translate(${-x} ${-y})`}
    >
      {children}
    </g>
  );
};

/* ---------- primitivas con acabado de ilustración ---------- */
export const G: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  sx?: number;
  sy?: number;
  r?: number;
  o?: number;
  children: React.ReactNode;
}> = ({ x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, o = 1, children }) =>
  o <= 0.001 || s === 0 ? null : (
    <g
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s * sx} ${s * sy})`}
      opacity={o}
    >
      {children}
    </g>
  );

export const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "u");

/** forma con sombra en media luna, brillo y contorno grueso */
export const Shape: React.FC<{
  d: string;
  fill: string;
  shade?: string;
  sw?: number;
  dx?: number;
  dy?: number;
  children?: React.ReactNode;
}> = ({ d, fill, shade = "rgba(20,8,50,.28)", sw = 9, dx = -16, dy = -10, children }) => {
  const id = useUid();
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {children}
        <path
          d={`M-3000-3000H3000V3000H-3000Z ${d}`}
          transform={`translate(${dx} ${dy})`}
          fill={shade}
          fillRule="evenodd"
        />
        <path
          d={d}
          fill="none"
          stroke="rgba(255,255,255,.35)"
          strokeWidth={10}
          transform="translate(9 9)"
          strokeDasharray="0"
          opacity={0.55}
        />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};
export const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
export const el = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

export const Txt: React.FC<{
  x?: number;
  y?: number;
  size?: number;
  fill?: string;
  stroke?: string;
  sw?: number;
  anchor?: "start" | "middle" | "end";
  children: React.ReactNode;
}> = ({ x = 0, y = 0, size = 60, fill = "#fff", stroke = INK, sw = 0, anchor = "middle", children }) => (
  <text
    x={x}
    y={y}
    fontFamily={FONT}
    fontWeight={800}
    fontSize={size}
    fill={fill}
    stroke={sw ? stroke : "none"}
    strokeWidth={sw}
    strokeLinejoin="round"
    paintOrder="stroke"
    textAnchor={anchor}
  >
    {children}
  </text>
);

/** cifra gigante con entrada elástica */
export const Big: React.FC<{
  t: number;
  at: number;
  x?: number;
  y: number;
  size?: number;
  fill?: string;
  r?: number;
  sub?: string;
  children: React.ReactNode;
}> = ({ t, at, x = 540, y, size = 200, fill = "#ffd23f", r = -4, sub, children }) => {
  if (t < at) return null;
  const k = p(t, at, 0.55);
  const s = lerp(2.4, 1, out(p(t, at, 0.14))) + (k < 1 ? (elastic(k) - 1) * 0.12 : 0);
  return (
    <G x={x} y={y + sin(t, 0.7) * 5} s={s} r={r + sin(t, 0.5) * 0.8} o={p(t, at, 0.06)}>
      <Txt y={12} size={size} fill={INK} sw={size * 0.2} stroke={INK}>{children}</Txt>
      <Txt size={size} fill={fill} sw={size * 0.13}>{children}</Txt>
      {sub ? <Txt y={size * 0.2 + 52} size={52} sw={16}>{sub}</Txt> : null}
    </G>
  );
};

export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 1 }) => {
  const id = useUid();
  return (
    <g opacity={o}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c} stopOpacity={1} />
        <stop offset="0.35" stopColor={c} stopOpacity={0.4} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
};
export const Grad: React.FC<{ stops: string[]; y?: number; h?: number }> = ({ stops, y = -900, h = 3700 }) => {
  const id = useUid();
  return (
    <g>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => (
          <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
        ))}
      </linearGradient>
      <rect x={-1500} y={y} width={4080} height={h} fill={`url(#${id})`} />
    </g>
  );
};
/** haz de luz volumétrica */
export const Beam: React.FC<{ x: number; y: number; len: number; a: number; w0?: number; w1: number; c: string; o?: number }> = ({ x, y, len, a, w0 = 30, w1, c, o = 0.5 }) => {
  const id = useUid();
  return (
    <G x={x} y={y} r={a} o={o}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c} stopOpacity={0.9} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </linearGradient>
      <path d={`M${-w0} 0H${w0}L${w1} ${len}H${-w1}Z`} fill={`url(#${id})`} />
    </G>
  );
};
export const Motes: React.FC<{ t: number; n?: number; c?: string; seed?: number }> = ({ t, n = 26, c = "#fff2c4", seed = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const k = i + seed * 100;
      const y = 1900 - ((rnd(k) * 1900 + t * (20 + rnd(k + 9) * 50)) % 2000);
      return (
        <circle key={i} cx={rnd(k + 3) * 1080 + sin(t, 0.2, k) * 40} cy={y} r={2 + rnd(k + 5) * 5} fill={c} opacity={0.25 + 0.35 * Math.abs(sin(t, 0.3, k))} />
      );
    })}
  </g>
);
/** nube de polvo/impacto: silueta única con contorno, se abre en dos lados */
export const Dust: React.FC<{ t: number; at: number; x: number; y: number; c?: string; n?: number; w?: number }> = ({ t, at, x, y, c = "#e8c9a0", n = 12, w = 520 }) => {
  const k = p(t, at, 0.7);
  if (k <= 0 || k >= 1) return null;
  const q = Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? 1 : -1, d = 0.35 + 0.65 * rnd(i + 2);
    return { x: x + side * w * d * (0.25 + 0.75 * out(k)), y: y - 14 - rnd(i + 4) * 90 * out(k), r: (30 + rnd(i) * 46) * Math.pow(1 - k, 0.8) * (0.6 + 0.4 * out(p(k, 0, 0.2))) };
  });
  return (
    <g>
      {q.map((o, i) => <circle key={i} cx={o.x} cy={o.y} r={o.r + 8} fill={INK} />)}
      {q.map((o, i) => <circle key={i} cx={o.x} cy={o.y} r={o.r} fill={c} />)}
      {q.map((o, i) => <circle key={i} cx={o.x - o.r * 0.2} cy={o.y - o.r * 0.25} r={o.r * 0.6} fill="#fff" opacity={0.35} />)}
    </g>
  );
};
/** líneas de impacto radiales */
export const Burst: React.FC<{ t: number; at: number; x: number; y: number; c?: string; r?: number }> = ({ t, at, x, y, c = "#fff", r = 420 }) => {
  const k = p(t, at, 0.4);
  if (k <= 0 || k >= 1) return null;
  return (
    <g stroke={c} strokeLinecap="round" opacity={1 - k}>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + rnd(i) * 0.2;
        const r1 = r * (0.5 + out(k)), r0 = r1 - 150 * (1 - k);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} strokeWidth={16 * (1 - k)} />;
      })}
    </g>
  );
};
export const usd = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
