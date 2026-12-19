import React from "react";
import { INK } from "../lib/anim";

const SW = 6;

/** Teléfono con pantalla personalizable. Origen en el centro. */
export const Phone: React.FC<{ w?: number; h?: number; children?: React.ReactNode; glow?: number; tilt?: number }> = ({
  w = 120, h = 210, children, glow = 0, tilt = 0,
}) => (
  <g transform={`rotate(${tilt})`}>
    {glow > 0 ? <rect x={-w / 2 - 30} y={-h / 2 - 30} width={w + 60} height={h + 60} rx={50} fill="#9fd8ff" opacity={0.25 * glow} /> : null}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill="#22212b" stroke={INK} strokeWidth={SW} />
    <rect x={-w / 2 + w * 0.07} y={-h / 2 + w * 0.12} width={w * 0.86} height={h - w * 0.24} rx={w * 0.08} fill="#f7f7fb" />
    <g>
      <svg x={-w / 2 + w * 0.07} y={-h / 2 + w * 0.12} width={w * 0.86} height={h - w * 0.24} viewBox="0 0 100 170" preserveAspectRatio="none">
        {children}
      </svg>
    </g>
    <rect x={-w * 0.12} y={-h / 2 + w * 0.04} width={w * 0.24} height={w * 0.05} rx={3} fill="#555" />
  </g>
);

/** Tarjeta de publicación de red social (coordenadas 0..100 x 0..170). */
export const PostCard: React.FC<{ y?: number; text: string; color?: string; flagged?: boolean; img?: React.ReactNode; scale?: number }> = ({
  y = 20, text, color = "#4a7bd6", flagged, img,
}) => (
  <g transform={`translate(0 ${y})`}>
    <rect x={6} y={0} width={88} height={70} rx={6} fill="#fff" stroke={flagged ? "#e23b3b" : "#d5d7e0"} strokeWidth={flagged ? 3 : 1.5} />
    <circle cx={16} cy={11} r={6} fill={color} />
    <rect x={26} y={7} width={34} height={4} rx={2} fill="#9aa0b4" />
    <rect x={26} y={13} width={20} height={3} rx={1.5} fill="#c7cad6" />
    <rect x={12} y={22} width={76} height={34} rx={4} fill="#e9edf7" />
    {img}
    <text x={50} y={66} fontSize={7} textAnchor="middle" fontWeight={900} fill="#1d1d28" fontFamily="Nunito">{text}</text>
  </g>
);

export const Gavel: React.FC<{ angle?: number }> = ({ angle = 0 }) => (
  <g transform={`rotate(${angle})`}>
    <rect x={-8} y={-10} width={16} height={150} rx={6} fill="#8b5a2b" stroke={INK} strokeWidth={SW} />
    <rect x={-60} y={-50} width={120} height={48} rx={10} fill="#a8692f" stroke={INK} strokeWidth={SW} />
    <rect x={-66} y={-54} width={18} height={56} rx={5} fill="#c9a24a" stroke={INK} strokeWidth={5} />
    <rect x={48} y={-54} width={18} height={56} rx={5} fill="#c9a24a" stroke={INK} strokeWidth={5} />
  </g>
);

export const Coin: React.FC<{ r?: number }> = ({ r = 34 }) => (
  <g>
    <ellipse cx={0} cy={6} rx={r} ry={r * 0.35} fill="#b8860b" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.35} fill="#f4c542" stroke={INK} strokeWidth={5} />
    <text x={0} y={7} fontSize={r * 0.6} textAnchor="middle" fontWeight={900} fill="#9a6d00" fontFamily="Nunito">€</text>
  </g>
);

export const Folder: React.FC<{ label: string; color?: string }> = ({ label, color = "#e8b04a" }) => (
  <g>
    <path d="M -150 -100 L -60 -100 L -40 -80 L 150 -80 L 150 100 L -150 100 Z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={-120} y={-50} width={240} height={120} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    <text x={0} y={-6} fontSize={30} textAnchor="middle" fontWeight={900} fill={INK} fontFamily="Nunito">{label}</text>
    {[20, 40].map((yy) => <rect key={yy} x={-90} y={yy} width={180} height={7} rx={3} fill="#c9c2b0" />)}
  </g>
);

