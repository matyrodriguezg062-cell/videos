import React from "react";
import { useCurrentFrame } from "remotion";
import { FREDOKA } from "./fonts";
import { C, INK, SW } from "./theme";

const T: React.FC<{ x: number; y: number; size: number; fill?: string; children: React.ReactNode; anchor?: "middle" | "start" | "end"; weight?: number; ls?: number }> = ({
  x,
  y,
  size,
  fill = INK,
  children,
  anchor = "middle",
  weight = 700,
  ls = 0,
}) => (
  <text x={x} y={y} fontFamily={FREDOKA} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} letterSpacing={ls}>
    {children}
  </text>
);
export { T as Txt };

export const VenusIcon: React.FC<{ x: number; y: number; r: number; color?: string; w?: number }> = ({ x, y, r, color = "#fff", w = 14 }) => (
  <g transform={`translate(${x},${y})`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round">
    <circle cx={0} cy={-r * 0.4} r={r * 0.6} />
    <path d={`M 0 ${r * 0.2} V ${r * 1.1} M ${-r * 0.38} ${r * 0.7} H ${r * 0.38}`} />
  </g>
);

/** Purple cloth banner hanging, with wave */
export const Banner: React.FC<{ x: number; y: number; w: number; h: number; text: string; sway?: number; color?: string }> = ({
  x,
  y,
  w,
  h,
  text,
  sway = 1,
  color = C.purple,
}) => {
  const f = useCurrentFrame();
  const wv = Math.sin(f * 0.08) * 10 * sway;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect x={-w / 2 - 20} y={-14} width={w + 40} height={22} rx={10} fill="#c9a24a" stroke={INK} strokeWidth={SW} />
      <path
        d={`M ${-w / 2} 8 L ${w / 2} 8 L ${w / 2 + wv * 0.4} ${h} Q ${w / 4} ${h - 30 + wv} 0 ${h} Q ${-w / 4} ${h + 30 - wv} ${-w / 2 - wv * 0.4} ${h} Z`}
        fill={color}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
      <path d={`M ${-w / 2 + 30} 20 L ${-w / 2 + 40} ${h - 30}`} stroke="#fff" strokeWidth={10} opacity={0.15} />
      <path d={`M ${w / 2 - 50} 20 Q ${w / 2 - 30} ${h / 2} ${w / 2 - 40} ${h - 20}`} stroke="#000" strokeWidth={30} opacity={0.12} fill="none" />
      <VenusIcon x={0} y={h * 0.38} r={h * 0.22} />
      <T x={0} y={h * 0.83} size={h * 0.15} fill="#fff" ls={4}>
        {text}
      </T>
    </g>
  );
};

export const Podium: React.FC<{ x: number; y: number; label?: string }> = ({ x, y, label }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M -170 0 L 170 0 L 140 -360 L -140 -360 Z" fill="#6d4a33" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M 90 0 L 170 0 L 140 -360 L 80 -360 Z" fill="#000" opacity={0.2} />
    <rect x={-190} y={-392} width={380} height={40} rx={10} fill="#8a5f42" stroke={INK} strokeWidth={SW} />
    {label ? (
      <g>
        <circle cx={0} cy={-200} r={70} fill={C.purple} stroke={INK} strokeWidth={SW} />
        <VenusIcon x={0} y={-196} r={50} w={10} />
      </g>
    ) : null}
    {/* microphones */}
    <path d="M -30 -392 Q -40 -470 -10 -500" stroke={INK} strokeWidth={8} fill="none" />
    <path d="M 30 -392 Q 40 -470 10 -500" stroke={INK} strokeWidth={8} fill="none" />
    <ellipse cx={-10} cy={-510} rx={16} ry={22} fill="#333" stroke={INK} strokeWidth={5} />
    <ellipse cx={10} cy={-510} rx={16} ry={22} fill="#333" stroke={INK} strokeWidth={5} />
  </g>
);

