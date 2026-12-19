import React from "react";
import { INK, safeId } from "../lib/anim";

export type Expr = "neutral" | "happy" | "surprised" | "worried" | "angry" | "smug" | "shocked" | "relieved";
export type Hair = "balding" | "quiff" | "bun" | "ponytail" | "short" | "none";

export type Design = {
  name: string;
  skin: string;
  hair: Hair;
  hairColor: string;
  top: string; // color principal de la ropa
  top2: string; // detalle (cuello, solapas)
  pants: string;
  shoes: string;
  glasses?: boolean;
  mustache?: boolean;
  beard?: boolean;
  cap?: "police" | "none";
  robe?: boolean; // toga de juez
  badge?: boolean;
  pajamas?: boolean;
  female?: boolean;
};

export type Arm = { sh: number; el: number }; // grados: 0 = brazo colgando, + hacia delante

export type CharacterProps = {
  d: Design;
  x: number;
  y: number;
  s?: number;
  face?: 1 | -1;
  expr?: Expr;
  mouth?: number; // 0..1 apertura al hablar
  blinkY?: number;
  look?: number; // -1..1 dirección de la mirada
  headTilt?: number;
  bob?: number; // desplazamiento vertical del torso
  lean?: number; // inclinación del cuerpo en grados
  armL?: Arm;
  armR?: Arm;
  walk?: number; // fase de caminata (0 = quieto)
  holdR?: React.ReactNode; // objeto en la mano derecha
  holdL?: React.ReactNode;
  opacity?: number;
};

const SW = 7;

const darker = (hex: string, k = 0.78) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k);
  const g = Math.round(((n >> 8) & 255) * k);
  const b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
};

const ArmShape: React.FC<{ arm: Arm; side: 1 | -1; d: Design; hold?: React.ReactNode }> = ({ arm, side, d, hold }) => {
  const sleeve = d.robe ? "#1d1b26" : d.top;
  return (
    <g transform={`rotate(${-arm.sh * side})`}>
      <path d="M -17 0 L 17 0 L 15 112 L -15 112 Z" fill={sleeve} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 4 6 L 16 6 L 14 108 L 4 108 Z" fill="#000" opacity={0.14} />
      <g transform={`translate(0 108) rotate(${-arm.el * side})`}>
        <path d="M -15 0 L 15 0 L 13 92 L -13 92 Z" fill={sleeve} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={0} cy={0} r={15} fill={sleeve} />
        <circle cx={0} cy={104} r={22} fill={d.skin} stroke={INK} strokeWidth={SW} />
        <path d={`M ${-8 * side} 94 q ${10 * side} -6 ${18 * side} 2`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {hold ? <g transform="translate(0 110)">{hold}</g> : null}
      </g>
    </g>
  );
};

const Eyes: React.FC<{ expr: Expr; blinkY: number; look: number }> = ({ expr, blinkY, look }) => {
  const big = expr === "surprised" || expr === "shocked";
  const rx = big ? 19 : 16;
  const ry = (big ? 25 : 21) * blinkY;
  const pr = expr === "shocked" ? 5 : 8.5;
  return (
    <g>
      {[-34, 34].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-6} rx={rx} ry={Math.max(2, ry)} fill="#fff" stroke={INK} strokeWidth={5} />
          {blinkY > 0.4 ? (
            <>
              <circle cx={ex + look * 6} cy={-4} r={pr} fill={INK} />
              <circle cx={ex + look * 6 + 3} cy={-8} r={2.6} fill="#fff" />
            </>
          ) : null}
        </g>
      ))}
    </g>
  );
};

const Brows: React.FC<{ expr: Expr; color: string }> = ({ expr, color }) => {
  const a: Record<Expr, [number, number]> = {
    neutral: [0, 0], happy: [-6, -4], surprised: [-12, -10], shocked: [-16, -14], worried: [14, -6],
    angry: [-16, 4], smug: [8, 0], relieved: [10, -6],
  };
  const [ang, dy] = a[expr];
  return (
    <g>
      {[-1, 1].map((s) => (
        <rect key={s} x={-14} y={-4} width={30} height={9} rx={4.5} fill={color} stroke={INK} strokeWidth={3}
          transform={`translate(${34 * s} ${-40 + dy}) rotate(${ang * s})`} />
      ))}
    </g>
  );
};

