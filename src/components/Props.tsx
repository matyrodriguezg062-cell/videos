import React from "react";
import { MARKER, ROUNDED } from "../lib/fonts";
import { CORAL, CREAM, INK, RED, STROKE, YELLOW } from "./palette";

/** Generic smartphone (no real brand). Origin = center. */
export const Phone: React.FC<{
  w?: number;
  h?: number;
  id: string;
  children?: React.ReactNode;
  screen?: string;
  glow?: number;
}> = ({ w = 120, h = 230, id, children, screen = "#1b2140", glow = 0 }) => {
  const r = w * 0.16;
  const inset = w * 0.07;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect x={-w / 2 + inset} y={-h / 2 + inset} width={w - inset * 2} height={h - inset * 2} rx={r * 0.7} />
        </clipPath>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4f63" />
          <stop offset="1" stopColor="#23252f" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#bfe6ff" stopOpacity={0.9} />
          <stop offset="1" stopColor="#bfe6ff" stopOpacity={0} />
        </radialGradient>
      </defs>
      {glow > 0 ? <ellipse rx={w * 2.2} ry={h * 1.4} fill={`url(#${id}-glow)`} opacity={glow} /> : null}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={`url(#${id}-body)`} stroke={INK} strokeWidth={STROKE} />
      <rect x={-w / 2 + inset} y={-h / 2 + inset} width={w - inset * 2} height={h - inset * 2} rx={r * 0.7} fill={screen} />
      <g clipPath={`url(#${id}-clip)`}>{children}</g>
      <rect x={-w * 0.14} y={-h / 2 + inset + 6} width={w * 0.28} height={w * 0.08} rx={w * 0.04} fill="#0b0b10" />
      <path d={`M${-w / 2 + inset + 8} ${-h / 2 + inset + 20} l ${w * 0.25} ${-0.0}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/** Back of the phone, with a generic triple camera bump. */
export const PhoneBack: React.FC<{ w?: number; h?: number; id: string }> = ({ w = 120, h = 230, id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-back`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d9dde8" />
        <stop offset="1" stopColor="#8d93a6" />
      </linearGradient>
    </defs>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill={`url(#${id}-back)`} stroke={INK} strokeWidth={STROKE} />
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w * 0.46} height={w * 0.46} rx={w * 0.1} fill="#5b6072" stroke={INK} strokeWidth={5} />
    {[
      [0.18, 0.15],
      [0.36, 0.15],
      [0.27, 0.32],
    ].map(([x, y], i) => (
      <circle key={i} cx={-w / 2 + 10 + w * x - w * 0.02} cy={-h / 2 + 10 + w * y + 2} r={w * 0.075} fill="#1a1c25" stroke={INK} strokeWidth={4} />
    ))}
  </g>
);

export const Megaphone: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <rect x={-14} y={-6} width={28} height={58} rx={10} fill="#3a3a48" stroke={INK} strokeWidth={STROKE} />
    <path d="M-30 -20 L 60 -70 L 60 70 L -30 20 Z" fill="#f5f1e8" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M10 -42 L 30 -53 L 30 53 L 10 42 Z" fill={RED} />
    <ellipse cx={60} cy={0} rx={18} ry={70} fill="#d9d2c4" stroke={INK} strokeWidth={STROKE} />
  </g>
);

/** Cardboard protest sign on a stick. Origin = bottom of stick (hand). */
export const Sign: React.FC<{ lines: string[]; w?: number; h?: number; rot?: number; color?: string; ink?: string }> = ({
  lines,
  w = 360,
  h = 220,
  rot = 0,
  color = "#e9c38f",
  ink = RED,
}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-12} y={-h - 140} width={24} height={200} fill="#b07a45" stroke={INK} strokeWidth={STROKE} />
    <path
      d={`M${-w / 2} ${-h - 160} L ${w / 2} ${-h - 172} L ${w / 2 + 8} ${-140} L ${-w / 2 - 6} ${-132} Z`}
      fill={color}
      stroke={INK}
      strokeWidth={STROKE}
      strokeLinejoin="round"
    />
    {lines.map((l, i) => (
      <text
        key={i}
        x={0}
        y={-h - 160 + (h / (lines.length + 0.4)) * (i + 1) + 18}
        textAnchor="middle"
        fontFamily={MARKER}
        fontSize={Math.min(64, (w * 1.5) / Math.max(4, l.length))}
        fill={ink}
        transform="rotate(-2)"
      >
        {l}
      </text>
    ))}
  </g>
);

