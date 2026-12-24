import React from "react";
import { INK, range, rnd } from "./util";
import { Can, Grad, Milk, Tag, Txt } from "./props";
const S = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const };

/** Cámara: enfoca (fx,fy) con zoom z. `par` = profundidad (0 fondo lejano, 1 primer plano). */
export const Cam: React.FC<{ z: number; fx?: number; fy?: number; r?: number; children: React.ReactNode }> = ({ z, fx = 540, fy = 960, r = 0, children }) => (
  <g transform={`translate(540 960) rotate(${r}) scale(${z}) translate(${-fx} ${-fy})`}>{children}</g>
);

export const Kitchen: React.FC<{ dusk?: number }> = ({ dusk = 1 }) => (
  <g>
    <defs><Grad id="kw" c={[[0, "#2c1c49"], [0.55, "#6b3358"], [1, "#a14b4d"]]} /><Grad id="ksky" c={[[0, "#312a6e"], [0.6, "#c4537a"], [1, "#ffb35c"]]} /></defs>
    <rect x={-300} y={-300} width={1700} height={2600} fill="url(#kw)" />
    {range(13).map((i) => <path key={i} d={`M${-240 + i * 130} -300V1330`} stroke="#fff" strokeWidth={26} opacity={0.035} />)}
    <g transform="translate(60 330)"><rect x={-24} y={-24} width={368} height={508} fill="#5b2c2a" {...S} strokeWidth={10} /><rect width={320} height={460} fill="url(#ksky)" {...S} /><circle cx={210} cy={330} r={56} fill="#ffe08a" opacity={dusk} />
      <path d="M0 460V330H50V280H110V350H160V250H230V340H280V300H320V460Z" fill="#2a1a45" />{range(9).map((i) => <rect key={i} x={14 + (i % 3) * 110 + (i % 2) * 14} y={366 + Math.floor(i / 3) * 28} width={12} height={14} fill="#ffd87a" />)}
      <path d="M160 0V460M0 210H320" {...S} strokeWidth={12} /><path d="M-60 -50C10 40 20 220 -36 500H-90V-50ZM380 -50C310 40 300 220 356 500H410V-50Z" fill="#d95f52" {...S} /><rect x={-100} y={-70} width={520} height={34} rx={14} fill="#7a3b22" {...S} /></g>
    <g transform="translate(700 980)"><rect x={0} y={0} width={420} height={400} fill="#3f7f86" {...S} /><rect x={-20} y={-30} width={460} height={44} rx={8} fill="#e6d3ae" {...S} /><rect x={30} y={50} width={160} height={300} rx={8} fill="#56a0a5" {...S} /><rect x={220} y={50} width={160} height={300} rx={8} fill="#56a0a5" {...S} />
      <g transform="translate(110 -34)"><path d="M-62 0C-80 -60 -50 -104 0 -104C50 -104 80 -60 62 0Z" fill="#d8413a" {...S} /><path d="M58 -40L108 -84M-20 -104V-124H20V-104" fill="none" {...S} strokeWidth={16} /></g>
      <g transform="translate(290 -34)"><rect x={-70} y={-120} width={140} height={120} rx={12} fill="#e0b257" {...S} /><circle cx={-24} cy={-60} r={34} fill="#5b2c2a" {...S} /><path d="M26 -96H56M26 -74H56M26 -52H56" {...S} strokeWidth={7} /><path d="M50 -120L90 -210" {...S} /></g></g>
    <rect x={-300} y={1380} width={1700} height={900} fill="#4a2440" {...S} />{range(8).map((i) => <path key={i} d={`M${540 + (i - 3.5) * 200} 1380L${540 + (i - 3.5) * 520} 2280`} stroke={INK} strokeWidth={5} opacity={0.35} />)}
  </g>
);

