import React from "react";
import { Beam, G, Glow, Grad, INK, Layer, Motes, Shape, Txt, el, hit, rnd, rr, sin } from "./lib";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#fff", o = 0.9 }) => (
  <G x={x} y={y} s={s} o={o}><path d="M-130 30C-180 30-180-30-128-34C-120-92-40-100-18-60C20-104 110-80 104-30C160-34 164 30 116 30Z" fill={c} /><path d="M-130 30C-150 30-160 20-162 8C-100 20 60 22 148 4C146 20 136 30 116 30Z" fill="rgba(70,40,110,.18)" /></G>
);
const Clouds: React.FC<{ t: number; c?: string; o?: number; y?: number }> = ({ t, c, o, y = 0 }) => (
  <g>{range(6).map((i) => <Cloud key={i} x={((rnd(i) * 1700 + t * (14 + i * 5) + 400) % 1900) - 400} y={y + 160 + rnd(i + 7) * 560} s={0.7 + rnd(i + 2) * 0.9} c={c} o={o} />)}</g>
);
const Skyline: React.FC<{ y: number; c: string; seed: number; h0: number; h1: number; lit?: string; t: number; outline?: boolean }> = ({ y, c, seed, h0, h1, lit, t, outline }) => (
  <g>
    {range(17).map((i) => {
      const w = 110 + rnd(seed + i) * 70, x = -640 + i * 142, h = h0 + rnd(seed + i * 3) * (h1 - h0);
      return (
        <g key={i}>
          <rect x={x} y={y - h} width={w} height={h + 40} fill={c} stroke={outline ? INK : "none"} strokeWidth={8} />
          <rect x={x + w * 0.72} y={y - h} width={w * 0.28} height={h + 40} fill="rgba(20,8,50,.2)" />
          {rnd(seed + i * 5) > 0.5 ? <path d={`M${x + w * 0.4} ${y - h}v-46`} stroke={outline ? INK : c} strokeWidth={8} /> : null}
          {lit ? range(Math.floor(h / 62)).map((r) => range(3).map((k) => {
            const on = rnd(seed + i * 31 + r * 7 + k) > 0.45 && sin(t, 0.15, i * 9 + r * 3 + k) > -0.9;
            return <rect key={r + "-" + k} x={x + 16 + (k * (w - 34)) / 3} y={y - h + 26 + r * 60} width={(w - 60) / 3} height={30} rx={4} fill={on ? lit : "rgba(20,8,50,.28)"} />;
          })) : null}
        </g>
      );
    })}
  </g>
);

export const Street: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Layer d={0.12}><Grad stops={["#3b2a78", "#7d3f98", "#f2726f", "#ffb35c", "#ffd98a"]} y={-300} h={1900} /><Glow x={760} y={1080} r={760} c="#fff0a8" /><circle cx={760} cy={1040} r={120} fill="#fff3bf" /><Clouds t={t} c="#ffb8a0" o={0.55} /></Layer>
    <Layer d={0.35}><Skyline y={1260} c="#8a4a8f" seed={3} h0={260} h1={640} t={t} /></Layer>
    <Layer d={0.65}><Skyline y={1270} c="#4c2f73" seed={11} h0={240} h1={520} lit="#ffd98a" t={t} outline /></Layer>
    <Layer>
      <rect x={-900} y={1180} width={2900} height={100} fill="#3a2458" stroke={INK} strokeWidth={8} />
      <g transform="translate(-20 1280)"><rect x={-150} y={-430} width={300} height={430} fill="#e8553f" stroke={INK} strokeWidth={10} /><rect x={-118} y={-300} width={236} height={150} fill="#ffe9a8" stroke={INK} strokeWidth={8} />{range(6).map((i) => <path key={i} d={`M${-180 + i * 60}-430h60v60q-30 34-60 0Z`} fill={i % 2 ? "#fff" : "#6fbdec"} stroke={INK} strokeWidth={8} />)}<Txt y={-452} size={52} sw={14}>KIOSCO</Txt></g>
      <rect x={-1200} y={1275} width={3500} height={900} fill="#8d7aa8" /><rect x={-1200} y={1275} width={3500} height={26} fill="#c8b3d6" stroke={INK} strokeWidth={8} />
      {range(22).map((i) => <path key={i} d={`M${-1100 + i * 170} 1302L${-1500 + i * 210} 1900`} stroke="rgba(40,20,70,.28)" strokeWidth={7} />)}
      <path d="M-1200 1420H2300M-1200 1580H2300" stroke="rgba(40,20,70,.28)" strokeWidth={7} />
      <g transform="translate(985 1300)"><path d="M0 0V-640Q0-720-80-720H-110" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M0 0V-640Q0-720-80-720H-110" fill="none" stroke="#5c5480" strokeWidth={18} strokeLinecap="round" /><path d="M-165-716h100l22 40h-144Z" fill="#5c5480" stroke={INK} strokeWidth={8} /></g>
      <Beam x={870} y={625} len={760} a={0} w0={60} w1={250} c="#ffe9a0" o={0.55 + sin(t, 7) * 0.02} />
    </Layer>
    <Motes t={t} />
  </g>
);

