import React, { useId } from "react";
import { INK, range, rnd } from "./util";

export type P = { x: number; y: number };
export type Kind = "ramon" | "empleado" | "cajera" | "senora" | "presidente" | "sucesor" | "nene" | "mama";

type Look = {
  skin: string; shade: string; hair: string; top: string; topD: string; sleeve: string; legs: string; shoe: string;
};
export const LOOKS: Record<Kind, Look> = {
  ramon: { skin: "#f2b184", shade: "#cf7f5b", hair: "#4a2618", top: "#2f8f6b", topD: "#1c6350", sleeve: "#2f8f6b", legs: "#3b4f86", shoe: "#7a3b22" },
  empleado: { skin: "#e9a273", shade: "#bf734d", hair: "#1f1a24", top: "#d8413a", topD: "#9c2430", sleeve: "#f4efe2", legs: "#39394f", shoe: "#26202c" },
  cajera: { skin: "#f6c19a", shade: "#d38d6b", hair: "#c0562b", top: "#4d8fd6", topD: "#2d5fa3", sleeve: "#4d8fd6", legs: "#39394f", shoe: "#26202c" },
  senora: { skin: "#f3c4a4", shade: "#cd8f77", hair: "#d9d6e2", top: "#8a4fa8", topD: "#5d2f7c", sleeve: "#8a4fa8", legs: "#4a3346", shoe: "#26202c" },
  presidente: { skin: "#efb48d", shade: "#c68061", hair: "#5d5560", top: "#2b3a63", topD: "#18223f", sleeve: "#2b3a63", legs: "#222d4f", shoe: "#17141d" },
  sucesor: { skin: "#d9925f", shade: "#a9623c", hair: "#241a1e", top: "#e9e2d2", topD: "#b7a994", sleeve: "#e9e2d2", legs: "#d6cdb9", shoe: "#6b3a22" },
  nene: { skin: "#f2b184", shade: "#cf7f5b", hair: "#5a2f1c", top: "#f0a531", topD: "#bb6f1c", sleeve: "#f0a531", legs: "#4a6fae", shoe: "#b33a34" },
  mama: { skin: "#eeb18a", shade: "#c67d5d", hair: "#2f1b1c", top: "#c4566b", topD: "#8d3349", sleeve: "#c4566b", legs: "#4a3346", shoe: "#26202c" },
};

export type Face = {
  open?: number; smile?: number; brow?: number; browY?: number; wide?: number; lookX?: number; lookY?: number; lid?: number;
};
export type CharProps = {
  kind: Kind; t: number; x?: number; y?: number; s?: number; flip?: boolean;
  turn?: number; tilt?: number; lean?: number; bob?: number; headY?: number;
  L?: P; R?: P; fL?: P; fR?: P; bendL?: number; bendR?: number; kneeL?: number; kneeR?: number;
  face?: Face; holdL?: React.ReactNode; holdR?: React.ReactNode; legs?: boolean; sash?: number;
  armsBack?: boolean; seed?: number; tears?: number;
};

