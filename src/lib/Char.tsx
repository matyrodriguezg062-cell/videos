import React, { useId } from "react";
import { INK, wob } from "./anim";

type Arm = [number, number]; // ángulo de hombro y codo (0 = abajo, + = adelante)
export type Pose = {
  armF?: Arm;
  armB?: Arm;
  legF?: Arm;
  legB?: Arm;
  lean?: number;
  head?: number;
  bob?: number;
};
export type Face = {
  brow?: number; // -1 triste, 0 neutro, 1 enojado
  mouth?: "smile" | "sad" | "flat" | "o" | "grit" | "talk";
  eye?: number; // apertura
  look?: [number, number];
  tear?: boolean;
};
export type Look = {
  skin: string;
  shirt: string;
  sleeve?: string;
  pants: string;
  shoe?: string;
  hair: "tuft" | "bun" | "shaved" | "long" | "slick" | "short" | "helmet" | "cap";
  hairColor?: string;
  stripes?: string;
  apron?: string;
  skirt?: string;
  suit?: boolean;
  beard?: boolean;
  glasses?: boolean;
  scar?: boolean;
  tattoo?: boolean;
  vest?: boolean;
  shorts?: boolean;
};

export const CAST: Record<string, Look> = {
  mateoKid: { skin: "#c98454", shirt: "#f58a2c", stripes: "#fff0d0", pants: "#3f5f9a", shoe: "#7a4a2a", hair: "tuft", hairColor: "#221722" },
  mateo: { skin: "#c98454", shirt: "#f58a2c", stripes: "#fff0d0", sleeve: "#2f2a3d", pants: "#3a4566", shoe: "#f3efe6", hair: "tuft", hairColor: "#221722", scar: true },
  mateoGang: { skin: "#c98454", shirt: "#f58a2c", pants: "#2c3048", shoe: "#f3efe6", hair: "tuft", hairColor: "#221722", scar: true, tattoo: true },
  mateoPrison: { skin: "#c98454", shirt: "#f4f1ea", pants: "#f4f1ea", hair: "shaved", hairColor: "#3a2a2a", scar: true, tattoo: true, shorts: true },
  madre: { skin: "#bd7a4b", shirt: "#b8435a", pants: "#6a3558", skirt: "#6a3558", hair: "long", hairColor: "#2a1a1f" },
  rosa: { skin: "#cf8f60", shirt: "#1fa39a", pants: "#1c7f86", skirt: "#1c7f86", apron: "#fff3dc", hair: "bun", hairColor: "#c9c3cf" },
  luis: { skin: "#cf8f60", shirt: "#5cae4c", pants: "#46506e", hair: "short", hairColor: "#33212b", glasses: true },
  luisPrison: { skin: "#cf8f60", shirt: "#f4f1ea", pants: "#f4f1ea", hair: "shaved", hairColor: "#4a3638", glasses: true, shorts: true },
  presidente: { skin: "#d39a6c", shirt: "#26355f", pants: "#1f2a4a", hair: "slick", hairColor: "#241a22", suit: true, beard: true },
  oficial: { skin: "#c58c62", shirt: "#4a4658", pants: "#33303f", hair: "slick", hairColor: "#5a4a42", suit: true },
  soldado: { skin: "#b97b50", shirt: "#5d7a45", pants: "#4b6338", shoe: "#241d22", hair: "helmet", hairColor: "#48603a", vest: true },
  policia: { skin: "#c48a5d", shirt: "#2f4f8f", pants: "#223a6b", shoe: "#1c1820", hair: "cap", hairColor: "#1c2f5c", vest: true },
  pandillero18: { skin: "#a96c46", shirt: "#4a7fd0", pants: "#c9b48a", hair: "shaved", hairColor: "#2a1c20", tattoo: true },
  pandilleroMS: { skin: "#b8784c", shirt: "#e9e4f2", pants: "#2f4a86", hair: "cap", hairColor: "#2f4a86", tattoo: true },
  nina: { skin: "#d49666", shirt: "#f2c230", pants: "#d3487a", skirt: "#d3487a", hair: "long", hairColor: "#3a2218" },
  nino: { skin: "#b97b50", shirt: "#4fb0e8", pants: "#33466f", hair: "short", hairColor: "#221722" },
};