export const PumpJack: React.FC<{ x: number; y: number; s?: number; t: number; c?: string; ph?: number }> = ({ x, y, s = 1, t, c = "#e8553f", ph = 0 }) => {
  const a = sin(t, 0.55, ph) * 15;
  return (
    <G x={x} y={y} s={s}>
      <path d="M-70 0L0-190L70 0M-40-80H40" fill="none" stroke={INK} strokeWidth={28} strokeLinejoin="round" /><path d="M-70 0L0-190L70 0M-40-80H40" fill="none" stroke="#6d5a86" strokeWidth={13} strokeLinejoin="round" />
      <path d={`M-118 0V${-190 - Math.sin((a * Math.PI) / 180) * -150}`} stroke={INK} strokeWidth={8} />
      <G y={-196} r={a}><rect x={-130} y={-17} width={270} height={34} rx={8} fill={c} stroke={INK} strokeWidth={9} /><path d="M-124-46Q-166 0-124 50L-100 34V-32Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><rect x={104} y={-34} width={54} height={74} rx={8} fill="#6d5a86" stroke={INK} strokeWidth={9} /></G>
      <rect x={-150} y={-10} width={300} height={22} fill="#6d5a86" stroke={INK} strokeWidth={8} />
    </G>
  );
};
export const Field: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Layer d={0.12}><Grad stops={["#2f8fd8", "#6cc3ef", "#c9efff", "#fff3cf"]} y={-300} h={1900} /><Glow x={220} y={330} r={620} c="#fffbd6" /><circle cx={220} cy={330} r={92} fill="#fff6bf" /><Clouds t={t} o={0.95} />
      {range(5).map((i) => <Beam key={i} x={220} y={330} len={1300} a={-62 + i * 17 + sin(t, 0.06, i) * 3} w0={20} w1={90} c="#fff9d0" o={0.28} />)}</Layer>
    <Layer d={0.3}><path d="M-900 1200Q-500 900-100 1080T600 1010T1300 1060T2200 1000V1600H-900Z" fill="#7fb8b4" /></Layer>
    <Layer d={0.55}><path d="M-900 1230Q-300 1050 200 1160T1100 1120T2200 1180V1700H-900Z" fill="#8fbf62" stroke={INK} strokeWidth={7} /><PumpJack x={140} y={1165} s={0.6} t={t} /><PumpJack x={880} y={1140} s={0.5} t={t} ph={2} c="#ffb21f" /></Layer>
    <Layer><path d="M-1200 1270Q-300 1210 540 1250T2300 1240V2300H-1200Z" fill="#c9a24b" stroke={INK} strokeWidth={9} /><path d="M-1200 1400Q0 1340 900 1390T2300 1370V2300H-1200Z" fill="#b58a3c" />
      {range(34).map((i) => { const x = -500 + rnd(i) * 2100, y = 1290 + rnd(i + 50) * 420; return <G key={i} x={x} y={y} r={sin(t, 0.5, i) * 6}><path d="M-14 0Q-18-26-26-38M0 0Q0-34 4-50M12 0Q18-24 30-34" stroke="#7a8a35" strokeWidth={8} fill="none" strokeLinecap="round" /></G>; })}</Layer>
  </g>
);

