import React from "react";
import { Cel, G, Hand, INK, Limb, dark, ell, light, rr, useSafeId, wob } from "./kit";

export type Look = {
  skin: string; top: string; bottom: string; shoe?: string; hair: string;
  style: "flatcap" | "slick" | "curly" | "bun" | "hoodie" | "bald" | "short" | "side";
  hat?: string; mustache?: boolean; beard?: boolean; glasses?: boolean; suit?: boolean; tie?: string; belly?: number; tall?: number; argyle?: string; lash?: boolean;
};
export const TITO: Look = { skin: "#f6bd8e", top: "#e9a52c", bottom: "#5a4a78", shoe: "#5b2f22", hair: "#d9d6de", style: "flatcap", hat: "#3f7d6b", mustache: true, belly: 22, argyle: "#c4493a" };
export const MINISTRO: Look = { skin: "#eeb08a", top: "#2d4a9a", bottom: "#2d4a9a", shoe: "#221a33", hair: "#2a1c36", style: "slick", suit: true, tie: "#ef3e4a", tall: 60, belly: -6 };
export const ROSA: Look = { skin: "#d98e63", top: "#b03a8c", bottom: "#4a2a6a", hair: "#a8321f", style: "curly", lash: true, belly: 6 };
export const NICO: Look = { skin: "#f2c19c", top: "#1fa7a0", bottom: "#31406e", hair: "#4a2b1b", style: "hoodie", belly: -4 };
export const INES: Look = { skin: "#f6c7a4", top: "#6fae3f", bottom: "#7a3b2e", hair: "#6b3a1e", style: "bun", glasses: true, lash: true };
export const OMAR: Look = { skin: "#a9683f", top: "#e8603a", bottom: "#3b3b52", hair: "#1e1722", style: "short", beard: true, belly: 14, tall: 20 };
export const VECINOS = [ROSA, NICO, INES, OMAR];

export type Face = { look?: [number, number]; lid?: number; brow?: number; browY?: number; mouth?: number; open?: number; tear?: number; sweat?: number; teeth?: boolean; pupil?: number };
export type PoseT = {
  lean?: number; bob?: number; sq?: number; head?: number; turn?: number; hx?: number; hy?: number;
  L?: [number, number]; R?: [number, number]; bl?: number; br?: number; handL?: "fist" | "open"; handR?: "fist" | "open"; rl?: number; rr?: number;
  walk?: number; stride?: number; kneel?: number; noLegs?: boolean; frontL?: boolean; pockets?: number;
};