const Building: React.FC<{ x: number; w: number; h: number; c: string; d: string; i: number; lit?: boolean; y?: number }> = ({ x, w, h, c, d, i, lit, y = 1240 }) => (
  <g transform={`translate(${x} ${y - h})`}>
    <rect width={w} height={h} fill={c} {...S} /><rect x={w * 0.78} width={w * 0.22} height={h} fill={INK} opacity={0.2} /><rect x={-14} y={-24} width={w + 28} height={36} fill={d} {...S} />
    {i % 3 === 0 && <path d={`M20 -24C20 -110 ${w - 20} -110 ${w - 20} -24Z`} fill={d} {...S} />}
    {i % 3 === 1 && <g><path d={`M${w * 0.3} -24V-130M${w * 0.3 - 40} -120H${w * 0.3 + 40}M${w * 0.3 - 26} -96H${w * 0.3 + 26}`} {...S} strokeWidth={6} fill="none" /></g>}
    {range(Math.floor((h - 190) / 130)).map((r) => range(Math.floor((w - 30) / 92)).map((q) => <g key={r + "-" + q} transform={`translate(${28 + q * 92} ${50 + r * 130})`}><rect width={56} height={78} rx={i % 2 ? 26 : 4} fill={lit && rnd(r * 7 + q * 3 + i) > 0.45 ? "#ffd87a" : lit ? "#1e1a3c" : "#7fb4c9"} {...S} strokeWidth={6} />{!lit && <path d="M6 60L44 10" stroke="#fff" strokeWidth={8} opacity={0.35} />}<path d="M-8 82H64" {...S} strokeWidth={9} /></g>))}
  </g>
);
export const Street: React.FC<{ off?: number; night?: boolean; sun?: boolean; obelisk?: boolean }> = ({ off = 0, night, obelisk }) => {
  const pal = night ? [["#3a2f63", "#251d47"], ["#4a2f58", "#2d1b3e"], ["#2f3a6b", "#1d2449"], ["#543553", "#331f3a"]] : [["#e9a35f", "#b0593f"], ["#d9785f", "#8f3d45"], ["#efca86", "#b9794a"], ["#9fb58a", "#5b7a62"]];
  const W = [300, 260, 340, 240], H = [820, 640, 740, 940];
  const tile = 1140, o1 = ((off % tile) + tile) % tile, o0 = (((off * 0.25) % 1500) + 1500) % 1500;
  return (
    <g>
      <defs><Grad id={night ? "skn" : "skd"} c={night ? [[0, "#0d0b2b"], [0.6, "#3a1c54"], [1, "#8a2d4f"]] : [[0, "#3f8fc4"], [0.5, "#f3b679"], [1, "#ffdf9e"]]} /></defs>
      <rect x={-400} y={-400} width={1900} height={2000} fill={`url(#${night ? "skn" : "skd"})`} />
      {!night && <><circle cx={760} cy={520} r={110} fill="#fff3c0" /><circle cx={760} cy={520} r={230} fill="#fff0b0" opacity={0.3} />{[[180, 300], [880, 210], [560, 400]].map(([x, y], i) => <path key={i} d={`M${x - 90 - off * 0.03} ${y}q20 -50 70 -36q40 -50 90 0q56 -8 50 36Z`} fill="#fff" opacity={0.85} />)}</>}
      {night && range(26).map((i) => <circle key={i} cx={rnd(i) * 1300 - 100} cy={rnd(i + 50) * 600} r={2 + rnd(i + 8) * 4} fill="#fff" opacity={0.6} />)}
      <g transform={`translate(${-o0} 0)`} opacity={0.75}>{range(3).map((k) => <path key={k} transform={`translate(${k * 1500 - 200} 0)`} d="M0 1240V700H120V620H240V780H330V560H470V820H560V660H700V740H820V520H930V760H1040V640H1180V800H1290V690H1420V780H1500V1240Z" fill={night ? "#231846" : "#c98a78"} />)}</g>
      {obelisk && <g transform="translate(540 1240)"><path d="M-62 0L-40 -760L0 -850L40 -760L62 0Z" fill="#fbf3e2" {...S} strokeWidth={10} /><path d="M8 0L6 -840L40 -760L62 0Z" fill={INK} opacity={0.18} /><rect x={-10} y={-748} width={20} height={26} fill={INK} /><rect x={-110} y={-34} width={220} height={40} fill="#d9c9aa" {...S} /></g>}
      {range(3).map((k) => <g key={k} transform={`translate(${k * tile - o1 - (obelisk ? 0 : 60)} 0)`}>{W.map((w, i) => obelisk && k === 0 && (i === 1 || i === 2) ? null : <Building key={i} i={i + k * 0} x={W.slice(0, i).reduce((a, b) => a + b, 0)} w={w} h={H[i]} c={pal[i][0]} d={pal[i][1]} lit={night} />)}</g>)}
      <rect x={-400} y={1240} width={1900} height={150} fill={night ? "#4b3f6b" : "#d9c0a0"} {...S} />
      {range(16).map((i) => <path key={i} d={`M${((i * 140 - off) % 2240 + 2240) % 2240 - 400} 1240l-40 150`} stroke={INK} strokeWidth={5} opacity={0.4} />)}
      <rect x={-400} y={1390} width={1900} height={900} fill={night ? "#241d3d" : "#5a4a5e"} {...S} /><rect x={-400} y={1394} width={1900} height={24} fill={night ? "#1a1430" : "#443648"} />
      {range(7).map((i) => <rect key={i} x={((i * 320 - off * 1.3) % 2240 + 2240) % 2240 - 400} y={1640} width={170} height={26} rx={6} fill={night ? "#6b5f8c" : "#f3dc9a"} opacity={0.8} />)}
    </g>
  );
};

