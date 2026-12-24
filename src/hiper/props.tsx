import React, { useId } from "react";
import { INK, range, rnd } from "./util";

export const FONT = "'Baloo 2'";
const S = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const Txt: React.FC<{ x?: number; y?: number; size: number; fill?: string; o?: number; children: React.ReactNode; rot?: number; anchor?: "start" | "middle" | "end"; ls?: number }> = ({ x = 0, y = 0, size, fill = "#fff", o = 0, children, rot = 0, anchor = "middle", ls = 0 }) => (
  <text x={x} y={y} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} fontFamily={FONT} fontWeight={800} fontSize={size} textAnchor={anchor} letterSpacing={ls} fill={fill} stroke={o ? INK : "none"} strokeWidth={o} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>{children}</text>
);
/** Monto en australes: A con doble barra dibujada. */
export const Aus: React.FC<{ x?: number; y?: number; size: number; n: string; fill?: string; o?: number }> = ({ x = 0, y = 0, size, n, fill = INK, o = 0 }) => {
  const wA = size * 0.62, wN = n.length * size * 0.56, x0 = x - (wA + wN) / 2;
  const bars = (sw: number, st: string) => <path d={`M${x0 - size * 0.03} ${y - size * 0.27}H${x0 + wA * 0.98}M${x0 - size * 0.03} ${y - size * 0.13}H${x0 + wA * 0.98}`} stroke={st} strokeWidth={sw} strokeLinecap="round" />;
  return <g>{o > 0 && bars(size * 0.06 + o, INK)}<Txt x={x0 + wA / 2} y={y} size={size} fill={fill} o={o}>A</Txt>{bars(size * 0.06, fill)}<Txt x={x0 + wA + wN / 2 + size * 0.04} y={y} size={size} fill={fill} o={o}>{n}</Txt></g>;
};

