import React, { useId } from "react";
import voz from "./voz.json";

// ---------- tiempo ----------
export const FPS = 30;
export const DUR = 45;
export type P2 = [number, number];
/** inicio (s) de la n-ésima aparición de una palabra dentro de una escena de la narración */
export const w = (esc: string, palabra: string, n = 0): number => {
  const m = voz.palabras.filter((p) => p.e === esc && p.t.toLowerCase() === palabra.toLowerCase());
  if (!m[n]) throw new Error(`palabra no encontrada: ${esc}/${palabra}#${n}`);
  return m[n].i;
};
export const ini = (esc: string): number => voz.escenas.find((e) => e.id === esc)!.ini;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const out = (x: number) => 1 - Math.pow(1 - x, 3);
export const inn = (x: number) => x * x * x;
export const back = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
/** progreso 0..1 entre a y b */
export const seg = (T: number, a: number, b: number, e: (x: number) => number = io) => e(clamp((T - a) / (b - a)));
export const pop = (T: number, a: number, d = 0.32) => (T < a ? 0 : back(clamp((T - a) / d)));
/** keyframes [tiempo, valor] con easing por tramo */
export const kf = (T: number, ks: P2[], e: (x: number) => number = io): number => {
  if (T <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++)
    if (T <= ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * e((T - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
  return ks[ks.length - 1][1];
};
export const kf2 = (T: number, ks: [number, number, number][], e = io): P2 => [
  kf(T, ks.map((k) => [k[0], k[1]] as P2), e),
  kf(T, ks.map((k) => [k[0], k[2]] as P2), e),
];
export const osc = (T: number, f: number, a = 1, ph = 0) => Math.sin((T * f + ph) * Math.PI * 2) * a;
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
export const shake = (T: number, t0: number, d = 0.4, a = 22): P2 => {
  if (T < t0 || T > t0 + d) return [0, 0];
  const k = Math.pow(1 - (T - t0) / d, 2) * a;
  return [Math.sin(T * 97) * k, Math.cos(T * 83) * k];
};

// ---------- estilo ----------
export const C = {
  ink: "#17111f", oro: "#ffbe2e", oroO: "#e08a12", crema: "#fff2d8", rojo: "#f0423c", rojoO: "#a91d2c",
  cel: "#74c7f5", celO: "#3a86c4", noche: "#171643", noche2: "#3a2f86", violeta: "#7a3fb8", violetaO: "#4b2280",
  verde: "#3fbf7f", piel: "#e6a271", pielO: "#c57f50", piedra: "#f1e8da", piedraO: "#c9b9a6",
};
export const O = { stroke: C.ink, strokeWidth: 9, strokeLinejoin: "round", strokeLinecap: "round" } as const;
export const O6 = { ...O, strokeWidth: 6 } as const;
export const FONT = "Baloo2";
const uid = (s: string) => "u" + s.replace(/[^a-zA-Z0-9]/g, "");
export const useUid = () => uid(useId());

export const Txt: React.FC<{
  x: number; y: number; s: number; f?: string; o?: number; k?: string; r?: number; sc?: number; a?: "middle" | "start"; children: React.ReactNode;
}> = ({ x, y, s, f = "#fff", o = 0.22, k = C.ink, r = 0, sc = 1, a = "middle", children }) => (
  <text
    transform={`translate(${x} ${y}) rotate(${r}) scale(${Math.max(sc, 0.0001)})`} textAnchor={a} fontFamily={FONT} fontWeight={800} fontSize={s}
    fill={f} stroke={o ? k : "none"} strokeWidth={s * o} strokeLinejoin="round" paintOrder="stroke" dominantBaseline="central"
  >{children}</text>
);

/** cámara: centra (x,y) con zoom z. `p` es la profundidad (parallax): 1 = plano de acción, <1 = lejos */
export const cam = (x: number, y: number, z = 1, r = 0) => (p = 1) => {
  const zz = 1 + (z - 1) * p;
  return `translate(540 960) rotate(${r * p}) scale(${zz}) translate(${-540 - (x - 540) * p} ${-960 - (y - 960) * p})`;
};

export const Rad: React.FC<{ x: number; y: number; r: number; c: string; o?: number; ry?: number }> = ({ x, y, r, c, o = 1, ry }) => {
  const id = useUid();
  return (
    <>
      <radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.38} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
      <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} />
    </>
  );
};
export const Sky: React.FC<{ a: string; b: string; c?: string }> = ({ a, b, c }) => {
  const id = useUid();
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} />{c ? <stop offset="0.55" stopColor={c} /> : null}<stop offset="1" stopColor={b} /></linearGradient>
      <rect x={-1500} y={-1500} width={4080} height={4920} fill={`url(#${id})`} />
    </>
  );
};
/** haz volumétrico */
export const Haz: React.FC<{ d: string; c: string; o?: number; y1?: number; y2?: number }> = ({ d, c, o = 0.5, y1 = 0, y2 = 1 }) => {
  const id = useUid();
  return (
    <>
      <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient>
      <path d={d} fill={`url(#${id})`} style={{ mixBlendMode: "screen" }} />
    </>
  );
};
export const Motas: React.FC<{ T: number; n?: number; c?: string; v?: number; o?: number }> = ({ T, n = 26, c = "#fff", v = 30, o = 0.5 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const y = (((rnd(i) * 1920 - T * v * (0.5 + rnd(i + 50))) % 1920) + 1920) % 1920;
      return <circle key={i} cx={rnd(i + 9) * 1080 + osc(T, 0.2, 30, rnd(i))} cy={y} r={2 + rnd(i + 30) * 5} fill={c} opacity={o * (0.3 + 0.7 * rnd(i + 70))} />;
    })}
  </g>
);