/** Two hands shaking, big close-up. left sleeve, right sleeve colors */
export const Handshake: React.FC<{ x: number; y: number; s?: number; leftSleeve: string; rightSleeve: string; leftSkin: string; rightSkin: string; shake?: number }> = ({
  x,
  y,
  s = 1,
  leftSleeve,
  rightSleeve,
  leftSkin,
  rightSkin,
  shake = 0,
}) => (
  <g transform={`translate(${x},${y + shake}) scale(${s})`}>
    {/* left arm */}
    <path d="M -620 60 L -200 10 L -190 130 L -620 180 Z" fill={leftSleeve} stroke={INK} strokeWidth={SW * 1.4} strokeLinejoin="round" />
    <rect x={-230} y={0} width={46} height={140} rx={12} fill="#fff" stroke={INK} strokeWidth={SW * 1.2} />
    {/* right arm */}
    <path d="M 620 30 L 200 0 L 190 120 L 620 150 Z" fill={rightSleeve} stroke={INK} strokeWidth={SW * 1.4} strokeLinejoin="round" />
    <rect x={180} y={-8} width={40} height={136} rx={10} fill="#e9c44a" stroke={INK} strokeWidth={SW * 1.2} />
    {/* right hand (back) */}
    <path d="M 190 10 Q 60 -30 -40 20 Q -90 50 -60 80 Q 0 60 40 70 L 60 120 Q 130 140 190 120 Z" fill={rightSkin} stroke={INK} strokeWidth={SW * 1.3} strokeLinejoin="round" />
    {/* left hand (front) wrapping */}
    <path d="M -190 20 Q -60 -10 40 30 Q 110 60 100 100 Q 80 130 20 120 Q -60 150 -190 120 Z" fill={leftSkin} stroke={INK} strokeWidth={SW * 1.3} strokeLinejoin="round" />
    <path d="M -10 64 Q 40 70 70 96" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -30 90 Q 20 98 50 118" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -110 40 Q -60 20 -10 36" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

export const Candle: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const fl = 1 + Math.sin(f * 0.5 + seed) * 0.08 + Math.sin(f * 1.3 + seed * 2) * 0.05;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-150} r={110 * fl} fill="#ffb347" opacity={0.25} filter="url(#soft)" />
      <rect x={-34} y={-120} width={68} height={120} rx={10} fill="#fff3df" stroke={INK} strokeWidth={SW} />
      <path d="M -34 -110 q 20 20 30 0 q 10 30 38 -4" fill="#efe0c6" />
      <line x1={0} y1={-120} x2={0} y2={-140} stroke={INK} strokeWidth={5} />
      <g transform={`translate(0,-140) scale(${fl},${fl * 1.1})`}>
        <path d="M 0 -70 Q 26 -30 18 -6 Q 10 10 0 10 Q -10 10 -18 -6 Q -26 -30 0 -70 Z" fill="#ffcc4d" stroke={INK} strokeWidth={4} />
        <path d="M 0 -40 Q 10 -20 6 -4 Q 0 4 -6 -4 Q -10 -20 0 -40 Z" fill="#fff6c9" />
      </g>
    </g>
  );
};

export const Skyline: React.FC<{ y: number; color: string; win?: string; seed?: number; domes?: boolean }> = ({ y, color, win = "#ffd98a", seed = 1, domes = true }) => {
  const f = useCurrentFrame();
  const blds: React.ReactNode[] = [];
  let x = -60;
  let i = 0;
  while (x < 1140) {
    const r = Math.abs(Math.sin((i + 1) * 17.3 * seed));
    const w = 90 + r * 110;
    const h = 200 + Math.abs(Math.sin(i * 7.1 * seed)) * 380;
    blds.push(
      <g key={i}>
        <rect x={x} y={y - h} width={w} height={h + 400} fill={color} stroke={INK} strokeWidth={5} />
        {domes && i % 4 === 1 ? <path d={`M ${x + 10} ${y - h} Q ${x + w / 2} ${y - h - w * 0.9} ${x + w - 10} ${y - h} Z`} fill={color} stroke={INK} strokeWidth={5} /> : null}
        {domes && i % 5 === 3 ? <rect x={x + w / 2 - 12} y={y - h - 160} width={24} height={160} fill={color} stroke={INK} strokeWidth={5} /> : null}
        {Array.from({ length: Math.floor(h / 70) }).map((_, k) =>
          Array.from({ length: Math.floor(w / 46) }).map((__, j) => {
            const on = Math.sin(i * 3.3 + k * 5.1 + j * 2.7 + seed) > 0.1;
            const tw = Math.sin(f * 0.1 + i + k + j) > 0.97;
            return on ? (
              <rect key={`${k}-${j}`} x={x + 14 + j * 46} y={y - h + 30 + k * 70} width={22} height={32} rx={4} fill={tw ? "#fff" : win} opacity={0.85} />
            ) : null;
          }),
        )}
      </g>,
    );
    x += w + 6;
    i++;
  }
  return <g>{blds}</g>;
};