const rad = Math.PI / 180;
const bone = (p: number[], len: number, a: number) => [
  p[0] + Math.sin(a * rad) * len,
  p[1] + Math.cos(a * rad) * len,
];

const limb = (a: number[], arm: Arm, l1: number, l2: number) => {
  const e = bone(a, l1, arm[0]);
  const h = bone(e, l2, arm[0] + arm[1]);
  const mx = (a[0] + h[0]) / 2;
  const my = (a[1] + h[1]) / 2;
  const cx = e[0] + (e[0] - mx) * 0.75;
  const cy = e[1] + (e[1] - my) * 0.75;
  return { d: `M${a[0]} ${a[1]}Q${cx} ${cy} ${h[0]} ${h[1]}`, end: h };
};

const Limb: React.FC<{ d: string; w: number; c: string; dark?: boolean }> = ({ d, w, c, dark }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={w + 15} />
    <path d={d} stroke={c} strokeWidth={w} />
    <path d={d} stroke="#fff" strokeOpacity={dark ? 0 : 0.2} strokeWidth={w * 0.28} transform={`translate(${-w * 0.2} ${-w * 0.08})`} />
    {dark ? <path d={d} stroke="#140a2a" strokeOpacity={0.28} strokeWidth={w} /> : null}
  </g>
);

export const walk = (t: number, rate = 1.7, amp = 30): Pose => {
  const p = t * rate * 6.283;
  const s = Math.sin(p);
  const lift = (x: number) => -Math.max(0, x) * amp * 1.5;
  return {
    legF: [s * amp, lift(Math.cos(p))],
    legB: [-s * amp, lift(-Math.cos(p))],
    armF: [-s * amp * 0.9, 22],
    armB: [s * amp * 0.9, 22],
    bob: -Math.abs(Math.cos(p)) * 13,
    lean: 4,
    head: Math.sin(p * 2) * 2,
  };
};

