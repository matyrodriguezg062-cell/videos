import React, { createContext, useContext, useId } from "react";
import { random } from "remotion";

/* ---------- constantes de estilo ---------- */
export const INK = "#1b1128";
export const LW = 9;
export const P = {
  green: "#3fb56b", greenD: "#1f7a4a", peso: "#5b8def", gold: "#ffc53a", red: "#ef3e4a",
  cream: "#fff3d6", purple: "#6a3fa0", teal: "#1fa7a0", orange: "#ff8a3c", stone: "#ecd3a4",
};

/* ---------- tiempo y easing ---------- */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0→1 suave entre a y b (segundos) */
export const seg = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const segIn = (t: number, a: number, b: number) => clamp((t - a) / (b - a)) ** 3;
export const segOut = (t: number, a: number, b: number) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
/** resorte con rebote, 0 antes de a */
export const pop = (t: number, a: number, s = 8, w = 15) => { const x = t - a; return x <= 0 ? 0 : 1 - Math.exp(-s * x) * Math.cos(w * x); };
/** golpe que decae */
export const hit = (t: number, a: number, d = 7) => (t < a ? 0 : Math.exp(-d * (t - a)));
export const wob = (t: number, hz: number, amp: number, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph) * amp;
export const shake = (t: number, k: number) => [Math.sin(t * 91) * k, Math.cos(t * 77) * k] as const;

/* ---------- color ---------- */
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hx(a), B = hx(b);
  return "#" + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, "0")).join("");
};
export const dark = (c: string, k = 0.32) => mix(c, "#3a1560", k);
export const light = (c: string, k = 0.35) => mix(c, "#fff6d8", k);

/* ---------- paths ---------- */
export const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
export const ell = (cx: number, cy: number, a: number, b = a) =>
  `M${cx - a} ${cy}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
export const poly = (p: number[][]) => "M" + p.map((q) => q.join(" ")).join("L") + "Z";

export const useSafeId = () => "i" + useId().replace(/[^a-zA-Z0-9]/g, "");

/** Forma con contorno grueso + sombra cel automática (luz arriba-izquierda) */
export const Cel: React.FC<{ d: string; c: string; s?: string; w?: number; dx?: number; dy?: number; children?: React.ReactNode }> = ({ d, c, s, w = LW, dx = -12, dy = -11, children }) => {
  const id = useSafeId();
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={s ?? dark(c)} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={c} transform={`translate(${dx} ${dy})`} />
        {children}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
};

export const Txt: React.FC<{ x: number; y: number; s: number; c?: string; o?: number; st?: string; rot?: number; ls?: number; children: React.ReactNode }> = ({ x, y, s, c = "#fff", o, st = INK, rot = 0, ls = 0, children }) => (
  <text x={x} y={y} fontFamily="Baloo" fontWeight={800} fontSize={s} fill={c} textAnchor="middle" letterSpacing={ls}
    stroke={st} strokeWidth={o ?? s * 0.17} paintOrder="stroke" strokeLinejoin="round" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>
);
export const G: React.FC<{ x?: number; y?: number; s?: number; sx?: number; sy?: number; r?: number; o?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0, o, children }) =>
  s <= 0.001 ? null : <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * sx} ${s * sy})`} opacity={o}>{children}</g>;

/* ---------- cámara con parallax ---------- */
type C = { x: number; y: number; z: number; r: number };
const CamCtx = createContext<C>({ x: 540, y: 960, z: 1, r: 0 });
export const Cam: React.FC<Partial<C> & { children: React.ReactNode }> = ({ x = 540, y = 960, z = 1, r = 0, children }) => (
  <CamCtx.Provider value={{ x, y, z, r }}>{children}</CamCtx.Provider>
);
/** d=1 plano de acción, <1 fondo, >1 primer plano */
export const Layer: React.FC<{ d?: number; children: React.ReactNode }> = ({ d = 1, children }) => {
  const c = useContext(CamCtx);
  const z = 1 + (c.z - 1) * d;
  return <g transform={`translate(540 960) rotate(${c.r}) scale(${z}) translate(${-(540 + (c.x - 540) * d)} ${-(960 + (c.y - 960) * d)})`}>{children}</g>;
};

