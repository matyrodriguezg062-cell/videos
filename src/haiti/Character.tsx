import React from "react";
import { Grad, INK, P, useUid } from "./lib";

export type Outfit = "freed" | "villager" | "woman" | "envoy" | "soldier" | "colonist" | "banker" | "worker" | "modern";
export type Mouth = "smile" | "grin" | "open" | "grit" | "sad" | "flat" | "talk" | "o";
export type Hat = "wrap" | "bicorne" | "tophat" | "wig" | "straw" | "scarf" | "none";
type Pt = readonly [number, number];

export type CharProps = {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  t: number;
  outfit: Outfit;
  hat?: Hat;
  skin?: string;
  color?: string;
  hatColor?: string;
  brow?: number; // -1 triste … 1 enojado
  mouth?: Mouth;
  eye?: number; // apertura 0..1.2
  look?: Pt;
  lh?: Pt;
  rh?: Pt;
  open?: boolean; // manos abiertas
  lean?: number;
  tilt?: number;
  walk?: number; // fase de marcha
  crouch?: number;
  chains?: boolean;
  goatee?: string;
  lprop?: React.ReactNode;
  rprop?: React.ReactNode;
  seed?: number;
  rot?: number;
};

const OUT: Record<Outfit, { torso: string; dark: string; sleeve: string; pants: string; shoe: string; long: boolean }> = {
  freed: { torso: "#f6e3bd", dark: "#c99a63", sleeve: "#f6e3bd", pants: "#7d5236", shoe: "#4a2d1f", long: false },
  villager: { torso: "#4fa39a", dark: "#2b6a6b", sleeve: "#4fa39a", pants: "#8a6a45", shoe: "#4a2d1f", long: false },
  woman: { torso: "#e98a3c", dark: "#a9502a", sleeve: "#e98a3c", pants: "#a9502a", shoe: "#4a2d1f", long: false },
  envoy: { torso: "#2b3f86", dark: "#18244f", sleeve: "#2b3f86", pants: "#efe9dc", shoe: "#221a24", long: true },
  soldier: { torso: "#3558b0", dark: "#1f3474", sleeve: "#3558b0", pants: "#efe9dc", shoe: "#221a24", long: true },
  colonist: { torso: "#a4487c", dark: "#6a2856", sleeve: "#a4487c", pants: "#e9d8b8", shoe: "#221a24", long: true },
  banker: { torso: "#3b3a4d", dark: "#211f30", sleeve: "#3b3a4d", pants: "#5d5a6e", shoe: "#17121c", long: true },
  worker: { torso: "#6e8cb0", dark: "#41597c", sleeve: "#6e8cb0", pants: "#4c4038", shoe: "#2a1c18", long: true },
  modern: { torso: "#ffc531", dark: "#d6851f", sleeve: "#ffc531", pants: "#33508f", shoe: "#f4f4f4", long: true },
};

const ik = (s: Pt, h: Pt, l1: number, l2: number, bend: number) => {
  const dx = h[0] - s[0], dy = h[1] - s[1];
  const d = Math.max(30, Math.min(Math.hypot(dx, dy), l1 + l2 - 2));
  const a = Math.atan2(dy, dx);
  const c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const e: Pt = [s[0] + Math.cos(a + c * bend) * l1, s[1] + Math.sin(a + c * bend) * l1];
  const end: Pt = [s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d];
  return { e, end, ang: (Math.atan2(end[1] - e[1], end[0] - e[0]) * 180) / Math.PI };
};
/** Codo siempre hacia afuera y abajo: nunca cruza la cara. */
const armIk = (s: Pt, h: Pt, side: number) => {
  const a = ik(s, h, 100, 98, 1), b = ik(s, h, 100, 98, -1);
  const score = (e: Pt) => -side * e[0] + e[1] * 0.45;
  return score(a.e) > score(b.e) ? a : b;
};
const d2 = (...p: Pt[]) => "M" + p.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("L");
const mid = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