export const Hall: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <g>
    <Layer d={0.25}><Grad stops={["#0d1238", "#1d2560", "#3a3a8c"]} y={-500} h={2600} />{range(9).map((i) => <g key={i}><rect x={-560 + i * 270} y={-300} width={74} height={1800} fill="#2b3278" /><rect x={-560 + i * 270 + 48} y={-300} width={26} height={1800} fill="rgba(0,0,20,.28)" /></g>)}</Layer>
    <Layer d={0.7}><g><rect x={-60} y={330} width={1200} height={150} rx={18} fill="#ffd98a" stroke={INK} strokeWidth={11} /><Txt x={540} y={438} size={104} fill="#1d2560">WALL STREET</Txt></g></Layer>
    <Layer>
      <rect x={-70} y={520} width={1220} height={650} rx={30} fill="#070b22" stroke={INK} strokeWidth={14} /><rect x={-46} y={544} width={1172} height={602} rx={18} fill="#0f1c44" stroke="#5566c8" strokeWidth={6} />
      {range(9).map((i) => <path key={i} d={`M-46 ${600 + i * 62}H1126M${40 + i * 124} 544V1146`} stroke="rgba(120,150,255,.16)" strokeWidth={4} />)}
      <Glow x={540} y={860} r={760} c="#5a7bff" o={0.28} />
      {children}
      <rect x={-1200} y={1290} width={3500} height={1000} fill="#251d4a" /><rect x={-1200} y={1290} width={3500} height={18} fill="#4a3f86" />
    </Layer>
    {[-1, 1].map((s) => <Beam key={s} x={540 + s * 420} y={-60} len={1700} a={s * 22 + sin(t, 0.15, s) * 8} w0={30} w1={230} c="#9db4ff" o={0.35} />)}
  </g>
);
/** operadores de espaldas en primer plano */
export const Traders: React.FC<{ t: number; panic: number }> = ({ t, panic }) => (
  <Layer d={1.25}>{range(6).map((i) => { const j = Math.abs(sin(t, 1.6 + rnd(i), i)) * 60 * panic; const c = ["#7a2f55", "#2f5a7a", "#5a4a2f", "#3f2f7a", "#2f7a5a", "#7a4a2f"][i]; const up = 70 + 150 * panic; return (
    <G key={i} x={-10 + i * 218} y={1760 - j}><path d={`M-62-110Q-110 ${-160 - up * 0.4} ${-92 + sin(t, 2.2, i) * 20 * panic} ${-150 - up}M62-110Q110 ${-160 - up * 0.4} ${92 + sin(t, 2, i + 2) * 20 * panic} ${-150 - up}`} fill="none" stroke={INK} strokeWidth={56} strokeLinecap="round" /><path d={`M-62-110Q-110 ${-160 - up * 0.4} ${-92 + sin(t, 2.2, i) * 20 * panic} ${-150 - up}M62-110Q110 ${-160 - up * 0.4} ${92 + sin(t, 2, i + 2) * 20 * panic} ${-150 - up}`} fill="none" stroke={c} strokeWidth={38} strokeLinecap="round" /><Shape d="M-100 260V-70Q-100-140 0-140Q100-140 100-70V260Z" fill={c} /><Shape d={el(0, -196, 62, 68)} fill="#e0a582" /><path d="M-66-190C-70-286 70-286 66-190C40-160-40-160-66-190Z" fill={["#2c1c22", "#8a5a3c", "#c8ccd8", "#2c1c22", "#b5482f", "#3a2218"][i]} stroke={INK} strokeWidth={8} /></G>); })}</Layer>
);