/** Takeaway coffee cup with a generic café logo. Origin = cup center. */
export const Coffee: React.FC<{ s?: number; steam?: number }> = ({ s = 1, steam = 0 }) => (
  <g transform={`scale(${s})`}>
    {[ -14, 10 ].map((x, i) => (
      <path
        key={i}
        d={`M${x} -92 q 12 -18 0 -36 q -12 -18 0 -36`}
        stroke="#fff"
        strokeOpacity={0.7}
        strokeWidth={7}
        fill="none"
        strokeLinecap="round"
        transform={`translate(${Math.sin(steam / 8 + i) * 5} ${-((steam * 1.5 + i * 20) % 30)})`}
      />
    ))}
    <path d="M-48 -60 L 48 -60 L 38 70 L -38 70 Z" fill="#fbfaf6" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-45 -20 L 45 -20 L 41 30 L -41 30 Z" fill="#d9813a" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={5} r={17} fill={CREAM} stroke={INK} strokeWidth={4} />
    <path d="M-7 5 q 7 -14 14 0 q -7 14 -14 0" fill="#6b3d1f" />
    <rect x={-56} y={-82} width={112} height={24} rx={8} fill="#5a3a26" stroke={INK} strokeWidth={STROKE} />
  </g>
);

export const Coin: React.FC<{ r?: number }> = ({ r = 34 }) => (
  <g>
    <circle r={r} fill={YELLOW} stroke={INK} strokeWidth={STROKE - 2} />
    <circle r={r * 0.7} fill="none" stroke="#e0a91c" strokeWidth={5} />
    <text y={r * 0.35} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={r * 1.05} fill="#a8740c">
      $
    </text>
  </g>
);

export const Heart: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = "#ff4d6d" }) => (
  <path
    transform={`scale(${s})`}
    d="M0 26 C -40 -2 -34 -34 -12 -34 C -2 -34 0 -24 0 -20 C 0 -24 2 -34 12 -34 C 34 -34 40 -2 0 26 Z"
    fill={color}
    stroke={INK}
    strokeWidth={6}
    strokeLinejoin="round"
  />
);

export const PriceTag: React.FC<{ text: string; s?: number; color?: string }> = ({ text, s = 1, color = YELLOW }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 0 L 50 -55 L 300 -55 L 300 55 L 50 55 Z" fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
    <circle cx={42} cy={0} r={11} fill="#fff" stroke={INK} strokeWidth={5} />
    <text x={176} y={22} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={64} fill={INK}>
      {text}
    </text>
  </g>
);

export const Barcode: React.FC<{ w?: number; h?: number }> = ({ w = 120, h = 70 }) => {
  const bars = [3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2];
  const total = bars.reduce((a, b) => a + b + 1, 0);
  let x = -w / 2 + 8;
  const unit = (w - 16) / total;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#fff" stroke={INK} strokeWidth={5} />
      {bars.map((b, i) => {
        const el = <rect key={i} x={x} y={-h / 2 + 8} width={b * unit} height={h - 22} fill={INK} />;
        x += (b + 1) * unit;
        return el;
      })}
    </g>
  );
};

