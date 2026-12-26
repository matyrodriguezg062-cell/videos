import React from "react";
import { interpolate, Easing } from "remotion";
import data from "./words.json";

export const W = 1080;
export const H = 1920;
export const OL = "#1b1024"; // contorno
export const SW = 9;

// ---------- tiempo ----------
export const TOTAL = data.total;
export const segs = data.segs;
export const words = data.words;
const segOf = (id: string) => {
  const s = segs.find((x) => x.id === id);
  if (!s) throw new Error("seg " + id);
  return s;
};
export const S = (id: string) => segOf(id).s;
/** inicio de una palabra dentro de una frase */
export const at = (id: string, w: string) => {
  const x = words.find((y) => y.seg === id && y.w.toLowerCase().startsWith(w.toLowerCase()));
  if (!x) throw new Error(`palabra ${w} en ${id}`);
  return x.s;
};

// ---------- mates ----------
type Ease = (n: number) => number;
export const lerp = (t: number, a: number, b: number, from = 0, to = 1, e: Ease = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const out = Easing.out(Easing.cubic);
export const inn = Easing.in(Easing.cubic);
export const lin: Ease = (x) => x;
/** rebote elástico 0 -> 1 desde t0 */
export const pop = (t: number, t0: number, k = 14, w = 17) => {
  const x = t - t0;
  if (x <= 0) return 0;
  return 1 - Math.exp(-k * x * 0.62) * Math.cos(w * x);
};
export const sin = (t: number, hz = 1, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** sacudida que decae desde t0 */
export const shake = (t: number, t0: number, amp = 26, d = 0.45): [number, number] => {
  const x = (t - t0) / d;
  if (x < 0 || x > 1) return [0, 0];
  const a = amp * (1 - x) * (1 - x);
  return [Math.sin(t * 91) * a, Math.cos(t * 77) * a];
};

// ---------- color ----------
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
const reg = new Set<string>();
/** relleno con sombreado cel suave (luz arriba-izquierda) */
export const g = (c: string) => {
  reg.add(c);
  return `url(#g${c.slice(1)})`;
};
/** va siempre como ÚLTIMO hijo del svg, cuando ya se registraron los colores */
export const Defs: React.FC = () => (
  <defs>
    {[...reg].map((c) => (
      <linearGradient key={c} id={"g" + c.slice(1)} x1="0.1" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor={mix(c, "#fff3d0", 0.26)} />
        <stop offset="0.4" stopColor={c} />
        <stop offset="0.6" stopColor={c} />
        <stop offset="0.7" stopColor={mix(c, "#2a1050", 0.3)} />
        <stop offset="1" stopColor={mix(c, "#2a1050", 0.42)} />
      </linearGradient>
    ))}
    <radialGradient id="glow">
      <stop offset="0" stopColor="#fff" stopOpacity="1" />
      <stop offset="0.25" stopColor="#fff6cf" stopOpacity="0.65" />
      <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="fire">
      <stop offset="0" stopColor="#fffbe0" />
      <stop offset="0.35" stopColor="#ffd34d" />
      <stop offset="0.7" stopColor="#ff7a1f" stopOpacity="0.85" />
      <stop offset="1" stopColor="#ff4a12" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff2c0" stopOpacity="0.55" />
      <stop offset="1" stopColor="#fff2c0" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0" />
      <stop offset="0.5" stopColor="#fff" stopOpacity="0.45" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </linearGradient>
  </defs>
);

export const Scene: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, ...style }}>
    <g>{children}</g>
    <Defs />
  </svg>
);