export const Office: React.FC<{ t: number; day?: number; children?: React.ReactNode }> = ({ t, day = 0.3, children }) => {
  const a = day * Math.PI * 2, night = 0.5 - 0.5 * Math.cos(a);
  return (
    <g>
      <Layer d={0.5}><Grad stops={["#5a3a6e", "#8a4f7a", "#b56a72"]} y={-400} h={2400} />{range(14).map((i) => <rect key={i} x={-700 + i * 170} y={-400} width={60} height={2000} fill="rgba(255,220,200,.07)" />)}
        <g><rect x={90} y={250} width={420} height={560} rx={16} fill="#8fd0f2" stroke={INK} strokeWidth={14} /><rect x={90} y={250} width={420} height={560} rx={16} fill="#141a4a" opacity={night * 0.9} /><clipPath id="win"><rect x={97} y={257} width={406} height={546} rx={12} /></clipPath><g clipPath="url(#win)"><circle cx={300 + Math.sin(a) * -240} cy={560 - Math.cos(a) * 200} r={50} fill="#fff0a8" /><circle cx={300 + Math.sin(a) * 240} cy={560 + Math.cos(a) * 200} r={42} fill="#eef0ff" /><g transform="translate(120 280) scale(.42)"><Skyline y={1260} c="#6a4a8f" seed={5} h0={260} h1={620} t={t} lit={night > 0.5 ? "#ffd98a" : undefined} /></g></g><path d="M300 250V810M90 530H510" stroke={INK} strokeWidth={12} /></g></Layer>
      <Layer>{children}</Layer>
      <Beam x={250} y={260} len={1300} a={-24} w0={170} w1={330} c="#ffe9b0" o={0.4 * (1 - night)} />
      <Motes t={t} n={18} />
    </g>
  );
};
export const Floor: React.FC<{ y?: number; c?: string; c2?: string }> = ({ y = 1290, c = "#6d3f4f", c2 = "#8a5560" }) => (
  <g><rect x={-1300} y={y} width={3700} height={1200} fill={c} /><rect x={-1300} y={y - 40} width={3700} height={44} fill={c2} stroke={INK} strokeWidth={8} />{range(16).map((i) => <path key={i} d={`M${-800 + i * 170} ${y + 4}L${-1400 + i * 250} ${y + 900}`} stroke="rgba(20,8,40,.22)" strokeWidth={7} />)}</g>
);

export const Patagonia: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Layer d={0.12}><Grad stops={["#2a4a9a", "#6d7fd0", "#ffb59a", "#ffe0a0"]} y={-300} h={1800} /><Glow x={860} y={900} r={800} c="#fff2b0" /><circle cx={860} cy={900} r={110} fill="#fff6cf" /><Clouds t={t * 1.6} c="#ffe0d0" o={0.7} y={-60} /></Layer>
    <Layer d={0.32}><path d="M-900 1160L-700 960H-300L-220 1060L0 1070L80 900H420L520 1050L760 1060L840 940H1300L1400 1100H2200V1700H-900Z" fill="#b06a86" /><path d="M80 900H420L450 945H60ZM840 940H1300L1322 980H822ZM-700 960H-300L-268 1000H-740Z" fill="#cf8792" /></Layer>
    <Layer d={0.6}><path d="M-900 1200Q-200 1090 400 1170T2200 1130V1800H-900Z" fill="#c97a55" stroke={INK} strokeWidth={7} /><PumpJack x={60} y={1165} s={0.55} t={t} c="#2f7be0" /><PumpJack x={1010} y={1150} s={0.55} t={t} ph={1.4} c="#2f7be0" /></Layer>
    <Layer><path d="M-1200 1290Q0 1240 700 1280T2400 1260V2400H-1200Z" fill="#e0a05c" stroke={INK} strokeWidth={9} /><path d="M-1200 1450Q100 1390 900 1440T2400 1420V2400H-1200Z" fill="#c98648" />{range(20).map((i) => <G key={i} x={-400 + rnd(i) * 1900} y={1310 + rnd(i + 60) * 380} s={0.7 + rnd(i + 4) * 0.7}><path d="M-46 0Q-50-34-16-40Q0-62 22-40Q54-36 46 0Z" fill="#8a8f4a" stroke={INK} strokeWidth={7} /></G>)}</Layer>
  </g>
);