/** Sello de goma con texto (rotado, con borde doble). */
export const Stamp: React.FC<{ text: string; color: string; w?: number; sub?: string }> = ({ text, color, w = 420, sub }) => (
  <g transform="rotate(-10)">
    <rect x={-w / 2} y={-70} width={w} height={sub ? 160 : 140} rx={18} fill="#fff" fillOpacity={0.85} stroke={color} strokeWidth={12} />
    <rect x={-w / 2 + 14} y={-56} width={w - 28} height={sub ? 132 : 112} rx={10} fill="none" stroke={color} strokeWidth={4} />
    <text x={0} y={sub ? 8 : 22} fontSize={68} textAnchor="middle" fontWeight={900} fill={color} fontFamily="Nunito" letterSpacing={3}>{text}</text>
    {sub ? <text x={0} y={60} fontSize={34} textAnchor="middle" fontWeight={800} fill={color} fontFamily="Nunito">{sub}</text> : null}
  </g>
);

export const Magnifier: React.FC<{ r?: number }> = ({ r = 90 }) => (
  <g>
    <rect x={r * 0.62} y={r * 0.62} width={36} height={r * 1.3} rx={14} fill="#6b3f1f" stroke={INK} strokeWidth={SW} transform={`rotate(-45 ${r * 0.62} ${r * 0.62})`} />
    <circle cx={0} cy={0} r={r} fill="#cfefff" fillOpacity={0.35} stroke="#c0c4cf" strokeWidth={18} />
    <circle cx={0} cy={0} r={r} fill="none" stroke={INK} strokeWidth={SW} />
    <circle cx={0} cy={0} r={r + 9} fill="none" stroke={INK} strokeWidth={SW} />
    <path d={`M ${-r * 0.55} ${-r * 0.25} A ${r * 0.6} ${r * 0.6} 0 0 1 ${-r * 0.2} ${-r * 0.58}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
  </g>
);

export const Box: React.FC<{ label?: string }> = ({ label = "PRUEBAS" }) => (
  <g>
    <path d="M -80 -60 L 80 -60 L 80 60 L -80 60 Z" fill="#c8955a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -80 -60 L -60 -86 L 100 -86 L 80 -60 Z" fill="#dcae74" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 80 -60 L 100 -86 L 100 34 L 80 60 Z" fill="#a8763f" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <text x={0} y={10} fontSize={24} textAnchor="middle" fontWeight={900} fill={INK} fontFamily="Nunito">{label}</text>
  </g>
);

export const Laptop: React.FC<{ children?: React.ReactNode; w?: number }> = ({ children, w = 300 }) => (
  <g>
    <rect x={-w / 2} y={-w * 0.66} width={w} height={w * 0.64} rx={14} fill="#2a2a34" stroke={INK} strokeWidth={SW} />
    <rect x={-w / 2 + 14} y={-w * 0.66 + 14} width={w - 28} height={w * 0.64 - 28} rx={6} fill="#eef2fb" />
    <svg x={-w / 2 + 14} y={-w * 0.66 + 14} width={w - 28} height={w * 0.64 - 28} viewBox="0 0 160 100" preserveAspectRatio="none">{children}</svg>
    <path d={`M ${-w / 2 - 30} 0 L ${w / 2 + 30} 0 L ${w / 2 + 10} 22 L ${-w / 2 - 10} 22 Z`} fill="#8a8a98" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
  </g>
);

export const Flame: React.FC<{ s?: number; f: number; seed?: number }> = ({ s = 1, f, seed = 0 }) => {
  const k = Math.sin(f * 0.6 + seed) * 0.08 + 1;
  const sway = Math.sin(f * 0.35 + seed * 2) * 8;
  return (
    <g transform={`scale(${s} ${s * k})`}>
      <path d={`M 0 0 Q -60 -40 -30 -110 Q -20 -70 0 -80 Q ${-10 + sway} -140 ${20 + sway} -190 Q 30 -120 50 -100 Q 70 -60 50 -20 Q 30 4 0 0 Z`} fill="#ff6a2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 4 -6 Q -26 -30 -10 -70 Q 0 -50 10 -60 Q ${10 + sway * 0.6} -100 ${26 + sway * 0.6} -120 Q 30 -80 40 -60 Q 46 -30 30 -12 Z`} fill="#ffc53d" />
    </g>
  );
};

