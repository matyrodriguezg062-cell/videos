import React from "react";
import { useCurrentFrame } from "remotion";
import { INK } from "../lib/colors";
import { wob } from "../lib/anim";

export type Expression = "neutral" | "happy" | "scared" | "sad" | "surprised" | "worried" | "angry" | "determined";

export type CharacterLook = {
  skin: string;
  shirt: string;
  shirtDark: string;
  pants: string;
  shoes: string;
  hair: "bun" | "curly" | "short" | "bald";
  hairColor: string;
  accent?: string; // ribbon / cap / tie
  collar?: string;
  tie?: string;
  jacket?: string;
  cap?: boolean;
  beard?: boolean;
};

export const ANA: CharacterLook = {
  skin: "#c98d5e",
  shirt: "#2f6fdb",
  shirtDark: "#1f4fa8",
  pants: "#3a3550",
  shoes: "#2a1d18",
  hair: "bun",
  hairColor: "#221613",
  accent: "#ffffff",
  collar: "#ffffff",
};

export const JEAN: CharacterLook = {
  skin: "#7b4a2d",
  shirt: "#e0533d",
  shirtDark: "#b23a28",
  pants: "#2c4d8a",
  shoes: "#f2efe6",
  hair: "curly",
  hairColor: "#140d0b",
  accent: "#1d3f91",
  cap: false,
};

export const PRESIDENT: CharacterLook = {
  skin: "#d9a477",
  shirt: "#f4f1ea",
  shirtDark: "#cfcabd",
  pants: "#1e2233",
  shoes: "#0f0f14",
  hair: "short",
  hairColor: "#1a1210",
  jacket: "#262b40",
  tie: "#2f6fdb",
  beard: true,
};

export const NEIGHBOR: CharacterLook = {
  skin: "#b77a4e",
  shirt: "#f0b43c",
  shirtDark: "#c98d22",
  pants: "#4a4a5a",
  shoes: "#231a16",
  hair: "short",
  hairColor: "#1c1310",
};

type Props = {
  look: CharacterLook;
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  expression?: Expression;
  mouth?: number; // 0..1 talk amount
  armL?: number; // degrees, 0 = hanging down, positive = raised outward
  armR?: number;
  elbowL?: number;
  elbowR?: number;
  headTilt?: number;
  lookX?: number; // -1..1
  lookY?: number;
  bodyLean?: number;
  walk?: number; // walk cycle phase (frames); undefined = standing
  seed?: number;
  shadow?: boolean;
  carry?: React.ReactNode; // drawn in right hand
};

const SW = 7;

const Arm: React.FC<{
  side: 1 | -1;
  angle: number;
  elbow: number;
  look: CharacterLook;
  children?: React.ReactNode;
}> = ({ side, angle, elbow, look, children }) => {
  const sleeve = look.jacket ?? look.shirt;
  return (
    <g transform={`translate(${side * 78} -448) rotate(${-side * angle})`}>
      {/* upper arm */}
      <rect x={-21} y={-10} width={42} height={112} rx={21} fill={sleeve} stroke={INK} strokeWidth={SW} />
      <g transform={`translate(0 96) rotate(${-side * elbow})`}>
        <rect x={-18} y={-12} width={36} height={98} rx={18} fill={look.jacket ? look.jacket : look.skin} stroke={INK} strokeWidth={SW} />
        {look.jacket && <rect x={-18} y={64} width={36} height={18} rx={6} fill={look.shirt} stroke={INK} strokeWidth={5} />}
        <circle cx={0} cy={96} r={24} fill={look.skin} stroke={INK} strokeWidth={SW} />
        <g transform="translate(0 100)">{children}</g>
      </g>
    </g>
  );
};

const Eye: React.FC<{ cx: number; exp: Expression; lx: number; ly: number; blink: number }> = ({ cx, exp, lx, ly, blink }) => {
  const big = exp === "scared" || exp === "surprised";
  const rx = big ? 24 : 21;
  const ry = (big ? 31 : 27) * (1 - blink * 0.92);
  const pr = exp === "scared" ? 9 : exp === "surprised" ? 11 : 13;
  return (
    <g>
      <ellipse cx={cx} cy={-8} rx={rx} ry={Math.max(ry, 2)} fill="#fff" stroke={INK} strokeWidth={5} />
      {blink < 0.6 && (
        <>
          <circle cx={cx + lx * 8} cy={-6 + ly * 8} r={pr} fill={INK} />
          <circle cx={cx + lx * 8 + 5} cy={-11 + ly * 8} r={4} fill="#fff" />
        </>
      )}
      {exp === "happy" && <path d={`M${cx - 24} 12 Q${cx} -2 ${cx + 24} 12 L${cx + 24} 30 L${cx - 24} 30Z`} fill="currentColor" />}
    </g>
  );
};