/** cámara: x,y es el punto del mundo que queda en el centro del cuadro */
export const Cam: React.FC<{ x?: number; y?: number; z?: number; r?: number; sh?: [number, number]; children: React.ReactNode }> = ({
  x = W / 2, y = H / 2, z = 1, r = 0, sh = [0, 0], children,
}) => <g transform={`translate(${W / 2 + sh[0]} ${H / 2 + sh[1]}) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>;

/** capa con parallax: f<1 lejos, f>1 cerca */
export const Par: React.FC<{ dx: number; dy?: number; f: number; children: React.ReactNode }> = ({ dx, dy = 0, f, children }) => (
  <g transform={`translate(${dx * f} ${dy * f})`}>{children}</g>
);

// ---------- trazos ----------
export const P: React.FC<React.SVGProps<SVGPathElement> & { sw?: number }> = ({ sw = SW, ...p }) => (
  <path stroke={OL} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" {...p} />
);
const dir = (a: number, l: number): [number, number] => [Math.sin((a * Math.PI) / 180) * l, Math.cos((a * Math.PI) / 180) * l];
export const Limb: React.FC<{ x: number; y: number; a: number; b: number; l1: number; l2: number; w: number; c: string; w2?: number }> = ({
  x, y, a, b, l1, l2, w, c, w2,
}) => {
  const [x1, y1] = [x + dir(a, l1)[0], y + dir(a, l1)[1]];
  const [x2, y2] = [x1 + dir(b, l2)[0], y1 + dir(b, l2)[1]];
  const d = `M${x},${y} Q${x1},${y1} ${x2},${y2}`;
  const o = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g>
      <path d={d} {...o} stroke={OL} strokeWidth={w + 15} />
      <path d={d} {...o} stroke={mix(c, "#2a1050", 0.3)} strokeWidth={w} />
      <path d={d} {...o} stroke={c} strokeWidth={(w2 ?? w) * 0.62} transform="translate(-3 -4)" />
    </g>
  );
};
export const limbEnd = (x: number, y: number, a: number, b: number, l1: number, l2: number): [number, number] => [
  x + dir(a, l1)[0] + dir(b, l2)[0],
  y + dir(a, l1)[1] + dir(b, l2)[1],
];

// ---------- utilería de mano (apunta hacia arriba, la mano en 0,0) ----------
export const Sword: React.FC<{ l?: number; curved?: boolean }> = ({ l = 210, curved }) => (
  <g>
    <P d={curved ? `M-12,-18 C-26,-90 -10,${-l + 40} 46,${-l} C36,${-l + 60} 20,-90 14,-18 Z` : `M-13,-18 L-13,${-l + 26} L0,${-l} L13,${-l + 26} L13,-18 Z`} fill={g("#dfe8f2")} />
    {!curved && <path d={`M0,-26 L0,${-l + 36}`} stroke="#8fa0b8" strokeWidth={5} />}
    <P d="M-36,-26 h72 v15 h-72 Z" fill={g("#e0a92e")} sw={7} />
    <P d="M-7,-10 h14 v38 h-14 Z" fill="#6b3b22" sw={7} />
    <circle cy={34} r={11} fill={g("#e0a92e")} stroke={OL} strokeWidth={7} />
  </g>
);
export const Pennon: React.FC<{ t: number; w?: number; h?: number; a: string; b: string; tail?: boolean }> = ({ t, w = 150, h = 70, a, b, tail = true }) => {
  const k = (i: number) => sin(t, 2.2, -i * 0.3) * 10 * i;
  const top = `M0,0 C${w * 0.3},${k(0.6)} ${w * 0.6},${k(1)} ${w},${k(1.5) + h * 0.1}`;
  return (
    <g>
      <P d={`${top} L${tail ? w * 0.72 : w},${h * 0.5 + k(1.2)} L${w},${h * 0.92 + k(1.5)} C${w * 0.6},${h + k(1)} ${w * 0.3},${h + k(0.6)} 0,${h} Z`} fill={g(a)} sw={7} />
      <path d={`M4,${h * 0.5} C${w * 0.3},${h * 0.5 + k(0.6)} ${w * 0.5},${h * 0.5 + k(1)} ${w * 0.72},${h * 0.5 + k(1.2)}`} stroke={b} strokeWidth={h * 0.28} fill="none" />
    </g>
  );
};
export const Lance: React.FC<{ t: number; a?: string; b?: string; l?: number }> = ({ t, a = "#d8334a", b = "#fff4e2", l = 470 }) => (
  <g>
    <g transform={`translate(4 ${-l + 60})`}><Pennon t={t} a={a} b={b} /></g>
    <P d={`M-8,120 L-6,${-l + 40} L6,${-l + 40} L8,120 Z`} fill={g("#b0743c")} sw={7} />
    <P d={`M-15,${-l + 42} L0,${-l - 20} L15,${-l + 42} Z`} fill={g("#dfe8f2")} sw={7} />
  </g>
);
export const Hammer: React.FC = () => (
  <g>
    <P d="M-8,30 L-8,-96 L8,-96 L8,30 Z" fill={g("#b0743c")} sw={7} />
    <P d="M-44,-130 h88 v44 h-88 Z" fill={g("#8d9ab0")} />
  </g>
);
export const Quill: React.FC<{ c?: string }> = ({ c = "#fff4e2" }) => (
  <g>
    <P d="M0,60 L-7,20 C-60,-60 -46,-180 30,-250 C62,-160 50,-50 7,20 Z" fill={g(c)} />
    <path d="M0,40 C-8,-60 2,-150 26,-236" stroke={OL} strokeWidth={5} fill="none" />
    <path d="M-34,-70 l22,14 M-34,-120 l28,18 M44,-90 l-34,18 M46,-140 l-32,18" stroke={OL} strokeWidth={5} />
  </g>
);
export const Banner: React.FC<{ t: number; a: string; b: string; l?: number }> = ({ t, a, b, l = 330 }) => (
  <g>
    <g transform={`translate(4 ${-l + 6})`}><Pennon t={t} a={a} b={b} w={210} h={130} tail={false} /></g>
    <P d={`M-8,110 V${-l} H8 V110 Z`} fill={g("#8a5a30")} sw={7} />
    <circle cy={-l - 8} r={13} fill={g("#f2c14b")} stroke={OL} strokeWidth={7} />
  </g>
);
export const Shield: React.FC<{ a: string; b: string; r?: number }> = ({ a, b, r = 82 }) => (
  <g>
    <circle r={r} fill={g("#b0743c")} stroke={OL} strokeWidth={SW} />
    <circle r={r - 13} fill={g(a)} stroke={OL} strokeWidth={5} />
    {range(4).map((i) => (
      <path key={i} d={`M0,0 L${r - 16},-15 A${r - 16},${r - 16} 0 0 1 ${r - 16},15 Z`} fill={b} transform={`rotate(${i * 90 + 45})`} />
    ))}
    <circle r={r * 0.28} fill={g("#dfe8f2")} stroke={OL} strokeWidth={7} />
  </g>
);

// ---------- personajes ----------
export type Char = {
  skin: string; hair: string; body: string; trim: string; sleeve?: string; legs?: string; boots?: string; cape?: string;
  head: string; beard?: string; outfit?: string; glasses?: boolean; belt?: string; hat?: string; hat2?: string; fem?: boolean;
};
export const CH: Record<string, Char> = {
  martel: { skin: "#f2b98c", hair: "#a34e1f", body: "#2f62b5", trim: "#f2c14b", sleeve: "#8d9ab0", cape: "#c22f3c", head: "spangen", beard: "stache", outfit: "mail", belt: "#7a4522" },
  franco: { skin: "#efb489", hair: "#c98a3a", body: "#4a7ac0", trim: "#e8dcc0", sleeve: "#8d9ab0", head: "spangen", beard: "full", outfit: "mail", belt: "#7a4522" },
  omeya: { skin: "#b87546", hair: "#231820", body: "#1f8f7c", trim: "#f2c14b", sleeve: "#f3ead6", cape: "#f3ead6", head: "turbanhelm", hat: "#f7f0e0", hat2: "#1f8f7c", beard: "full", outfit: "robe", belt: "#a8432c" },
  liga: { skin: "#f0b58a", hair: "#5a3320", body: "#c9302f", trim: "#f2c14b", sleeve: "#f2c14b", cape: "#274a8f", head: "morion", beard: "goatee", outfit: "plate", belt: "#3b2530", legs: "#c9302f" },
  otomano: { skin: "#d1935f", hair: "#2a1c22", body: "#157f91", trim: "#f2c14b", sleeve: "#d9583b", head: "turban", hat: "#fbf5e8", hat2: "#d9583b", beard: "bigstache", outfit: "kaftan", belt: "#f2c14b", legs: "#e0b04a" },
  carpintero: { skin: "#c78552", hair: "#2a1c22", body: "#e08a34", trim: "#fbf5e8", sleeve: "#fbf5e8", head: "turban", hat: "#e9dcc0", hat2: "#c9402f", beard: "full", outfit: "robe", belt: "#157f91" },
  vienes: { skin: "#f3c09a", hair: "#7a4a2a", body: "#7f8f3a", trim: "#f4e6c4", sleeve: "#f4e6c4", head: "tricorn", hat: "#4b3a52", beard: "smallstache", outfit: "coat", belt: "#4b3a52" },
  sobieski: { skin: "#f0b58a", hair: "#4a2a1c", body: "#b3263c", trim: "#f2c14b", sleeve: "#b3263c", cape: "#7a3b1f", head: "kolpak", hat: "#d8b27a", hat2: "#b3263c", beard: "bigstache", outfit: "dolman", belt: "#f2c14b" },
  husar: { skin: "#eeb185", hair: "#8a5a2c", body: "#a9b6c8", trim: "#f2c14b", sleeve: "#c22f3c", head: "szyszak", beard: "stache", outfit: "plate", belt: "#7a4522", legs: "#c22f3c" },
  tartaro: { skin: "#d99f69", hair: "#1f1820", body: "#dc9a2c", trim: "#7a3b1f", sleeve: "#8a4a7a", head: "furhat", hat: "#7a5236", hat2: "#3f8f6a", beard: "thin", outfit: "robe", belt: "#a8322c" },
  hungaro: { skin: "#f1b98e", hair: "#6b3a1c", body: "#3c8a4a", trim: "#f6e2a6", sleeve: "#3c8a4a", cape: "#6b4630", head: "kucsma", hat: "#5a3d2c", hat2: "#c22f3c", beard: "curl", outfit: "dolman", belt: "#c22f3c" },
  cronista: { skin: "#f4c49e", hair: "#dfe3ea", body: "#6a45a8", trim: "#f2c14b", sleeve: "#6a45a8", head: "beret", hat: "#d9583b", beard: "none", outfit: "robe", belt: "#f2c14b", glasses: true },
  modA: { skin: "#f0b58a", hair: "#6b3a1c", body: "#e0632f", trim: "#ffd9a0", sleeve: "#e0632f", head: "short", outfit: "hoodie", legs: "#2f4a7a", boots: "#f5f0e8" },
  modB: { skin: "#c78552", hair: "#2a1c22", body: "#2a9d8f", trim: "#c8f0e4", sleeve: "#2a9d8f", head: "bun", outfit: "hoodie", legs: "#4b3a62", boots: "#f5f0e8", fem: true },
  profA: { skin: "#f3c09a", hair: "#b9bfca", body: "#8a5a34", trim: "#f4e6c4", sleeve: "#8a5a34", head: "bald", beard: "full", outfit: "coat", glasses: true, legs: "#4b3a52" },
  profB: { skin: "#a8683e", hair: "#2a1c22", body: "#b8325a", trim: "#ffe0c4", sleeve: "#b8325a", head: "curly", outfit: "coat", glasses: true, legs: "#2f3a62", fem: true },
  orador: { skin: "#f0b58a", hair: "#c9a04a", body: "#33426e", trim: "#fff4e2", sleeve: "#33426e", head: "short", outfit: "coat", legs: "#33426e" },
  mercaderE: { skin: "#b87546", hair: "#231820", body: "#d9583b", trim: "#f2c14b", sleeve: "#f3ead6", head: "turban", hat: "#f2c14b", hat2: "#157f91", beard: "full", outfit: "robe", belt: "#157f91" },
  mercaderO: { skin: "#f2bd94", hair: "#b8692c", body: "#3a5fa0", trim: "#f4e6c4", sleeve: "#c22f3c", head: "beret", hat: "#8a2b48", beard: "smallstache", outfit: "robe", belt: "#7a4522" },
};

const Hat: React.FC<{ c: Char; t: number }> = ({ c, t }) => {
  const h = c.hat ?? "#888888", h2 = c.hat2 ?? "#aa3333";
  switch (c.head) {
    case "spangen":
      return (
        <g>
          <P d="M-84,-26 C-82,-104 -20,-138 6,-168 C32,-138 92,-104 90,-26 Z" fill={g("#a9b6c8")} />
          <path d="M6,-160 C-10,-110 -10,-70 -8,-30 M6,-160 C26,-110 32,-70 30,-30" stroke="#e0a92e" strokeWidth={11} fill="none" />
          <P d="M-92,-44 H98 V-18 H-92 Z" fill={g("#e0a92e")} sw={8} />
          <P d="M26,-22 h20 l-2,42 h-16 Z" fill={g("#e0a92e")} sw={7} />
        </g>
      );
    case "turbanhelm":
      return (
        <g>
          <P d="M-50,-80 C-40,-130 -10,-146 6,-178 C22,-146 56,-130 62,-80 Z" fill={g("#a9b6c8")} />
          <P d="M-92,-26 C-112,-86 -50,-112 4,-108 C62,-112 116,-84 96,-24 C40,-44 -36,-44 -92,-26 Z" fill={g(h)} />
          <path d="M-84,-50 C-30,-88 30,-90 92,-60 M-60,-90 C-10,-66 50,-60 94,-36" stroke={OL} strokeWidth={5} fill="none" opacity={0.7} />
          <P d={`M-86,-30 C-120,10 ${-116 + sin(t, 1) * 8},60 ${-96 + sin(t, 1) * 14},104 L${-66 + sin(t, 1) * 10},96 C-84,50 -84,10 -70,-24 Z`} fill={g(h)} sw={8} />
          <circle cx={48} cy={-66} r={14} fill={g(h2)} stroke={OL} strokeWidth={6} />
        </g>
      );
    case "turban":
      return (
        <g>
          <P d="M-40,-110 C-36,-168 44,-168 52,-110 Z" fill={g(h2)} />
          <P d="M-96,-24 C-132,-100 -66,-138 4,-130 C78,-138 136,-98 102,-22 C44,-46 -36,-46 -96,-24 Z" fill={g(h)} />
          <path d="M-98,-58 C-40,-118 30,-122 104,-80 M-76,-108 C-10,-72 60,-62 106,-40 M-104,-40 C-60,-70 -10,-80 30,-80" stroke={OL} strokeWidth={5} fill="none" opacity={0.65} />
        </g>
      );
    case "morion":
      return (
        <g>
          <P d="M-20,-96 C-20,-176 60,-176 60,-96 Z" fill={g("#f2c14b")} />
          <P d="M-76,-34 C-78,-120 88,-120 88,-34 Z" fill={g("#a9b6c8")} />
          <P d="M-128,-58 C-70,-18 80,-18 138,-66 C116,8 -100,10 -128,-58 Z" fill={g("#8d9ab0")} />
          <P d={`M-60,-70 C-110,-150 -190,${-140 + sin(t, 1.5) * 12} -176,${-80 + sin(t, 1.5) * 16} C-150,-104 -110,-90 -60,-50 Z`} fill={g("#c9302f")} sw={8} />
        </g>
      );
    case "tricorn":
      return (
        <g>
          <P d="M-66,-50 C-62,-126 78,-126 80,-50 Z" fill={g(h)} />
          <P d="M-124,-70 C-60,-20 80,-22 134,-76 C120,-14 -90,-6 -124,-70 Z" fill={g(h)} />
          <path d="M-114,-58 C-60,-14 80,-16 124,-62" stroke="#f2c14b" strokeWidth={6} fill="none" />
        </g>
      );
    case "kolpak":
      return (
        <g>
          <P d="M-60,-70 C-60,-150 70,-160 78,-70 Z" fill={g(h2)} />
          <P d={`M52,-90 C60,-190 ${120 + sin(t, 1.3) * 10},-230 ${140 + sin(t, 1.3) * 14},-236 C126,-180 104,-130 74,-88 Z`} fill={g("#fff4e2")} sw={8} />
          <P d="M-96,-28 C-112,-84 -60,-92 4,-90 C70,-92 118,-80 100,-26 C40,-44 -40,-44 -96,-28 Z" fill={g(h)} />
          <circle cx={56} cy={-88} r={14} fill={g("#e0405a")} stroke={OL} strokeWidth={6} />
        </g>
      );
    case "szyszak":
      return (
        <g>
          <P d="M-88,-10 C-96,30 -96,60 -78,86 L-44,66 C-56,30 -56,0 -50,-20 Z" fill={g("#8d9ab0")} />
          <P d="M-84,-30 C-88,-120 94,-120 92,-30 Z" fill={g("#a9b6c8")} />
          <path d="M-40,-90 C-46,-70 -46,-50 -44,-34 M4,-98 V-34 M48,-90 C54,-70 54,-50 52,-34" stroke={OL} strokeWidth={5} fill="none" opacity={0.6} />
          <P d="M-10,-96 C-10,-124 20,-124 20,-96 Z" fill={g("#f2c14b")} sw={7} />
          <P d="M-20,-34 L128,-38 C120,-14 60,-12 -20,-16 Z" fill={g("#8d9ab0")} sw={8} />
          <P d="M36,-46 h14 l-2,60 h-10 Z" fill={g("#f2c14b")} sw={6} />
        </g>
      );
    case "furhat":
      return (
        <g>
          <P d="M-56,-70 C-50,-140 30,-160 62,-150 C66,-120 74,-96 74,-70 Z" fill={g(h2)} />
          <P d="M-98,-26 l-10,-22 l10,-14 l-2,-20 l20,-4 l10,-14 l20,8 l18,-12 l18,12 l20,-12 l16,14 l20,-6 l12,16 l18,2 l0,20 l10,14 l-12,20 C40,-44 -40,-44 -98,-26 Z" fill={g(h)} />
          <g transform="translate(-44 -86) rotate(-18)">
            <path d="M0,0 V-90" stroke={OL} strokeWidth={13} strokeLinecap="round" />
            <path d="M0,0 V-90" stroke="#ffd75a" strokeWidth={6} strokeLinecap="round" />
            {range(4).map((i) => (
              <g key={i}>
                <ellipse cx={-12} cy={-52 - i * 18} rx={8} ry={15} transform={`rotate(-28 -12 ${-52 - i * 18})`} fill="#ffd75a" stroke={OL} strokeWidth={5} />
                <ellipse cx={12} cy={-52 - i * 18} rx={8} ry={15} transform={`rotate(28 12 ${-52 - i * 18})`} fill="#ffd75a" stroke={OL} strokeWidth={5} />
              </g>
            ))}
          </g>
        </g>
      );
    case "kucsma":
      return (
        <g>
          <P d="M-88,-28 C-96,-110 -70,-142 10,-140 C84,-142 104,-108 94,-28 C40,-44 -40,-44 -88,-28 Z" fill={g(h)} />
          <P d="M20,-138 C70,-150 122,-120 112,-60 C90,-70 60,-100 20,-138 Z" fill={g(h2)} sw={8} />
          <P d={`M-46,-120 C-70,-190 ${-110 + sin(t, 1.3) * 10},-220 ${-128 + sin(t, 1.3) * 12},-226 C-122,-170 -96,-130 -30,-104 Z`} fill={g("#fff4e2")} sw={8} />
        </g>
      );
    case "beret":
      return (
        <g>
          <P d="M-84,-34 C-150,-70 -110,-134 -10,-126 C90,-130 128,-84 90,-34 C40,-52 -40,-52 -84,-34 Z" fill={g(h)} />
          <P d={`M-70,-90 C-120,-150 ${-160 + sin(t, 1.1) * 8},-160 ${-178 + sin(t, 1.1) * 12},-150 C-160,-110 -120,-80 -70,-70 Z`} fill={g("#f2c14b")} sw={8} />
        </g>
      );
    case "short":
      return <P d="M-84,-4 C-108,-90 -60,-128 0,-116 C20,-140 108,-124 88,-40 C60,-34 40,-60 0,-58 C-30,-56 -56,-44 -60,-6 Z" fill={g(c.hair)} />;
    case "bun":
      return (
        <g>
          <circle cx={-34} cy={-128} r={38} fill={g(c.hair)} stroke={OL} strokeWidth={SW} />
          <P d="M-84,14 C-112,-90 -50,-122 6,-116 C76,-118 98,-76 86,-34 C50,-40 30,-70 -4,-66 C-40,-56 -56,-30 -60,18 Z" fill={g(c.hair)} />
        </g>
      );
    case "curly":
      return (
        <P d="M-84,40 C-122,34 -122,-6 -100,-20 C-126,-56 -96,-94 -68,-90 C-64,-130 -10,-140 8,-114 C40,-140 88,-116 80,-86 C110,-76 106,-40 86,-30 C56,-34 44,-58 10,-60 C-30,-58 -54,-40 -56,-4 C-54,20 -64,40 -84,40 Z" fill={g(c.hair)} />
      );
    case "bald":
      return <P d="M-84,24 C-112,4 -104,-44 -78,-44 C-60,-30 -58,0 -60,20 Z" fill={g(c.hair)} />;
    default:
      return null;
  }
};

const Beard: React.FC<{ c: Char; open: number }> = ({ c, open }) => {
  const f = g(c.hair), o = open * 18;
  switch (c.beard) {
    case "full":
      return <P d={`M-74,6 C-60,30 -30,26 -8,34 C14,20 48,20 72,32 C78,26 82,16 82,4 C92,60 66,${116 + o} 14,${122 + o} C-44,${120 + o} -84,70 -74,6 Z`} fill={f} />;
    case "goatee":
      return (
        <g>
          <P d={`M8,${64 + o} C20,${58 + o} 44,${58 + o} 54,${64 + o} C52,${100 + o} 40,${118 + o} 30,${126 + o} C18,${116 + o} 8,${98 + o} 8,${64 + o} Z`} fill={f} sw={8} />
          <P d="M32,28 C10,24 -10,34 -22,22 C-16,46 14,46 32,36 C50,46 78,44 82,20 C70,34 52,24 32,28 Z" fill={f} sw={7} />
        </g>
      );
    default:
      return null;
  }
};
const Stache: React.FC<{ c: Char }> = ({ c }) => {
  const f = g(c.hair);
  switch (c.beard) {
    case "full":
      return <P d="M32,26 C14,20 -8,30 -20,40 C0,50 20,46 32,38 C46,46 66,48 82,36 C70,28 50,20 32,26 Z" fill={f} sw={7} />;
    case "stache":
      return <P d="M34,24 C10,14 -14,26 -30,66 C-10,58 14,54 34,42 C52,54 72,58 90,64 C82,26 58,14 34,24 Z" fill={f} sw={8} />;
    case "bigstache":
      return <P d="M34,22 C6,10 -30,24 -54,14 C-46,50 0,58 34,42 C66,58 106,48 112,10 C92,24 62,10 34,22 Z" fill={f} sw={8} />;
    case "curl":
      return <P d="M34,24 C10,14 -20,34 -40,20 C-52,8 -40,-4 -30,4 C-60,-14 -72,24 -44,38 C-10,52 16,50 34,40 C52,50 80,50 104,36 C128,20 116,-12 92,4 C100,-4 112,8 100,18 C84,32 58,14 34,24 Z" fill={f} sw={7} />;
    case "smallstache":
      return <P d="M34,24 C20,18 4,26 -6,36 C10,42 24,42 34,36 C46,42 60,42 74,34 C62,24 48,18 34,24 Z" fill={f} sw={6} />;
    case "thin":
      return (
        <g>
          <path d="M30,30 C10,26 -8,40 -14,68 M38,30 C58,26 72,40 76,66" stroke={OL} strokeWidth={13} fill="none" strokeLinecap="round" />
          <P d="M20,82 C28,78 40,78 48,82 L34,118 Z" fill={f} sw={7} />
        </g>
      );
    default:
      return null;
  }
};

export type Pose = {
  bob?: number; lean?: number; head?: number; brow?: number; open?: number; mouth?: "smile" | "flat" | "shout" | "sad" | "grit";
  blink?: number; look?: number; lookY?: number; near?: [number, number]; far?: [number, number]; walk?: number; sweat?: boolean; wide?: number;
};
export const blink = (t: number, seed = 0) => {
  const x = (t + seed * 0.73) % 2.3;
  return x < 0.13 ? 1 : 0;
};
/** boca al hablar */
export const talk = (t: number, on = true) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 19) * Math.sin(t * 7.3 + 1)) : 0);

export const Head: React.FC<{ c: Char; t: number; p: Pose }> = ({ c, t, p }) => {
  const open = p.open ?? 0, m = p.mouth ?? "flat", br = p.brow ?? 0, wd = 1 + (p.wide ?? 0) * 0.3;
  const lx = (p.look ?? 0) * 8 + 3, ly = (p.lookY ?? 0) * 8;
  const my = 52;
  return (
    <g>
      {c.head === "curly" && <circle cx={-30} cy={-30} r={104} fill={g(c.hair)} stroke={OL} strokeWidth={SW} />}
      {c.fem && c.head === "bun" && <P d="M-84,-20 C-108,40 -90,90 -60,96 C-50,60 -50,20 -56,-10 Z" fill={g(c.hair)} />}
      {c.head === "beret" && <P d="M-78,-30 C-112,0 -106,50 -84,70 C-60,56 -52,20 -56,-20 Z" fill={g(c.hair)} />}
      <P d="M-78,-10 C-80,-75 -45,-94 5,-94 C60,-94 86,-60 84,-5 C84,46 58,82 14,84 C-40,84 -76,50 -78,-10 Z" fill={g(c.skin)} />
      <P d="M-74,-4 C-98,-20 -104,26 -72,28 Z" fill={g(c.skin)} sw={8} />
      <ellipse cx={-14} cy={30} rx={20} ry={11} fill="#e8553f" opacity={0.28} />
      <ellipse cx={68} cy={30} rx={13} ry={10} fill="#e8553f" opacity={0.28} />
      <Beard c={c} open={open} />
      {/* boca */}
      {open > 0.12 || m === "shout" ? (
        <g transform={`translate(34 ${my + 4})`}>
          <P d={`M-26,-8 C-10,${-13} 12,-13 28,-8 C32,${10 + open * 26} 14,${18 + open * 34} 0,${18 + open * 34} C-16,${18 + open * 34} -32,${10 + open * 24} -26,-8 Z`} fill="#5a1026" sw={7} />
          <path d="M-20,-5 C-8,-9 12,-9 22,-5 L20,4 L-18,4 Z" fill="#fff" />
          {open > 0.4 && <ellipse cx={1} cy={12 + open * 28} rx={15} ry={9} fill="#ef6b6b" />}
        </g>
      ) : m === "grit" ? (
        <g transform={`translate(34 ${my})`}>
          <P d="M-28,-10 H30 V14 H-28 Z" fill="#fff" sw={7} />
          <path d="M-12,-8 V12 M2,-8 V12 M16,-8 V12 M-26,2 H28" stroke={OL} strokeWidth={4} />
        </g>
      ) : (
        <path
          d={m === "smile" ? `M6,${my - 4} Q34,${my + 24} 62,${my - 6}` : m === "sad" ? `M12,${my + 12} Q34,${my - 10} 58,${my + 10}` : `M14,${my + 4} L56,${my + 2}`}
          stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round"
        />
      )}
      <Stache c={c} />
      {/* nariz */}
      <P d="M36,0 C54,8 62,22 50,28 C42,31 34,28 32,24" fill={c.skin} sw={7} />
      {/* ojos */}
      {[[4, 21], [62, 17]].map(([x, rx], i) => (
        <g key={i} transform={`translate(${x} -10)`}>
          {p.blink ? (
            <path d={`M${-rx},0 Q0,12 ${rx},0`} stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse rx={rx * wd} ry={25 * wd} fill="#fff" stroke={OL} strokeWidth={7} />
              <circle cx={lx} cy={ly} r={10.5} fill={OL} />
              <circle cx={lx - 4} cy={ly - 5} r={4} fill="#fff" />
              {c.fem && <path d={`M${-rx},-10 l-10,-8 M${-rx + 4},-20 l-8,-10`} stroke={OL} strokeWidth={6} strokeLinecap="round" />}
            </g>
          )}
        </g>
      ))}
      {c.glasses && (
        <g fill="#bfe6ff" fillOpacity={0.22} stroke={OL} strokeWidth={8}>
          <circle cx={4} cy={-8} r={35} /><circle cx={64} cy={-8} r={29} /><path d="M-32,-12 L-70,-14" />
          <path d="M-14,-24 l12,-10" stroke="#fff" strokeWidth={6} />
        </g>
      )}
      <Hat c={c} t={t} />
      {/* cejas por encima: br>0 enojo, br<0 sorpresa/pena */}
      <g stroke={mix(c.hair, OL, 0.35)} strokeWidth={13} strokeLinecap="round">
        <path d={`M-18,${-40 - br * 9 - (p.wide ?? 0) * 12} L24,${-40 + br * 12 - (p.wide ?? 0) * 12}`} />
        <path d={`M48,${-40 + br * 12 - (p.wide ?? 0) * 12} L82,${-40 - br * 9 - (p.wide ?? 0) * 12}`} />
      </g>
      {p.sweat && range(2).map((i) => {
        const k = (t * 1.3 + i * 0.5) % 1;
        return <P key={i} d="M0,-14 C10,2 10,14 0,14 C-10,14 -10,2 0,-14 Z" fill="#8fdcff" sw={5} transform={`translate(${-88 - i * 10 - k * 22} ${-50 + k * 90 - i * 30})`} opacity={1 - k * 0.6} />;
      })}
    </g>
  );
};

const Torso: React.FC<{ c: Char; t: number }> = ({ c, t }) => {
  const long = ["robe", "kaftan", "coat"].includes(c.outfit ?? "");
  const hem = long ? -34 : -78, s = sin(t, 0.9) * 4;
  return (
    <g>
      <P d={`M-52,-240 C-70,-236 -78,-216 -76,-190 L${-84 + s},${hem} C-40,${hem + 16} 40,${hem + 16} ${84 + s},${hem} L74,-190 C76,-216 68,-236 50,-240 Z`} fill={g(c.body)} />
      {c.outfit === "mail" && (
        <g>
          <path d={`M-60,-232 C-20,-196 24,-196 58,-232 L62,-206 C24,-172 -24,-172 -66,-206 Z`} fill="#8d9ab0" stroke={OL} strokeWidth={6} />
          <path d={`M${-80 + s},${hem - 12} C-40,${hem + 4} 40,${hem + 4} ${80 + s},${hem - 12}`} stroke={c.trim} strokeWidth={13} fill="none" />
        </g>
      )}
      {c.outfit === "plate" && (
        <g>
          <P d="M-58,-234 C-60,-190 -56,-150 -40,-134 C-10,-122 24,-122 44,-134 C60,-150 62,-190 58,-234 C24,-218 -24,-218 -58,-234 Z" fill={g("#a9b6c8")} sw={7} />
          <path d="M4,-216 V-132 M-46,-160 C-20,-148 28,-148 52,-160" stroke={c.trim} strokeWidth={7} fill="none" />
        </g>
      )}
      {(c.outfit === "kaftan" || c.outfit === "robe" || c.outfit === "coat") && (
        <g>
          <path d={`M10,-236 C16,-170 14,-90 ${14 + s},${hem + 6}`} stroke={c.trim} strokeWidth={15} fill="none" />
          <path d={`M${-82 + s},${hem - 8} C-40,${hem + 7} 40,${hem + 7} ${82 + s},${hem - 8}`} stroke={c.trim} strokeWidth={11} fill="none" />
          {c.outfit === "coat" && <P d="M-26,-242 L10,-190 L40,-242 Z" fill="#fff8ea" sw={7} />}
        </g>
      )}
      {c.outfit === "dolman" && range(5).map((i) => (
        <g key={i}>
          <path d={`M-30,${-216 + i * 24} H42`} stroke={c.trim} strokeWidth={8} strokeLinecap="round" />
          <circle cx={6} cy={-216 + i * 24} r={6} fill={c.trim} stroke={OL} strokeWidth={3} />
        </g>
      ))}
      {c.outfit === "hoodie" && (
        <g>
          <path d="M-46,-238 C-20,-204 24,-204 46,-238" stroke={mix(c.body, "#2a1050", 0.45)} strokeWidth={16} fill="none" />
          <path d="M-10,-214 V-170 M22,-214 V-176" stroke={c.trim} strokeWidth={7} strokeLinecap="round" />
          <path d="M-46,-84 L-34,-128 H40 L52,-84" stroke={OL} strokeWidth={6} fill="none" />
        </g>
      )}
      {c.belt && (
        <g>
          <P d="M-79,-138 C-30,-126 30,-126 78,-138 L80,-112 C30,-100 -30,-100 -81,-112 Z" fill={g(c.belt)} sw={7} />
          <P d="M-4,-134 h28 v26 h-28 Z" fill={g("#f2c14b")} sw={6} />
        </g>
      )}
    </g>
  );
};

type FigP = {
  c: Char; t: number; x?: number; y?: number; s?: number; flip?: boolean; pose?: Pose; seated?: boolean;
  near?: React.ReactNode; nearRot?: number; far?: React.ReactNode; farRot?: number; back?: React.ReactNode; frontItem?: boolean;
};
export const Fig: React.FC<FigP> = ({ c, t, x = 0, y = 0, s = 1, flip, pose: p = {}, near, nearRot = 0, far, farRot = 0, back, seated, frontItem }) => {
  const nA = p.near ?? [-14, 14], fA = p.far ?? [14, 30];
  const nP = limbEnd(-52, -212, nA[0], nA[1], 56, 54), fP = limbEnd(52, -212, fA[0], fA[1], 52, 50);
  const bob = p.bob ?? 0, wk = p.walk;
  const lg = c.legs ?? mix(c.body, "#2a1050", 0.55), bt = c.boots ?? "#5a3420";
  const L = (off: number, phase: number) => {
    const a = wk === undefined ? (off < 0 ? -4 : 6) : Math.sin((wk + phase) * Math.PI * 2) * 32;
    const b = wk === undefined ? a : a - Math.max(0, Math.cos((wk + phase) * Math.PI * 2)) * 40;
    const e = limbEnd(off, -92, a, b, 40, 40);
    return (
      <g>
        <Limb x={off} y={-92} a={a} b={b} l1={40} l2={40} w={38} c={lg} />
        <P d="M-24,-20 H18 C24,-10 48,-8 48,10 C48,18 40,18 34,18 H-24 Z" fill={g(bt)} transform={`translate(${e[0]} ${e[1] - 6}) rotate(${-b * 0.6})`} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {!seated && <ellipse cx={0} cy={8} rx={104} ry={17} fill="#1b1024" opacity={0.28} />}
      {!seated && L(34, 0.5)}
      {!seated && L(-32, 0)}
      <g transform={`translate(0 ${bob}) rotate(${p.lean ?? 0} 0 -90)`}>
        {back}
        {c.cape && (
          <P d={`M-48,-236 C-100,-200 ${-136 + sin(t, 1) * 12},-110 ${-140 + sin(t, 1.1, 0.2) * 18},${-40 + sin(t, 1.3) * 6} C-90,-56 -50,-40 20,-50 L46,-230 Z`} fill={g(c.cape)} />
        )}
        {!frontItem && far && <g transform={`translate(${fP[0]} ${fP[1]}) rotate(${farRot})`}>{far}</g>}
        <Limb x={52} y={-212} a={fA[0]} b={fA[1]} l1={52} l2={50} w={33} c={c.sleeve ?? c.body} />
        <circle cx={fP[0]} cy={fP[1]} r={21} fill={g(c.skin)} stroke={OL} strokeWidth={8} />
        <Torso c={c} t={t} />
        <g transform={`translate(2 ${-306 + bob * 0.25}) rotate(${p.head ?? 0} 0 60)`}><Head c={c} t={t} p={p} /></g>
        {frontItem && far && <g transform={`translate(${fP[0]} ${fP[1]}) rotate(${farRot})`}>{far}</g>}
        {near && <g transform={`translate(${nP[0]} ${nP[1]}) rotate(${nearRot})`}>{near}</g>}
        <Limb x={-52} y={-212} a={nA[0]} b={nA[1]} l1={56} l2={54} w={36} c={c.sleeve ?? c.body} />
        <circle cx={nP[0]} cy={nP[1]} r={23} fill={g(c.skin)} stroke={OL} strokeWidth={8} />
      </g>
    </g>
  );
};

// ---------- alas de húsar ----------
export const Wings: React.FC<{ t: number; open?: number }> = ({ t, open = 1 }) => (
  <g>
    {[-18, 26].map((ox, j) => (
      <g key={j} transform={`translate(${-40 + ox} -150) rotate(${-26 * open + j * 10 + sin(t, 2, j * 0.2) * 3})`}>
        {range(11).map((i) => {
          const k = i / 10, y = -60 - k * 300 * (0.35 + 0.65 * open), x = -10 + k * k * 74;
          return <P key={i} d={`M${x},${y} C${x - 40},${y - 26} ${x - 96 - k * 20},${y - 10} ${x - 118 - k * 26},${y + 28 + sin(t, 3, i * 0.13) * 5} C${x - 70},${y + 32} ${x - 30},${y + 24} ${x},${y + 16} Z`} fill={i % 2 ? "#f7efe0" : "#e2d5c2"} sw={6} />;
        })}
        <path d={`M0,10 C-14,-120 0,${-60 - 210 * open} 74,${-60 - 316 * (0.35 + 0.65 * open)}`} stroke={OL} strokeWidth={24} fill="none" strokeLinecap="round" />
        <path d={`M0,10 C-14,-120 0,${-60 - 210 * open} 74,${-60 - 316 * (0.35 + 0.65 * open)}`} stroke="#c9302f" strokeWidth={11} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </g>
);

// ---------- caballo (mira a la derecha, cascos en y=0) ----------
export const Horse: React.FC<{ t: number; c?: string; mane?: string; cloth?: string; trim?: string; x?: number; y?: number; s?: number; flip?: boolean; gallop?: number; rear?: number; ph?: number; children?: React.ReactNode; leg?: string }> = ({
  t, c = "#8a5530", mane = "#2f1c1a", cloth = "#c22f3c", trim = "#f2c14b", x = 0, y = 0, s = 1, flip, gallop = 1, rear = 0, ph = 0, children, leg,
}) => {
  const f = t * 2.6 + ph, up = gallop ? Math.abs(Math.sin(f * Math.PI)) * -34 : 0, rock = gallop ? sin(f, 1) * 5 : 0;
  const lg = (lx: number, phase: number, far: boolean, front: boolean) => {
    const k = Math.sin((f + phase) * Math.PI * 2), k2 = Math.cos((f + phase) * Math.PI * 2);
    let a = gallop ? k * 52 : (front ? 4 : -4), b = gallop ? a + (front ? -1 : 1) * Math.max(0, k2) * 62 : 0;
    if (rear && front) { a = 70 + (far ? 24 : 0) + k * 8; b = -10 + k * 14; }
    if (rear && !front) { a = -14; b = 18; }
    const col = far ? mix(c, "#2a1050", 0.35) : c, e = limbEnd(lx, -120, a, b, 62, 58);
    return (
      <g>
        <Limb x={lx} y={-120} a={a} b={b} l1={62} l2={58} w={34} c={col} />
        <P d="M-20,-10 H20 L25,16 H-22 Z" fill={g("#2c2028")} sw={7} transform={`translate(${e[0]} ${e[1] - 4}) rotate(${-b})`} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={210} ry={20} fill="#1b1024" opacity={0.26} />
      <g transform={`translate(0 ${up}) rotate(${rock - rear * 34} ${-110 * rear} ${-60})`}>
        {lg(118, 0.12, true, true)}{lg(-96, 0.62, true, false)}
        <P d={`M-150,-226 C-220,-250 ${-270 + sin(t, 2) * 14},-190 ${-290 + sin(t, 2) * 26},${-110 + sin(t, 2.2) * 20} C-240,-140 -190,-140 -146,-176 Z`} fill={g(mane)} />
        <P d="M-150,-232 C-170,-170 -150,-104 -84,-104 C-40,-96 50,-94 96,-110 C146,-116 164,-160 158,-200 C190,-232 214,-272 222,-300 C250,-290 290,-272 306,-268 C330,-270 336,-306 316,-320 C286,-344 262,-376 232,-384 L226,-416 L204,-388 C150,-380 110,-320 86,-262 C20,-240 -80,-262 -150,-232 Z" fill={g(c)} />
        <P d={`M214,-396 C150,-396 ${84 + sin(t, 2) * 10},-340 ${52 + sin(t, 2.2) * 14},-258 C100,-270 140,-310 172,-350 C190,-368 206,-376 214,-396 Z`} fill={g(mane)} />
        <ellipse cx={246} cy={-338} rx={10} ry={12} fill="#fff" stroke={OL} strokeWidth={6} /><circle cx={249} cy={-337} r={6} fill={OL} />
        <path d="M232,-354 l24,4" stroke={OL} strokeWidth={8} strokeLinecap="round" />
        <circle cx={310} cy={-298} r={5} fill={OL} />
        <path d="M276,-346 L262,-284 M262,-284 C200,-262 120,-250 60,-262 M222,-360 L268,-318" stroke={cloth} strokeWidth={9} fill="none" />
        <P d="M-96,-256 C-60,-246 20,-246 60,-252 C70,-200 66,-160 58,-130 C10,-116 -60,-116 -110,-130 C-116,-170 -110,-220 -96,-256 Z" fill={g(cloth)} />
        <path d="M-104,-142 C-56,-130 10,-130 56,-142" stroke={trim} strokeWidth={10} fill="none" />
        {lg(92, 0, false, true)}{lg(-116, 0.5, false, false)}
        <g transform="translate(-22 -172) scale(.86)">{children}</g>
        {children && (
          <g>
            <Limb x={-10} y={-236} a={42} b={-14} l1={60} l2={62} w={36} c={leg ?? "#6b4630"} />
            <P d="M-22,-16 H18 C28,-8 46,-6 46,10 H-22 Z" fill={g("#3b2530")} transform={`translate(${limbEnd(-10, -236, 42, -14, 60, 62)[0]} ${limbEnd(-10, -236, 42, -14, 60, 62)[1]})`} />
          </g>
        )}
      </g>
    </g>
  );
};

// ---------- galera (proa a la derecha) ----------
export const Galley: React.FC<{ t: number; x?: number; y?: number; s?: number; flip?: boolean; hull?: string; sail?: string; sail2?: string; ph?: number; crew?: string; tilt?: number; row?: number; build?: number }> = ({
  t, x = 0, y = 0, s = 1, flip, hull = "#9a5a2e", sail = "#f4e6c8", sail2 = "#c9302f", ph = 0, crew = "#a9b6c8", tilt = 0, row = 1, build = 1,
}) => {
  const b = sin(t, 0.45, ph) * 9;
  const oar = sin(t, 1.1 * row, ph) * 17;
  return (
    <g transform={`translate(${x} ${y + b}) scale(${flip ? -s : s} ${s}) rotate(${sin(t, 0.4, ph + 0.2) * 1.6 + tilt})`}>
      {build > 0.6 && [[-110, 1], [120, 0.78]].map(([mx, k], i) => (
        <g key={i} transform={`translate(${mx} -60) scale(${k} ${k * lerp(build, 0.6, 1)})`}>
          <P d="M-9,0 V-400 H9 V0 Z" fill={g("#8a5a30")} sw={8} />
          <P d={`M-170,-150 C-80,-250 40,-390 130,-470 C${190 + b},-330 ${170 + b},-170 100,-70 C10,-80 -90,-110 -170,-150 Z`} fill={g(sail)} />
          <path d={`M-70,-228 C-20,-190 40,-120 40,-80 M20,-330 C90,-260 140,-160 128,-100`} stroke={sail2} strokeWidth={34} fill="none" />
          <path d="M-190,-140 L150,-490" stroke={OL} strokeWidth={19} strokeLinecap="round" /><path d="M-190,-140 L150,-490" stroke="#8a5a30" strokeWidth={8} strokeLinecap="round" />
          <g transform="translate(6 -430)"><Pennon t={t + ph} a={sail2} b={sail} w={110} h={44} /></g>
        </g>
      ))}
      {range(9).map((i) => (
        <g key={i} transform={`translate(${-210 + i * 52} -36)`}>
          <circle cy={-34} r={20} fill="#d9a06c" stroke={OL} strokeWidth={6} />
          <path d="M-22,-36 C-22,-66 22,-66 22,-36 Z" fill={crew} stroke={OL} strokeWidth={6} />
        </g>
      ))}
      <P d="M-330,-150 C-322,-90 -300,-60 -262,-46 L250,-46 C300,-50 330,-62 352,-70 L460,-62 L352,-36 C320,20 270,46 200,50 H-220 C-300,46 -346,-20 -366,-140 Z" fill={g(hull)} />
      <path d="M-300,-22 C-150,-10 180,-10 330,-32" stroke={sail2} strokeWidth={14} fill="none" />
      <path d="M-280,14 C-150,22 180,22 290,10" stroke={OL} strokeWidth={5} fill="none" opacity={0.5} />
      <P d="M-372,-150 C-340,-206 -262,-204 -240,-150 L-262,-70 C-310,-70 -340,-100 -372,-150 Z" fill={g(sail2)} />
      <P d="M250,-78 h90 v24 h-90 Z" fill={g("#5b6474")} sw={7} />
      {range(10).map((i) => (
        <g key={i} transform={`translate(${-230 + i * 50} 4) rotate(${oar + 18})`}>
          <path d="M0,0 V140" stroke={OL} strokeWidth={17} strokeLinecap="round" /><path d="M0,0 V140" stroke="#d9a05c" strokeWidth={7} strokeLinecap="round" />
          <path d="M0,118 V152" stroke={OL} strokeWidth={28} strokeLinecap="round" /><path d="M0,118 V152" stroke="#e0ac6a" strokeWidth={15} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

// ---------- ambiente ----------
export const Sky: React.FC<{ a: string; b: string; c?: string; id: string }> = ({ a, b, c, id }) => (
  <g>
    <defs>
      <linearGradient id={"sky" + id} gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="1150">
        <stop offset="0" stopColor={a} /><stop offset="0.45" stopColor={mix(mix(a, b, 0.5), mix(a, "#ffffff", 0.45), 0.6)} /><stop offset="0.72" stopColor={b} /><stop offset="1" stopColor={c ?? b} />
      </linearGradient>
    </defs>
    <rect x={-1400} y={-900} width={3900} height={3700} fill={`url(#sky${id})`} />
  </g>
);
export const Sun: React.FC<{ x: number; y: number; r?: number; t: number; c?: string; rays?: number; glow?: number }> = ({ x, y, r = 90, t, c = "#ffe9a8", rays = 10, glow = 5 }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${t * 5})`}>
      {range(rays).map((i) => <path key={i} d={`M-14,0 L${-90 - rnd(i) * 90},1500 L${90 + rnd(i + 9) * 90},1500 L14,0 Z`} fill="url(#ray)" opacity={0.5 + 0.2 * sin(t, 0.4, rnd(i))} transform={`rotate(${(i * 360) / rays})`} />)}
    </g>
    <circle r={r * glow} fill="url(#glow)" opacity={0.75} />
    <circle r={r} fill={c} />
  </g>
);
export const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#fff6e6", o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-170,40 C-230,40 -230,-30 -166,-32 C-160,-90 -80,-104 -50,-62 C-20,-120 80,-112 88,-50 C130,-70 180,-40 164,0 C210,10 200,40 160,40 Z" fill={c} />
    <path d="M-170,40 C-120,20 -60,30 -20,14 C40,30 110,4 164,0 C210,10 200,40 160,40 Z" fill="#2a1050" opacity={0.12} />
  </g>
);
export const Hills: React.FC<{ y: number; c: string; amp?: number; seed?: number; outline?: boolean; len?: number }> = ({ y, c, amp = 70, seed = 1, outline = true, len = 330 }) => {
  let d = `M-1300,${y}`;
  for (let i = 0; i < 12; i++) {
    const x = -1300 + i * len;
    d += ` Q${x + len / 2},${y - amp * (0.5 + rnd(seed + i)) * (i % 2 ? 1 : -0.3)} ${x + len},${y - amp * 0.3 * rnd(seed + i + 40)}`;
  }
  return <path d={d + " V3000 H-1300 Z"} fill={c} stroke={outline ? OL : "none"} strokeWidth={7} />;
};
export const Tree: React.FC<{ x: number; y: number; s?: number; c?: string; t: number }> = ({ x, y, s = 1, c = "#3f7a3c", t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sin(t, 0.35, x * 0.01) * 1.6})`}>
    <P d="M-13,0 L-9,-90 H9 L13,0 Z" fill={g("#6b4024")} sw={7} />
    <P d="M-70,-70 C-104,-100 -84,-146 -56,-146 C-60,-196 -10,-214 14,-186 C54,-204 84,-160 66,-134 C98,-116 86,-68 52,-68 C20,-52 -40,-52 -70,-70 Z" fill={g(c)} />
  </g>
);
export const Grass: React.FC<{ y: number; n?: number; c: string; t: number; seed?: number; s?: number }> = ({ y, n = 26, c, t, seed = 0, s = 1 }) => (
  <g>
    {range(n).map((i) => {
      const x = -260 + rnd(seed + i) * 1600, yy = y + rnd(seed + i + 90) * 330;
      return <path key={i} d="M-16,0 Q-20,-22 -28,-36 Q-10,-26 -6,-4 Q-4,-34 4,-52 Q10,-26 8,-2 Q16,-24 30,-30 Q20,-16 18,0 Z" fill={c} transform={`translate(${x} ${yy}) scale(${s * (0.7 + rnd(i) * 0.7)}) skewX(${sin(t, 0.6, x * 0.004) * 10})`} />;
    })}
  </g>
);
export const Smoke: React.FC<{ x: number; y: number; t0: number; t: number; s?: number; c?: string; n?: number; d?: number; dx?: number }> = ({ x, y, t0, t, s = 1, c = "#efe6dc", n = 7, d = 1.4, dx = 60 }) => {
  const k = (t - t0) / d;
  if (k <= 0 || k >= 1) return null;
  const e = out(k);
  return (
    <g opacity={1 - k * k * k}>
      {range(n).map((i) => (
        <circle key={i} cx={x + (rnd(i) * dx * 2 - dx * 0.4) * e * s + (rnd(i + 5) - 0.5) * 60 * s} cy={y - (rnd(i + 3) * 120) * e * s} r={(24 + rnd(i + 7) * 44) * s * (0.4 + e) * (1 - k * k * 0.7)} fill={i % 2 ? c : mix(c, "#6a5a78", 0.22)} />
      ))}
    </g>
  );
};
export const Blast: React.FC<{ x: number; y: number; t0: number; t: number; s?: number }> = ({ x, y, t0, t, s = 1 }) => {
  const k = (t - t0) / 0.22;
  return (
    <g>
      <Smoke x={x} y={y} t0={t0 + 0.05} t={t} s={s} />
      {k > 0 && k < 1 && <circle cx={x} cy={y} r={190 * s * (0.5 + k * 0.6)} fill="url(#fire)" opacity={1 - k * 0.5} />}
    </g>
  );
};
export const Dust: React.FC<{ x: number; y: number; t: number; n?: number; s?: number; c?: string; v?: number }> = ({ x, y, t, n = 10, s = 1, c = "#e9cfa2", v = 1 }) => (
  <g>
    {range(n).map((i) => {
      const k = (t * 1.6 * v + rnd(i)) % 1;
      return <circle key={i} cx={x - k * 240 * s + (rnd(i + 8) - 0.5) * 220 * s} cy={y - k * 70 * s * rnd(i + 4)} r={(14 + rnd(i + 2) * 40) * s * (0.4 + k)} fill={c} opacity={(1 - k) * 0.8} />;
    })}
  </g>
);
/** líneas de velocidad / impacto */
export const Burst: React.FC<{ x: number; y: number; t: number; c?: string; n?: number; r0?: number; o?: number }> = ({ x, y, t, c = "#fff", n = 34, r0 = 380, o = 0.8 }) => {
  const q = Math.floor(t * 14);
  return (
    <g transform={`translate(${x} ${y})`} fill={c} opacity={o}>
      {range(n).map((i) => {
        const a = (i / n) * 360 + rnd(i + q) * 8, r = r0 + rnd(i * 3 + q) * 260;
        return <path key={i} d={`M${r},0 L1700,${-9 - rnd(i + q) * 24} L1700,${9 + rnd(i + 2 + q) * 24} Z`} transform={`rotate(${a})`} />;
      })}
    </g>
  );
};
export const Embers: React.FC<{ t: number; n?: number; c?: string }> = ({ t, n = 26, c = "#ffb347" }) => (
  <g>
    {range(n).map((i) => {
      const k = (t * (0.18 + rnd(i) * 0.22) + rnd(i + 3)) % 1;
      return <circle key={i} cx={rnd(i + 11) * W + sin(t, 0.4, rnd(i)) * 40} cy={H - k * H * 1.05} r={3 + rnd(i + 5) * 6} fill={c} opacity={Math.sin(k * Math.PI) * 0.9} />;
    })}
  </g>
);