export const Gavel: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-12} y={-20} width={24} height={240} rx={10} fill="#8a5f42" stroke={INK} strokeWidth={SW} />
    <rect x={-80} y={-70} width={160} height={70} rx={18} fill="#a8724c" stroke={INK} strokeWidth={SW} />
    <rect x={-80} y={-50} width={20} height={30} fill="#e9c44a" stroke={INK} strokeWidth={4} />
    <rect x={60} y={-50} width={20} height={30} fill="#e9c44a" stroke={INK} strokeWidth={4} />
  </g>
);

/** Assembly hall background (semicircle desks, big screen) */
export const Hall: React.FC<{ screenTitle: string[]; tint?: string }> = ({ screenTitle, tint = "#1b2a55" }) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill={tint} />
    <rect x={0} y={0} width={1080} height={1920} fill="url(#hallGrad)" />
    <defs>
      <linearGradient id="hallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3657a8" stopOpacity="0.6" />
        <stop offset="1" stopColor="#0b1230" stopOpacity="0.9" />
      </linearGradient>
    </defs>
    {/* wall panels */}
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={i * 130 - 40} y={200} width={110} height={760} rx={14} fill="#2c4384" stroke={INK} strokeWidth={4} opacity={0.8} />
    ))}
    {/* big screen */}
    <rect x={130} y={260} width={820} height={380} rx={24} fill="#0e1736" stroke={INK} strokeWidth={SW} />
    <rect x={150} y={280} width={780} height={340} rx={16} fill="#1f6fb5" />
    <circle cx={540} cy={360} r={46} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
    <path d="M 494 360 H 586 M 540 314 V 406 M 506 330 Q 540 350 574 330 M 506 390 Q 540 370 574 390" stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} />
    {screenTitle.map((l, i) => (
      <T key={i} x={540} y={470 + i * 64} size={50} fill="#fff">
        {l}
      </T>
    ))}
    {/* tiers of desks */}
    {[0, 1, 2].map((r) => (
      <path
        key={r}
        d={`M -100 ${1080 + r * 170} Q 540 ${960 + r * 170} 1180 ${1080 + r * 170} L 1180 ${1150 + r * 170} Q 540 ${1030 + r * 170} -100 ${1150 + r * 170} Z`}
        fill={r === 2 ? "#7a5236" : "#5e3f2a"}
        stroke={INK}
        strokeWidth={SW}
      />
    ))}
    <rect x={0} y={1600} width={1080} height={400} fill="#3a2618" />
  </g>
);

export const Nameplate: React.FC<{ x: number; y: number; text: string; s?: number; color?: string }> = ({ x, y, text, s = 1, color = "#fff" }) => {
  const w = text.length * 34 + 60;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 - 14} -80 L ${-w / 2 + 14} -80 Z`} fill={color} stroke={INK} strokeWidth={SW} />
      <T x={0} y={-24} size={50}>
        {text}
      </T>
    </g>
  );
};

export const OilBarrel: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-200} width={140} height={200} rx={16} fill="#1d1d24" stroke={INK} strokeWidth={SW} />
    <rect x={-70} y={-150} width={140} height={14} fill="#3a3a48" />
    <rect x={-70} y={-64} width={140} height={14} fill="#3a3a48" />
    <path d="M 0 -125 Q 22 -95 14 -84 Q 0 -72 -14 -84 Q -22 -95 0 -125 Z" fill="#f6c445" stroke={INK} strokeWidth={4} />
    <rect x={30} y={-200} width={22} height={200} fill="#fff" opacity={0.08} />
  </g>
);

export const ArmsCrate: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-110} y={-150} width={220} height={150} rx={8} fill="#6b7a3a" stroke={INK} strokeWidth={SW} />
    <path d="M -110 -150 L 110 0 M 110 -150 L -110 0" stroke="#4e5a28" strokeWidth={10} />
    <rect x={-80} y={-100} width={160} height={50} rx={6} fill="#e9e2c8" stroke={INK} strokeWidth={4} />
    <T x={0} y={-62} size={34}>
      ARMAS
    </T>
    {/* missile tip peeking */}
    <path d="M -60 -150 L -60 -200 Q -40 -250 -20 -200 L -20 -150 Z" fill="#c9ccd6" stroke={INK} strokeWidth={5} />
    <path d="M -55 -200 Q -40 -240 -25 -200 Z" fill={C.red} />
  </g>
);

export const BallotBox: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-90} y={-160} width={180} height={160} rx={10} fill="#4a7fd8" stroke={INK} strokeWidth={SW} />
    <rect x={-50} y={-172} width={100} height={18} rx={6} fill="#22355e" stroke={INK} strokeWidth={4} />
    <rect x={-30} y={-230} width={60} height={70} fill="#fff" stroke={INK} strokeWidth={4} transform="rotate(8)" />
    <path d="M -12 -200 l 10 12 18 -24" stroke={C.green} strokeWidth={6} fill="none" transform="rotate(8)" />
    <T x={0} y={-60} size={40} fill="#fff">
      VOTOS
    </T>
  </g>
);

export const Ship: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const rock = Math.sin(f * 0.12) * 2;
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${rock})`}>
      <path d="M -330 -40 L 330 -40 L 260 60 L -290 60 Z" fill="#7b8396" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M -300 10 L 300 10" stroke="#565d6e" strokeWidth={14} />
      <rect x={-120} y={-150} width={200} height={110} rx={8} fill="#959db0" stroke={INK} strokeWidth={SW} />
      <rect x={-60} y={-230} width={90} height={80} rx={6} fill="#a8afc0" stroke={INK} strokeWidth={SW} />
      <line x1={-15} y1={-230} x2={-15} y2={-330} stroke={INK} strokeWidth={8} />
      <path d="M -15 -320 L 40 -300 L -15 -285 Z" fill={C.red} stroke={INK} strokeWidth={4} />
      {/* gun */}
      <rect x={140} y={-90} width={80} height={50} rx={10} fill="#959db0" stroke={INK} strokeWidth={SW} />
      <rect x={210} y={-80} width={110} height={16} rx={6} fill="#6a7184" stroke={INK} strokeWidth={5} />
      {[-90, -50, -10, 30].map((wx) => (
        <rect key={wx} x={wx} y={-120} width={24} height={20} rx={4} fill="#ffe28a" stroke={INK} strokeWidth={3} />
      ))}
    </g>
  );
};