const Hand: React.FC<{ p: Pt; ang: number; skin: string; open?: boolean; side: number }> = ({ p, ang, skin, open, side }) => {
  const f = open ? [-26, -9, 9, 26] : [];
  const line = (w: number, c: string) => (
    <g stroke={c} strokeWidth={w} strokeLinecap="round">
      {f.map((a) => (
        <line key={a} x1={14} y1={a * 0.6} x2={42 - Math.abs(a) * 0.2} y2={a * 1.05} />
      ))}
      <line x1={4} y1={-side * 12} x2={open ? 20 : 14} y2={-side * (open ? 38 : 24)} />
    </g>
  );
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
      {line(25, INK)}
      <circle r={24} cx={8} fill={skin} stroke={INK} strokeWidth={8} />
      {line(12, skin)}
      <circle r={18} cx={8} fill={skin} />
    </g>
  );
};

const Arm: React.FC<{
  s: Pt; h: Pt; side: number; skin: string; sleeve: string; dark: string; long: boolean; open?: boolean; cuff?: string;
  chain?: boolean; t: number; prop?: React.ReactNode;
}> = ({ s, h, side, skin, sleeve, dark, long, open, cuff, chain, t, prop }) => {
  const { e, end, ang } = armIk(s, h, side);
  const w = 42;
  const cut = long ? mid(e, end, 0.8) : mid(s, e, 0.92);
  const slv = long ? d2(s, e, cut) : d2(s, cut);
  const wr = mid(e, end, 0.78);
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      {prop && <g transform={`translate(${end[0]} ${end[1]})`}>{prop}</g>}
      <path d={d2(s, e, end)} stroke={INK} strokeWidth={w + 16} />
      <path d={d2(s, e, end)} stroke={skin} strokeWidth={w} />
      <path d={slv} stroke={INK} strokeWidth={w + 22} />
      <path d={slv} stroke={sleeve} strokeWidth={w + 6} />
      <path d={slv} stroke={dark} strokeWidth={14} opacity={0.55} transform="translate(9 9)" />
      {cuff && <path d={d2(mid(e, end, 0.68), cut)} stroke={cuff} strokeWidth={w + 6} strokeLinecap="butt" />}
      <Hand p={end} ang={ang} skin={skin} open={open} side={side} />
      {chain && (
        <g transform={`translate(${wr[0]} ${wr[1]}) rotate(${ang})`}>
          <rect x={-15} y={-31} width={30} height={62} rx={10} fill="#8d95a8" stroke={INK} strokeWidth={8} />
          <rect x={-8} y={-24} width={8} height={46} rx={4} fill="#c9d0de" />
          <g transform={`rotate(${-ang + Math.sin(t * 7 + side) * 16}) translate(0 26)`}>
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={0} cy={18 + i * 27} rx={i % 2 ? 6 : 12} ry={18} stroke={INK} strokeWidth={13} />
            ))}
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={0} cy={18 + i * 27} rx={i % 2 ? 6 : 12} ry={18} stroke="#aab2c4" strokeWidth={6} />
            ))}
          </g>
        </g>
      )}
    </g>
  );
};

const MouthShape: React.FC<{ m: Mouth; t: number; skinDark: string }> = ({ m, t }) => {
  const st = { stroke: INK, strokeWidth: 8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (m === "smile") return <path d="M-34 -8Q0 26 34 -8" fill="none" {...st} />;
  if (m === "sad") return <path d="M-28 12Q0 -14 28 12" fill="none" {...st} />;
  if (m === "flat") return <path d="M-24 4L24 0" fill="none" {...st} />;
  if (m === "o") return <ellipse rx={15} ry={19} cy={4} fill="#5b1a24" {...st} />;
  if (m === "grin")
    return (
      <g>
        <path d="M-46 -14Q0 2 46 -18Q40 30 0 32Q-38 30 -46 -14Z" fill="#fff" {...st} />
        <path d="M-40 6Q0 18 40 2M-16 -6V28M14 -6V28" fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
      </g>
    );
  if (m === "grit")
    return (
      <g>
        <rect x={-38} y={-14} width={76} height={34} rx={13} fill="#fff" {...st} />
        <path d="M-34 3H34M-14 -12V18M12 -12V18" stroke={INK} strokeWidth={4} opacity={0.7} />
      </g>
    );
  const k = m === "talk" ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13) * Math.cos(t * 5.3)) : 1;
  const h = 12 + 34 * k;
  return (
    <g>
      <path d={`M-36 -10Q0 -18 36 -10Q34 ${h} 0 ${h + 4}Q-34 ${h} -36 -10Z`} fill="#5b1a24" {...st} />
      <path d={`M-27 -8Q0 -13 27 -8L24 2Q0 -2 -24 2Z`} fill="#fff" />
      {k > 0.5 && <ellipse cx={0} cy={h - 4} rx={17} ry={8} fill="#e2606a" />}
    </g>
  );
};