export const Fist: React.FC<{ s?: number; color?: string; line?: string }> = ({ s = 1, color = INK, line }) => {
  const l = line ?? (color === INK ? CREAM : INK);
  return (
    <g transform={`scale(${s})`}>
      {/* forearm */}
      <rect x={-22} y={4} width={44} height={66} rx={8} fill={color} />
      {/* fist block */}
      <rect x={-40} y={-52} width={80} height={66} rx={20} fill={color} />
      {/* knuckle splits */}
      {[-20, 0, 20].map((x) => (
        <path key={x} d={`M${x} -52 v 24`} stroke={l} strokeWidth={5} strokeLinecap="round" />
      ))}
      {/* thumb across the front */}
      <path d="M-40 -18 h 48 q 10 0 10 9 q 0 9 -10 9 h -48" fill={color} stroke={l} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-14 14 v 8" stroke={l} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

export const TShirt: React.FC<{ color?: string; s?: number }> = ({ color = "#2b2b38", s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path
      d="M-40 -70 Q0 -50 40 -70 L 95 -40 L 75 0 L 55 -10 L 55 80 L -55 80 L -55 -10 L -75 0 L -95 -40 Z"
      fill={color}
      stroke={INK}
      strokeWidth={STROKE}
      strokeLinejoin="round"
    />
    <Fist s={0.55} color={RED} />
  </g>
);

export const Poster: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-85} width={120} height={170} rx={4} fill={YELLOW} stroke={INK} strokeWidth={STROKE} />
    <g transform="translate(0 -15)">
      <Fist s={0.7} />
    </g>
    <text y={66} textAnchor="middle" fontFamily={MARKER} fontSize={28} fill={RED}>
      ¡LUCHA!
    </text>
  </g>
);

export const Mug: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M50 -30 q 45 0 40 30 q -5 30 -40 26" fill="none" stroke={INK} strokeWidth={STROKE + 8} />
    <path d="M50 -30 q 45 0 40 30 q -5 30 -40 26" fill="none" stroke="#fff" strokeWidth={STROKE - 2} />
    <rect x={-60} y={-60} width={115} height={130} rx={14} fill="#fff" stroke={INK} strokeWidth={STROKE} />
    <text y={0} textAnchor="middle" fontFamily={MARKER} fontSize={30} fill={RED} x={-3}>
      ¡RESISTE!
    </text>
    <text y={34} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={18} fill={INK} x={-3}>
      edición limitada
    </text>
  </g>
);

export const ShoppingBag: React.FC<{ color?: string; s?: number }> = ({ color = CORAL, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-25 -60 q 0 -40 25 -40 q 25 0 25 40" fill="none" stroke={INK} strokeWidth={STROKE} />
    <path d="M-55 -60 L 55 -60 L 62 70 L -62 70 Z" fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
  </g>
);

export const Factory: React.FC<{ s?: number; frame?: number; color?: string }> = ({ s = 1, frame = 0, color = "#9aa3b8" }) => (
  <g transform={`scale(${s})`}>
    {[0, 1, 2].map((i) => (
      <circle
        key={i}
        cx={48 + Math.sin(frame / 10 + i) * 6}
        cy={-112 - ((frame * 1.4 + i * 22) % 66)}
        r={12 + ((frame * 1.4 + i * 22) % 66) / 5}
        fill="#d8dbe3"
        opacity={1 - ((frame * 1.4 + i * 22) % 66) / 70}
      />
    ))}
    <rect x={30} y={-120} width={34} height={80} fill="#7b8299" stroke={INK} strokeWidth={STROKE - 2} />
    <path d="M-80 60 L -80 -30 L -40 -60 L -40 -30 L 0 -60 L 0 -30 L 40 -60 L 80 -60 L 80 60 Z" fill={color} stroke={INK} strokeWidth={STROKE - 2} strokeLinejoin="round" />
    {[-56, -16, 24].map((x) => (
      <rect key={x} x={x} y={-6} width={24} height={22} fill={YELLOW} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);

export const Mine: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-90 60 Q -80 -60 0 -70 Q 80 -60 90 60 Z" fill="#8b6a4a" stroke={INK} strokeWidth={STROKE - 2} />
    <path d="M-40 60 Q -40 -16 0 -18 Q 40 -16 40 60 Z" fill="#2a1f18" stroke={INK} strokeWidth={STROKE - 2} />
    <path d="M-46 -20 L 46 -20" stroke="#b07a45" strokeWidth={12} />
    {/* pickaxe */}
    <g transform="translate(70 -70) rotate(30)">
      <rect x={-5} y={-10} width={10} height={70} fill="#b07a45" stroke={INK} strokeWidth={4} />
      <path d="M-40 -6 Q 0 -30 40 -6 L 36 0 Q 0 -18 -36 0 Z" fill="#9aa3b8" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

export const Ship: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    {[
      ["#ef4b3f", -60],
      ["#3d7bd9", -20],
      ["#ffd23f", 20],
      ["#3fae74", 60],
    ].map(([c, x], i) => (
      <rect key={i} x={(x as number) - 18} y={-48 - (i % 2) * 26} width={36} height={26} fill={c as string} stroke={INK} strokeWidth={4} />
    ))}
    <rect x={70} y={-70} width={26} height={50} fill="#fff" stroke={INK} strokeWidth={4} />
    <path d="M-110 -22 L 120 -22 L 96 24 L -92 24 Z" fill="#2b3a55" stroke={INK} strokeWidth={STROKE - 2} strokeLinejoin="round" />
    <path d="M-100 -8 L 112 -8" stroke="#ef4b3f" strokeWidth={6} />
  </g>
);

export const Chip: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    {[-30, -10, 10, 30].map((p) => (
      <g key={p} stroke={INK} strokeWidth={5}>
        <path d={`M${p} -55 v 15`} />
        <path d={`M${p} 40 v 15`} />
        <path d={`M-55 ${p} h 15`} />
        <path d={`M40 ${p} h 15`} />
      </g>
    ))}
    <rect x={-42} y={-42} width={84} height={84} rx={10} fill="#3a4258" stroke={INK} strokeWidth={STROKE - 2} />
    <rect x={-22} y={-22} width={44} height={44} rx={4} fill="#c3cbe0" />
  </g>
);

export const Battery: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-40} y={-75} width={80} height={150} rx={12} fill="#3fae74" stroke={INK} strokeWidth={STROKE - 2} />
    <rect x={-14} y={-88} width={28} height={14} rx={4} fill="#9aa3b8" stroke={INK} strokeWidth={4} />
    <path d="M6 -30 L -14 6 L 2 6 L -6 40 L 16 -2 L 0 -2 Z" fill={YELLOW} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

export const Lens: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={48} fill="#2b2f3d" stroke={INK} strokeWidth={STROKE - 2} />
    <circle r={30} fill="#141724" stroke="#5c6b9c" strokeWidth={6} />
    <circle cx={-10} cy={-10} r={8} fill="#fff" opacity={0.6} />
  </g>
);

