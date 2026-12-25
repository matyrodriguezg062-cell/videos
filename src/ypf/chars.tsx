import React from "react";
import { INK, G, Shape, Txt, clamp, el, rr, rnd, sin, lerp } from "./lib";

type V = [number, number];
export type Mouth = "smile" | "grin" | "frown" | "open" | "grit" | "flat" | "smirk";
export type Pose = {
  t: number;
  armL?: V; // mano izquierda de pantalla, relativa a los pies
  armR?: V;
  bendL?: number;
  bendR?: number;
  lean?: number;
  head?: number; // inclinación
  hx?: number;
  hy?: number;
  gaze?: V;
  brow?: number; // -1 enojo … 1 sorpresa/pena
  mouth?: Mouth;
  wide?: number; // apertura de ojos
  walk?: number; // fase de caminata (undefined = quieto)
  squash?: number;
  propL?: React.ReactNode;
  propR?: React.ReactNode;
  seed?: number;
  sit?: boolean;
  sweat?: number;
};

export const Limb: React.FC<{ a: V; b: V; bend: number; w: number; c: string }> = ({ a, b, bend, w, c }) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const q: V = [mx + (-dy / L) * bend, my + (dx / L) * bend];
  const d = `M${a[0]} ${a[1]}Q${q[0]} ${q[1]} ${b[0]} ${b[1]}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={w + 17} />
      <path d={d} stroke={c} strokeWidth={w} />
      <path d={d} stroke="rgba(20,8,50,.24)" strokeWidth={w * 0.36} transform={`translate(${w * 0.26} ${w * 0.18})`} />
      <path d={d} stroke="rgba(255,255,255,.28)" strokeWidth={w * 0.14} transform={`translate(${-w * 0.24} ${-w * 0.16})`} />
    </g>
  );
};
export const Hand: React.FC<{ x: number; y: number; c: string; flip?: boolean; r?: number; cuff?: string }> = ({ x, y, c, flip, r = 0 }) => (
  <G x={x} y={y} sx={flip ? -1 : 1} r={r}>
    <path d="M-30 4C-34-26-12-38 8-34C34-32 38-8 34 12C30 34-26 36-30 4Z" fill={c} stroke={INK} strokeWidth={9} />
    <path d="M-24-8C-44-26-34-44-22-38C-12-32-8-20-6-12" fill={c} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M12 16q8-3 14-1M10 2q10-3 18-1" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
  </G>
);

export const Eyes: React.FC<{ P: Pose; gap?: number; r?: number; y?: number; lid: string; brow?: string }> = ({ P, gap = 40, r = 33, y = 0, lid, brow = INK }) => {
  const { t, gaze = [0, 0], wide = 1, seed = 0 } = P;
  const cyc = (t + rnd(seed) * 3) % 2.7;
  const blink = wide > 1.2 ? 0 : cyc < 0.14 ? 1 - Math.abs(cyc - 0.07) / 0.07 : 0;
  const open = clamp(wide * (1 - blink), 0.06, 1.45);
  const b = P.brow ?? 0;
  const gx = gaze[0] + sin(t, 0.4, seed) * 0.08, gy = gaze[1];
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * gap} ${y})`}>
          <ellipse rx={r} ry={r * 1.12 * open} fill="#fff" stroke={INK} strokeWidth={8} />
          {open > 0.3 ? (
            <g>
              <ellipse cx={gx * r * 0.45} cy={gy * r * 0.5 * open} rx={(r * 0.46) / Math.max(1, wide)} ry={(r * 0.52 * Math.min(1, open)) / Math.max(1, wide)} fill={INK} />
              <circle cx={gx * r * 0.45 + 5} cy={gy * r * 0.5 * open - 7} r={r * 0.15} fill="#fff" />
            </g>
          ) : null}
          {wide < 0.95 ? <path d={`M${-r - 2} ${-r * open * 0.7}Q0 ${-r * 1.5} ${r + 2} ${-r * open * 0.7}Z`} fill={lid} /> : null}
          <path
            d={(() => {
              const base = -r * 1.5 - 14 * Math.max(0, b) - (wide > 1 ? (wide - 1) * 30 : 0);
              const inner = base - b * 17, outer = base + b * 9;
              const [l, rgt] = s === 1 ? [inner, outer] : [outer, inner];
              return `M${-r * 0.86} ${l + 6}Q0 ${(l + rgt) / 2 - 24} ${r * 0.86} ${rgt + 6}`;
            })()}
            stroke={brow} strokeWidth={15} fill="none" strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
};
export const MouthS: React.FC<{ m?: Mouth; y?: number; w?: number; t: number; teeth?: boolean }> = ({ m = "flat", y = 0, w = 40, t }) => {
  const j = sin(t, 3) * 2;
  const st = { stroke: INK, strokeWidth: 8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(0 ${y})`}>
      {m === "smile" ? <path d={`M${-w} 0Q0 ${w * 0.9 + j} ${w} 0`} fill="none" {...st} /> : null}
      {m === "smirk" ? <path d={`M${-w * 0.8} 8Q${w * 0.2} ${22 + j} ${w} -12`} fill="none" {...st} /> : null}
      {m === "flat" ? <path d={`M${-w * 0.7} 4H${w * 0.7}`} fill="none" {...st} /> : null}
      {m === "frown" ? <path d={`M${-w * 0.8} 18Q0 ${-24 + j} ${w * 0.8} 18`} fill="none" {...st} /> : null}
      {m === "grin" ? <g><path d={`M${-w} -8H${w}Q${w * 0.8} ${w * 1.1 + j} 0 ${w * 1.1 + j}Q${-w * 0.8} ${w * 1.1 + j} ${-w} -8Z`} fill="#7a1c2e" {...st} /><path d={`M${-w + 6} -4H${w - 6}L${w * 0.82} 10H${-w * 0.82}Z`} fill="#fff" /><ellipse cy={w * 0.85} rx={w * 0.45} ry={9} fill="#ff7b84" /></g> : null}
      {m === "open" ? <g><ellipse cy={18} rx={w * 0.66} ry={w * 0.95 + j} fill="#7a1c2e" {...st} /><ellipse cy={18 + w * 0.6} rx={w * 0.36} ry={11} fill="#ff7b84" /><path d={`M${-w * 0.4} ${18 - w * 0.62}H${w * 0.4}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g> : null}
      {m === "grit" ? <g><rect x={-w} y={-10} width={w * 2} height={36} rx={14} fill="#fff" {...st} /><path d={`M${-w * 0.5}-8V24M0-8V24M${w * 0.5}-8V24M${-w} 8H${w}`} stroke={INK} strokeWidth={4} /></g> : null}
    </g>
  );
};