const Head: React.FC<{ k: Look; f: Face; turn: number; t: number }> = ({ k, f, turn, t }) => {
  const id = useSafeId();
  const { look = [0, 0], brow = 0, browY = 0, mouth = 0.5, open = 0, tear = 0, sweat = 0, pupil = 13 } = f;
  const blink = Math.sin(t * 1.7 + k.top.charCodeAt(2)) > 0.992 ? 1 : 0;
  const lid = Math.max(f.lid ?? 0, blink);
  const X = turn * 26;
  const hw = 104;
  const mw = 34 + open * 10;
  const my = k.mustache ? 72 : 54;
  return (
    <g>
      {k.style === "curly" && <Cel d="M-120 20C-170 -20 -150 -90 -112 -96C-110 -150 -40 -170 -10 -142C30 -176 100 -150 106 -100C154 -84 164 -20 122 22C140 70 100 100 84 84L-84 84C-104 100 -144 66 -120 20Z" c={k.hair} />}
      {k.style === "bun" && <Cel d={ell(0, -134, 44, 40)} c={k.hair} />}
      {k.style === "hoodie" && <Cel d="M-126 30C-140 -120 -60 -140 0 -140C60 -140 140 -120 126 30Q110 100 0 104Q-110 100 -126 30Z" c={k.top} />}
      {k.style !== "hoodie" && [-1, 1].map((q) => <Cel key={q} d={ell(q * (hw + 2) - X * 0.35, 4, 21, 26)} c={k.skin} w={8} dx={-5} dy={-4} />)}
      <Cel d={`M${-hw} -18C${-hw} -104 -56 -122 0 -122C56 -122 ${hw} -104 ${hw} -18C${hw + 4} 58 62 104 0 104C-62 104 ${-hw - 4} 58 ${-hw} -18Z`} c={k.skin} dx={-16}>
        <ellipse cx={-62 + X} cy={36} rx={22} ry={14} fill="#ff6a5a" opacity={0.35} />
        <ellipse cx={66 + X} cy={36} rx={22} ry={14} fill="#ff6a5a" opacity={0.35} />
        {k.beard && <path d="M-120 10Q-80 26 -60 44Q0 22 60 44Q80 26 120 10L120 130L-120 130Z" fill={k.hair} />}
        {k.style === "slick" && <path d="M-120 -30Q-96 -34 -84 -66Q-20 -52 64 -84Q92 -60 98 -20L130 -20L130 -140L-130 -140Z" fill={k.hair} stroke={INK} strokeWidth={8} />}
        {(k.style === "short" || k.style === "bun" || k.style === "side") && <path d="M-130 -20Q-94 -30 -86 -58Q0 -96 86 -58Q94 -30 130 -20L130 -140L-130 -140Z" fill={k.hair} stroke={INK} strokeWidth={8} />}
        {k.style === "curly" && <path d="M-130 -30Q-90 -20 -80 -66Q-40 -40 -14 -80Q20 -44 50 -76Q76 -30 130 -30L130 -150L-130 -150Z" fill={k.hair} stroke={INK} strokeWidth={8} />}
        {k.style === "hoodie" && <path d="M-70 -122Q-40 -70 -6 -96Q20 -60 60 -84Q80 -110 60 -140L-70 -140Z" fill={k.hair} stroke={INK} strokeWidth={8} />}
        {k.style === "flatcap" && <path d="M-112 -10Q-92 6 -86 -50L-112 -60ZM112 -10Q92 6 86 -50L112 -60Z" fill={k.hair} stroke={INK} strokeWidth={6} />}
      </Cel>
      {k.style === "slick" && <Cel d="M-108 -44C-124 -110 -84 -150 -20 -150C50 -176 122 -132 108 -52C100 -74 88 -84 70 -88C20 -62 -50 -58 -86 -78C-96 -70 -104 -58 -108 -44Z" c={k.hair} s="#120a1c"><path d="M-70 -104Q0 -84 66 -112M-50 -128Q10 -112 70 -132" stroke="#6b5488" strokeWidth={9} fill="none" strokeLinecap="round" /></Cel>}
      {/* boca */}
      <g transform={`translate(${X} ${my})`}>
        <clipPath id={id + "m"}><path d={`M${-mw} ${-mouth * 9}Q0 ${mouth * 26 - open * 12} ${mw} ${-mouth * 9}Q${mw * 0.7} ${open * 62 + mouth * 24} 0 ${open * 64 + mouth * 26}Q${-mw * 0.7} ${open * 62 + mouth * 24} ${-mw} ${-mouth * 9}Z`} /></clipPath>
        {open > 0.04 ? (
          <g>
            <g clipPath={`url(#${id}m)`}>
              <rect x={-70} y={-40} width={140} height={140} fill="#5e1030" />
              <ellipse cx={0} cy={open * 62 + mouth * 24} rx={26} ry={18} fill="#ff6b6b" />
              <rect x={-70} y={-40} width={140} height={f.teeth ? 38 + mouth * 12 + open * 18 : 40 + mouth * 4} fill="#fff" />
            </g>
            <path d={`M${-mw} ${-mouth * 9}Q0 ${mouth * 26 - open * 12} ${mw} ${-mouth * 9}Q${mw * 0.7} ${open * 62 + mouth * 24} 0 ${open * 64 + mouth * 26}Q${-mw * 0.7} ${open * 62 + mouth * 24} ${-mw} ${-mouth * 9}Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          </g>
        ) : <path d={`M${-mw} ${-mouth * 9}Q0 ${mouth * 27} ${mw} ${-mouth * 9}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />}
      </g>
      {/* ojos */}
      {[-1, 1].map((q) => {
        const ex = q * 39 + X, ey = -14;
        return (
          <g key={q}>
            <clipPath id={id + "e" + (q + 1)}><path d={ell(ex, ey, 30, 36)} /></clipPath>
            <path d={ell(ex, ey, 30, 36)} fill="#fff" />
            <g clipPath={`url(#${id}e${q + 1})`}>
              <circle cx={ex + look[0] * 15} cy={ey + look[1] * 18} r={pupil} fill={INK} />
              <circle cx={ex + look[0] * 15 - 4} cy={ey + look[1] * 18 - 5} r={pupil * 0.33} fill="#fff" />
              <rect x={ex - 40} y={ey - 42} width={80} height={lid * 80} fill={dark(k.skin, 0.16)} stroke={INK} strokeWidth={lid > 0.02 ? 6 : 0} />
            </g>
            <path d={ell(ex, ey, 30, 36)} fill="none" stroke={INK} strokeWidth={7} />
            {k.lash && <path d={`M${ex + q * 26} ${ey - 20}l${q * 16} -12M${ex + q * 30} ${ey - 6}l${q * 17} -4`} stroke={INK} strokeWidth={7} strokeLinecap="round" />}
            <path d={`M${ex - q * 28} ${ey - 50 + brow * 15 - browY * 16}Q${ex} ${ey - 62 - browY * 16} ${ex + q * 30} ${ey - 50 - brow * 15 - browY * 16}`} fill="none" stroke={k.style === "flatcap" ? "#8d879a" : k.hair} strokeWidth={19} strokeLinecap="round" />
            <path d={`M${ex - q * 28} ${ey - 50 + brow * 15 - browY * 16}Q${ex} ${ey - 62 - browY * 16} ${ex + q * 30} ${ey - 50 - brow * 15 - browY * 16}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" transform="translate(0 9)" opacity={0.6} />
            {tear > 0 && <path d={`M${ex + q * 14} ${ey + 34 + ((t * 60 + q * 20) % 60)}q-13 20 0 30q13 -10 0 -30Z`} fill="#7ed3ff" stroke={INK} strokeWidth={5} opacity={tear} />}
          </g>
        );
      })}
      {k.glasses && <g fill="none" stroke={INK} strokeWidth={9}><circle cx={-39 + X} cy={-14} r={42} /><circle cx={41 + X} cy={-14} r={42} /></g>}
      {/* nariz + bigote */}
      {k.mustache && <Cel d={`M${X} 34C${X + 26} 20 ${X + 74} 34 ${X + 82} 66C${X + 52} 74 ${X + 18} 72 ${X} 56C${X - 18} 72 ${X - 52} 74 ${X - 82} 66C${X - 74} 34 ${X - 26} 20 ${X} 34Z`} c="#efedf3" dx={-5} dy={-7} w={8} />}
      <Cel d={ell(X * 1.45, 24, k.mustache ? 27 : 19, k.mustache ? 23 : 16)} c={k.mustache ? "#f29a76" : k.skin} w={7} dx={-6} dy={-6} />
      {k.style === "flatcap" && k.hat && (
        <g>
          <Cel d="M-118 -58C-134 -150 -40 -176 20 -168C96 -162 134 -116 120 -58Q0 -92 -118 -58Z" c={k.hat} dx={-18} dy={-12}>
            <path d="M-60 -170L-40 -60M10 -180L10 -60M76 -170L62 -60M-140 -110L140 -110" stroke={dark(k.hat, 0.28)} strokeWidth={6} opacity={0.7} />
          </Cel>
          <Cel d={`M${-104 + X} -62Q${X} -106 ${104 + X} -62Q${70 + X} -40 ${X} -50Q${-70 + X} -40 ${-104 + X} -62Z`} c={dark(k.hat, 0.12)} dx={-4} dy={-8} />
          <circle cx={6} cy={-168} r={11} fill={k.hat} stroke={INK} strokeWidth={7} />
        </g>
      )}
      {sweat > 0 && [0, 1, 2].map((i) => { const q = (t * 1.6 + i / 3) % 1; return <path key={i} d={`M${(i - 1) * 96 + (i === 1 ? 60 : 0)} ${-120 - q * 60}q-14 22 0 32q14 -10 0 -32Z`} fill="#8fdcff" stroke={INK} strokeWidth={6} opacity={(1 - q) * sweat} />; })}
    </g>
  );
};

/** Origen: suelo entre los pies. Altura ≈ 600. Las manos van en coordenadas locales. */
export const Persona: React.FC<{ k: Look; x: number; y: number; s?: number; flip?: boolean; t: number; pose?: PoseT; face?: Face; held?: React.ReactNode; behind?: React.ReactNode }> = ({ k, x, y, s = 1, flip, t, pose = {}, face = {}, held, behind }) => {
  const br = wob(t, 0.45, 5);
  const { lean = 0, bob = 0, sq = 0, head = 0, turn = 0, hx = 0, hy = 0, L = [-112, -190], R = [112, -190], bl = 16, br: b2 = -16, walk, stride = 74, noLegs, pockets = 0 } = pose;
  const T = k.tall ?? 0, B = k.belly ?? 0;
  const sh = -352 - T + br * 0.6, hip = -150;
  const foot = (ph: number) => walk === undefined ? [0, 0] : [Math.sin(ph) * stride, -Math.max(0, Math.cos(ph)) * 46];
  const fl = foot(walk ?? 0), fr = foot((walk ?? 0) + Math.PI);
  const bb = walk === undefined ? bob : bob - Math.abs(Math.sin(walk)) * 16;
  const shoe = k.shoe ?? "#2c2340";
  const Leg = (q: number, f: number[]) => (
    <g>
      <Limb a={[q * 34, hip + bb]} b={[q * 38 + f[0], -30 + f[1]]} bend={walk === undefined ? 0 : -14} c={k.bottom} w={42} />
      <g transform={`translate(${q * 38 + f[0]} ${f[1]}) rotate(${walk === undefined ? 0 : f[1] * -0.5})`}><Cel d={walk === undefined ? `M-30 0Q-34 -36 0 -38Q34 -36 ${q > 0 ? 44 : 32} 0Z` : "M-28 0Q-34 -36 0 -38Q36 -34 50 0Z"} c={shoe} w={8} dx={-6} dy={-7} /></g>
    </g>
  );
  const w1 = 72 + B * 0.3, w2 = 70 + B;
  const body = `M${-w1} ${sh}Q0 ${sh - 34} ${w1} ${sh}C${w2 + 22} ${sh + 70} ${w2 + 22} ${hip - 50} ${w2} ${hip + 6}Q0 ${hip + 26} ${-w2} ${hip + 6}C${-w2 - 22} ${hip - 50} ${-w2 - 22} ${sh + 70} ${-w1} ${sh}Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -s : s) * (1 + sq * 0.5)} ${s * (1 - sq)})`}>
      {!noLegs && Leg(-1, fl)}{!noLegs && Leg(1, fr)}
      <g transform={`rotate(${lean} 0 ${hip}) translate(0 ${bb})`}>
        {behind}
        {!pose.frontL && <><Limb a={[-w1 + 6, sh + 24]} b={L} bend={bl} c={k.top} w={36} /><Hand x={L[0]} y={L[1]} c={k.skin} kind={pose.handL} r={pose.rl} /></>}
        <Cel d={body} c={k.top} dx={-20}>
          {k.argyle && <g>{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-90 + i * 60} ${hip - 84}l30 -40l30 40l-30 40Z`} fill={k.argyle} opacity={0.9} />)}<path d={`M-120 ${hip - 6}H120`} stroke={dark(k.top)} strokeWidth={16} strokeDasharray="8 7" /></g>}
          {k.style === "hoodie" && <path d={rr(-44, hip - 76, 88, 60, 16)} fill={dark(k.top, 0.2)} stroke={INK} strokeWidth={6} />}
          {k.suit && <path d={`M-44 ${sh - 40}L0 ${sh + 112}L44 ${sh - 40}Z`} fill="#fff" stroke={INK} strokeWidth={7} />}
          {!k.suit && k.style === "flatcap" && <path d={`M-40 ${sh - 40}L0 ${sh + 44}L40 ${sh - 40}Z`} fill="#fff" stroke={INK} strokeWidth={7} />}
          {k.suit && <path d={`M-44 ${sh - 26}L-66 ${sh + 40}L-40 ${sh + 48}L0 ${sh + 118}M44 ${sh - 26}L66 ${sh + 40}L40 ${sh + 48}L0 ${sh + 118}V${hip + 20}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
        </Cel>
        {k.tie && <g transform={`translate(0 ${sh + 2}) rotate(${wob(t, 0.9, 3)})`}><Cel d="M-15 -14H15L10 12L24 108L0 136L-24 108L-10 12Z" c={k.tie} w={7} dx={-6} dy={-4} /></g>}
        {pockets > 0 && [-1, 1].map((q) => <G key={q} x={q * (w2 - 14)} y={hip - 4} s={pockets} r={q * (-28 + wob(t, 1.2, 5))}><Cel d="M-20 0H20L26 52Q0 74 -26 52Z" c="#fff3d6" w={7} dx={-5} dy={-5} /></G>)}
        <g transform={`translate(${hx + turn * 8} ${sh - 100 + hy}) rotate(${head + wob(t, 0.33, 1.4)})`}><Head k={k} f={face} turn={turn} t={t} /></g>
        {held}
        {pose.frontL && <><Limb a={[-w1 + 6, sh + 24]} b={L} bend={bl} c={k.top} w={36} /><Hand x={L[0]} y={L[1]} c={k.skin} kind={pose.handL} r={pose.rl} /></>}
        <Limb a={[w1 - 6, sh + 24]} b={R} bend={b2} c={k.top} w={36} />
        <Hand x={R[0]} y={R[1]} c={k.skin} kind={pose.handR} r={pose.rr} />
      </g>
    </g>
  );
};
export { light };