export const Glass: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-110} width={120} height={220} rx={20} fill="#9fd7ff" fillOpacity={0.7} stroke={INK} strokeWidth={STROKE - 2} />
    <path d="M-30 -80 L 20 -110 M -40 -40 L 40 -90" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const Gavel: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-10} width={20} height={170} rx={8} fill="#a0612f" stroke={INK} strokeWidth={STROKE - 2} />
    <rect x={-70} y={-50} width={140} height={60} rx={14} fill="#7a4520" stroke={INK} strokeWidth={STROKE - 2} />
    <rect x={-80} y={-54} width={24} height={68} rx={6} fill="#c98a4a" stroke={INK} strokeWidth={5} />
    <rect x={56} y={-54} width={24} height={68} rx={6} fill="#c98a4a" stroke={INK} strokeWidth={5} />
  </g>
);

/** Tiny cartoon avatar head for comments / crowds. */
export const Avatar: React.FC<{ color: string; r?: number; mood?: "angry" | "laugh" | "neutral" }> = ({
  color,
  r = 34,
  mood = "angry",
}) => (
  <g>
    <circle r={r} fill={color} stroke={INK} strokeWidth={5} />
    <circle cx={-r * 0.32} cy={-r * 0.1} r={r * 0.12} fill={INK} />
    <circle cx={r * 0.32} cy={-r * 0.1} r={r * 0.12} fill={INK} />
    {mood === "angry" ? (
      <>
        <path d={`M${-r * 0.55} ${-r * 0.45} L ${-r * 0.15} ${-r * 0.28}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${r * 0.55} ${-r * 0.45} L ${r * 0.15} ${-r * 0.28}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d={`M${-r * 0.3} ${r * 0.45} q ${r * 0.3} ${-r * 0.25} ${r * 0.6} 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </>
    ) : mood === "laugh" ? (
      <path d={`M${-r * 0.4} ${r * 0.2} q ${r * 0.4} ${r * 0.55} ${r * 0.8} 0 z`} fill="#5a1a1f" stroke={INK} strokeWidth={4} />
    ) : (
      <path d={`M${-r * 0.3} ${r * 0.35} h ${r * 0.6}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    )}
  </g>
);

/** Rounded label/badge used for on-screen callouts. */
export const Badge: React.FC<{
  text: string;
  fill?: string;
  color?: string;
  size?: number;
  padX?: number;
}> = ({ text, fill = YELLOW, color = INK, size = 54, padX = 34 }) => {
  const w = text.length * size * 0.56 + padX * 2;
  const h = size * 1.6;
  return (
    <g>
      <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={h / 2} fill={INK} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={INK} strokeWidth={STROKE} />
      <text y={size * 0.36} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={size} fill={color}>
        {text}
      </text>
    </g>
  );
};