export const Bus: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 22) * 3}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={380} ry={26} fill="#000" opacity={0.3} />
    <path d="M-360 -40V-250Q-360 -300 -300 -300H280Q350 -300 362 -210L374 -120V-40Z" fill="#d8413a" {...S} strokeWidth={10} /><path d="M-360 -130H372V-86H-360Z" fill="#fff4d8" {...S} />
    <path d="M-330 -266H-300V-160H-330Z" fill="#2d5fa3" /><path d="M-360 -250Q-360 -300 -300 -300H280Q340 -300 356 -250Z" fill="#2d5fa3" {...S} />
    {range(5).map((i) => <g key={i}><rect x={-320 + i * 112} y={-232} width={92} height={84} rx={12} fill="#bfe6f2" {...S} /><circle cx={-274 + i * 112} cy={-176} r={24} fill={["#cf7f5b", "#f2b184", "#bf734d"][i % 3]} {...S} strokeWidth={6} /><path d={`M${-300 + i * 112} -182q26 -40 52 0Z`} fill={["#33180f", "#5d5560", "#c0562b"][i % 3]} /></g>)}
    <path d="M250 -232H330L350 -148H250Z" fill="#bfe6f2" {...S} /><Txt x={-60} y={-94} size={42} fill={INK}>LÍNEA 89</Txt>
    {[-220, 220].map((q) => <g key={q} transform={`translate(${q} -34) rotate(${t * 500})`}><circle r={48} fill="#2a2333" {...S} /><circle r={20} fill="#cfd5dd" {...S} strokeWidth={6} /><path d="M0 -40V-24M0 40V24" stroke="#8b86a0" strokeWidth={7} /></g>)}
    <circle cx={362} cy={-78} r={16} fill="#ffe08a" {...S} strokeWidth={6} />
  </g>
);