export const Char: React.FC<{
  look: Look;
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  t: number;
  seed?: number;
  pose?: Pose;
  face?: Face;
  back?: boolean;
  bust?: boolean;
  shadow?: boolean;
  inHandF?: React.ReactNode;
  inHandB?: React.ReactNode;
}> = ({ look: L, x, y, s = 1, flip, t, seed = 0, pose = {}, face = {}, back, bust, shadow = true, inHandF, inHandB }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const br = Math.sin(t * 3.2 + seed) * 3.4;
  const bob = (pose.bob ?? 0) + br * 0.5;
  const armF = pose.armF ?? ([8 + wob(t, 0.35, seed) * 5, 14] as Arm);
  const armB = pose.armB ?? ([-10 + wob(t, 0.33, seed + 2) * 5, 14] as Arm);
  const legF = pose.legF ?? ([5, 0] as Arm);
  const legB = pose.legB ?? ([-5, 0] as Arm);
  const sleeve = L.sleeve ?? L.shirt;
  const shoe = L.shoe ?? "#2a2230";

  const LF = limb([20, -160], legF, 72, 74);
  const LB = limb([-20, -160], legB, 72, 74);
  const AF = limb([46, -296], armF, 68, 66);
  const AB = limb([-46, -296], armB, 68, 66);

  const blinkP = (t + seed * 1.37) % 2.9;
  const eye = Math.max(0.08, (face.eye ?? 1) * (blinkP < 0.12 ? 0.08 : 1));
  const [lx, ly] = face.look ?? [0.35, 0];
  const brow = face.brow ?? 0;
  const mouth = face.mouth ?? "flat";
  const talk = mouth === "talk" ? 7 + Math.abs(Math.sin(t * 17) + Math.sin(t * 11.3)) * 9 : 0;

  const foot = (e: number[], c: string) => (
    <path d={`M${e[0] - 20} ${e[1] - 12}q34 -14 54 8q8 16 -8 17h-46q-14 -2 0 -25z`} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  );
  const hand = (e: number[]) => (
    <g>
      <circle cx={e[0]} cy={e[1]} r={20} fill={L.skin} stroke={INK} strokeWidth={8} />
      <path d={`M${e[0] - 9} ${e[1] + 5}q8 8 17 2`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
    </g>
  );
  const legCol = L.shorts ? L.skin : L.pants;
  const f = lx * 13; // desplazamiento 3/4 del rostro
  const hair = L.hairColor ?? "#221722";

  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <defs>
        <radialGradient id={`h${id}`} cx="38%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.34} />
          <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#2a0f3a" stopOpacity={0.42} />
        </radialGradient>
        <linearGradient id={`b${id}`} x1="0" x2="1" y1="0" y2="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity={0.2} />
          <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#1c0b30" stopOpacity={0.42} />
        </linearGradient>
        <clipPath id={`t${id}`}>
          <path d="M-58 -300Q-64 -318 -34 -322H34Q64 -318 58 -300L52 -160Q0 -142 -52 -160Z" />
        </clipPath>
      </defs>
      {shadow && !bust ? <ellipse cx={0} cy={2} rx={96} ry={18} fill="#0a0518" opacity={0.38} /> : null}
      <g transform={`translate(0 ${bob}) rotate(${pose.lean ?? 0} 0 -160)`}>
        <Limb d={AB.d} w={27} c={sleeve} dark />
        {hand(AB.end)}
        {inHandB ? <g transform={`translate(${AB.end[0]} ${AB.end[1]})`}>{inHandB}</g> : null}
        {bust ? null : (
          <g transform={`rotate(${-(pose.lean ?? 0)} 0 -160)`}>
            <Limb d={LB.d} w={31} c={legCol} dark />
            {foot(LB.end, shoe)}
            <Limb d={LF.d} w={31} c={legCol} />
            {foot(LF.end, shoe)}
            {L.shorts ? <path d="M-54 -176H54L50 -96H8L0 -128L-8 -96H-50Z" fill={L.pants} stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : null}
          </g>
        )}
        {L.skirt ? (
          <path d={`M-50 -190H50Q${76 + wob(t, 0.8, seed) * 5} -110 ${72 + wob(t, 0.8, seed) * 7} -62Q0 -44 ${-72 + wob(t, 0.8, seed) * 7} -62Q-74 -110 -50 -190Z`} fill={L.skirt} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        ) : null}
        {/* torso */}
        <g>
          <path d="M-58 -300Q-64 -318 -34 -322H34Q64 -318 58 -300L52 -160Q0 -142 -52 -160Z" fill={L.shirt} />
          <g clipPath={`url(#t${id})`}>
            {L.stripes ? [0, 1, 2].map((i) => <path key={i} d={`M-70 ${-278 + i * 44}q70 16 140 0v18q-70 16 -140 0z`} fill={L.stripes} />) : null}
            {L.sleeve ? <><path d="M-70 -330H-22L-34 -140H-70Z" fill={L.sleeve} /><path d="M70 -330H26L38 -140H70Z" fill={L.sleeve} /></> : null}
            {L.suit && !back ? (
              <g>
                <path d="M-24 -326H34L6 -226Z" fill="#f6f2ea" />
                <path d="M-2 -316h14l6 60l-13 22l-12 -22z" fill="#b8344a" stroke={INK} strokeWidth={4} />
                <path d="M-28 -326L6 -222L38 -326" fill="none" stroke={INK} strokeWidth={7} />
              </g>
            ) : null}
            {L.vest ? (
              <g>
                <path d="M-46 -300H46V-184H-46Z" fill="#2b3329" stroke={INK} strokeWidth={7} />
                {[-34, 0, 34].map((q) => <rect key={q} x={q - 14} y={-232} width={28} height={36} rx={5} fill="#3d4739" stroke={INK} strokeWidth={5} />)}
              </g>
            ) : null}
            <rect x={-80} y={-340} width={160} height={200} fill={`url(#b${id})`} />
          </g>
          <path d="M-58 -300Q-64 -318 -34 -322H34Q64 -318 58 -300L52 -160Q0 -142 -52 -160Z" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {L.apron && !back ? (
            <g>
              <path d="M-30 -282H34L44 -176Q52 -120 46 -84Q4 -74 -44 -84Q-50 -120 -40 -176Z" fill={L.apron} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <path d="M-24 -156H30V-124Q3 -112 -24 -124Z" fill="#f0d9b0" stroke={INK} strokeWidth={5} />
              <path d="M3 -262c-12 -16 -28 4 0 20c28 -16 12 -36 0 -20z" fill="#e2574c" />
            </g>
          ) : null}
        </g>
        {/* cabeza */}
        <g transform={`rotate(${(pose.head ?? 0) - (pose.lean ?? 0) * 0.5 + wob(t, 0.3, seed + 5) * 1.6} 0 -326) translate(0 ${br * 0.5})`}>
          <rect x={-17} y={-344} width={34} height={36} fill={L.skin} stroke={INK} strokeWidth={8} />
          {L.hair === "long" ? <path d={`M-84 -420Q-92 -508 0 -510Q92 -508 84 -420Q${92 + wob(t, 0.7, seed) * 5} -340 62 -308Q0 -334 -62 -308Q${-92 + wob(t, 0.7, seed) * 5} -340 -84 -420Z`} fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
          {L.hair === "bun" ? <circle cx={-46} cy={-508} r={33} fill={hair} stroke={INK} strokeWidth={9} /> : null}
          <ellipse cx={-76 + f * 0.4} cy={-404} rx={15} ry={19} fill={L.skin} stroke={INK} strokeWidth={8} />
          <path d="M-76 -426Q-74 -490 2 -490Q78 -490 78 -424Q80 -366 48 -344Q6 -322 -40 -342Q-76 -362 -76 -426Z" fill={L.skin} />
          <path d="M-76 -426Q-74 -490 2 -490Q78 -490 78 -424Q80 -366 48 -344Q6 -322 -40 -342Q-76 -362 -76 -426Z" fill={`url(#h${id})`} stroke={INK} strokeWidth={9} />
          {L.beard && !back ? <path d="M-76 -424Q-60 -392 -30 -390Q6 -400 42 -390Q68 -392 78 -424Q82 -366 50 -342Q6 -318 -42 -340Q-76 -362 -76 -424Z" fill={hair} opacity={0.93} /> : null}
          {back ? (
            <path d="M-78 -410Q-86 -498 2 -498Q88 -498 80 -410Q40 -352 -40 -356Q-70 -372 -78 -410Z" fill={hair} stroke={INK} strokeWidth={9} />
          ) : (
            <g transform={`translate(${f} ${ly * 8})`}>
              <ellipse cx={-34} cy={-370} rx={13} ry={7} fill="#e0573f" opacity={L.beard ? 0 : 0.3} />
              <ellipse cx={48} cy={-370} rx={11} ry={7} fill="#e0573f" opacity={L.beard ? 0 : 0.3} />
              {[-26, 34].map((ex, i) => (
                <g key={i} transform={`translate(${ex} -414)`}>
                  <ellipse rx={18} ry={22 * eye} fill="#fff" stroke={INK} strokeWidth={6} />
                  {eye > 0.2 ? (
                    <g>
                      <circle cx={lx * 7} cy={ly * 7} r={Math.min(9.5, 20 * eye)} fill={INK} />
                      <circle cx={lx * 7 + 3} cy={ly * 7 - 4} r={3.2} fill="#fff" />
                    </g>
                  ) : null}
                  <path d={i === 0 ? `M-22 ${-32 - brow * 5}L18 ${-32 + brow * 11}` : `M-18 ${-32 + brow * 11}L22 ${-32 - brow * 5}`} stroke={L.hair === "bun" ? "#8d8596" : hair} strokeWidth={11} strokeLinecap="round" />
                </g>
              ))}
              {L.glasses ? (
                <g fill="#bfe6ff" fillOpacity={0.25} stroke={INK} strokeWidth={7}>
                  <circle cx={-27} cy={-412} r={27} />
                  <circle cx={35} cy={-412} r={27} />
                  <path d="M0 -414h8M-54 -416l-16 -5" />
                </g>
              ) : null}
              <path d="M4 -400q14 12 0 17" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              {mouth === "smile" ? <path d="M-22 -370Q6 -334 34 -370Q6 -362 -22 -370Z" fill="#8c2433" stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : null}
              {mouth === "sad" ? <path d="M-16 -352Q6 -374 28 -352" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /> : null}
              {mouth === "flat" ? <path d="M-12 -360Q8 -357 26 -361" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /> : null}
              {mouth === "o" ? <ellipse cx={6} cy={-357} rx={11} ry={14} fill="#6d1c2c" stroke={INK} strokeWidth={6} /> : null}
              {mouth === "talk" ? <ellipse cx={6} cy={-359} rx={17} ry={talk} fill="#6d1c2c" stroke={INK} strokeWidth={6} /> : null}
              {mouth === "grit" ? <g><rect x={-20} y={-370} width={50} height={20} rx={8} fill="#fff" stroke={INK} strokeWidth={6} /><path d="M-6 -370v20M6 -370v20M18 -370v20" stroke={INK} strokeWidth={4} /></g> : null}
              {L.scar ? <path d="M50 -396l-14 30M52 -378l-14 -6" stroke="#8a3d33" strokeWidth={5} strokeLinecap="round" /> : null}
              {L.tattoo ? <path d="M-50 -386l10 8l10 -8M-46 -374h14" stroke="#2c3a5a" strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
              {face.tear ? <path d={`M-30 ${-388 + ((t * 38) % 30)}q-9 15 0 19q9 -4 0 -19z`} fill="#8fd6ff" stroke={INK} strokeWidth={4} /> : null}
            </g>
          )}
          {/* peinados */}
          {!back && L.hair === "tuft" ? <path d={`M-80 -414Q-92 -484 -44 -500Q-34 -530 ${-6 + wob(t, 0.9, seed) * 6} -546Q-4 -522 14 -514Q34 -540 ${60 + wob(t, 0.9, seed) * 6} -536Q52 -514 58 -498Q90 -474 82 -430Q66 -462 40 -460Q24 -448 10 -462Q-14 -444 -30 -458Q-60 -454 -66 -410Z`} fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
          {!back && L.hair === "short" ? <path d="M-80 -412Q-90 -500 4 -504Q90 -500 82 -420Q70 -462 30 -456Q-20 -478 -64 -442Z" fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
          {!back && L.hair === "slick" ? <path d="M-80 -406Q-92 -496 -20 -512Q70 -522 84 -424Q72 -458 44 -470Q-8 -466 -50 -470Q-66 -446 -66 -404Z" fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
          {!back && L.hair === "long" ? <path d="M-80 -420Q-84 -504 2 -506Q88 -504 82 -424Q50 -444 16 -476Q-26 -440 -80 -420Z" fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
          {!back && L.hair === "bun" ? <path d="M-80 -416Q-86 -502 2 -504Q88 -502 82 -424Q50 -464 4 -466Q-52 -462 -80 -416Z" fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /> : null}
          {L.hair === "shaved" ? <path d="M-76 -424Q-76 -491 2 -491Q78 -491 78 -424Q60 -464 2 -466Q-54 -464 -76 -424Z" fill={hair} opacity={0.35} /> : null}
          {L.hair === "helmet" ? <g><path d="M-92 -424Q-96 -522 2 -524Q98 -522 94 -424Q0 -452 -92 -424Z" fill={hair} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><path d="M-60 -480q30 -26 62 -26" stroke="#fff" strokeOpacity={0.3} strokeWidth={9} fill="none" strokeLinecap="round" /></g> : null}
          {L.hair === "cap" ? <g><path d="M-82 -434Q-84 -518 2 -518Q86 -518 82 -434Q0 -452 -82 -434Z" fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M10 -442Q90 -456 128 -430Q90 -420 20 -428Z" fill={hair} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g> : null}
        </g>
        <Limb d={AF.d} w={27} c={sleeve} />
        {inHandF ? <g transform={`translate(${AF.end[0]} ${AF.end[1]})`}>{inHandF}</g> : null}
        {hand(AF.end)}
      </g>
    </g>
  );
};