type Look = {
  skin: string; top: string; pants: string; shoe: string; sleeve: string;
  sh: number; hip: number; torso?: React.ReactNode; Head: React.FC<{ P: Pose }>; headY?: number; robe?: boolean;
};
const Body: React.FC<{ L: Look; P: Pose }> = ({ L, P }) => {
  const { t, lean = 0, head = 0, hx = 0, hy = 0, walk, squash = 0, seed = 0, sit } = P;
  const br = sin(t, 0.45, seed * 2);
  const bob = walk === undefined ? br * 3 : -Math.abs(Math.sin(walk)) * 16;
  const sh = L.sh, hp = L.hip;
  const shY = -385 + bob, hpY = -185 + bob * 0.4;
  const idle = sin(t, 0.5, seed) * 7;
  const armL = P.armL ?? [-sh - 48 + idle, -190], armR = P.armR ?? [sh + 48 - idle, -190];
  const torso = `M${-sh} ${shY + 34}Q${-sh + 6} ${shY - 14} ${-sh + 52} ${shY - 18}H${sh - 52}Q${sh - 6} ${shY - 14} ${sh} ${shY + 34}L${hp} ${hpY + 24}Q0 ${hpY + 52} ${-hp} ${hpY + 24}Z`;
  const foot = (s: number): V => {
    if (walk === undefined) return [s * 52, -20];
    const a = walk + (s > 0 ? Math.PI : 0);
    return [s * 24 + Math.cos(a) * 82, -20 - Math.max(0, Math.sin(a)) * 62];
  };
  const leg = (s: number) => {
    const f = foot(s);
    return (
      <g key={s}>
        <Limb a={[s * 38, hpY + 10]} b={[f[0], f[1] - 22]} bend={walk === undefined ? s * -6 : -26} w={50} c={L.pants} />
        <path d={`M${f[0] - 34} ${f[1] + 18}C${f[0] - 40} ${f[1] - 30} ${f[0] + 12} ${f[1] - 34} ${f[0] + 30} ${f[1] - 12}Q${f[0] + 62} ${f[1] - 8} ${f[0] + 58} ${f[1] + 18}Z`} fill={L.shoe} stroke={INK} strokeWidth={9} strokeLinejoin="round" transform={s < 0 && walk === undefined ? `translate(${2 * f[0]} 0) scale(-1 1)` : undefined} />
      </g>
    );
  };
  return (
    <g>
      {walk === undefined && !sit ? <ellipse cx={8} cy={2} rx={150} ry={20} fill="rgba(15,6,40,.35)" /> : null}
      <G sx={1 + squash * 0.35} sy={1 - squash * 0.35}>
        {sit ? null : [-1, 1].map(leg)}
        <G r={lean}>
          <Shape d={L.robe ? `M${-sh} ${shY + 34}Q${-sh + 6} ${shY - 14} ${-sh + 52} ${shY - 18}H${sh - 52}Q${sh - 6} ${shY - 14} ${sh} ${shY + 34}L${sh + 24} -46Q0 -20 ${-sh - 24} -46Z` : torso} fill={L.top}>
            <g transform={`translate(0 ${shY})`}>{L.torso}</g>
          </Shape>
          <Limb a={[-sh + 26, shY + 26]} b={armL} bend={P.bendL ?? 34} w={44} c={L.sleeve} />
          {P.propL ? <G x={armL[0]} y={armL[1]}>{P.propL}</G> : null}
          <Hand x={armL[0]} y={armL[1]} c={L.skin} flip />
          <G x={hx} y={shY - 6 + hy + br * 2} r={head + sin(t, 0.37, seed) * 1.2}>
            <L.Head P={P} />
            {P.sweat ? [0, 1, 2].map((i) => {
              const k = (t * 1.3 + i / 3) % 1;
              return <path key={i} d="M0-16Q12 4 0 10Q-12 4 0-16Z" transform={`translate(${(i - 1) * 105 + (i === 1 ? 88 : 0)} ${-170 + k * 90}) scale(${1.1 * P.sweat!})`} fill="#8fe0ff" stroke={INK} strokeWidth={4} opacity={1 - k} />;
            }) : null}
          </G>
          <Limb a={[sh - 26, shY + 26]} b={armR} bend={P.bendR ?? -34} w={44} c={L.sleeve} />
          {P.propR ? <G x={armR[0]} y={armR[1]}>{P.propR}</G> : null}
          <Hand x={armR[0]} y={armR[1]} c={L.skin} />
        </G>
      </G>
    </g>
  );
};