// ---------- utilería ----------
export const Moneda: React.FC<{ x: number; y: number; r?: number; giro?: number; rot?: number; sig?: string }> = ({ x, y, r = 34, giro = 0, rot = 0, sig = "$" }) => {
  const sx = Math.max(0.12, Math.abs(Math.cos(giro * Math.PI)));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} 1)`}>
      <circle r={r} fill={C.oroO} stroke={C.ink} strokeWidth={r * 0.2} />
      <circle r={r * 0.78} fill={C.oro} />
      <path d={`M${-r * 0.55} ${-r * 0.2}A${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.1} ${-r * 0.6}`} stroke="#fff3b0" strokeWidth={r * 0.13} fill="none" strokeLinecap="round" />
      <text textAnchor="middle" dominantBaseline="central" y={r * 0.08} fontFamily={FONT} fontSize={r * 1.15} fill={C.oroO} stroke="#8d4d06" strokeWidth={r * 0.05}>{sig}</text>
    </g>
  );
};

/** frasco de ahorros: el objeto que sigue toda la historia. origen = centro de la base; 210x290 */
export const Frasco: React.FC<{ x: number; y: number; s?: number; rot?: number; lleno?: number; label?: React.ReactNode; brillo?: number; T?: number }> = ({ x, y, s = 1, rot = 0, lleno = 0.8, label, brillo = 0.5, T = 0 }) => {
  const id = useUid();
  const h = 235 * lleno;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {brillo > 0 ? <Rad x={0} y={-130} r={270 + osc(T, 0.7, 14)} c={C.oro} o={brillo} /> : null}
      <clipPath id={id}><path d="M-88 -8Q-98 -10 -98 -30V-195Q-98 -232 -68 -240H68Q98 -232 98 -195V-30Q98 -10 88 -8Z" /></clipPath>
      <path d="M-90 0Q-105 -2 -105 -25V-195Q-105 -238 -70 -246V-262H70V-246Q105 -238 105 -195V-25Q105 -2 90 0Z" fill="#bfe9ff" fillOpacity={0.35} {...O} />
      <g clipPath={`url(#${id})`}>
        <rect x={-100} y={-h} width={200} height={h} fill={C.oroO} />
        {Array.from({ length: 45 }, (_, i) => {
          const f = Math.floor(i / 5), yy = -14 - f * 26;
          return -yy < h + 6 ? <Moneda key={i} x={-84 + (i % 5) * 42 + (f % 2) * 18 - 8 + rnd(i) * 6} y={yy} r={25} rot={rnd(i) * 60 - 30} /> : null;
        })}
      </g>
      <path d="M-78 -200V-60" stroke="#fff" strokeOpacity={0.75} strokeWidth={13} strokeLinecap="round" />
      <path d="M-78 -38V-32" stroke="#fff" strokeOpacity={0.75} strokeWidth={13} strokeLinecap="round" />
      <rect x={-84} y={-296} width={168} height={42} rx={12} fill={C.rojo} {...O} />
      <path d="M-66 -284H20" stroke="#ff9a8a" strokeWidth={8} strokeLinecap="round" />
      {label}
    </g>
  );
};
export const Etiqueta: React.FC<{ t: string; s?: number; sc?: number; r?: number; y?: number; w?: number; f?: string; c?: string }> = ({ t, s = 46, sc = 1, r = -3, y = -115, w: ww = 176, f = C.crema, c = C.ink }) =>
  sc <= 0 ? null : (
    <g transform={`translate(0 ${y}) rotate(${r}) scale(${sc})`}>
      <rect x={-ww / 2} y={-38} width={ww} height={76} rx={10} fill={f} {...O6} />
      <Txt x={0} y={5} s={s} f={c} o={0}>{t}</Txt>
    </g>
  );