const Mouth: React.FC<{ expr: Expr; open: number }> = ({ expr, open }) => {
  if (open > 0.05) {
    const h = 6 + open * 22;
    return (
      <g transform="translate(0 44)">
        <ellipse cx={0} cy={0} rx={17} ry={h / 2} fill="#5a1f24" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={h / 4} rx={9} ry={h / 6} fill="#e0707a" />
      </g>
    );
  }
  switch (expr) {
    case "happy":
    case "relieved":
      return <path d="M -24 36 Q 0 64 24 36 Q 0 48 -24 36 Z" fill="#5a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    case "surprised":
      return <ellipse cx={0} cy={46} rx={11} ry={14} fill="#5a1f24" stroke={INK} strokeWidth={5} />;
    case "shocked":
      return <ellipse cx={0} cy={48} rx={16} ry={20} fill="#5a1f24" stroke={INK} strokeWidth={5} />;
    case "worried":
      return <path d="M -20 50 Q -8 40 0 46 Q 8 52 20 44" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "angry":
      return <path d="M -20 52 Q 0 38 20 52" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case "smug":
      return <path d="M -16 46 Q 6 54 22 38" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    default:
      return <path d="M -16 46 Q 0 52 16 46" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  }
};

const HairBack: React.FC<{ d: Design }> = ({ d }) => {
  if (d.hair === "ponytail")
    return <path d="M 60 -60 Q 130 -20 110 80 Q 95 40 70 10 Z" fill={d.hairColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
  if (d.hair === "bun") return <circle cx={0} cy={-112} r={36} fill={d.hairColor} stroke={INK} strokeWidth={SW} />;
  return null;
};

const HairFront: React.FC<{ d: Design }> = ({ d }) => {
  const c = d.hairColor;
  switch (d.hair) {
    case "balding":
      return (
        <g fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round">
          <path d="M -92 -10 Q -104 -60 -70 -78 Q -60 -50 -78 -20 Z" />
          <path d="M 92 -10 Q 104 -60 70 -78 Q 60 -50 78 -20 Z" />
          <path d="M -20 -92 Q 0 -112 22 -94" fill="none" />
        </g>
      );
    case "quiff":
      return (
        <path d="M -90 -30 Q -100 -100 -30 -110 Q 10 -140 60 -112 Q 100 -96 92 -30 Q 80 -70 40 -76 Q 0 -60 -40 -80 Q -70 -70 -90 -30 Z"
          fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      );
    case "bun":
    case "ponytail":
      return (
        <path d="M -94 0 Q -104 -96 -10 -100 Q 92 -104 96 0 Q 86 -50 50 -62 Q 10 -40 -30 -66 Q -76 -50 -94 0 Z"
          fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      );
    case "short":
      return (
        <path d="M -92 -20 Q -96 -100 0 -102 Q 96 -100 92 -20 Q 80 -64 0 -70 Q -80 -64 -92 -20 Z"
          fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      );
    default:
      return null;
  }
};

export const Character: React.FC<CharacterProps> = (p) => {
  const { d } = p;
  const id = safeId(`c${d.name}${Math.round(p.x)}${Math.round(p.y)}`);
  const expr = p.expr ?? "neutral";
  const walk = p.walk ?? 0;
  const legA = Math.sin(walk) * 22;
  const bob = (p.bob ?? 0) + (walk ? -Math.abs(Math.cos(walk)) * 8 : 0);
  const armL = p.armL ?? { sh: 6 + (walk ? -legA * 0.8 : 0), el: 10 };
  const armR = p.armR ?? { sh: 6 + (walk ? legA * 0.8 : 0), el: 10 };
  const topFill = d.robe ? "#1d1b26" : d.top;

  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${(p.s ?? 1) * (p.face ?? 1)} ${p.s ?? 1})`} opacity={p.opacity ?? 1}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={topFill} />
          <stop offset="1" stopColor={darker(topFill.startsWith("#") ? topFill : "#333333", 0.72)} />
        </linearGradient>
        <radialGradient id={`${id}h`} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0.6" stopColor={d.skin} />
          <stop offset="1" stopColor={darker(d.skin, 0.84)} />
        </radialGradient>
      </defs>
      {/* sombra en el suelo */}
      <ellipse cx={0} cy={4} rx={110} ry={18} fill="#000" opacity={0.22} />
      {/* piernas */}
      <g transform={`rotate(${p.lean ?? 0} 0 -200)`}>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 34} -205) rotate(${s * legA})`}>
            <path d="M -24 0 L 24 0 L 22 190 L -22 190 Z" fill={d.robe ? "#1d1b26" : d.pants} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M -30 186 Q -32 210 ${s > 0 ? 50 : 40} 210 Q ${s > 0 ? 58 : 50} 190 26 182 Z`} fill={d.shoes} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          </g>
        ))}
      </g>
      <g transform={`translate(0 ${bob}) rotate(${p.lean ?? 0} 0 -200)`}>
        {/* brazo trasero */}
        <g transform="translate(-74 -398)">
          <ArmShape arm={armL} side={-1} d={d} hold={p.holdL} />
        </g>
        {/* torso */}
        <path d={d.robe ? "M -80 -420 Q 0 -440 80 -420 L 118 -150 Q 0 -128 -118 -150 Z" : "M -82 -420 Q 0 -440 82 -420 L 96 -196 Q 0 -180 -96 -196 Z"}
          fill={`url(#${id}t)`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {d.pajamas
          ? [-60, -20, 20, 60].map((sx) => <line key={sx} x1={sx} y1={-424} x2={sx * 1.15} y2={d.robe ? -150 : -192} stroke="#ffffff" strokeWidth={10} opacity={0.35} />)
          : null}
        {d.robe ? (
          <g>
            <path d="M -30 -424 L 0 -360 L 30 -424 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-12} y={-370} width={24} height={60} rx={4} fill="#fff" stroke={INK} strokeWidth={4} />
          </g>
        ) : (
          <g>
            <path d="M -40 -428 L 0 -370 L 40 -428" fill={d.top2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            {d.badge ? (
              <g transform="translate(-44 -350)">
                <path d="M 0 -18 L 16 -8 L 12 14 L 0 20 L -12 14 L -16 -8 Z" fill="#f4c542" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              </g>
            ) : null}
            <line x1={0} y1={-372} x2={0} y2={-200} stroke={INK} strokeWidth={4} opacity={0.5} />
          </g>
        )}
        {/* cuello + cabeza */}
        <g transform={`translate(0 -440) rotate(${p.headTilt ?? 0})`}>
          <rect x={-22} y={-30} width={44} height={40} fill={d.skin} stroke={INK} strokeWidth={SW} />
          <g transform="translate(0 -92)">
            <HairBack d={d} />
            <ellipse cx={-92} cy={6} rx={16} ry={22} fill={d.skin} stroke={INK} strokeWidth={SW} />
            <ellipse cx={92} cy={6} rx={16} ry={22} fill={d.skin} stroke={INK} strokeWidth={SW} />
            <path d={d.female ? "M -90 -10 Q -92 -96 0 -98 Q 92 -96 90 -10 Q 86 74 0 88 Q -86 74 -90 -10 Z" : "M -92 -10 Q -94 -98 0 -100 Q 94 -98 92 -10 Q 90 80 0 92 Q -90 80 -92 -10 Z"}
              fill={`url(#${id}h)`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            {d.beard ? (
              <path d="M -88 10 Q -80 96 0 100 Q 80 96 88 10 Q 70 50 40 56 Q 0 40 -40 56 Q -70 50 -88 10 Z" fill={d.hairColor} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            ) : null}
            <circle cx={-56} cy={28} r={13} fill="#ff7b7b" opacity={0.35} />
            <circle cx={56} cy={28} r={13} fill="#ff7b7b" opacity={0.35} />
            <Eyes expr={expr} blinkY={p.blinkY ?? 1} look={p.look ?? 0} />
            <path d="M -4 6 Q 10 22 -2 26" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <Mouth expr={expr} open={p.mouth ?? 0} />
            {d.mustache ? (
              <path d="M -38 34 Q -20 18 0 30 Q 20 18 38 34 Q 22 44 0 38 Q -22 44 -38 34 Z" fill={d.hairColor} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            ) : null}
            {d.glasses ? (
              <g fill="none" stroke={INK} strokeWidth={5}>
                <circle cx={-34} cy={-6} r={27} fill="#bfe3ff" fillOpacity={0.18} />
                <circle cx={34} cy={-6} r={27} fill="#bfe3ff" fillOpacity={0.18} />
                <path d="M -7 -8 Q 0 -14 7 -8" />
              </g>
            ) : null}
            <Brows expr={expr} color={d.hair === "none" || d.hair === "balding" ? darker(d.hairColor, 0.8) : d.hairColor} />
            <HairFront d={d} />
            {d.cap === "police" ? (
              <g>
                <path d="M -96 -40 Q -100 -120 0 -124 Q 100 -120 96 -40 Z" fill={d.top} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
                <path d="M -100 -44 L 100 -44 L 112 -22 L -112 -22 Z" fill="#1a1a22" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <rect x={-96} y={-62} width={192} height={16} fill="#e8e2c8" stroke={INK} strokeWidth={4} />
                <circle cx={0} cy={-86} r={13} fill="#f4c542" stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
          </g>
        </g>
        {/* brazo delantero */}
        <g transform="translate(74 -398)">
          <ArmShape arm={armR} side={1} d={d} hold={p.holdR} />
        </g>
      </g>
    </g>
  );
};

// ---------- Elenco (personajes originales, consistentes en todo el video) ----------
export const CAST: Record<string, Design> = {
  jubilado: {
    name: "jub", skin: "#f2c4a0", hair: "balding", hairColor: "#eeeeee", top: "#4f8a5b", top2: "#e9e1cf",
    pants: "#6b4f3a", shoes: "#3b2a20", glasses: true, mustache: true,
  },
  jubiladoPijama: {
    name: "jubp", skin: "#f2c4a0", hair: "balding", hairColor: "#eeeeee", top: "#6f8fc9", top2: "#9fb6e0",
    pants: "#6f8fc9", shoes: "#9a5b3c", glasses: true, mustache: true, pajamas: true,
  },
  policia: {
    name: "pol", skin: "#e8b48c", hair: "short", hairColor: "#3a2c22", top: "#2c4f8c", top2: "#c9d6ee",
    pants: "#1f2f52", shoes: "#111111", cap: "police", badge: true,
  },
  policia2: {
    name: "pol2", skin: "#c98f68", hair: "short", hairColor: "#1e1a18", top: "#2c4f8c", top2: "#c9d6ee",
    pants: "#1f2f52", shoes: "#111111", cap: "police", badge: true, beard: true,
  },
  periodista: {
    name: "per", skin: "#f0bf98", hair: "quiff", hairColor: "#5a3a24", top: "#d9a13a", top2: "#ffffff",
    pants: "#2d3e5c", shoes: "#3b2a20", beard: true,
  },
  jueza: {
    name: "jue", skin: "#e9b995", hair: "bun", hairColor: "#9a9aa6", top: "#1d1b26", top2: "#ffffff",
    pants: "#1d1b26", shoes: "#111111", robe: true, glasses: true, female: true,
  },
  juez2: {
    name: "jue2", skin: "#b9805a", hair: "short", hairColor: "#2a2420", top: "#1d1b26", top2: "#ffffff",
    pants: "#1d1b26", shoes: "#111111", robe: true, female: false,
  },
  mujer: {
    name: "muj", skin: "#f4cdb0", hair: "ponytail", hairColor: "#b8612e", top: "#7b4fb3", top2: "#c4a6ea",
    pants: "#2d2d3a", shoes: "#eeeeee", female: true,
  },
};