export const Scale: React.FC<{ x: number; y: number; tilt: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ x, y, tilt, left, right }) => {
  const dx = 300;
  const ly = Math.sin((tilt * Math.PI) / 180) * dx;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M -120 520 L 120 520 L 60 480 L -60 480 Z" fill="#c9a24a" stroke={INK} strokeWidth={SW} />
      <rect x={-20} y={0} width={40} height={490} fill="#d9b25a" stroke={INK} strokeWidth={SW} />
      <circle cx={0} cy={0} r={34} fill="#e9c44a" stroke={INK} strokeWidth={SW} />
      <g transform={`rotate(${-tilt})`}>
        <rect x={-dx - 20} y={-14} width={2 * dx + 40} height={28} rx={14} fill="#e9c44a" stroke={INK} strokeWidth={SW} />
      </g>
      {[-1, 1].map((sd) => {
        const py = sd === -1 ? ly : -ly;
        return (
          <g key={sd} transform={`translate(${sd * dx},${py})`}>
            <path d="M 0 0 L -120 220 M 0 0 L 120 220" stroke={INK} strokeWidth={5} />
            <path d="M -150 220 Q 0 290 150 220 Z" fill="#e9c44a" stroke={INK} strokeWidth={SW} />
            <g transform="translate(0,226)">{sd === -1 ? left : right}</g>
          </g>
        );
      })}
    </g>
  );
};

export const Sun: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r={r * 3} fill="#ffd27a" opacity={0.25} filter="url(#soft)" />
      <g transform={`rotate(${f * 0.3})`} opacity={0.35}>
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M ${-r * 0.15} ${-r * 1.15} L 0 ${-r * 3.2} L ${r * 0.15} ${-r * 1.15} Z`} fill="#fff1b8" transform={`rotate(${i * 22.5})`} />
        ))}
      </g>
      <circle r={r} fill="#ffcf5c" stroke={INK} strokeWidth={SW} />
      <circle r={r * 0.75} fill="#ffe08f" />
    </g>
  );
};

export const Bird: React.FC<{ x: number; y: number; s?: number; ph?: number }> = ({ x, y, s = 1, ph = 0 }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f * 0.4 + ph) * 18;
  return (
    <path
      transform={`translate(${x},${y}) scale(${s})`}
      d={`M -40 ${flap} Q -20 ${-10 - flap * 0.3} 0 6 Q 20 ${-10 - flap * 0.3} 40 ${flap}`}
      stroke={INK}
      strokeWidth={6}
      fill="none"
      strokeLinecap="round"
    />
  );
};