const ik = (a: P, b: P, l1: number, l2: number, bend: number): [P, P] => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d0 = Math.hypot(dx, dy) || 1;
  const d = Math.min(d0, (l1 + l2) * 0.998);
  const ux = dx / d0, uy = dy / d0;
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * bend;
  return [{ x: a.x + ux * k - uy * h, y: a.y + uy * k + ux * h }, { x: a.x + ux * d, y: a.y + uy * d }];
};
const Limb: React.FC<{ a: P; j: P; b: P; w: number; fill: string; dark: string }> = ({ a, j, b, w, fill, dark }) => {
  const mid = (p: P, q: P, k: number) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
  const p1 = mid(a, j, 0.68), p2 = mid(j, b, 0.32);
  const d = `M${a.x} ${a.y}L${p1.x} ${p1.y}Q${j.x} ${j.y} ${p2.x} ${p2.y}L${b.x} ${b.y}`;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 18} />
      <path d={d} stroke={dark} strokeWidth={w} />
      <path d={d} stroke={fill} strokeWidth={w * 0.66} transform={`translate(${-w * 0.13} ${-w * 0.1})`} />
    </g>
  );
};
const Hand: React.FC<{ p: P; skin: string; shade: string; dir?: number; ang?: number }> = ({ p, skin, shade, dir = 1, ang = 0 }) => (
  <g transform={`translate(${p.x} ${p.y}) rotate(${ang}) scale(${dir} 1)`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
    <path d="M-26 -22C-34 0 -32 30 -8 36C20 42 36 26 34 0C33 -22 20 -34 0 -34C-12 -34 -22 -30 -26 -22Z" fill={skin} />
    <path d="M-24 -10C-46 -16 -50 8 -30 18" fill={skin} strokeLinecap="round" />
    <path d="M8 34C8 24 8 18 6 12M22 26C23 18 22 12 19 7" fill="none" stroke={shade} strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Head: React.FC<{ kind: Kind; t: number; turn: number; face: Face; seed: number; tears: number }> = ({ kind, t, turn, face, seed, tears }) => {
  const id = "h" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = LOOKS[kind];
  const { open = 0, smile = 0, brow = 0, browY = 0, wide = 1, lookX = 0, lookY = 0, lid = 0 } = face;
  const cyc = (t + seed * 1.7) % 3.1;
  const blink = cyc < 0.13 ? Math.sin((cyc / 0.13) * Math.PI) : 0;
  const cl = Math.min(1, Math.max(lid, blink));
  const ex = turn * 34, nx = turn * 52;
  const old = kind === "senora";
  const eye = (sx: number, i: number) => {
    const rx = 33 * (0.94 + 0.06 * wide) * (1 - 0.16 * Math.max(0, sx * turn)), ry = 40 * wide;
    const cx = sx * 47 + ex, cy = -16;
    return (
      <g key={i}>
        <clipPath id={`${id}e${i}`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fffdf6" stroke={INK} strokeWidth={8} />
        <g clipPath={`url(#${id}e${i})`}>
          <ellipse cx={cx} cy={cy - ry} rx={rx + 6} ry={ry * 0.75} fill="#8d6a86" opacity={0.16} />
          <circle cx={cx + lookX * 15 + turn * 7} cy={cy + lookY * 17} r={wide > 1.15 ? 11 : 16} fill={INK} />
          <circle cx={cx + lookX * 15 + turn * 7 - 5} cy={cy + lookY * 17 - 6} r={wide > 1.15 ? 4 : 5.5} fill="#fff" />
          {cl > 0.02 && <rect x={cx - 50} y={cy - ry - 8} width={100} height={(ry * 2 + 12) * cl} fill={k.skin} stroke={INK} strokeWidth={7} />}
        </g>
      </g>
    );
  };
  const brows = [-1, 1].map((sx) => {
    const cx = sx * 47 + ex, y0 = -74 - 14 * browY - (wide - 1) * 34;
    return <path key={sx} d={`M${cx - 34} ${y0 + sx * brow * 15}Q${cx} ${y0 - 10} ${cx + 34} ${y0 - sx * brow * 15}`} stroke={kind === "senora" ? "#9d97ad" : kind === "ramon" ? "#33180f" : k.hair} strokeWidth={kind === "sucesor" || kind === "presidente" ? 19 : 15} strokeLinecap="round" fill="none" />;
  });
  const mw = 38 + open * 6 + Math.max(0, smile) * 14, my = 66;
  const up = my - smile * 10, lo = my + 6 + open * 58 + smile * 14;
  const mouth = open < 0.08
    ? <path d={`M${-mw + nx * 0.7} ${my - smile * 14}Q${nx * 0.8} ${my + smile * 26} ${mw + nx * 0.7} ${my - smile * 14}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    : (
      <g>
        <clipPath id={id + "m"}><path d={`M${-mw + nx * 0.7} ${up}Q${nx * 0.8} ${my + smile * 12} ${mw + nx * 0.7} ${up}Q${mw * 0.9 + nx * 0.8} ${lo + 10} ${nx * 0.8} ${lo + 10}Q${-mw * 0.9 + nx * 0.8} ${lo + 10} ${-mw + nx * 0.7} ${up}Z`} /></clipPath>
        <g clipPath={`url(#${id}m)`}>
          <rect x={-120} y={0} width={300} height={200} fill="#5a1424" />
          <ellipse cx={nx * 0.8} cy={lo + 14} rx={30} ry={20 + open * 8} fill="#e0606b" />
          <rect x={-70 + nx * 0.8} y={up - 14} width={140} height={20 + open * 6} rx={6} fill="#fffdf6" />
        </g>
        <path d={`M${-mw + nx * 0.7} ${up}Q${nx * 0.8} ${my + smile * 12} ${mw + nx * 0.7} ${up}Q${mw * 0.9 + nx * 0.8} ${lo + 10} ${nx * 0.8} ${lo + 10}Q${-mw * 0.9 + nx * 0.8} ${lo + 10} ${-mw + nx * 0.7} ${up}Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
    );
  const jaw = open * 20;
  const faceD = `M-112 -40C-116 -112 -66 -146 0 -146C66 -146 116 -112 112 -40C116 10 108 ${62 + jaw * 0.6} 74 ${96 + jaw}C44 ${122 + jaw} -44 ${122 + jaw} -74 ${96 + jaw}C-108 ${62 + jaw * 0.6} -116 10 -112 -40Z`;
  const S = { stroke: INK, strokeWidth: 9, strokeLinejoin: "round" as const };
  const hx = -turn * 14;
  return (
    <g>
      {/* pelo trasero */}
      {kind === "ramon" && <path d={`M${-122 + hx} -70C${-150 + hx} 20 ${-150 + hx} 100 ${-118 + hx} 134C${-60 + hx} 116 ${60 + hx} 116 ${118 + hx} 134C${150 + hx} 100 ${150 + hx} 20 ${122 + hx} -70Z`} fill="#33180f" {...S} />}
      {kind === "cajera" && range(9).map((i) => <circle key={i} cx={Math.cos((i / 8) * Math.PI) * 134 + hx} cy={-Math.sin((i / 8) * Math.PI) * 120 - 24 + (i % 2) * 10} r={50} fill={k.hair} {...S} />)}
      {kind === "cajera" && <><circle cx={-128 + hx} cy={36} r={44} fill={k.hair} {...S} /><circle cx={128 + hx} cy={36} r={44} fill={k.hair} {...S} /></>}
      {kind === "senora" && <circle cx={hx * 2} cy={-172} r={52} fill={k.hair} {...S} />}
      {kind === "mama" && <path d={`M${-124 + hx} -60C${-160 + hx} 60 ${-164 + hx} 150 ${-116 + hx} 168L${-66 + hx} 150L${-80 + hx} 60L${80 + hx} 60L${66 + hx} 150L${116 + hx} 168C${164 + hx} 150 ${160 + hx} 60 ${124 + hx} -60Z`} fill={k.hair} {...S} />}
      {/* orejas */}
      {[-1, 1].map((q) => <g key={q}><ellipse cx={q * 112 - turn * 20} cy={2} rx={24} ry={31} fill={k.skin} {...S} /><path d={`M${q * 116 - turn * 20} -10q${q * 8} 10 0 22`} fill="none" stroke={k.shade} strokeWidth={6} strokeLinecap="round" /></g>)}
      <clipPath id={id + "f"}><path d={faceD} /></clipPath>
      <path d={faceD} fill={k.skin} {...S} />
      <g clipPath={`url(#${id}f)`}>
        <path d="M150 -160L150 170L-60 170C40 130 96 60 84 -150Z" fill={k.shade} opacity={0.5} />
        <ellipse cx={-52} cy={-104} rx={52} ry={22} fill="#fff" opacity={0.22} transform="rotate(-18 -52 -104)" />
        <ellipse cx={-72 + ex} cy={44} rx={24} ry={15} fill="#e8604f" opacity={0.35} />
        <ellipse cx={72 + ex} cy={44} rx={24} ry={15} fill="#e8604f" opacity={0.35} />
        {kind === "ramon" && <path d={`M-120 24C-90 40 -70 48 -46 46C-20 42 20 42 46 46C70 48 90 40 120 24L120 160L-120 160Z`} fill="#6b3b35" opacity={0.22} />}
        {(kind === "presidente" || old) && <g stroke={k.shade} strokeWidth={5} fill="none" strokeLinecap="round"><path d={`M${-78 + ex} 34q18 10 34 2M${78 + ex} 34q-18 10 -34 2`} />{old && <path d={`M${-40 + nx} -112q40 -10 80 0`} />}</g>}
      </g>
      <path d={faceD} fill="none" {...S} />
      {eye(-1, 0)}{eye(1, 1)}
      {old && <g fill="#cfe9ff" fillOpacity={0.25} stroke="#7a3b22" strokeWidth={8}><circle cx={-47 + ex} cy={-14} r={49} /><circle cx={47 + ex} cy={-14} r={49} /></g>}
      {tears > 0 && [-1, 1].map((q) => <path key={q} d={`M${q * 50 + ex} ${22 + ((t * 70 + q * 20) % 60)}q-11 20 0 26q11 -6 0 -26Z`} fill="#8fd6ff" stroke={INK} strokeWidth={5} opacity={tears} />)}
      {mouth}
      {/* bigotes */}
      {kind === "presidente" && <path d={`M${nx * 0.85} 34C${-26 + nx * 0.8} 28 ${-62 + nx * 0.7} 40 ${-66 + nx * 0.7} 66C${-40 + nx * 0.7} 60 ${-18 + nx * 0.8} 62 ${nx * 0.85} 56C${18 + nx * 0.8} 62 ${40 + nx * 0.7} 60 ${66 + nx * 0.7} 66C${62 + nx * 0.7} 40 ${26 + nx * 0.8} 28 ${nx * 0.85} 34Z`} fill="#4b434e" {...S} strokeWidth={7} />}
      {/* nariz */}
      <path d={kind === "ramon"
        ? `M${-16 + nx * 0.6} -6C${-34 + nx} 24 ${-34 + nx} 44 ${nx} 46C${36 + nx} 44 ${34 + nx} 22 ${16 + nx * 0.6} -6`
        : `M${-10 + nx * 0.6} 0C${-28 + nx} 20 ${-24 + nx} 34 ${nx} 34C${26 + nx} 34 ${26 + nx} 18 ${10 + nx * 0.6} 0`}
        fill={kind === "ramon" ? "#ec9669" : k.skin} stroke={INK} strokeWidth={7.5} strokeLinecap="round" />
      {/* pelo delantero */}
      {kind === "ramon" && <g><path d={`M-122 -26C-142 -130 -84 -204 6 -198C92 -200 142 -126 122 -26C116 -70 108 -96 94 -110C70 -100 44 -104 28 -118C2 -98 -40 -98 -60 -116C-88 -108 -112 -76 -122 -26Z`} fill={k.hair} {...S} /><path d="M-80 -140C-54 -174 0 -180 34 -172M-20 -132C10 -124 30 -132 44 -144" stroke="#8a4f31" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
      {kind === "nene" && <path d="M-118 -30C-138 -130 -70 -190 10 -178L34 -204L44 -172C110 -160 134 -100 118 -30C100 -70 90 -84 70 -92C20 -70 -60 -70 -118 -30Z" fill={k.hair} {...S} />}
      {kind === "empleado" && <g><path d="M-120 -56C-124 -150 -70 -192 0 -192C70 -192 124 -150 120 -56C60 -84 -60 -84 -120 -56Z" fill="#d8413a" {...S} /><path d={`M${-104 + turn * 46} -66C-60 -100 60 -100 ${104 + turn * 46} -66C${70 + turn * 60} -40 ${-70 + turn * 60} -40 ${-104 + turn * 46} -66Z`} fill="#9c2430" {...S} /><circle cx={turn * 20} cy={-132} r={24} fill="#ffd34d" {...S} strokeWidth={7} /></g>}
      {kind === "cajera" && <path d="M-114 -34C-120 -120 -60 -160 0 -156C60 -160 120 -120 114 -34C90 -90 50 -76 20 -104C-20 -76 -80 -90 -114 -34Z" fill={k.hair} {...S} />}
      {kind === "senora" && <path d="M-116 -20C-132 -120 -70 -166 0 -164C70 -166 132 -120 116 -20C108 -76 60 -106 0 -112C-60 -106 -108 -76 -116 -20Z" fill={k.hair} {...S} />}
      {kind === "mama" && <path d="M-118 -10C-136 -130 -70 -176 6 -172C80 -174 136 -120 118 -10C104 -70 70 -100 -24 -116C-40 -90 -90 -70 -118 -10Z" fill={k.hair} {...S} />}
      {kind === "presidente" && <g><path d="M-118 0C-140 -100 -110 -176 -20 -184C70 -194 136 -130 118 0C112 -10 106 -40 102 -70C70 -96 30 -104 -30 -112C-60 -108 -96 -92 -102 -66C-106 -40 -112 -14 -118 0Z" fill={k.hair} {...S} /><path d="M-84 -128C-40 -160 40 -160 84 -120M-60 -122C-20 -140 20 -140 56 -122" stroke="#8d8593" strokeWidth={8} fill="none" strokeLinecap="round" /></g>}
      {kind === "sucesor" && <g><path d="M-116 84C-150 40 -146 -60 -128 -110C-100 -190 -30 -206 20 -198C100 -196 150 -140 134 -60C138 0 142 46 116 84C104 92 82 78 86 40C94 0 98 -40 92 -80C40 -110 -40 -110 -92 -80C-98 -40 -94 0 -86 40C-82 78 -104 92 -116 84Z" fill={k.hair} {...S} /><path d="M-90 -140C-40 -176 50 -176 96 -136" stroke="#5b4450" strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
      {brows}
    </g>
  );
};

/** Personaje articulado con cinemática inversa. Origen en el suelo, entre los pies. */
export const Char: React.FC<CharProps> = (p) => {
  const id = "c" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const { kind, t, x = 0, y = 0, s = 1, flip, turn = 0, tilt = 0, lean = 0, bob, headY = 0, legs = true, seed = 0, sash = 0, tears = 0 } = p;
  const k = LOOKS[kind];
  const br = Math.sin((t + seed) * 2.6) * 4;
  const b = (bob ?? 0) + br * 0.5;
  const hip = { x: 0, y: -330 + b };
  const rot = (q: P): P => {
    const a = (lean * Math.PI) / 180, dx = q.x - hip.x, dy = q.y - hip.y;
    return { x: hip.x + dx * Math.cos(a) - dy * Math.sin(a), y: hip.y + dx * Math.sin(a) + dy * Math.cos(a) };
  };
  const shL = rot({ x: -104, y: -586 + b }), shR = rot({ x: 104, y: -586 + b });
  const L = p.L ?? { x: -150, y: -330 + br }, R = p.R ?? { x: 150, y: -330 + br };
  const [eL, hL] = ik(shL, L, 150, 145, p.bendL ?? 1), [eR, hR] = ik(shR, R, 150, 145, p.bendR ?? -1);
  const hipL = { x: -50, y: hip.y + 8 }, hipR = { x: 50, y: hip.y + 8 };
  const fL = p.fL ?? { x: -58, y: -26 }, fR = p.fR ?? { x: 58, y: -26 };
  const [kL, aL] = ik(hipL, fL, 160, 160, p.kneeL ?? 0.6), [kR, aR] = ik(hipR, fR, 160, 160, p.kneeR ?? -0.6);
  const ang = (e: P, h: P) => (Math.atan2(h.y - e.y, h.x - e.x) * 180) / Math.PI - 90;
  const torso = "M-92 20C-104 -90 -126 -190 -122 -238C-116 -290 -70 -302 0 -302C70 -302 116 -290 122 -238C126 -190 104 -90 92 20C40 38 -40 38 -92 20Z";
  const armL = <g><Limb a={shL} j={eL} b={hL} w={58} fill={k.sleeve} dark={kind === "empleado" ? "#c9bfa8" : k.topD} />{p.holdL && <g transform={`translate(${hL.x} ${hL.y})`}>{p.holdL}</g>}<Hand p={hL} skin={k.skin} shade={k.shade} dir={-1} ang={ang(eL, hL)} /></g>;
  const armR = <g><Limb a={shR} j={eR} b={hR} w={58} fill={k.sleeve} dark={kind === "empleado" ? "#c9bfa8" : k.topD} />{p.holdR && <g transform={`translate(${hR.x} ${hR.y})`}>{p.holdR}</g>}<Hand p={hR} skin={k.skin} shade={k.shade} ang={ang(eR, hR)} /></g>;
  const shoe = (f: P, d: number) => <path d={`M${f.x - 36} ${f.y + 26}C${f.x - 44} ${f.y - 14} ${f.x - 20} ${f.y - 26} ${f.x + d * 6} ${f.y - 22}C${f.x + 34 + d * 26} ${f.y - 16} ${f.x + 44 + d * 30} ${f.y + 10} ${f.x + 38 + d * 28} ${f.y + 26}Z`} fill={k.shoe} stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
  const d = turn === 0 ? 0 : Math.sign(turn);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {legs && <ellipse cx={0} cy={4} rx={170} ry={24} fill="#000" opacity={0.28} />}
      {p.armsBack && armL}{p.armsBack && armR}
      {legs && <><Limb a={hipL} j={kL} b={aL} w={74} fill={k.legs} dark="#241c38" /><Limb a={hipR} j={kR} b={aR} w={74} fill={k.legs} dark="#241c38" />{shoe(aL, d || -0.3)}{shoe(aR, d || 0.3)}</>}
      <g transform={`translate(${hip.x} ${hip.y}) rotate(${lean})`}>
        <clipPath id={id}><path d={torso} /></clipPath>
        <path d={torso} fill={k.top} stroke={INK} strokeWidth={10} />
        <g clipPath={`url(#${id})`}>
          {kind === "ramon" && <><path d="M-46 -310L46 -310L30 60L-30 60Z" fill="#f3e2bd" /><path d="M-30 -230h60M-28 -170h56M-26 -110h52M-24 -50h48" stroke="#c9503d" strokeWidth={14} /><path d="M-48 -310L-30 60M48 -310L30 60" stroke={INK} strokeWidth={8} /><path d="M-90 -110h38M52 -110h38" stroke={k.topD} strokeWidth={10} strokeLinecap="round" /></>}
          {kind === "empleado" && <><rect x={-140} y={-310} width={280} height={360} fill="#f4efe2" /><path d="M-60 -310L-72 -180L-104 -160L-104 60L104 60L104 -160L72 -180L60 -310L40 -310L40 -210L-40 -210L-40 -310Z" fill={k.top} stroke={INK} strokeWidth={8} /><rect x={-44} y={-110} width={88} height={64} rx={10} fill={k.topD} stroke={INK} strokeWidth={7} /></>}
          {kind === "cajera" && <><path d="M-44 -310L0 -220L44 -310Z" fill={k.skin} stroke={INK} strokeWidth={8} /><path d="M0 -220V40" stroke={INK} strokeWidth={7} /><rect x={36} y={-190} width={56} height={34} rx={6} fill="#fff" stroke={INK} strokeWidth={6} /></>}
          {kind === "senora" && <><path d="M-130 -240L0 -120L130 -240L130 -320L-130 -320Z" fill="#e8b84a" stroke={INK} strokeWidth={8} />{range(6).map((i) => <circle key={i} cx={-70 + i * 28} cy={-60 + (i % 2) * 40} r={9} fill="#e6bfe8" />)}</>}
          {(kind === "presidente" || kind === "sucesor") && <><path d="M-48 -310L0 -150L48 -310Z" fill="#fdfaf0" stroke={INK} strokeWidth={7} /><path d="M-13 -290L13 -290L20 -190L0 -160L-20 -190Z" fill={kind === "presidente" ? "#a8323c" : "#3967b0"} stroke={INK} strokeWidth={7} /><path d="M-62 -310L-86 -214L-48 -196L0 -120L48 -196L86 -214L62 -310" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M0 -120V40" stroke={INK} strokeWidth={7} /><circle cx={0} cy={-70} r={8} fill={INK} /></>}
          {kind === "nene" && range(5).map((i) => <rect key={i} x={-140} y={-270 + i * 62} width={280} height={26} fill="#fff3d6" />)}
          {kind === "mama" && <path d="M-60 -310C-50 -220 50 -220 60 -310Z" fill={k.skin} stroke={INK} strokeWidth={8} />}
          {sash > 0 && <g opacity={sash}><path d="M70 -310L128 -270L-70 50L-120 20Z" fill="#fff" stroke={INK} strokeWidth={8} /><path d="M70 -310L88 -298L-104 32L-120 20Z" fill="#74b8ea" /><path d="M110 -282L128 -270L-70 50L-86 40Z" fill="#74b8ea" /><circle cx={4} cy={-130} r={19} fill="#ffcf4a" stroke={INK} strokeWidth={5} /></g>}
          <path d="M140 -320L140 60L20 60C80 -60 96 -180 84 -320Z" fill={INK} opacity={0.24} />
        </g>
        <path d={torso} fill="none" stroke={INK} strokeWidth={10} />
        <g transform={`translate(0 ${-292 + headY})`}>
          <path d="M-36 10L-34 -40L34 -40L36 10C20 24 -20 24 -36 10Z" fill={k.shade} stroke={INK} strokeWidth={8} />
          <g transform={`translate(${turn * 12} -132) rotate(${tilt - lean * 0.5})`}><Head kind={kind} t={t} turn={turn} face={p.face ?? {}} seed={seed + rnd(kind.length)} tears={tears} /></g>
        </g>
      </g>
      {!p.armsBack && armL}{!p.armsBack && armR}
    </g>
  );
};