/** Balanza de la justicia. tilt en grados (+ = baja el plato derecho). */
export const Scale: React.FC<{ tilt: number; left: string; right: string; leftColor?: string; rightColor?: string }> = ({
  tilt, left, right, leftColor = "#3fae6b", rightColor = "#e0453a",
}) => {
  const L = 300;
  const rad = (tilt * Math.PI) / 180;
  const ly = -Math.sin(rad) * L;
  const ry = Math.sin(rad) * L;
  const lx = -Math.cos(rad) * L;
  const rx = Math.cos(rad) * L;
  const Pan = ({ x, y, label, color }: { x: number; y: number; label: string; color: string }) => (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={0} x2={-110} y2={180} stroke={INK} strokeWidth={5} />
      <line x1={0} y1={0} x2={110} y2={180} stroke={INK} strokeWidth={5} />
      <path d="M -140 180 L 140 180 Q 110 250 0 250 Q -110 250 -140 180 Z" fill="#d9b44a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-130} y={110} width={260} height={66} rx={14} fill={color} stroke={INK} strokeWidth={SW} />
      <text x={0} y={158} fontSize={42} textAnchor="middle" fontWeight={900} fill="#fff" fontFamily="Nunito" stroke={INK} strokeWidth={3} paintOrder="stroke">{label}</text>
    </g>
  );
  return (
    <g>
      <path d="M -120 520 L 120 520 L 80 470 L -80 470 Z" fill="#b48a2f" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-16} y={0} width={32} height={480} fill="#d9b44a" stroke={INK} strokeWidth={SW} />
      <g>
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#d9b44a" strokeWidth={18} strokeLinecap="round" />
      </g>
      <circle cx={0} cy={0} r={34} fill="#f0cf63" stroke={INK} strokeWidth={SW} />
      <Pan x={lx} y={ly} label={left} color={leftColor} />
      <Pan x={rx} y={ry} label={right} color={rightColor} />
    </g>
  );
};

/** Barrotes de prisión que bajan. drop 0..1 */
export const Bars: React.FC<{ drop: number; w?: number; h?: number }> = ({ drop, w = 1080, h = 1920 }) => (
  <g transform={`translate(0 ${(drop - 1) * h})`}>
    <rect x={0} y={h * 0.18} width={w} height={40} fill="#5d6270" stroke={INK} strokeWidth={6} />
    <rect x={0} y={h * 0.62} width={w} height={40} fill="#5d6270" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 9 }).map((_, i) => (
      <g key={i}>
        <rect x={40 + i * 125} y={0} width={44} height={h} fill="#7b8190" stroke={INK} strokeWidth={6} />
        <rect x={50 + i * 125} y={0} width={10} height={h} fill="#ffffff" opacity={0.3} />
      </g>
    ))}
  </g>
);

export const Megaphone: React.FC = () => (
  <g>
    <path d="M -60 -30 L 60 -80 L 60 80 L -60 30 Z" fill="#e0453a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={-100} y={-34} width={44} height={68} rx={10} fill="#f0f0f5" stroke={INK} strokeWidth={SW} />
    <rect x={-80} y={30} width={24} height={60} rx={8} fill="#444" stroke={INK} strokeWidth={SW} />
  </g>
);