// ---------- rótulo de fecha ----------
export const DateTitle: React.FC<{ t: number; t0: number; t1: number; year: string; place: string; c: string }> = ({ t, t0, t1, year, place, c }) => {
  const a = pop(t, t0, 13, 15), b = pop(t, t1, 13, 15);
  if (t < t0) return null;
  const f = { fontFamily: "Baloo", fontWeight: 800, textAnchor: "middle" as const, paintOrder: "stroke" as const, stroke: OL, strokeLinejoin: "round" as const };
  return (
    <g>
      <g transform={`translate(540 480) rotate(-4) scale(${2.2 - 1.2 * Math.min(1.15, a)})`} opacity={lerp(t, t0, t0 + 0.08)}>
        <text {...f} fontSize={350} strokeWidth={44} fill={c} y={14}>{year}</text>
        <text {...f} fontSize={350} strokeWidth={0} fill="#fff6dc">{year}</text>
      </g>
      {b > 0 && (
        <g transform={`translate(540 590) rotate(-4) scale(${b} 1)`}>
          <P d="M-330,-52 L-400,8 L-330,64 Z M330,-52 L400,8 L330,64 Z" fill={mix(c, "#2a1050", 0.45)} />
          <P d="M-340,-66 H340 V56 H-340 Z" fill={g(c)} />
          <text {...f} fontSize={104} strokeWidth={16} fill="#fff" y={32} letterSpacing={6}>{place}</text>
        </g>
      )}
    </g>
  );
};
export const Label: React.FC<{ x: number; y: number; k: number; text: string; c: string; r?: number; size?: number }> = ({ x, y, k, text, c, r = 0, size = 66 }) => {
  if (k <= 0) return null;
  const w = text.length * size * 0.33 + 44;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
      <P d={`M${-w},${-size * 0.78} H${w} L${w + 24},0 L${w},${size * 0.72} H${-w} L${-w - 24},0 Z`} fill={g(c)} />
      <text textAnchor="middle" y={size * 0.34} fontFamily="Baloo" fontWeight={800} fontSize={size} fill="#fff" stroke={OL} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{text}</text>
    </g>
  );
};