const HatShape: React.FC<{ hat: Hat; c: string; t: number }> = ({ hat, c, t }) => {
  const f = Math.sin(t * 5) * 7;
  switch (hat) {
    case "wrap":
      return (
        <g>
          <g transform={`rotate(${f} 104 -70)`}>
            <P d="M98 -74Q150 -96 176 -58Q150 -62 134 -40Z" fill="#b3202c" />
            <P d="M98 -66Q150 -50 158 -4Q132 -28 104 -34Z" fill={c} />
          </g>
          <P d="M-120 -38Q-128 -142 0 -152Q128 -142 120 -38Q60 -72 0 -70Q-60 -72 -120 -38Z" fill={c} />
          <path d="M-96 -72Q-40 -108 86 -98M-70 -112Q-10 -134 60 -126" stroke="#8f1522" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
          <path d="M-88 -96Q-70 -122 -40 -132" stroke="#ff8f86" strokeWidth={9} fill="none" strokeLinecap="round" />
          <circle cx={108} cy={-64} r={17} fill={c} stroke={INK} strokeWidth={8} />
        </g>
      );
    case "bicorne":
      return (
        <g>
          <P d="M-186 -34Q-150 -78 -112 -96Q-60 -196 0 -200Q60 -196 112 -96Q150 -78 186 -34Q90 -84 0 -84Q-90 -84 -186 -34Z" fill={c} />
          <path d="M-168 -48Q-84 -98 0 -98Q84 -98 168 -48" stroke="#f0be43" strokeWidth={9} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={-140} r={22} fill="#fff" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={-140} r={9} fill="#f0be43" />
          <path d="M-92 -112Q-60 -170 -20 -182" stroke="#fff" opacity={0.22} strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
      );
    case "tophat":
      return (
        <g>
          <P d="M-86 -84L-96 -262Q0 -286 96 -262L86 -84Z" fill={c} />
          <P d="M-88 -122L-86 -84H86L88 -122Q0 -104 -88 -122Z" fill="#a8842c" />
          <P d="M-150 -76Q0 -112 150 -76Q130 -50 0 -62Q-130 -50 -150 -76Z" fill={c} />
          <path d="M-66 -240L-60 -140" stroke="#fff" opacity={0.25} strokeWidth={14} strokeLinecap="round" />
        </g>
      );
    case "wig":
      return (
        <g>
          <P d="M-112 -20Q-140 -160 0 -172Q140 -160 112 -20Q100 -84 0 -88Q-100 -84 -112 -20Z" fill="#f2eee6" />
          {[-1, 1].map((k) =>
            [0, 1, 2].map((i) => (
              <g key={`${k}${i}`}>
                <ellipse cx={k * 118} cy={-24 + i * 36} rx={30} ry={21} fill="#f2eee6" stroke={INK} strokeWidth={8} />
                <path d={`M${k * 118 - 12} ${-24 + i * 36}q12 -10 24 0`} stroke="#b9b0a4" strokeWidth={5} fill="none" />
              </g>
            )),
          )}
          <path d="M-70 -118Q0 -152 70 -118M-54 -98Q0 -122 54 -98" stroke="#b9b0a4" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case "straw":
      return (
        <g>
          <P d="M-84 -74Q-76 -168 0 -170Q76 -168 84 -74Z" fill="#e9c069" />
          <P d="M-176 -58Q0 -124 176 -58Q100 -44 0 -58Q-100 -44 -176 -58Z" fill="#f2cf7d" />
          <path d="M-82 -92Q0 -116 82 -92" stroke="#a5532a" strokeWidth={13} fill="none" />
        </g>
      );
    case "scarf":
      return (
        <g>
          <P d="M-118 -24Q-134 -150 0 -158Q134 -150 118 -24Q70 -78 0 -78Q-70 -78 -118 -24Z" fill={c} />
          <P d="M-22 -150Q-62 -214 -4 -206Q48 -222 26 -150Z" fill={c} />
          <path d="M-84 -92Q0 -132 84 -92" stroke="#fff" opacity={0.5} strokeWidth={8} strokeDasharray="4 22" fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return <P d="M-116 -30Q-128 -140 0 -146Q128 -140 116 -30Q90 -86 0 -88Q-90 -86 -116 -30Z" fill="#221613" />;
  }
};

export const Char: React.FC<CharProps> = ({
  x, y, s = 1, flip, t, outfit, hat = "none", skin = "#8a5535", color, hatColor, brow = 0, mouth = "flat", eye = 1,
  look = [0, 0], lh = [-120, -215], rh = [120, -215], open, lean = 0, tilt = 0, walk, crouch = 0, chains, goatee,
  lprop, rprop, seed = 0, rot = 0,
}) => {
  const id = useUid();
  const o = OUT[outfit];
  const torso = color ?? o.torso;
  const sleeve = color ?? o.sleeve;
  const white = ["envoy", "colonist", "banker", "soldier"].includes(outfit);
  const hc = hatColor ?? (hat === "wrap" ? "#e0323c" : hat === "scarf" ? "#7a4fc0" : "#262031");
  const br = Math.sin(t * 3 + seed) * 4; // respiración
  const hipY = -200 + crouch;
  const legs = [-1, 1].map((k) => {
    let fx = k * 46, fy = 0;
    if (walk !== undefined) {
      const p = walk * Math.PI * 2 + (k > 0 ? Math.PI : 0);
      fx = k * 14 + Math.sin(p) * 92;
      fy = -Math.max(0, Math.cos(p)) * 58;
    }
    const L = ik([k * 40, hipY], [fx, fy - 24], walk === undefined ? 90 : 100, walk === undefined ? 90 : 100, -1);
    return { k, ...L };
  });
  const bob = walk !== undefined ? -Math.abs(Math.sin(walk * Math.PI * 2)) * 16 : 0;
  // parpadeo natural
  const bp = (t + seed * 0.7) % 2.7;
  const lid = Math.max(0, eye * (bp < 0.14 ? Math.abs(bp - 0.07) / 0.07 : 1));
  const headDark = white ? "#d08b6a" : "#5c3422";
  const sh = (k: number): Pt => [k * 84, -372 + br];

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot} 0 -300)`}>
      <defs>
        <clipPath id={`${id}t`}><path d="M-92 -400Q-116 -300 -86 -186L86 -186Q116 -300 92 -400Q0 -432 -92 -400Z" /></clipPath>
        <clipPath id={`${id}h`}><path d="M-112 -20Q-116 -112 0 -116Q116 -112 112 -20Q112 70 52 100Q0 122 -52 100Q-112 70 -112 -20Z" /></clipPath>
        <Grad id={`${id}s`} a={skin} b={headDark} />
        {[-1, 1].map((k) => (
          <clipPath key={k} id={`${id}e${k}`}><ellipse cx={k * 45} cy={-6} rx={29} ry={36} /></clipPath>
        ))}
      </defs>
      {/* sombra de contacto */}
      <ellipse cx={0} cy={6} rx={130} ry={20} fill="#000" opacity={0.28} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {legs.map((l) => (
          <g key={l.k}>
            <path d={d2([l.k * 40, hipY], l.e, l.end)} stroke={INK} strokeWidth={72} />
            <path d={d2([l.k * 40, hipY], l.e, l.end)} stroke={o.pants} strokeWidth={54} />
            <path d={d2([l.k * 40, hipY], l.e, l.end)} stroke="#000" opacity={0.18} strokeWidth={18} transform="translate(14 0)" />
            <path d={`M${l.end[0] - 32} ${l.end[1] + 28}Q${l.end[0] - 36} ${l.end[1] - 14} ${l.end[0]} ${l.end[1] - 14}Q${l.end[0] + 52} ${l.end[1] - 4} ${l.end[0] + 50} ${l.end[1] + 28}Z`} fill={o.shoe} stroke={INK} strokeWidth={9} />
          </g>
        ))}
      </g>
      <g transform={`translate(0 ${crouch + bob}) rotate(${lean} 0 -200)`}>
        {/* faldones de levita */}
        {white && <P d="M-90 -230Q-124 -150 -112 -84L-40 -170H40L112 -84Q124 -150 90 -230Z" fill={o.dark} />}
        {outfit === "woman" && <P d="M-86 -230Q-140 -120 -132 -50Q0 -20 132 -50Q140 -120 86 -230Z" fill={o.dark} />}
        <Grad id={`${id}g`} a={torso} b={color ?? torso} />
        <P d="M-92 -400Q-116 -300 -86 -186L86 -186Q116 -300 92 -400Q0 -432 -92 -400Z" fill={torso} />
        <g clipPath={`url(#${id}t)`}>
          {outfit === "freed" && (
            <>
              <path d="M-34 -420L0 -318L34 -420Z" fill={skin} stroke={INK} strokeWidth={7} />
              <rect x={-130} y={-222} width={260} height={30} fill="#d3303a" stroke={INK} strokeWidth={7} />
            </>
          )}
          {outfit === "villager" && <path d="M-60 -430V-180M60 -430V-180" stroke="#2f5d5d" strokeWidth={20} />}
          {(outfit === "envoy" || outfit === "colonist" || outfit === "banker") && (
            <>
              <path d="M-44 -430L-34 -180H34L44 -430Z" fill={outfit === "banker" ? "#3f7d57" : "#f7f0df"} stroke={INK} strokeWidth={7} />
              <path d="M-26 -412Q0 -380 26 -412L16 -350L0 -334L-16 -350Z" fill="#fff" stroke={INK} strokeWidth={6} />
              {[-300, -264, -228].map((q) => <circle key={q} cy={q} r={7} fill="#f0be43" stroke={INK} strokeWidth={4} />)}
            </>
          )}
          {outfit === "soldier" && <path d="M-96 -410L96 -190M96 -410L-96 -190" stroke="#f7f0df" strokeWidth={24} />}
          {outfit === "worker" && <path d="M-56 -430V-300H56V-430M-90 -300H90V-180H-90Z" fill="#3c4f6e" stroke="#263349" strokeWidth={8} />}
          {outfit === "modern" && (
            <>
              <path d="M-60 -250H60V-180H-60Z" fill={o.dark} opacity={0.7} />
              <path d="M-56 -412Q0 -350 56 -412" fill="none" stroke={o.dark} strokeWidth={22} />
              <path d="M-18 -384V-320M18 -384V-324" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
            </>
          )}
          <path d="M40 -440Q86 -300 44 -170H160V-440Z" fill="#1c0b2b" opacity={0.2} />
          <path d="M-86 -380Q-104 -290 -84 -210" stroke="#fff" opacity={0.35} strokeWidth={14} fill="none" strokeLinecap="round" />
        </g>
        {outfit === "envoy" && [-1, 1].map((k) => (
          <g key={k} transform={`translate(${k * 88} -394)`}>
            <ellipse rx={36} ry={17} fill="#f0be43" stroke={INK} strokeWidth={8} />
            <path d="M-24 14v18M-8 16v20M8 16v20M24 14v18" stroke="#f0be43" strokeWidth={9} strokeLinecap="round" />
          </g>
        ))}
        {/* cabeza */}
        <g transform={`translate(0 ${-510 + br * 1.6}) rotate(${tilt + Math.sin(t * 1.7 + seed) * 1.4} 0 100)`}>
          {[-1, 1].map((k) => <ellipse key={k} cx={k * 114} cy={6} rx={20} ry={27} fill={skin} stroke={INK} strokeWidth={9} />)}
          <P d="M-112 -20Q-116 -112 0 -116Q116 -112 112 -20Q112 70 52 100Q0 122 -52 100Q-112 70 -112 -20Z" fill={skin} />
          <g clipPath={`url(#${id}h)`}>
            <path d="M58 -130Q100 10 30 130H150V-130Z" fill={headDark} opacity={0.42} />
            <ellipse cx={-66} cy={44} rx={24} ry={14} fill="#ff7a5c" opacity={0.25} />
            <ellipse cx={66} cy={44} rx={24} ry={14} fill="#ff7a5c" opacity={0.25} />
          </g>
          {goatee && <path d="M-34 88Q0 76 34 88Q26 130 0 136Q-26 130 -34 88Z" fill={goatee} stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
          {[-1, 1].map((k) => (
            <g key={k}>
              <ellipse cx={k * 45} cy={-6} rx={29} ry={36} fill="#fff" />
              <g clipPath={`url(#${id}e${k})`}>
                <circle cx={k * 43 + look[0] * 13} cy={-4 + look[1] * 14} r={17} fill="#2a1510" />
                <circle cx={k * 43 + look[0] * 13 + 6} cy={-11 + look[1] * 14} r={6} fill="#fff" />
                <rect x={k * 45 - 34} y={-46} width={68} height={Math.max(0, (1 - lid) * 74 + (brow > 0.3 ? 8 : 0))} fill={headDark} />
              </g>
              <ellipse cx={k * 45} cy={-6} rx={29} ry={36} fill="none" stroke={INK} strokeWidth={7} />
              <line x1={k * 45 - k * 28} y1={-54 + brow * 15 - (eye > 1 ? 8 : 0)} x2={k * 45 + k * 32} y2={-58 - brow * 13 - (eye > 1 ? 8 : 0)}
                stroke={hat === "wig" || goatee === "#d8d2cc" ? "#8c8580" : INK} strokeWidth={14} strokeLinecap="round" />
            </g>
          ))}
          {white
            ? <P d="M-12 14Q-34 48 -20 54Q4 62 20 50Q24 38 10 14" fill="#e9a07c" strokeWidth={7} />
            : <path d="M-18 40Q0 52 18 40" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
          <g transform={`translate(0 ${white ? 78 : 72}) scale(.82)`}><MouthShape m={mouth} t={t + seed} skinDark={headDark} /></g>
          {outfit === "banker" && (
            <>
              <path d="M0 62Q-30 50 -66 72Q-44 38 0 52Q44 38 66 72Q30 50 0 62Z" fill="#4a3428" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={45} cy={-6} r={41} fill="#bfe6ff33" stroke="#f0be43" strokeWidth={8} />
              <path d="M84 6Q104 60 70 120" stroke="#f0be43" strokeWidth={5} fill="none" />
            </>
          )}
          <HatShape hat={hat} c={hc} t={t + seed} />
        </g>
        <Arm s={sh(-1)} h={lh} side={1} skin={skin} sleeve={sleeve} dark={o.dark} long={o.long} open={open} cuff={white ? "#f7f0df" : undefined} chain={chains} t={t} prop={lprop} />
        <Arm s={sh(1)} h={rh} side={-1} skin={skin} sleeve={sleeve} dark={o.dark} long={o.long} open={open} cuff={white ? "#f7f0df" : undefined} chain={chains} t={t} prop={rprop} />
      </g>
    </g>
  );
};
export const FR_SKIN = "#f3b896";