/** Billete ficticio de australes. melt 0..1 lo derrite. */
export const Bill: React.FC<{ x?: number; y?: number; r?: number; s?: number; melt?: number; c?: number; t?: number; n?: string }> = ({ x = 0, y = 0, r = 0, s = 1, melt = 0, c = 0, t = 0, n = "100" }) => {
  const id = "b" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [a, b] = [["#f3b7a0", "#c4614f"], ["#b7dcb0", "#4c8f62"], ["#c9c3ec", "#6c5bb0"]][c % 3];
  const N = 8;
  const drip = (i: number) => 60 + melt * (20 + 150 * rnd(i * 3.3 + c)) + melt * 6 * Math.sin(t * 6 + i);
  const top = -60 + melt * 34;
  let d = `M-130 ${top}Q0 ${top + melt * 30} 130 ${top}L130 ${drip(N)}`;
  for (let i = N - 1; i >= 0; i--) {
    const x1 = -130 + (260 / N) * (i + 1), x0 = -130 + (260 / N) * i, q = i % 2 ? drip(i) : 60 + melt * 12;
    d += `C${x1 - 5} ${q} ${x0 + 5} ${q} ${x0} ${i % 2 ? 60 + melt * 8 : drip(i)}`;
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <clipPath id={id}><path d={melt ? d + "Z" : "M-130 -60H130V60H-130Z"} /></clipPath>
      <path d={melt ? d + "Z" : "M-130 -60H130V60H-130Z"} fill={a} {...S} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(0 ${melt * 26}) scale(1 ${1 + melt * 0.4})`}>
          <rect x={-116} y={-47} width={232} height={94} rx={8} fill="none" stroke={b} strokeWidth={5} />
          <ellipse cx={48} cy={0} rx={34} ry={40} fill="#fff6e0" stroke={b} strokeWidth={5} />
          <circle cx={48} cy={-9} r={13} fill={b} /><path d="M24 30C28 6 68 6 72 30Z" fill={b} />
          <Aus x={-52} y={18} size={48} n={n} fill={b} />
        </g>
        <path d="M-130 -60H-40L-80 90H-130Z" fill="#fff" opacity={0.16} />
        <rect x={-140} y={34} width={280} height={260} fill={b} opacity={0.12 + melt * 0.35} />
      </g>
    </g>
  );
};
export const Stack: React.FC<{ x: number; y: number; n: number; s?: number; seed?: number }> = ({ x, y, n, s = 1, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {range(n).map((i) => {
      const dx = (rnd(i + seed * 9) - 0.5) * 22, c = ["#b7dcb0", "#f3b7a0", "#c9c3ec"][(i + seed) % 3], d = ["#4c8f62", "#c4614f", "#6c5bb0"][(i + seed) % 3];
      return <g key={i} transform={`translate(${dx} ${-i * 46})`}><rect x={-120} y={-50} width={240} height={50} rx={7} fill={c} {...S} /><path d="M-112 -34H112M-112 -18H112" stroke={d} strokeWidth={3} opacity={0.6} /><rect x={-30} y={-50} width={60} height={50} fill="#fff6e0" {...S} strokeWidth={6} /><rect x={70} y={-46} width={46} height={42} fill={INK} opacity={0.15} /></g>;
    })}
  </g>
);
export const Milk: React.FC<{ x?: number; y?: number; s?: number; r?: number; children?: React.ReactNode }> = ({ x = 0, y = 0, s = 1, r = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-70 -200L-50 -270H50L70 -200Z" fill="#dfeaf5" {...S} /><rect x={-56} y={-296} width={112} height={30} rx={6} fill="#fff" {...S} />
    <rect x={-70} y={-200} width={140} height={200} rx={6} fill="#fdfdf8" {...S} />
    <path d="M-66 -96C-30 -130 20 -70 66 -110V-4H-66Z" fill="#3f8fd8" /><path d="M36 -196H66V-4H36Z" fill={INK} opacity={0.13} />
    <Txt y={-142} size={44} fill="#2664a8">LECHE</Txt><circle cx={0} cy={-52} r={26} fill="#fff" /><path d="M0 -72C-18 -46 -14 -32 0 -32C14 -32 18 -46 0 -72Z" fill="#3f8fd8" />
    <rect x={-70} y={-200} width={140} height={200} rx={6} fill="none" {...S} />{children}
  </g>
);
export const Can: React.FC<{ x?: number; y?: number; s?: number; c?: string; r?: number; children?: React.ReactNode }> = ({ x = 0, y = 0, s = 1, c = "#d8413a", r = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><rect x={-55} y={-140} width={110} height={140} rx={12} fill="#cfd5dd" {...S} /><rect x={-55} y={-112} width={110} height={84} fill={c} {...S} strokeWidth={6} /><circle cy={-70} r={25} fill="#ffe9a8" {...S} strokeWidth={5} /><rect x={26} y={-134} width={24} height={128} fill={INK} opacity={0.18} /><rect x={-44} y={-134} width={10} height={128} fill="#fff" opacity={0.5} />{children}</g>
);
export const Tag: React.FC<{ x?: number; y?: number; s?: number; n: string; r?: number; fill?: string; ink?: string; flip?: number }> = ({ x = 0, y = 0, s = 1, n, r = 0, fill = "#ffd34d", ink = INK, flip = 1 }) => {
  const w = 74 + n.length * 38;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${s * flip})`}><path d={`M${-w / 2} -44H${w / 2}L${w / 2 + 16} 0L${w / 2} 44H${-w / 2}Z`} fill={fill} {...S} /><path d={`M${-w / 2 + 8} -32H${w / 2 - 12}`} stroke="#fff" strokeWidth={6} opacity={0.6} strokeLinecap="round" /><Aus y={23} size={64} n={n} fill={ink} /></g>;
};
export const Clock: React.FC<{ x: number; y: number; s?: number; h: number; melt?: number }> = ({ x, y, s = 1, h, melt = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 + melt * 0.1)})`}>
    <circle r={150} fill="#7a3b22" {...S} strokeWidth={10} /><circle r={122} fill="#fff4d8" {...S} /><path d="M-122 0A122 122 0 0 1 60 -106A140 140 0 0 0 -122 0Z" fill="#fff" />
    {range(12).map((i) => <path key={i} d="M0 -108V-92" transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={i % 3 ? 6 : 12} strokeLinecap="round" />)}
    <path d="M0 12V-58" transform={`rotate(${h * 30})`} stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M0 16V-92" transform={`rotate(${h * 360})`} stroke="#c9372e" strokeWidth={9} strokeLinecap="round" /><circle r={11} fill={INK} />
  </g>
);
export const Cart: React.FC<{ x: number; y: number; s?: number; roll?: number; children?: React.ReactNode }> = ({ x, y, s = 1, roll = 0, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...S} fill="none">
    <ellipse cx={0} cy={6} rx={210} ry={18} fill="#000" opacity={0.25} stroke="none" />
    <g stroke="none">{children}</g>
    <path d="M-190 -330L190 -300L150 -130L-140 -130Z" fill="#c8d4e2" fillOpacity={0.35} />
    <g stroke={INK} strokeWidth={13}><path d="M-250 -400L-206 -392L-140 -130L-120 -70H150M-190 -330L190 -300L150 -130L-140 -130" /></g>
    <g stroke="#dfe7f0" strokeWidth={6}><path d="M-250 -400L-206 -392L-140 -130L-120 -70H150M-190 -330L190 -300L150 -130L-140 -130M-130 -322L-96 -132M-60 -318L-40 -132M10 -312L14 -132M80 -308L66 -132M140 -302L112 -132M-174 -264L176 -244M-156 -198L162 -186" /></g>
    <path d="M-262 -404L-232 -398" stroke="#d8413a" strokeWidth={26} />
    {[-100, 130].map((q) => <g key={q} transform={`translate(${q} -28) rotate(${roll})`}><circle r={30} fill="#3a3347" /><circle r={11} fill="#c8d4e2" /><path d="M0 -26V-14" stroke="#8b86a0" strokeWidth={6} /></g>)}
  </g>
);
export const Calendar: React.FC<{ x: number; y: number; s?: number; month: string; day?: string; r?: number; c?: string; sub?: string }> = ({ x, y, s = 1, month, day = "", r = 0, c = "#d8413a", sub }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-170} y={-190} width={340} height={390} rx={22} fill="#00000044" transform="translate(16 18)" /><rect x={-170} y={-190} width={340} height={390} rx={22} fill="#fffaf0" {...S} strokeWidth={11} />
    <path d="M-170 -80V-168Q-170 -190 -148 -190H148Q170 -190 170 -168V-80Z" fill={c} {...S} strokeWidth={11} />
    {[-90, 90].map((q) => <rect key={q} x={q - 12} y={-222} width={24} height={64} rx={12} fill="#cfd5dd" {...S} />)}
    <Txt y={-104} size={month.length > 7 ? 58 : month.length > 6 ? 68 : 80} >{month}</Txt><Txt y={sub ? 100 : 128} size={sub ? 170 : 220} fill={INK}>{day}</Txt>{sub && <Txt y={176} size={62} fill="#8d3349">{sub}</Txt>}
  </g>
);
/** Partículas flotantes (polvo, brasas, nieve). */
export const Dust: React.FC<{ t: number; n?: number; c?: string; o?: number; up?: boolean; size?: number }> = ({ t, n = 26, c = "#fff2c4", o = 0.5, up = true, size = 5 }) => (
  <g>{range(n).map((i) => { const v = 20 + rnd(i) * 60, y = (rnd(i + 40) * 2000 + (up ? -1 : 1) * t * v + 8000) % 2000; return <circle key={i} cx={rnd(i + 9) * 1080 + Math.sin(t * 0.8 + i) * 30} cy={y} r={size * (0.4 + rnd(i + 3))} fill={c} opacity={o * (0.4 + 0.6 * Math.abs(Math.sin(t + i)))} />; })}</g>
);
export const FlyBills: React.FC<{ t: number; n?: number; vx?: number; vy?: number; s?: number; seed?: number }> = ({ t, n = 10, vx = -500, vy = 40, s = 0.5, seed = 0 }) => (
  <g>{range(n).map((i) => { const k = i + seed * 31; const X = ((rnd(k) * 1500 + vx * t * (0.7 + rnd(k + 5) * 0.6)) % 1500 + 1500) % 1500 - 200, Y = ((rnd(k + 2) * 1900 + vy * t * (0.6 + rnd(k + 7)) + Math.sin(t * 5 + i) * 40) % 2100 + 2100) % 2100 - 100; return <g key={i} transform={`translate(${X} ${Y}) scale(1 ${0.45 + 0.55 * Math.abs(Math.sin(t * 5 + i * 1.7))})`}><Bill r={rnd(k + 4) * 360 + t * 160 * (rnd(k) - 0.5)} s={s * (0.7 + rnd(k + 8) * 0.6)} c={i} /></g>; })}</g>
);
/** Haces de luz volumétrica. */
export const Rays: React.FC<{ x: number; y: number; ang?: number; n?: number; c?: string; o?: number; t?: number; len?: number; spread?: number }> = ({ x, y, ang = 90, n = 4, c = "#ffe9a8", o = 0.3, t = 0, len = 1900, spread = 14 }) => {
  const id = "r" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return <g style={{ mixBlendMode: "screen" }}><linearGradient id={id} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
    {range(n).map((i) => <polygon key={i} points={`0,-16 ${len},${-70 - 40 * rnd(i)} ${len},${70 + 60 * rnd(i + 3)} 0,16`} fill={`url(#${id})`} transform={`translate(${x} ${y}) rotate(${ang + (i - (n - 1) / 2) * spread + Math.sin(t * 0.7 + i) * 1.6})`} opacity={0.75 + 0.25 * Math.sin(t * 1.3 + i * 2)} />)}</g>;
};
export const Grad: React.FC<{ id: string; c: [number, string][]; r?: boolean }> = ({ id, c, r }) => r
  ? <radialGradient id={id}>{c.map(([o, k]) => <stop key={o} offset={o} stopColor={k} />)}</radialGradient>
  : <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">{c.map(([o, k]) => <stop key={o} offset={o} stopColor={k} />)}</linearGradient>;
