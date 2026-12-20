import React from "react";
import { INK, SKIN, SKIN_SHADE, STROKE } from "./palette";

export type Expr =
  | "neutral"
  | "happy"
  | "angry"
  | "shock"
  | "worried"
  | "smug"
  | "think"
  | "sad";

export type LeoProps = {
  frame: number;
  expr?: Expr;
  /** 0..1 mouth opening (shouting / talking). */
  mouth?: number;
  /** arm angles in degrees; 0 = hanging down, positive = raised outward */
  armL?: number;
  armR?: number;
  elbowL?: number;
  elbowR?: number;
  /** items held in hands (drawn upright at the hand, origin = palm) */
  holdL?: React.ReactNode;
  holdR?: React.ReactNode;
  headTilt?: number;
  /** pupil offset -1..1 */
  lookX?: number;
  lookY?: number;
  sweat?: number;
  blush?: number;
  /** idle breathing bob */
  idle?: boolean;
  /** unique id prefix for gradients */
  id?: string;
};

const SHOULDER_L = { x: -100, y: -418 };
const SHOULDER_R = { x: 100, y: -418 };
const UPPER = 112;
const FORE = 96;

const Arm: React.FC<{
  side: "L" | "R";
  angle: number;
  elbow: number;
  hold?: React.ReactNode;
  gid: string;
}> = ({ side, angle, elbow, hold, gid }) => {
  const s = side === "L" ? 1 : -1;
  const sh = side === "L" ? SHOULDER_L : SHOULDER_R;
  const a = angle * s;
  const e = elbow * s;
  return (
    <g transform={`translate(${sh.x} ${sh.y}) rotate(${a})`}>
      {/* upper sleeve */}
      <rect
        x={-27}
        y={-14}
        width={54}
        height={UPPER + 26}
        rx={27}
        fill={`url(#${gid}-hood)`}
        stroke={INK}
        strokeWidth={STROKE}
      />
      <g transform={`translate(0 ${UPPER}) rotate(${e})`}>
        <rect
          x={-25}
          y={-16}
          width={50}
          height={FORE + 10}
          rx={25}
          fill={`url(#${gid}-hood)`}
          stroke={INK}
          strokeWidth={STROKE}
        />
        {/* cuff */}
        <rect
          x={-24}
          y={FORE - 18}
          width={48}
          height={20}
          rx={8}
          fill="#2e8a5a"
          stroke={INK}
          strokeWidth={STROKE - 2}
        />
        {/* hand + item, counter-rotated so items stay upright */}
        <g transform={`translate(0 ${FORE + 14}) rotate(${-(a + e)})`}>
          {hold}
          <circle r={25} fill={SKIN} stroke={INK} strokeWidth={STROKE} />
          <path
            d={`M ${-12 * s} -8 q ${-10 * s} 6 ${-6 * s} 16`}
            stroke={INK}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </g>
    </g>
  );
};

const Brows: React.FC<{ expr: Expr; lift: number }> = ({ expr, lift }) => {
  const y = -640 - lift;
  const shapes: Record<Expr, [string, string]> = {
    neutral: [`M-80 ${y} q 28 -12 56 0`, `M24 ${y} q 28 -12 56 0`],
    happy: [`M-80 ${y - 4} q 28 -18 56 0`, `M24 ${y - 4} q 28 -18 56 0`],
    angry: [`M-84 ${y - 14} L -22 ${y + 10}`, `M22 ${y + 10} L 84 ${y - 14}`],
    shock: [`M-82 ${y - 16} q 30 -24 60 0`, `M22 ${y - 16} q 30 -24 60 0`],
    worried: [`M-82 ${y + 4} L -24 ${y - 14}`, `M24 ${y - 14} L 82 ${y + 4}`],
    smug: [`M-80 ${y + 4} q 28 -6 56 2`, `M24 ${y - 14} q 28 -18 56 -2`],
    think: [`M-80 ${y} q 28 -8 56 4`, `M24 ${y - 12} q 28 -16 56 0`],
    sad: [`M-82 ${y + 2} L -24 ${y - 12}`, `M24 ${y - 12} L 82 ${y + 2}`],
  };
  const [l, r] = shapes[expr];
  return (
    <g stroke={INK} strokeWidth={11} strokeLinecap="round" fill="none">
      <path d={l} />
      <path d={r} />
    </g>
  );
};