/* ===== TITO: el contribuyente ===== */
const TitoHead: React.FC<{ P: Pose }> = ({ P }) => (
  <g>
    <path d="M-30-30V20H30V-30Z" fill="#d99a6c" stroke={INK} strokeWidth={9} />
    {[-1, 1].map((s) => <path key={s} d={el(s * 104, -92, 22, 27)} fill="#eeb282" stroke={INK} strokeWidth={9} />)}
    <Shape d="M-100-150Q-104-14-40 2Q0 10 40 2Q104-14 100-150Q92-215 0-215Q-92-215-100-150Z" fill="#f6bf90" shade="rgba(190,80,60,.32)">
      <path d="M-104-62Q-60-30 0-44Q60-30 104-62V30H-104Z" fill="#c98f6b" opacity={0.42} />
      <circle cx={-70} cy={-70} r={24} fill="#ff7f66" opacity={0.35} /><circle cx={70} cy={-70} r={24} fill="#ff7f66" opacity={0.35} />
    </Shape>
    <Eyes P={P} y={-120} lid="#e5a877" brow="#3a2218" />
    <g transform="translate(0 -14)"><MouthS m={P.mouth ?? "flat"} t={P.t} w={34} y={-10} /></g>
    <path d="M0-52C-20-34-62-28-74-50C-60-46-46-76 0-68C46-76 60-46 74-50C62-28 20-34 0-52Z" fill="#3a2218" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={el(0, -84, 27, 22)} fill="#f19f78" stroke={INK} strokeWidth={8} />
    <Shape d="M-116-168C-120-262-40-272 10-268C80-264 118-226 112-172Q0-200-116-168Z" fill="#8a5a3c" sw={9}>
      <path d="M-60-260L-80-170M0-270V-180M60-255L78-170" stroke="rgba(0,0,0,.18)" strokeWidth={8} />
    </Shape>
    <path d="M-122-166Q0-206 118-170Q134-150 112-150Q0-182-112-146Q-136-146-122-166Z" fill="#6d4329" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
  </g>
);
const titoL: Look = {
  skin: "#f6bf90", top: "#f4f7ff", sleeve: "#7cc4ee", pants: "#3f5b9a", shoe: "#e8553f", sh: 104, hip: 88, Head: TitoHead,
  torso: <g>{[-84, -28, 28, 84].map((x) => <rect key={x} x={x - 15} y={-40} width={30} height={320} fill="#6fbdec" />)}<path d="M-34-22Q0 24 34-22" fill="none" stroke="#3f5b9a" strokeWidth={14} /></g>,
};
export const Tito: React.FC<Pose> = (P) => <Body L={titoL} P={P} />;