export const Court: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Layer d={0.4}><Grad stops={["#3f1f2f", "#7a3f38", "#a55f3f"]} y={-400} h={2300} />{range(9).map((i) => <g key={i}><rect x={-560 + i * 260} y={-300} width={92} height={1700} fill="#c98a5a" stroke={INK} strokeWidth={9} /><path d={`M${-536 + i * 260}-300V1400M${-512 + i * 260}-300V1400`} stroke="rgba(60,20,20,.3)" strokeWidth={8} /><rect x={-440 + i * 260} y={180} width={110} height={420} rx={55} fill="#ffe6a8" stroke={INK} strokeWidth={9} /></g>)}</Layer>
    {range(4).map((i) => <Beam key={i} x={40 + i * 300} y={150} len={1500} a={-20 + sin(t, 0.08, i) * 2} w0={50} w1={150} c="#fff0b8" o={0.36} />)}
    <Motes t={t} />
  </g>
);
export const Supreme: React.FC<{ t: number; flash: number }> = ({ t, flash }) => (
  <g>
    <Layer d={0.12}><Grad stops={["#070922", "#1c2058", "#4a3f8a"]} y={-300} h={2000} />{range(50).map((i) => <circle key={i} cx={-200 + rnd(i) * 1500} cy={rnd(i + 80) * 900} r={2 + rnd(i + 3) * 4} fill="#fff" opacity={0.4 + 0.5 * Math.abs(sin(t, 0.4, i))} />)}<circle cx={820} cy={330} r={104} fill="#f3f0d6" /><Glow x={820} y={330} r={480} c="#cfd4ff" o={0.7} /><Clouds t={t * 3} c="#3a3a7a" o={0.85} y={100} />{flash > 0 ? <g opacity={flash}><rect x={-1500} y={-900} width={4000} height={3700} fill="#cdd6ff" opacity={0.55} /><path d="M210 40L130 330H210L120 640L330 270H240L320 40Z" fill="#fff" /></g> : null}</Layer>
    <Layer d={0.7}>
      <Shape d="M-80 640L540 400L1160 640Z" fill="#c4c8e6" shade="rgba(20,20,90,.35)" /><rect x={-70} y={636} width={1220} height={88} fill="#d9dcf2" stroke={INK} strokeWidth={11} /><Txt x={540} y={702} size={58} fill="#2a2a62">CORTE SUPREMA · EE.UU.</Txt>
      <rect x={-40} y={724} width={1160} height={480} fill="#1a1a48" stroke={INK} strokeWidth={10} /><Glow x={540} y={1050} r={420} c="#ffcf7a" o={0.75} /><rect x={440} y={850} width={200} height={350} fill="#ffcf7a" stroke={INK} strokeWidth={11} />
      {range(7).map((i) => <g key={i}><Shape d={rr(-30 + i * 172, 724, 82, 480, 8)} fill="#c4c8e6" shade="rgba(20,20,90,.35)" dx={-24} /></g>)}
    </Layer>
    <Layer>{range(9).map((i) => <rect key={i} x={-400 - i * 60} y={1190 + i * 62} width={1880 + i * 120} height={66} fill={i % 2 ? "#9298c8" : "#a7addb"} stroke={INK} strokeWidth={8} />)}<rect x={-1500} y={1190 + 9 * 62} width={4000} height={800} fill="#6a6fa8" /></Layer>
  </g>
);
export const Resto: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Layer d={0.4}><Grad stops={["#241433", "#5a2440", "#8f3a3a"]} y={-400} h={2300} />
      {range(5).map((i) => <g key={i} transform={`translate(${-60 + i * 300} 560)`}><rect x={-80} y={-110} width={160} height={200} rx={10} fill={["#6fbdec", "#ffd23f", "#e8553f", "#37b27c", "#b48ae0"][i]} stroke={INK} strokeWidth={11} /><path d="M-60 70L-14-10L18 34L38 6L62 70Z" fill="rgba(20,8,50,.35)" /></g>)}
      <rect x={-1200} y={900} width={3500} height={700} fill="#5a2a2a" stroke={INK} strokeWidth={9} /></Layer>
    <Layer d={0.8}>{range(3).map((i) => <g key={i}><path d={`M${140 + i * 400}-500V${230}`} stroke={INK} strokeWidth={9} /><G x={140 + i * 400} y={240} r={sin(t, 0.25, i) * 4}><Beam x={0} y={20} len={1100} a={0} w0={70} w1={330} c="#ffd98a" o={0.45} /><path d="M-84 40Q-74-40 0-46Q74-40 84 40Z" fill="#e8553f" stroke={INK} strokeWidth={10} /><ellipse cy={40} rx={60} ry={14} fill="#fff6cf" /></G></g>)}</Layer>
    <Layer><g><rect x={-1200} y={1300} width={3500} height={1200} fill="#3a1f2f" />{range(9).map((r) => range(18).map((c) => (r + c) % 2 ? <path key={r + "-" + c} d={`M${540 + (c - 9) * (110 + r * 26)} ${1300 + r * 70}h${110 + r * 26}l${(c - 8) * 26} 70h${-(110 + (r + 1) * 26)}Z`} fill="rgba(255,190,150,.16)" /> : null))}</g></Layer>
    <Motes t={t} />
  </g>
);