export const Papel: React.FC<{ x: number; y: number; w?: number; h?: number; r?: number; s?: number; c?: string; children?: React.ReactNode }> = ({ x, y, w: ww = 260, h = 320, r = 0, s = 1, c = C.crema, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d={`M${-ww / 2} ${-h / 2}H${ww / 2 - 40}L${ww / 2} ${-h / 2 + 40}V${h / 2}H${-ww / 2}Z`} fill={c} {...O} />
    <path d={`M${ww / 2 - 40} ${-h / 2}V${-h / 2 + 40}H${ww / 2}`} fill="#dcc8a4" {...O6} />
    {children}
  </g>
);
export const Poof: React.FC<{ x: number; y: number; k: number; s?: number; c?: string }> = ({ x, y, k, s = 1, c = "#fff" }) =>
  k <= 0 || k >= 1 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - inn(k)}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 6.28 + 0.4, d = 40 + out(k) * 150;
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={(1 - k) * 66 + 6} fill={c} {...O6} />;
      })}
    </g>
  );
export const Rayos: React.FC<{ x: number; y: number; r: number; T: number; c: string; o?: number; n?: number }> = ({ x, y, r, T, c, o = 0.25, n = 14 }) => (
  <g transform={`translate(${x} ${y}) rotate(${T * 12})`} opacity={o}>
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M0 0L${r} ${-r * 0.11}V${r * 0.11}Z`} fill={c} transform={`rotate(${(i * 360) / n})`} />)}
  </g>
);

// ---------- rig ----------
const ik = (S: P2, H: P2, a: number, b: number, bend: number): { E: P2; H: P2 } => {
  let dx = H[0] - S[0], dy = H[1] - S[1];
  let d = Math.hypot(dx, dy) || 1;
  const max = a + b - 2;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)) * bend;
  return { E: [S[0] + (dx / d) * k - (dy / d) * h, S[1] + (dy / d) * k + (dx / d) * h], H: [S[0] + dx, S[1] + dy] };
};
export type Mano = "abierta" | "puno" | "indice";
export const ManoD: React.FC<{ x: number; y: number; r: number; c: string; t?: Mano; esc?: number; sw?: number }> = ({ x, y, r, c, t = "abierta", esc = 1, sw = 9 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${esc})`} fill={c} stroke={C.ink} strokeWidth={sw / esc} strokeLinejoin="round" strokeLinecap="round">
    {t === "abierta" ? (
      <>
        <path d="M-20 -22C-34 -40 -30 -56 -20 -58S-4 -44 2 -26" />
        <path d="M-14 -26Q6 -34 22 -28L58 -36Q70 -34 68 -24Q66 -18 58 -17L34 -12L66 -12Q76 -8 74 0Q72 7 64 7L36 4L60 13Q68 19 63 27Q58 33 50 29L28 20Q4 32 -14 22Q-26 0 -14 -26Z" />
      </>
    ) : t === "indice" ? (
      <>
        <path d="M10 -26L72 -30Q84 -28 84 -18Q83 -8 72 -8L28 -4Z" />
        <path d="M-16 -24Q8 -34 26 -22Q36 -12 34 4Q32 26 8 28Q-12 28 -20 16Q-26 -4 -16 -24Z" />
        <path d="M6 -4H30M6 11H27" fill="none" strokeWidth={(sw * 0.6) / esc} />
      </>
    ) : (
      <>
        <path d="M-18 -24Q8 -38 32 -24Q42 -10 38 10Q32 30 6 30Q-14 28 -22 14Q-28 -6 -18 -24Z" />
        <path d="M14 -14H37M12 0H39M12 14H34" fill="none" strokeWidth={(sw * 0.6) / esc} />
      </>
    )}
  </g>
);
export const Brazo: React.FC<{ S: P2; H: P2; bend?: number; a?: number; b?: number; g?: number; c: string; cs?: string; mano?: Mano; piel?: string; puno?: string; esc?: number; rot?: number; sw?: number; flipM?: boolean }> = ({
  S, H, bend = 1, a = 120, b = 115, g = 52, c, cs, mano = "abierta", piel = C.piel, puno, esc = 1, rot, sw = 9, flipM,
}) => {
  const q = ik(S, H, a, b, bend);
  const ang = (Math.atan2(q.H[1] - q.E[1], q.H[0] - q.E[0]) * 180) / Math.PI;
  const d = `M${S[0]} ${S[1]}Q${q.E[0]} ${q.E[1]} ${q.E[0] * 0.5 + (S[0] + q.H[0]) * 0.25} ${q.E[1] * 0.5 + (S[1] + q.H[1]) * 0.25}T${q.H[0]} ${q.H[1]}`;
  const dd = `M${S[0]} ${S[1]}C${S[0] + (q.E[0] - S[0]) * 0.9} ${S[1] + (q.E[1] - S[1]) * 0.9} ${q.E[0] + (q.H[0] - q.E[0]) * 0.1} ${q.E[1] + (q.H[1] - q.E[1]) * 0.1} ${q.H[0]} ${q.H[1]}`;
  void d;
  const ca = Math.cos((ang * Math.PI) / 180), sa = Math.sin((ang * Math.PI) / 180);
  return (
    <g fill="none" strokeLinecap="round">
      <g transform={`translate(${q.H[0]} ${q.H[1]}) rotate(${rot ?? ang}) scale(1 ${flipM ? -1 : 1})`}><ManoD x={20 * esc} y={0} r={0} c={piel} t={mano} esc={esc} sw={sw} /></g>
      <path d={dd} stroke={C.ink} strokeWidth={g + sw * 2} strokeLinecap="butt" />
      <circle cx={S[0]} cy={S[1]} r={g / 2 + sw} fill={C.ink} />
      <path d={dd} stroke={c} strokeWidth={g} strokeLinecap="butt" />
      <circle cx={S[0]} cy={S[1]} r={g / 2} fill={c} />
      {cs ? <path d={dd} stroke={cs} strokeWidth={g * 0.3} strokeLinecap="butt" transform={`translate(0 ${g * 0.3})`} opacity={0.55} /> : null}
      <path d={`M${q.H[0] - sa * (g / 2 + 5)} ${q.H[1] + ca * (g / 2 + 5)}L${q.H[0] + sa * (g / 2 + 5)} ${q.H[1] - ca * (g / 2 + 5)}`} stroke={C.ink} strokeWidth={g * 0.36 + sw * 1.6} />
      <path d={`M${q.H[0] - sa * (g / 2 + 4)} ${q.H[1] + ca * (g / 2 + 4)}L${q.H[0] + sa * (g / 2 + 4)} ${q.H[1] - ca * (g / 2 + 4)}`} stroke={puno ?? c} strokeWidth={g * 0.36} />
    </g>
  );
};