/* ===== EL ESTADO: cabeza de edificio público ===== */
const EstadoHead: React.FC<{ P: Pose }> = ({ P }) => {
  const f = P.t;
  return (
    <g>
      <path d="M-28-26V20H28V-26Z" fill="#c97b86" stroke={INK} strokeWidth={9} />
      <path d="M0-318V-262" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M2-318Q28 ${-330 + sin(f, 1.4) * 8} 50-314T96-312V-272Q74 ${-264 - sin(f, 1.4) * 8} 50-274T2-278Z`} fill="#fff" stroke={INK} strokeWidth={7} />
      <path d={`M3-316Q28 ${-328 + sin(f, 1.4) * 8} 50-312T94-310V-299Q74-296 50-302T3-304ZM3-290Q28-294 50-288T94-284V-274Q74-266 50-276T3-280Z`} fill="#6fbdec" />
      <Shape d={rr(-118, -196, 236, 202, 14)} fill="#f0a3a8" shade="rgba(130,30,80,.35)">
        <rect x={-118} y={-30} width={236} height={40} fill="#d97f8b" />
      </Shape>
      {[-1, 1].map((s) => (
        <g key={s}><rect x={s * 100 - 17} y={-186} width={34} height={160} rx={6} fill="#fff1e6" stroke={INK} strokeWidth={8} /><path d={`M${s * 100 - 5}-176V-36M${s * 100 + 7}-176V-36`} stroke="#d9b9b0" strokeWidth={5} /></g>
      ))}
      <Shape d="M-142-190L0-272L142-190Z" fill="#ffd9cf" shade="rgba(130,30,80,.25)" />
      <circle cy={-216} r={17} fill="#ffd23f" stroke={INK} strokeWidth={7} />
      <rect x={-140} y={-196} width={280} height={24} rx={6} fill="#fff1e6" stroke={INK} strokeWidth={8} />
      <Eyes P={P} y={-108} gap={38} r={30} lid="#d97f8b" />
      <MouthS m={P.mouth ?? "smirk"} t={P.t} w={38} y={-44} />
    </g>
  );
};
const suit = (tie: string, lapel: string, sash?: boolean) => (
  <g>
    <path d="M-42-26L0 88L42-26Z" fill="#fff" />
    <path d="M-13-14H13L9 12L19 84L0 108L-19 84L-9 12Z" fill={tie} stroke={INK} strokeWidth={6} />
    <path d="M-46-26L-66 34L-34 44L-2 130M46-26L66 34L34 44L2 130" fill="none" stroke={lapel} strokeWidth={15} strokeLinejoin="round" />
    <path d="M-46-26L-66 34L-34 44L-2 130V240M46-26L66 34L34 44L2 130" fill="none" stroke={INK} strokeWidth={5} />
    {sash ? <g><path d="M-120-10L110 210" stroke={INK} strokeWidth={58} /><path d="M-120-10L110 210" stroke="#6fbdec" strokeWidth={48} /><path d="M-120-10L110 210" stroke="#fff" strokeWidth={16} /></g> : null}
  </g>
);
const estadoL: Look = { skin: "#f0a3a8", top: "#2e3f7f", sleeve: "#2e3f7f", pants: "#26336a", shoe: "#22192e", sh: 116, hip: 90, Head: EstadoHead, torso: suit("#c23b4b", "#435aa8", true) };
export const Estado: React.FC<Pose> = (P) => <Body L={estadoL} P={P} />;

/* ===== EJECUTIVO de Repsol ===== */
const EjecHead: React.FC<{ P: Pose }> = ({ P }) => (
  <g>
    <path d="M-24-30V20H24V-30Z" fill="#d79a78" stroke={INK} strokeWidth={9} />
    {[-1, 1].map((s) => <path key={s} d={el(s * 84, -112, 17, 26)} fill="#eab394" stroke={INK} strokeWidth={9} />)}
    <Shape d="M-80-190Q-86-60-44-8Q0 22 44-8Q86-60 80-190Q60-250 0-250Q-60-250-80-190Z" fill="#f3c3a4" shade="rgba(170,70,70,.3)" />
    <path d="M-88-160C-108-250-50-292 20-284C80-286 104-226 88-160C78-196 62-214 34-218C-8-212-58-222-72-196Q-80-180-88-160Z" fill="#c8ccd8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-60-236Q0-272 66-232M-46-250Q10-280 58-252" stroke="#9aa0b4" strokeWidth={7} fill="none" strokeLinecap="round" />
    <Eyes P={P} y={-128} gap={36} r={27} lid="#dca688" brow="#8c91a3" />
    <g fill="none" stroke={INK} strokeWidth={6}><circle cx={-36} cy={-126} r={38} /><circle cx={36} cy={-126} r={38} /></g>
    <path d="M-4-104Q-20-70 4-66Q16-66 12-78" fill="#eaa98a" stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <MouthS m={P.mouth ?? "flat"} t={P.t} w={28} y={-36} />
  </g>
);
const ejecL: Look = { skin: "#f3c3a4", top: "#565b70", sleeve: "#565b70", pants: "#444859", shoe: "#22192e", sh: 98, hip: 76, Head: EjecHead, torso: suit("#ff8a1f", "#767c94") };
export const Ejecutivo: React.FC<Pose> = (P) => <Body L={ejecL} P={P} />;

/* ===== EL FONDO: tiburón de traje ===== */
const SharkHead: React.FC<{ P: Pose }> = ({ P }) => {
  const o = P.mouth === "open" ? 1 : P.mouth === "grin" ? 0.45 : 0.12;
  return (
    <g>
      <Shape d="M30-214Q70-330 128-318Q104-262 120-170Z" fill="#5c7f9e" />
      <Shape d="M-60 20C-86-30-150-60-176-108C-184-140-120-214-10-226C90-228 132-150 122-70Q116-10 66 22Z" fill="#7aa3c4" shade="rgba(20,20,90,.35)">
        <path d="M-186-104C-120-70-40-96 20-62Q70-30 60 40H-190Z" fill="#e8f1f7" />
      </Shape>
      <path d={`M-150-84Q-80-56 20-70Q${10} ${-40 + o * 74} -46 ${-30 + o * 66}Q-116 ${-46 + o * 40} -150-84Z`} fill="#7a1c2e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-138-78L-124-54L-108-70L-92-46L-76-65L-58-42L-42-65L-24-44L-10-68L6-54L14-69Q-60-60-138-78Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M70-90Q84-70 72-48M92-92Q106-70 92-44" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      <g transform="translate(-34 -142)"><Eyes P={P} gap={39} r={26} lid="#5c7f9e" /></g>
      <circle cx={-162} cy={-120} r={6} fill={INK} />
    </g>
  );
};
const sharkL: Look = {
  skin: "#7aa3c4", top: "#2b2438", sleeve: "#2b2438", pants: "#2b2438", shoe: "#120d1a", sh: 124, hip: 86, Head: SharkHead,
  torso: <g>{[-100, -70, 70, 100].map((x) => <path key={x} d={`M${x}-20V260`} stroke="#5b5070" strokeWidth={4} />)}{suit("#37b27c", "#463b5c")}<path d="M60 60h44" stroke="#ffd23f" strokeWidth={14} /></g>,
};
export const Tiburon: React.FC<Pose> = (P) => <Body L={sharkL} P={P} />;

/* ===== JUEZA ===== */
const JuezaHead: React.FC<{ P: Pose }> = ({ P }) => (
  <g>
    <path d={el(0, -250, 50, 42)} fill="#2c1c22" stroke={INK} strokeWidth={9} />
    <path d="M-108-60C-128-210-60-244 0-244C60-244 128-210 108-60Q80-20 60-40H-60Q-80-20-108-60Z" fill="#3a252c" stroke={INK} strokeWidth={9} />
    <path d="M-26-30V20H26V-30Z" fill="#8f5a40" stroke={INK} strokeWidth={9} />
    <Shape d="M-84-150Q-88-30-40-4Q0 12 40-4Q88-30 84-150Q60-196 0-190Q-60-196-84-150Z" fill="#b87a58" shade="rgba(70,10,50,.32)" />
    <path d="M-92-130C-84-206-20-220 6-200C50-214 86-180 92-130C60-150 40-176 6-184C-20-174-60-160-92-130Z" fill="#3a252c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <Eyes P={P} y={-104} gap={37} r={27} lid="#9c6245" />
    <g fill="none" stroke="#ffd23f" strokeWidth={7}><rect x={-72} y={-134} width={66} height={56} rx={16} /><rect x={6} y={-134} width={66} height={56} rx={16} /><path d="M-6-112H6" /></g>
    <MouthS m={P.mouth ?? "frown"} t={P.t} w={26} y={-32} />
  </g>
);
const juezaL: Look = { skin: "#b87a58", top: "#2d2440", sleeve: "#2d2440", pants: "#2d2440", shoe: "#120d1a", sh: 118, hip: 100, Head: JuezaHead, robe: true,
  torso: <g><path d="M-26-20L0 96L26-20Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M-70-10L-46 340M70-10L46 340" stroke="#463a62" strokeWidth={14} /></g> };
export const Jueza: React.FC<Pose> = (P) => <Body L={juezaL} P={P} />;

/* ===== ACCIONISTA ===== */
const AccHead: React.FC<{ P: Pose }> = ({ P }) => (
  <g>
    <path d="M-24-30V20H24V-30Z" fill="#d79a78" stroke={INK} strokeWidth={9} />
    {[-1, 1].map((s) => <path key={s} d={el(s * 96, -100, 18, 24)} fill="#f0bf9f" stroke={INK} strokeWidth={9} />)}
    <Shape d={el(0, -104, 98, 104)} fill="#f8cfae" shade="rgba(170,70,70,.3)" />
    <path d="M-104-110C-130-160-96-176-84-168C-92-140-90-120-96-90ZM104-110C130-160 96-176 84-168C92-140 90-120 96-90Z" fill="#b5482f" stroke={INK} strokeWidth={8} />
    <Eyes P={P} y={-116} gap={37} r={28} lid="#e3b493" brow="#b5482f" />
    <path d={el(0, -78, 18, 15)} fill="#f2a78c" stroke={INK} strokeWidth={7} />
    <MouthS m={P.mouth ?? "flat"} t={P.t} w={30} y={-46} />
  </g>
);
const accL: Look = { skin: "#f8cfae", top: "#a8434f", sleeve: "#a8434f", pants: "#5b2f45", shoe: "#22192e", sh: 100, hip: 88, Head: AccHead, torso: suit("#ffd23f", "#c65f69") };
export const Accionista: React.FC<Pose> = (P) => <Body L={accL} P={P} />;

/* ===== YPF: el surtidor ===== */
export const Surtidor: React.FC<Pose & { casco?: boolean; mono?: number; cifra?: string }> = (P) => {
  const { t, squash = 0, lean = 0, head = 0, seed = 7, casco, cifra } = P;
  const br = sin(t, 0.6, seed) * 0.008;
  const armL = P.armL ?? [-176, -150 + sin(t, 0.6) * 8], armR = P.armR ?? [176, -150 - sin(t, 0.6) * 8];
  return (
    <G sx={1 + squash * 0.4 - br} sy={1 - squash * 0.45 + br} r={lean}>
      <ellipse cy={2} rx={190} ry={22} fill="rgba(15,6,40,.35)" />
      {[-1, 1].map((s) => <path key={s} d={`M${s * 62 - 46} 4C${s * 62 - 50}-34 ${s * 62 + 50}-34 ${s * 62 + 46} 4Z`} fill="#ffd23f" stroke={INK} strokeWidth={9} strokeLinejoin="round" />)}
      <G r={head}>
        <Shape d={rr(-128, -470, 256, 452, 40)} fill="#2f7be0" shade="rgba(20,10,90,.38)" dx={-22}>
          <rect x={-128} y={-128} width={256} height={34} fill="#fff" />
          <rect x={-128} y={-94} width={256} height={90} fill="#1f57b0" />
        </Shape>
        <Shape d={rr(-146, -566, 292, 118, 30)} fill="#f7f9ff" shade="rgba(40,60,140,.28)" />
        <Txt y={-478} size={100} fill="#1f57b0">YPF</Txt>
        <path d={rr(-100, -432, 200, 64, 14)} fill="#142036" stroke={INK} strokeWidth={8} />
        <Txt y={-384} size={48} fill="#7dff9a">{cifra ?? "51,00"}</Txt>
        <g transform="translate(0 -282)"><Eyes P={P} gap={46} r={37} lid="#2766c0" /><MouthS m={P.mouth ?? "smile"} t={t} w={42} y={68} /></g>
        {casco ? <g transform="translate(0 -34)"><path d="M-120-556C-120-680 120-680 120-556Z" fill="#ffd23f" stroke={INK} strokeWidth={9} /><path d="M-26-644Q0-656 26-644V-560H-26Z" fill="#ffb21f" stroke={INK} strokeWidth={7} /><path d={rr(-152, -570, 304, 28, 14)} fill="#ffd23f" stroke={INK} strokeWidth={9} /></g> : null}
        <Limb a={[-122, -250]} b={armL} bend={P.bendL ?? 46} w={26} c="#4b4660" />
        <Limb a={[122, -250]} b={armR} bend={P.bendR ?? -46} w={26} c="#4b4660" />
        {P.propR ? <G x={armR[0]} y={armR[1]}>{P.propR}</G> : null}
        {P.propL ? <G x={armL[0]} y={armL[1]}>{P.propL}</G> : null}
        <Hand x={armL[0]} y={armL[1]} c="#fff" flip /><Hand x={armR[0]} y={armR[1]} c="#fff" />
      </G>
    </G>
  );
};
export { lerp };