/* ---------- utilería ---------- */
export const Paper: React.FC<{ w: number; h: number; title?: string; lines?: number; c?: string; children?: React.ReactNode; zig?: boolean }> = ({ w, h, title, lines = 0, c = "#fffaf0", children, zig }) => {
  const n = Math.round(w / 30), z = zig ? range(n).map((i) => `L${w / 2 - ((i + 0.5) * w) / n} ${h + 16}L${w / 2 - ((i + 1) * w) / n} ${h}`).join("") : `L${-w / 2} ${h}`;
  return <g><Shape d={`M${-w / 2} 0H${w / 2}V${h}${z}Z`} fill={c} dx={-10} dy={0} shade="rgba(60,40,120,.18)" />{title ? <Txt y={w * 0.2} size={w * 0.17} fill={INK}>{title}</Txt> : null}{range(lines).map((i) => <rect key={i} x={-w * 0.38} y={w * 0.32 + i * w * 0.13} width={w * (0.5 + 0.26 * rnd(i))} height={w * 0.045} rx={4} fill="#b9afd0" />)}{children}</g>;
};
export const Bono: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <G s={s}><rect x={-80} y={-48} width={160} height={96} rx={8} fill="#d8f5c8" stroke={INK} strokeWidth={8} /><rect x={-66} y={-34} width={132} height={68} rx={4} fill="none" stroke="#57a85a" strokeWidth={5} /><Txt y={16} size={46} fill="#2d7a3a">BONO</Txt></G>
);
export const Mate: React.FC = () => (
  <g><path d="M8-46L40-104" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d="M8-46L40-104" stroke="#d9dcf2" strokeWidth={6} strokeLinecap="round" /><Shape d="M-36-46Q-52 24 0 28Q52 24 36-46Z" fill="#a8653a" /><ellipse cy={-46} rx={37} ry={12} fill="#7fae3f" stroke={INK} strokeWidth={8} /></g>
);
export const Maletin: React.FC<{ label: string }> = ({ label }) => (
  <g transform="translate(0 74)"><path d="M-34-56V-78Q-34-90-20-90H20Q34-90 34-78V-56" fill="none" stroke={INK} strokeWidth={13} /><Shape d={rr(-112, -58, 224, 138, 18)} fill="#ff8a1f" /><rect x={-112} y={-14} width={224} height={12} fill="rgba(80,20,0,.3)" /><Txt y={50} size={50} sw={12}>{label}</Txt></g>
);
export const Desk: React.FC<{ y?: number }> = ({ y = 1040 }) => (
  <g><Shape d={rr(40, y + 30, 1000, 330, 10)} fill="#8a4f35" dx={-24}><path d={`M370 ${y}V${y + 400}M710 ${y}V${y + 400}`} stroke="rgba(40,10,10,.35)" strokeWidth={9} /></Shape><Shape d={rr(0, y, 1080, 52, 14)} fill="#b56f45" /></g>
);
export { range, hit };