/* ---------- extremidades "manguera" ---------- */
export const Limb: React.FC<{ a: number[]; b: number[]; bend?: number; c: string; w?: number }> = ({ a, b, bend = 0, c, w = 40 }) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const d = `M${a[0]} ${a[1]}Q${mx - (dy / L) * bend * 2} ${my + (dx / L) * bend * 2} ${b[0]} ${b[1]}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={w + LW * 2} />
      <path d={d} stroke={dark(c)} strokeWidth={w} />
      <path d={d} stroke={c} strokeWidth={w * 0.62} transform={`translate(${-w * 0.13} ${-w * 0.13})`} />
    </g>
  );
};
export const Hand: React.FC<{ x: number; y: number; r?: number; c: string; kind?: "fist" | "open"; s?: number }> = ({ x, y, r = 0, c, kind = "fist", s = 1 }) => (
  <G x={x} y={y} r={r} s={s}>
    {kind === "open" ? (
      <>
        {[-58, -20, 18, 56].map((a, i) => <Limb key={i} a={[0, 0]} b={[Math.sin((a * Math.PI) / 180) * 44, -Math.cos((a * Math.PI) / 180) * 44]} c={c} w={15} />)}
        <path d={ell(0, 0, 25, 25)} fill={c} />
      </>
    ) : (
      <>
        <Cel d={ell(0, 0, 30, 27)} c={c} w={8} dx={-7} dy={-6} />
        <path d="M-8 -8q10 -6 20 0M-8 4q10 -6 20 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </>
    )}
  </G>
);

/* ---------- billetes, monedas, bolsa ---------- */
export const Bill: React.FC<{ x?: number; y?: number; r?: number; s?: number; kind?: "usd" | "peso"; flip?: number }> = ({ x = 0, y = 0, r = 0, s = 1, kind = "usd", flip = 1 }) => {
  const c = kind === "usd" ? P.green : P.peso;
  return (
    <G x={x} y={y} r={r} s={s} sy={flip}>
      <path d={rr(-75, -40, 150, 80, 8)} fill={c} stroke={INK} strokeWidth={8} />
      <path d={rr(-62, -28, 124, 56, 6)} fill="none" stroke={light(c, 0.6)} strokeWidth={4} />
      <circle r={22} fill={light(c, 0.65)} stroke={dark(c)} strokeWidth={4} />
      <text y={13} textAnchor="middle" fontFamily="Baloo" fontSize={36} fill={dark(c, 0.5)}>$</text>
      <path d="M40 -40L75 -40L75 40L20 40Z" fill="#1b1128" opacity={0.14} />
    </G>
  );
};
export const Coin: React.FC<{ x?: number; y?: number; s?: number; r?: number; c: string; label: string; face?: "happy" | "scared" | "dizzy" | null; look?: number; t?: number }> = ({ x = 0, y = 0, s = 1, r = 0, c, label, face, look = 0, t = 0 }) => (
  <G x={x} y={y} s={s} r={r}>
    <Cel d={ell(0, 0, 130)} c={c} dx={-18} dy={-16} />
    <circle r={104} fill="none" stroke={dark(c)} strokeWidth={7} />
    <path d="M-88 -48A100 100 0 0 1 -30 -96" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.75} />
    {face ? (
      <>
        <Txt x={0} y={-28} s={62} c={light(c, 0.75)}>{label}</Txt>
        {[-38, 38].map((e) => face === "dizzy" ? (
          <path key={e} d={`M${e - 16} -2l32 32m0 -32l-32 32`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        ) : (
          <g key={e}>
            <ellipse cx={e} cy={14} rx={23} ry={Math.sin(t * 2.1) > 0.985 ? 3 : 29} fill="#fff" stroke={INK} strokeWidth={6} />
            <circle cx={e + look * 9} cy={16} r={face === "scared" ? 6 : 11} fill={INK} />
          </g>
        ))}
        <path d={face === "happy" ? "M-30 52Q0 88 30 52Z" : "M-26 74Q0 46 26 74"} fill={face === "happy" ? "#7a1430" : "none"} stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : (
      <Txt x={0} y={42} s={118} c={light(c, 0.75)}>{label}</Txt>
    )}
  </G>
);
export const Bag: React.FC<{ x: number; y: number; s?: number; r?: number; sx?: number; sy?: number }> = (p) => (
  <G {...p}>
    <Cel d="M-34 -92C-120 -50 -128 78 -70 96Q0 112 70 96C128 78 120 -50 34 -92Z" c="#d9a25a" dx={-18} />
    <Cel d="M-34 -92Q-62 -140 -40 -146Q-20 -128 0 -146Q22 -128 42 -146Q62 -138 34 -92Z" c="#d9a25a" />
    <path d="M-38 -92Q0 -78 38 -92" stroke={P.red} strokeWidth={17} fill="none" strokeLinecap="round" />
    <path d="M-74 -30Q-84 20 -64 56" stroke="#ffe0a3" strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.8} />
    <Txt x={4} y={52} s={112} c={P.green}>$</Txt>
  </G>
);

/** luz volumétrica */
export const Beam: React.FC<{ x: number; y: number; w: number; h: number; c?: string; o?: number; top?: number; r?: number }> = ({ x, y, w, h, c = "#ffe9a8", o = 0.4, top = 30, r = 0 }) => {
  const id = useSafeId();
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} style={{ mixBlendMode: "screen" }}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
      <path d={`M${-top} 0H${top}L${w / 2} ${h}H${-w / 2}Z`} fill={`url(#${id})`} />
      <path d={`M${-top * 0.5} 0H${top * 0.5}L${w / 4} ${h}H${-w / 4}Z`} fill={`url(#${id})`} />
    </g>
  );
};
export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number }> = ({ x, y, r, c, o = 0.8 }) => {
  const id = useSafeId();
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.35} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </g>
  );
};
export const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.35 }) => <ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={INK} opacity={o} />;
export const Dust: React.FC<{ t: number; n?: number; c?: string; seed?: string; up?: number }> = ({ t, n = 26, c = "#ffe9b0", seed = "d", up = 60 }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const y = (((random(seed + i) * 1900 - t * up * (0.5 + random(seed + "v" + i))) % 1900) + 1900) % 1900;
    return <circle key={i} cx={random(seed + "x" + i) * 1080 + wob(t, 0.2, 40, i)} cy={y} r={2 + random(seed + "r" + i) * 5} fill={c} opacity={0.25 + 0.4 * Math.abs(Math.sin(t + i))} />;
  })}</g>
);
export const Puff: React.FC<{ x: number; y: number; t: number; at: number; s?: number; c?: string }> = ({ x, y, t, at, s = 1, c = "#f4e6cf" }) => {
  const k = (t - at) / 0.55; if (k <= 0 || k >= 1) return null;
  const e = 1 - (1 - k) ** 3;
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k ** 4}>{[0, 1, 2].map((pass) => Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2 + 0.3, m = 0.75 + 0.5 * random("pf" + i); const r = (1 - k * 0.8) * (34 + 26 * random("pr" + i)) * (0.5 + e * 0.5);
    return <circle key={pass + "-" + i} cx={Math.cos(a) * 140 * e * m - (pass === 2 ? r * 0.16 : 0)} cy={Math.sin(a) * 52 * e * m - 40 * e - (pass === 2 ? r * 0.16 : 0)} r={pass === 0 ? r + 8 : pass === 1 ? r : r * 0.74} fill={pass === 0 ? INK : pass === 1 ? dark(c, 0.22) : c} />;
  }))}</g>;
};