export type Boca = "sonrisa" | "o" | "triste" | "dientes" | "plana" | "grito" | "habla";
export type Cara = { ceja?: number; ojo?: number; px?: number; py?: number; boca?: Boca };
export const parp = (T: number, k = 0) => { const p = (T + k * 1.37) % 2.9; return p < 0.14 ? Math.abs(p - 0.07) / 0.07 : 1; };

export const BocaD: React.FC<{ t: Boca; s?: number; T?: number }> = ({ t, s = 1, T = 0 }) => {
  const p = { ...O, strokeWidth: 7 };
  const lengua = <ellipse cx={0} cy={22} rx={17} ry={10} fill="#ef6b6b" />;
  return (
    <g transform={`scale(${s})`}>
      {t === "sonrisa" && <><path d="M-38 -6Q0 4 38 -6Q32 34 0 34T-38 -6Z" fill="#6d1626" {...p} /><path d="M-30 0Q0 8 30 0L28 8Q0 15 -28 8Z" fill="#fff" />{lengua}</>}
      {t === "o" && <ellipse cx={0} cy={10} rx={17} ry={22} fill="#6d1626" {...p} />}
      {t === "triste" && <path d="M-30 20Q0 -8 30 20" fill="none" {...p} />}
      {t === "plana" && <path d="M-26 8Q0 2 26 10" fill="none" {...p} />}
      {t === "dientes" && <><path d="M-48 -14Q0 6 48 -14Q46 34 0 36T-48 -14Z" fill="#fff" {...p} /><path d="M-46 8Q0 22 46 8M-24 -4V30M0 0V35M24 -4V30" fill="none" {...p} strokeWidth={4} /></>}
      {t === "grito" && <><path d={`M-34 -4Q0 -18 34 -4Q42 ${46 + osc(T, 9, 5)} 0 ${50 + osc(T, 9, 5)}T-34 -4Z`} fill="#6d1626" {...p} /><path d="M-26 -3Q0 -11 26 -3L25 5Q0 -2 -25 5Z" fill="#fff" /><ellipse cx={0} cy={36} rx={18} ry={9} fill="#ef6b6b" /></>}
      {t === "habla" && <path d={`M-30 0Q0 -4 30 0Q28 ${18 + Math.abs(osc(T, 4, 20))} 0 ${20 + Math.abs(osc(T, 4, 20))}T-30 0Z`} fill="#6d1626" {...p} />}
    </g>
  );
};
const Ojos: React.FC<{ c: Cara; T: number; dx?: number; r?: number; k?: number; cc?: string }> = ({ c, T, dx = 38, r = 25, k = 0, cc = C.ink }) => {
  const id = useUid(), a = (c.ojo ?? 1) * parp(T, k), ry = Math.max(3, r * 1.18 * a), ce = c.ceja ?? 0;
  return (
    <>
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * dx} 0)`}>
          <clipPath id={id + (d + 1)}><ellipse rx={r} ry={ry} /></clipPath>
          <ellipse rx={r} ry={ry} fill="#fff" {...O6} />
          {a > 0.15 ? <g clipPath={`url(#${id + (d + 1)})`}><circle cx={(c.px ?? 0) * 11} cy={(c.py ?? 0) * 13} r={r * 0.5} fill={C.ink} /><circle cx={(c.px ?? 0) * 11 + 4} cy={(c.py ?? 0) * 13 - 5} r={r * 0.17} fill="#fff" /></g> : null}
          <path d={`M${-r} ${-r * 1.5 - (d * ce < 0 ? Math.abs(ce) * 13 : 0) - Math.max(0, (c.ojo ?? 1) - 1) * 26}Q0 ${-r * 1.85 - Math.max(0, (c.ojo ?? 1) - 1) * 30} ${r} ${-r * 1.5 - (d * ce > 0 ? Math.abs(ce) * 13 : 0) - Math.max(0, (c.ojo ?? 1) - 1) * 26}`} stroke={cc} strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
};