const Mouth: React.FC<{ expr: Expr; open: number }> = ({ expr, open }) => {
  const cy = -506;
  if (open > 0.04 || expr === "shock") {
    const o = Math.max(open, expr === "shock" ? 0.55 : 0);
    const w = expr === "shock" ? 22 + o * 8 : 30 + o * 18;
    const h = 8 + o * 44;
    return (
      <g>
        <ellipse
          cx={0}
          cy={cy + h * 0.35}
          rx={w}
          ry={h}
          fill="#5a1a1f"
          stroke={INK}
          strokeWidth={STROKE}
        />
        {o > 0.3 && expr !== "shock" ? (
          <path
            d={`M ${-w + 8} ${cy + h * 0.35 - h + 8} h ${2 * w - 16} v 10 h ${-(2 * w - 16)} z`}
            fill="#fff"
          />
        ) : null}
        <ellipse cx={0} cy={cy + h * 0.35 + h * 0.55} rx={w * 0.55} ry={h * 0.3} fill="#e86a6a" />
      </g>
    );
  }
  const closed: Record<Expr, React.ReactNode> = {
    neutral: <path d={`M-26 ${cy} q 26 10 52 0`} />,
    happy: (
      <path
        d={`M-40 ${cy - 8} q 40 52 80 0 z`}
        fill="#5a1a1f"
        strokeLinejoin="round"
      />
    ),
    angry: <path d={`M-30 ${cy + 6} q 30 -16 60 0`} />,
    shock: null,
    worried: <path d={`M-30 ${cy + 4} q 10 -10 20 0 t 20 0 t 20 0`} />,
    smug: <path d={`M-28 ${cy + 4} q 34 8 56 -14`} />,
    think: <path d={`M-18 ${cy + 2} h 30`} />,
    sad: <path d={`M-30 ${cy + 10} q 30 -22 60 0`} />,
  };
  return (
    <g stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none">
      {closed[expr]}
    </g>
  );
};

/**
 * Leo — the protagonist. Big head, red beanie with pom-pom, round glasses,
 * green hoodie with a fist pin, blue jeans, white sneakers with a coral stripe.
 * Origin is between his feet; full height ≈ 790 units.
 */