export const Character: React.FC<Props> = ({
  look,
  x,
  y,
  scale = 1,
  flip = false,
  expression = "neutral",
  mouth = 0,
  armL = 6,
  armR = 6,
  elbowL = -8,
  elbowR = -8,
  headTilt = 0,
  lookX = 0,
  lookY = 0,
  bodyLean = 0,
  walk,
  seed = 0,
  shadow = true,
  carry,
}) => {
  const f = useCurrentFrame();
  const breath = Math.sin((f + seed * 13) * 0.11) * 4;
  const idleHead = wob(f, 1, 2.2, seed);
  // blink every ~3.3s, offset by seed
  const bp = (f + seed * 37) % 100;
  const blink = bp < 3 ? bp / 3 : bp < 6 ? (6 - bp) / 3 : 0;

  const walking = walk !== undefined;
  const ph = walking ? walk * 0.42 : 0;
  const legSwing = walking ? Math.sin(ph) * 22 : 0;
  const bounce = walking ? Math.abs(Math.cos(ph)) * -10 : 0;
  const aL = walking ? armL + Math.sin(ph) * 18 : armL;
  const aR = walking ? armR - Math.sin(ph) * 18 : armR;

  const exp = expression;
  // brows
  const browY = exp === "scared" || exp === "surprised" ? -58 : exp === "angry" || exp === "determined" ? -40 : -48;
  const browInner = exp === "sad" || exp === "worried" || exp === "scared" ? -10 : exp === "angry" || exp === "determined" ? 9 : 0;

  // mouth path
  const m = Math.min(1, Math.max(0, mouth));
  let mouthEl: React.ReactNode;
  if (m > 0.05 || exp === "surprised" || exp === "scared") {
    const h = exp === "surprised" ? 26 : exp === "scared" ? 14 + m * 14 : 6 + m * 22;
    const w = exp === "surprised" ? 18 : 26;
    mouthEl = (
      <g>
        <ellipse cx={0} cy={48} rx={w} ry={h / 2 + 2} fill="#5a1f24" stroke={INK} strokeWidth={5} />
        {h > 12 && <ellipse cx={0} cy={48 + h / 4} rx={w * 0.55} ry={h / 5} fill="#e66b6b" />}
      </g>
    );
  } else if (exp === "happy") {
    mouthEl = <path d="M-30 38 Q0 72 30 38 Q0 50 -30 38Z" fill="#5a1f24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  } else if (exp === "sad" || exp === "worried") {
    mouthEl = <path d={exp === "sad" ? "M-24 58 Q0 36 24 58" : "M-22 52 Q-8 44 0 50 Q10 56 22 48"} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  } else if (exp === "angry" || exp === "determined") {
    mouthEl = <path d="M-22 50 L22 50" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  } else {
    mouthEl = <path d="M-20 46 Q0 58 20 46" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  }

  const hair = () => {
    switch (look.hair) {
      case "bun":
        return {
          back: (
            <g>
              <circle cx={0} cy={-112} r={42} fill={look.hairColor} stroke={INK} strokeWidth={SW} />
              <path d="M-36 -92 Q0 -70 36 -92" fill="none" stroke={look.accent} strokeWidth={12} strokeLinecap="round" />
            </g>
          ),
          front: (
            <path
              d="M-96 -6 Q-104 -96 -20 -102 Q60 -110 96 -40 Q100 -18 94 0 Q70 -58 10 -66 Q-50 -66 -82 -30 Z"
              fill={look.hairColor}
              stroke={INK}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
          ),
        };
      case "curly":
        return {
          back: null,
          front: (
            <g>
              {[-78, -52, -24, 4, 32, 60, 82].map((cx, i) => (
                <circle key={i} cx={cx} cy={-62 - Math.cos((cx / 90) * 1.4) * 22} r={30} fill={look.hairColor} stroke={INK} strokeWidth={SW} />
              ))}
              <path d="M-96 -40 Q0 -96 96 -40 L96 -30 Q0 -70 -96 -30Z" fill={look.hairColor} />
            </g>
          ),
        };
      case "short":
        return {
          back: null,
          front: (
            <path
              d="M-94 -10 Q-100 -98 0 -104 Q100 -98 94 -10 Q88 -52 40 -62 Q0 -50 -50 -62 Q-88 -52 -94 -10Z"
              fill={look.hairColor}
              stroke={INK}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
          ),
        };
      default:
        return { back: null, front: null };
    }
  };
  const H = hair();
  const torsoFill = look.jacket ?? look.shirt;

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {shadow && <ellipse cx={0} cy={6} rx={120} ry={22} fill="#000" opacity={0.25} />}
      <g transform={`translate(0 ${bounce}) rotate(${bodyLean} 0 -250)`}>
        {/* legs */}
        <g transform={`rotate(${legSwing} -28 -250)`}>
          <rect x={-52} y={-262} width={46} height={258} rx={22} fill={look.pants} stroke={INK} strokeWidth={SW} />
          <ellipse cx={-36} cy={-6} rx={40} ry={18} fill={look.shoes} stroke={INK} strokeWidth={SW} />
        </g>
        <g transform={`rotate(${-legSwing} 28 -250)`}>
          <rect x={6} y={-262} width={46} height={258} rx={22} fill={look.pants} stroke={INK} strokeWidth={SW} />
          <ellipse cx={36} cy={-6} rx={40} ry={18} fill={look.shoes} stroke={INK} strokeWidth={SW} />
        </g>
        <g transform={`translate(0 ${breath * 0.5})`}>
          {/* back arm */}
          <Arm side={-1} angle={aL} elbow={elbowL} look={look} />
          {/* torso */}
          <path
            d="M-92 -452 Q-100 -470 -60 -478 L60 -478 Q100 -470 92 -452 L82 -262 Q0 -246 -82 -262 Z"
            fill={torsoFill}
            stroke={INK}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          {/* cel shading */}
          <path d="M40 -470 L60 -478 Q100 -470 92 -452 L82 -262 Q60 -258 40 -256Z" fill="#000" opacity={0.16} />
          {look.jacket && (
            <>
              <path d="M-34 -478 L0 -360 L34 -478Z" fill={look.shirt} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {look.tie && <path d="M-10 -462 L10 -462 L16 -380 L0 -360 L-16 -380Z" fill={look.tie} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
            </>
          )}
          {look.collar && <path d="M-40 -478 L0 -440 L40 -478 L22 -478 L0 -458 L-22 -478Z" fill={look.collar} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
          {/* neck */}
          <rect x={-24} y={-508} width={48} height={38} rx={10} fill={look.skin} stroke={INK} strokeWidth={SW} />
          {/* head */}
          <g transform={`translate(0 -590) rotate(${headTilt + idleHead})`}>
            {H.back}
            <ellipse cx={-96} cy={6} rx={18} ry={24} fill={look.skin} stroke={INK} strokeWidth={SW} />
            <ellipse cx={96} cy={6} rx={18} ry={24} fill={look.skin} stroke={INK} strokeWidth={SW} />
            <ellipse cx={0} cy={0} rx={98} ry={104} fill={look.skin} stroke={INK} strokeWidth={SW} />
            {/* face shading */}
            <path d="M40 -92 Q100 -60 96 10 Q90 80 20 102 Q80 40 40 -92Z" fill="#000" opacity={0.12} />
            {look.beard && <path d="M-80 30 Q-70 100 0 106 Q70 100 80 30 Q60 70 0 74 Q-60 70 -80 30Z" fill={look.hairColor} stroke={INK} strokeWidth={5} opacity={0.95} />}
            {H.front}
            {/* cheeks */}
            <ellipse cx={-56} cy={30} rx={16} ry={9} fill="#ff7a7a" opacity={exp === "happy" ? 0.55 : 0.28} />
            <ellipse cx={56} cy={30} rx={16} ry={9} fill="#ff7a7a" opacity={exp === "happy" ? 0.55 : 0.28} />
            <g color={look.skin}>
              <Eye cx={-36} exp={exp} lx={lookX} ly={lookY} blink={blink} />
              <Eye cx={36} exp={exp} lx={lookX} ly={lookY} blink={blink} />
            </g>
            {/* brows */}
            <path d={`M-58 ${browY - browInner * -0.0} L-16 ${browY + browInner}`} stroke={look.hairColor === "#140d0b" ? "#0c0807" : INK} strokeWidth={9} strokeLinecap="round" />
            <path d={`M58 ${browY} L16 ${browY + browInner}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
            {/* nose */}
            <path d="M-4 12 Q8 22 -2 28" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
            {mouthEl}
            {exp === "scared" && (
              <path d="M86 -60 Q96 -40 86 -30 Q78 -40 86 -60Z" fill="#9fdcff" stroke={INK} strokeWidth={4} />
            )}
          </g>
          {/* front arm */}
          <Arm side={1} angle={aR} elbow={elbowR} look={look}>
            {carry}
          </Arm>
        </g>
      </g>
    </g>
  );
};