export type Look = "raul" | "raulNoche" | "don" | "mama" | "nene";
type PersonaP = {
  x: number; y: number; s?: number; flip?: boolean; look: Look; T: number; hL?: P2; hR?: P2; bL?: number; bR?: number; mL?: Mano; mR?: Mano;
  cara?: Cara; tilt?: number; lean?: number; busto?: boolean; paso?: number; detras?: React.ReactNode; enMano?: React.ReactNode; sombra?: boolean; hy?: number;
};
const ROPA: Record<Look, { a: string; ao: string; b: string; piel: string; pielO: string; pelo: string }> = {
  raul: { a: "#3c78c8", ao: "#28559a", b: "#38466f", piel: C.piel, pielO: C.pielO, pelo: "#2b1d1a" },
  raulNoche: { a: "#8fb4e8", ao: "#5f82bd", b: "#8fb4e8", piel: C.piel, pielO: C.pielO, pelo: "#2b1d1a" },
  don: { a: C.violeta, ao: C.violetaO, b: C.violetaO, piel: "#f3c79f", pielO: "#d49c70", pelo: "#1d1420" },
  mama: { a: "#ef6f8e", ao: "#c04768", b: "#3b4f86", piel: "#c98253", pielO: "#a3623a", pelo: "#3a1f17" },
  nene: { a: "#ffcf3f", ao: "#dba11e", b: "#2f8fc4", piel: "#d38f60", pielO: "#ad6c42", pelo: "#3a1f17" },
};
/** personaje articulado; origen entre los pies, ~700 de alto. hL/hR = mano izq./der. de pantalla en coords locales */
export const Persona: React.FC<PersonaP> = ({ x, y, s = 1, flip, look, T, hL, hR, bL = 1, bR = -1, mL, mR, cara = {}, tilt = 0, lean = 0, busto, paso, detras, enMano, sombra = true, hy = 0 }) => {
  const id = useUid(), q = ROPA[look], b = osc(T, 0.55, 4), don = look === "don", raul = look === "raul" || look === "raulNoche";
  const an = don ? 74 : 92, SL: P2 = [-an, -392 + b], SR: P2 = [an, -392 + b];
  const HL = hL ?? [-150 + osc(T, 0.4, 5), -205 + b], HR = hR ?? [150 + osc(T, 0.4, 5, 0.3), -205 + b];
  const pL = paso === undefined ? 0 : Math.sin(paso * 6.28) * 60, liftL = paso === undefined ? 0 : Math.max(0, Math.cos(paso * 6.28)) * 34, liftR = paso === undefined ? 0 : Math.max(0, -Math.cos(paso * 6.28)) * 34;
  const pierna = (sx: number, dx: number, lift: number) => (
    <g>
      <path d={`M${sx * 38} -190Q${sx * 42 + dx * 0.3 + 8} ${-100 - lift} ${sx * 46 + dx} ${-24 - lift}`} stroke={C.ink} strokeWidth={76} fill="none" />
      <path d={`M${sx * 38} -196Q${sx * 42 + dx * 0.3 + 8} ${-100 - lift} ${sx * 46 + dx} ${-24 - lift}`} stroke={q.b} strokeWidth={58} fill="none" />
      <path d={`M${sx * 46 + dx - 36} ${-lift}Q${sx * 46 + dx - 40} ${-44 - lift} ${sx * 46 + dx} ${-44 - lift}Q${sx * 46 + dx + sx * 20 + 30} ${-42 - lift} ${sx * 46 + dx + 46} ${-lift}Z`} fill={don ? "#241a2e" : look === "nene" ? "#fff" : "#7b4a2b"} {...O} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      {sombra && !busto ? <ellipse cx={0} cy={2} rx={170} ry={24} fill="#000" opacity={0.28} /> : null}
      {!busto ? <>{pierna(-1, pL, liftL)}{pierna(1, -pL, liftR)}</> : null}
      <g transform={`rotate(${lean} 0 -190)`}>
        {detras}
        {/* torso */}
        <clipPath id={id + "t"}><path d={don ? `M-78 ${-430 + b}Q0 ${-456 + b} 78 ${-430 + b}Q92 -300 70 -165H-70Q-92 -300 -78 ${-430 + b}Z` : `M-96 ${-428 + b}Q0 ${-462 + b} 96 ${-428 + b}Q116 -300 92 -160H-92Q-116 -300 -96 ${-428 + b}Z`} /></clipPath>
        <g clipPath={`url(#${id}t)`}>
          <rect x={-130} y={-480} width={260} height={340} fill={q.a} />
          {look === "raul" && <><path d="M-130 -480H-34L-26 -140H-130ZM130 -480H34L26 -140H130Z" fill="#ff8a2b" /><path d="M-130 -300H-29V-262H-130ZM29 -300H130V-262H29Z" fill="#f9f37a" /></>}
          {look === "raulNoche" && [-60, -20, 20, 60].map((k) => <path key={k} d={`M${k} -480V-140`} stroke="#fff" strokeWidth={9} opacity={0.6} />)}
          {don && <><path d="M-34 -470L0 -300L34 -470Z" fill="#fff" /><path d="M-11 -440H11L18 -330L0 -300L-18 -330Z" fill={C.oro} {...O6} /><path d="M-60 -470L-6 -290L-64 -380ZM60 -470L6 -290L64 -380Z" fill={q.ao} {...O6} /></>}
          {look === "nene" && <path d="M-130 -330H130V-290H-130Z" fill={C.rojo} />}
          <path d="M40 -480Q120 -300 60 -140H140V-480Z" fill="#1a0f3a" opacity={0.2} />
        </g>
        <path d={don ? `M-78 ${-430 + b}Q0 ${-456 + b} 78 ${-430 + b}Q92 -300 70 -165H-70Q-92 -300 -78 ${-430 + b}Z` : `M-96 ${-428 + b}Q0 ${-462 + b} 96 ${-428 + b}Q116 -300 92 -160H-92Q-116 -300 -96 ${-428 + b}Z`} fill="none" {...O} />
        {/* cabeza */}
        <g transform={`translate(0 ${-452 + b + hy}) rotate(${tilt + osc(T, 0.37, 1.4)})`}>
          <path d="M-28 30V-30H28V30Z" fill={q.pielO} {...O} />
          {look === "mama" && <path d="M-112 -120Q-140 -300 0 -296T112 -120Q150 0 96 10Q60 -30 0 -30T-96 10Q-150 0 -112 -120Z" fill={q.pelo} {...O} />}
          <ellipse cx={-112} cy={-105} rx={24} ry={30} fill={q.piel} {...O} /><ellipse cx={112} cy={-105} rx={24} ry={30} fill={q.pielO} {...O} />
          <clipPath id={id + "h"}><path d={don ? "M-98 -150Q-100 -248 0 -250T98 -150Q100 -70 52 -22Q0 26 -52 -22Q-100 -70 -98 -150Z" : "M-112 -130Q-112 -246 0 -246T112 -130Q116 -4 0 0T-112 -130Z"} /></clipPath>
          <g clipPath={`url(#${id}h)`}>
            <rect x={-130} y={-270} width={260} height={300} fill={q.piel} />
            <path d="M58 -270Q122 -110 20 30H140V-270Z" fill={q.pielO} opacity={0.6} />
            <ellipse cx={-70} cy={-66} rx={24} ry={15} fill="#f0605a" opacity={0.35} /><ellipse cx={70} cy={-66} rx={24} ry={15} fill="#f0605a" opacity={0.35} />
          </g>
          <path d={don ? "M-98 -150Q-100 -248 0 -250T98 -150Q100 -70 52 -22Q0 26 -52 -22Q-100 -70 -98 -150Z" : "M-112 -130Q-112 -246 0 -246T112 -130Q116 -4 0 0T-112 -130Z"} fill="none" {...O} />
          <g transform="translate(0 -118)"><Ojos c={cara} T={T} k={look.length} cc={don ? C.ink : q.pelo} dx={don ? 36 : 40} r={look === "nene" ? 27 : 24} /></g>
          <g transform={`translate(0 ${raul ? -28 : don ? -46 : -46}) scale(${raul ? 0.72 : 0.86})`}><BocaD t={cara.boca ?? "plana"} T={T} /></g>
          {raul ? <path d={`M0 -72Q-30 -88 -58 -66Q-80 -44 -92 -48Q-78 -18 -44 -28Q-16 -36 0 -46Q16 -36 44 -28Q78 -18 92 -48Q80 -44 58 -66Q30 -88 0 -72Z`} fill={q.pelo} {...O6} /> : null}
          <path d={raul ? "M-20 -84Q-26 -58 0 -60T20 -84" : "M-12 -86Q-18 -66 0 -68T12 -86"} fill={q.piel} {...O6} />
          {look === "raul" && <>
            <path d="M-108 -176Q-104 -196 -96 -206M108 -176Q104 -196 96 -206" stroke={q.pelo} strokeWidth={22} strokeLinecap="round" />
            <path d="M-120 -186Q-124 -318 0 -322T120 -186Z" fill="#ffd23c" {...O} /><path d="M52 -308Q112 -270 118 -188H78Q82 -262 52 -308Z" fill="#e09f17" />
            <path d="M-24 -320Q0 -338 24 -320L20 -188H-20Z" fill="#ffe27a" {...O6} /><path d="M-148 -180Q0 -222 148 -180Q150 -158 128 -160Q0 -196 -128 -160Q-150 -158 -148 -180Z" fill="#ffd23c" {...O} />
          </>}
          {look === "raulNoche" && <><path d="M-116 -150Q-128 -262 0 -262T116 -150Q88 -200 40 -204L22 -184L4 -206L-20 -186L-36 -206Q-92 -196 -116 -150Z" fill={q.pelo} {...O} /><path d="M-10 -260Q-22 -300 10 -306M22 -258Q28 -290 50 -290" stroke={C.ink} strokeWidth={13} fill="none" strokeLinecap="round" /></>}
          {don && <><path d="M-104 -146Q-124 -276 10 -276Q118 -272 104 -146Q96 -204 40 -214Q-30 -222 -76 -190Q-98 -174 -104 -146Z" fill={q.pelo} {...O} /><path d="M-60 -236Q0 -262 62 -236" stroke="#6b5a8c" strokeWidth={9} fill="none" strokeLinecap="round" /></>}
          {look === "mama" && <path d="M-114 -130Q-116 -250 0 -250T114 -130Q100 -196 30 -206Q-40 -196 -114 -130Z" fill={q.pelo} {...O} />}
          {look === "nene" && <path d="M-114 -140Q-126 -262 0 -266T114 -140Q96 -188 60 -192L44 -172L20 -200L0 -176L-24 -200L-46 -172L-62 -192Q-98 -186 -114 -140Z" fill={q.pelo} {...O} />}
        </g>
        <Brazo S={SL} H={HL} bend={bL} c={q.a} cs={q.ao} piel={q.piel} mano={mL} puno={don ? "#fff" : look === "raul" ? "#5f97e0" : undefined} flipM />
        <Brazo S={SR} H={HR} bend={bR} c={q.a} cs={q.ao} piel={q.piel} mano={mR} puno={don ? "#fff" : look === "raul" ? "#5f97e0" : undefined} />
        {enMano}
      </g>
    </g>
  );
};