export const Leo: React.FC<LeoProps> = ({
  frame,
  expr = "neutral",
  mouth = 0,
  armL = 8,
  armR = 8,
  elbowL = 6,
  elbowR = 6,
  holdL,
  holdR,
  headTilt = 0,
  lookX = 0,
  lookY = 0,
  sweat = 0,
  blush = 0,
  idle = true,
  id = "leo",
}) => {
  const breathe = idle ? Math.sin(frame / 14) : 0;
  const blinkPhase = (frame + 17) % 97;
  const blink = blinkPhase < 4 ? [1, 0.15, 0.1, 0.6][blinkPhase] : 1;
  const browLift =
    (expr === "shock" ? 10 : 0) + (mouth > 0.4 ? 6 : 0) + breathe * 1.5;
  const px = lookX * 9;
  const py = lookY * 8;

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-hood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5fd08f" />
          <stop offset="1" stopColor="#2f9a63" />
        </linearGradient>
        <linearGradient id={`${id}-jeans`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3d5f9c" />
          <stop offset="1" stopColor="#2a4374" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#e3a77a" />
          <stop offset="0.7" stopColor={SKIN} />
          <stop offset="1" stopColor={SKIN_SHADE} />
        </radialGradient>
        <linearGradient id={`${id}-hat`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6a5c" />
          <stop offset="1" stopColor="#c9312c" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx={0} cy={4} rx={150} ry={24} fill="#000" opacity={0.22} />

      {/* legs */}
      <g stroke={INK} strokeWidth={STROKE} strokeLinejoin="round">
        <path d="M-76 -262 L-66 -46 L-12 -46 L-8 -262 Z" fill={`url(#${id}-jeans)`} />
        <path d="M8 -262 L12 -46 L66 -46 L76 -262 Z" fill={`url(#${id}-jeans)`} />
        {/* sneakers */}
        <path d="M-98 -6 Q-104 -54 -66 -58 L-14 -58 Q-6 -30 -10 -6 Z" fill="#f6f6f2" />
        <path d="M10 -6 Q6 -30 14 -58 L66 -58 Q104 -54 98 -6 Z" fill="#f6f6f2" />
        <path d="M-100 -6 h 92" strokeWidth={STROKE + 4} />
        <path d="M8 -6 h 92" strokeWidth={STROKE + 4} />
      </g>
      <path d="M-80 -30 q 30 -16 56 -10" stroke="#ff6b5b" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M80 -30 q -30 -16 -56 -10" stroke="#ff6b5b" strokeWidth={9} fill="none" strokeLinecap="round" />

      <g transform={`translate(0 ${breathe * 2})`}>
        {/* torso / hoodie */}
        <path
          d="M-112 -432 Q-132 -320 -108 -238 Q0 -222 108 -238 Q132 -320 112 -432 Q0 -470 -112 -432 Z"
          fill={`url(#${id}-hood)`}
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {/* kangaroo pocket */}
        <path
          d="M-62 -316 L62 -316 L80 -258 L-80 -258 Z"
          fill="#2e8a5a"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* hood collar */}
        <path
          d="M-70 -448 Q0 -398 70 -448 Q40 -470 0 -470 Q-40 -470 -70 -448 Z"
          fill="#2e8a5a"
          stroke={INK}
          strokeWidth={STROKE}
        />
        {/* drawstrings */}
        <path d="M-22 -430 v 64" stroke="#f2efe6" strokeWidth={6} strokeLinecap="round" />
        <path d="M22 -430 v 58" stroke="#f2efe6" strokeWidth={6} strokeLinecap="round" />
        {/* fist pin */}
        <g transform="translate(66 -372)">
          <circle r={20} fill="#ffd23f" stroke={INK} strokeWidth={5} />
          <rect x={-8} y={-9} width={16} height={14} rx={4} fill={INK} />
          <rect x={-4} y={4} width={8} height={9} fill={INK} />
        </g>
        {/* highlight */}
        <path d="M-92 -410 Q-104 -340 -90 -280" stroke="#9ef0bf" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />

        {/* head */}
        <g transform={`rotate(${headTilt} 0 -460)`}>
          {/* neck */}
          <rect x={-26} y={-484} width={52} height={40} fill={SKIN_SHADE} stroke={INK} strokeWidth={STROKE} />
          {/* ears */}
          <circle cx={-120} cy={-580} r={24} fill={SKIN} stroke={INK} strokeWidth={STROKE} />
          <circle cx={120} cy={-580} r={24} fill={SKIN} stroke={INK} strokeWidth={STROKE} />
          {/* hair tufts behind */}
          <g fill="#2a1b14" stroke={INK} strokeWidth={STROKE}>
            <circle cx={-110} cy={-646} r={30} />
            <circle cx={110} cy={-646} r={30} />
            <circle cx={-80} cy={-680} r={26} />
            <circle cx={80} cy={-680} r={26} />
          </g>
          {/* face */}
          <ellipse cx={0} cy={-585} rx={120} ry={128} fill={`url(#${id}-face)`} stroke={INK} strokeWidth={STROKE} />
          {/* goatee */}
          <path d="M-16 -474 Q0 -456 16 -474 Q0 -480 -16 -474 Z" fill="#2a1b14" stroke={INK} strokeWidth={4} />
          {/* blush */}
          {blush > 0 ? (
            <g opacity={blush} fill="#ff7b7b">
              <ellipse cx={-78} cy={-532} rx={22} ry={12} />
              <ellipse cx={78} cy={-532} rx={22} ry={12} />
            </g>
          ) : null}
          {/* eyes */}
          <g transform={`translate(0 -590) scale(1 ${blink}) translate(0 590)`}>
            <circle cx={-48} cy={-590} r={25} fill="#fff" />
            <circle cx={48} cy={-590} r={25} fill="#fff" />
            <circle cx={-48 + px} cy={-588 + py} r={expr === "shock" ? 8 : 12} fill={INK} />
            <circle cx={48 + px} cy={-588 + py} r={expr === "shock" ? 8 : 12} fill={INK} />
            <circle cx={-44 + px} cy={-593 + py} r={4} fill="#fff" />
            <circle cx={52 + px} cy={-593 + py} r={4} fill="#fff" />
          </g>
          {/* glasses */}
          <g fill="rgba(200,230,255,0.18)" stroke={INK} strokeWidth={8}>
            <circle cx={-48} cy={-590} r={38} />
            <circle cx={48} cy={-590} r={38} />
          </g>
          <path d="M-10 -594 q 10 -8 20 0" stroke={INK} strokeWidth={7} fill="none" />
          <path d="M-60 -612 l 14 -10" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          <path d="M36 -612 l 14 -10" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          <Brows expr={expr} lift={browLift} />
          {/* nose */}
          <path d="M-6 -560 q 14 10 0 20" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <Mouth expr={expr} open={mouth} />
          {/* beanie */}
          <g transform="translate(0 -26)">
          <path
            d="M-124 -628 Q-122 -748 0 -752 Q122 -748 124 -628 Z"
            fill={`url(#${id}-hat)`}
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
          <rect x={-132} y={-664} width={264} height={46} rx={20} fill="#c9312c" stroke={INK} strokeWidth={STROKE} />
          <g stroke="#9e2622" strokeWidth={5}>
            {[-100, -70, -40, -10, 20, 50, 80, 108].map((x) => (
              <path key={x} d={`M${x} -656 v 30`} />
            ))}
          </g>
          <circle cx={0} cy={-756} r={26} fill="#fff4e8" stroke={INK} strokeWidth={STROKE} />
          <path d="M-90 -700 q 30 -36 80 -40" stroke="#ffb3aa" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
          </g>
          {/* sweat drop */}
          {sweat > 0 ? (
            <path
              d={`M118 ${-660 + sweat * 30} q 16 26 0 34 q -16 -8 0 -34 z`}
              fill="#7fd3ff"
              stroke={INK}
              strokeWidth={4}
              opacity={Math.min(1, sweat * 2)}
            />
          ) : null}
        </g>

        {/* arms on top of torso */}
        <Arm side="L" angle={armL} elbow={elbowL} hold={holdL} gid={id} />
        <Arm side="R" angle={armR} elbow={elbowR} hold={holdR} gid={id} />
      </g>
    </g>
  );
};