const CANS = ["#d8413a", "#3f8fd8", "#2f8f6b", "#f0a531", "#8a4fa8"];
export const Shop: React.FC<{ prices?: string[]; flip?: number; floor?: number; red?: number; off?: number; shift?: number }> = ({ prices = ["12", "8", "24", "15"], flip = 1, floor = 1300, red = 0, off = 0, shift = 0 }) => (
  <g>
    <defs><Grad id="sw" c={[[0, "#f7d9a0"], [0.6, "#e8a56b"], [1, "#b85f55"]]} /><Grad id="sf" c={[[0, "#e9d8c4"], [1, "#a8788a"]]} /></defs>
    <rect x={-500} y={-400} width={2100} height={2700} fill="url(#sw)" />
    {range(4).map((i) => <g key={i} transform={`translate(${((i * 460 - off * 0.5) % 1840 + 1840) % 1840 - 400} 110)`}><path d="M-120 0H120L150 36H-150Z" fill="#fffbe6" {...S} /><path d="M-150 36L-380 900H380L150 36Z" fill="#fff6cf" opacity={0.1} /></g>)}
    {range(3).map((row) => <g key={row} transform={`translate(0 ${430 + row * 300})`}>
      <rect x={-500} y={-250} width={2100} height={290} fill={["#7a3f4d", "#6a3448", "#5a2b43"][row]} />
      {range(16).map((i) => { const X = ((i * 135 - off) % 2160 + 2160) % 2160 - 420, k = (i + row * 3) % 7; return k === 2 || k === 5 ? <Milk key={i} x={X} y={0} s={0.72} /> : <g key={i}><Can x={X} y={0} s={1} c={CANS[(i + row) % 5]} /><Can x={X} y={-134} s={0.72} c={CANS[(i + row) % 5]} /></g>; })}
      <rect x={-500} y={0} width={2100} height={64} fill="#f4efe2" {...S} /><rect x={-500} y={44} width={2100} height={20} fill={INK} opacity={0.2} />
      {range(6).map((i) => <Tag key={i} x={((i * 360 + row * 120 - off + shift) % 2160 + 2160) % 2160 - 300} y={30} s={0.72} n={prices[(i + row) % prices.length]} flip={flip} fill={red > 0.5 ? "#ff6a55" : "#ffd34d"} ink={red > 0.5 ? "#fff" : INK} />)}
    </g>)}
    <rect x={-500} y={floor - 170} width={2100} height={170} fill="#4a2440" {...S} />
    <rect x={-500} y={floor} width={2100} height={1200} fill="url(#sf)" {...S} />
    {range(12).map((i) => <path key={i} d={`M${540 + (i - 5.5) * 190} ${floor}L${540 + (i - 5.5) * 560} 2400`} stroke={INK} strokeWidth={5} opacity={0.22} />)}
    {range(4).map((i) => <path key={i} d={`M-500 ${floor + 60 + i * i * 70 + i * 40}H1600`} stroke={INK} strokeWidth={5} opacity={0.22} />)}
  </g>
);

export const Room: React.FC<{ c?: [string, string, string] }> = ({ c = ["#1b2140", "#33305c", "#5b3a5e"] }) => (
  <g><defs><Grad id={"rm" + c[0].slice(1)} c={[[0, c[0]], [0.6, c[1]], [1, c[2]]]} /></defs><rect x={-400} y={-400} width={1900} height={2800} fill={`url(#rm${c[0].slice(1)})`} />{range(8).map((i) => <path key={i} d={`M${-200 + i * 210} -400V1320`} stroke="#fff" strokeWidth={4} opacity={0.06} />)}<rect x={-400} y={1320} width={1900} height={1100} fill="#241a35" {...S} /></g>
);
export const Crowd: React.FC<{ y: number; n?: number; t: number; c?: string[]; arms?: boolean; s?: number; jump?: number; seed?: number }> = ({ y, n = 12, t, c = ["#2a1a45"], arms, s = 1, jump = 14, seed = 0 }) => (
  <g>{range(n).map((i) => { const X = (i + 0.5) * (1240 / n) - 80 + rnd(i + seed) * 30, j = Math.abs(Math.sin(t * 5 + rnd(i + seed) * 6)) * jump, col = c[(i + seed) % c.length]; return (
    <g key={i} transform={`translate(${X} ${y - j}) scale(${s})`} {...S} strokeWidth={8}>
      {arms && <path d={`M-56 40L${-84 + Math.sin(t * 6 + i) * 14} -110M56 40L${84 + Math.sin(t * 5 + i * 2) * 14} -120`} stroke={INK} strokeWidth={44} strokeLinecap="round" />}{arms && <path d={`M-56 40L${-84 + Math.sin(t * 6 + i) * 14} -110M56 40L${84 + Math.sin(t * 5 + i * 2) * 14} -120`} stroke={col} strokeWidth={28} strokeLinecap="round" />}
      <path d="M-88 300V80C-88 20 -50 0 0 0C50 0 88 20 88 80V300Z" fill={col} /><circle cy={-46} r={58} fill={col} /><path d="M30 -92A58 58 0 0 1 30 0" stroke="#fff" strokeWidth={6} opacity={0.2} fill="none" /></g>); })}</g>
);