/** El Estado: un edificio público con cara, guantes blancos y escarapela. origen = base centro; ~980 de alto */
export const Estado: React.FC<{ x: number; y: number; s?: number; flip?: boolean; T: number; hL?: P2; hR?: P2; bL?: number; bR?: number; mL?: Mano; mR?: Mano; cara?: Cara; tilt?: number; puerta?: number; enMano?: React.ReactNode; g?: number }> = ({
  x, y, s = 1, flip, T, hL, hR, bL = 1, bR = -1, mL, mR, cara = {}, tilt = 0, puerta, enMano, g = 62,
}) => {
  const id = useUid(), b = osc(T, 0.45, 5), HL = hL ?? [-370, -250 + b], HR = hR ?? [370, -250 + b];
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s}) rotate(${tilt})`}>
      <ellipse cx={0} cy={6} rx={360} ry={34} fill="#000" opacity={0.3} />
      <linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="0.6" stopColor={C.piedra} /><stop offset="1" stopColor="#bfa994" /></linearGradient>
      <g transform={`translate(0 ${b * 0.6})`}>
        {/* cúpula y bandera */}
        <path d="M0 -985V-1100" {...O} strokeWidth={14} />
        <path d={`M6 -1098Q50 ${-1118 + osc(T, 1, 10)} 90 -1096T150 ${-1094 + osc(T, 1, 8, 0.3)}V-1028Q110 ${-1016 + osc(T, 1, 8, 0.3)} 76 -1030T6 -1030Z`} fill="#fff" {...O6} />
        <path d={`M8 -1094Q50 ${-1114 + osc(T, 1, 10)} 90 -1092T148 ${-1090 + osc(T, 1, 8, 0.3)}V-1072Q110 -1062 76 -1074T8 -1074ZM8 -1052Q50 -1062 90 -1052T148 -1050V-1032Q110 -1020 76 -1034T8 -1034Z`} fill={C.cel} />
        <path d="M-150 -770Q-160 -985 0 -990T150 -770Z" fill="#4fae9b" {...O} /><path d="M60 -970Q150 -920 148 -774H92Q104 -900 60 -970Z" fill="#2f7c70" />
        <path d="M-70 -780Q-76 -920 -20 -980M70 -780Q76 -920 20 -980" stroke={C.ink} strokeWidth={6} fill="none" /><rect x={-176} y={-792} width={352} height={46} rx={8} fill={`url(#${id})`} {...O} />
        {/* frontón */}
        <path d="M-300 -640L0 -780L300 -640Z" fill={`url(#${id})`} {...O} /><path d="M-206 -662L0 -752L206 -662Z" fill="#d8c7b2" {...O6} />
        <g transform="translate(0 -696)"><circle r={27} fill={C.cel} {...O6} /><circle r={17} fill="#fff" /><circle r={8} fill={C.cel} /></g>
      </g>
      <rect x={-300} y={-646} width={600} height={52} rx={6} fill={`url(#${id})`} {...O} />
      <rect x={-262} y={-596} width={524} height={516} fill={`url(#${id})`} {...O} />
      {[-226, -160, 160, 226].map((k) => <g key={k}><rect x={k - 24} y={-584} width={48} height={490} fill={k > 0 ? "#dccbb6" : "#fffaf0"} {...O6} /><path d={`M${k - 6} -560V-120M${k + 9} -560V-120`} stroke="#b9a48c" strokeWidth={5} /><rect x={k - 32} y={-594} width={64} height={24} rx={5} fill={C.piedra} {...O6} /></g>)}
      <rect x={-330} y={-92} width={660} height={50} rx={6} fill={`url(#${id})`} {...O} /><rect x={-366} y={-46} width={732} height={50} rx={6} fill="#dccbb6" {...O} />
      <g transform="translate(0 -440)">
        <g transform="scale(1.55)"><Ojos c={cara} T={T} k={3} dx={42} r={27} cc="#5b4636" /></g>
        <path d="M-14 26Q-24 60 0 60T14 26" fill="#e3cfb6" {...O6} />
        <ellipse cx={-104} cy={66} rx={26} ry={16} fill="#f0605a" opacity={0.3} /><ellipse cx={104} cy={66} rx={26} ry={16} fill="#f0605a" opacity={0.3} />
        <g transform="translate(0 100) scale(1.45)"><BocaD t={cara.boca ?? "sonrisa"} T={T} /></g>
      </g>
      {puerta !== undefined ? (
        <g transform="translate(0 -190)">
          <rect x={-120} y={-74} width={240} height={150} rx={20} fill="#2a1a3d" {...O} /><Rad x={0} y={0} r={150} ry={95} c={C.oro} o={0.9 * puerta} />
        </g>
      ) : null}
      <Brazo S={[-290, -520]} H={HL} bend={bL} a={190} b={185} g={g} c={C.cel} cs={C.celO} piel="#fff" puno="#fff" mano={mL} esc={1.45} flipM />
      <Brazo S={[290, -520]} H={HR} bend={bR} a={190} b={185} g={g} c={C.cel} cs={C.celO} piel="#fff" puno="#fff" mano={mR} esc={1.45} />
      {enMano}
    </g>
  );
};
