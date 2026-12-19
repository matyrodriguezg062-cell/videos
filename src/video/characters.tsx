import React from "react";
import { useCurrentFrame } from "remotion";
import { C, INK, OUT, wob } from "./theme";

export type Mood =
  | "neutral"
  | "smile"
  | "worried"
  | "shocked"
  | "serious"
  | "think";
export type ArmPose = [number, number]; // [ángulo hombro, ángulo codo] en grados (0 = colgando)

/** Parpadeo automático y natural (intervalos irregulares). */
const useBlink = (seed = 0) => {
  const f = useCurrentFrame() + seed * 37;
  const cycle = f % 113;
  const cycle2 = (f + 51) % 167;
  const closed = cycle < 4 || cycle2 < 3;
  return closed ? 0.1 : 1;
};

/** Brazo de dos segmentos con contorno grueso. */
const Arm: React.FC<{
  x: number;
  y: number;
  pose: ArmPose;
  color: string;
  skin: string;
  len?: number;
  side: 1 | -1;
  children?: React.ReactNode;
}> = ({ x, y, pose, color, skin, len = 120, side, children }) => {
  const [a, e] = pose;
  const seg = (c: string, w: number) => (
    <line
      x1={0}
      y1={0}
      x2={0}
      y2={len}
      stroke={c}
      strokeWidth={w}
      strokeLinecap="round"
    />
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${a * side})`}>
      {seg(INK, 58)}
      {seg(color, 44)}
      <g transform={`translate(0 ${len}) rotate(${e * side})`}>
        {seg(INK, 52)}
        {seg(color, 38)}
        <circle
          cx={0}
          cy={len + 6}
          r={27}
          fill={skin}
          stroke={INK}
          strokeWidth={OUT}
        />
        {children ? (
          <g transform={`translate(0 ${len + 6})`}>{children}</g>
        ) : null}
      </g>
    </g>
  );
};

const Brows: React.FC<{ mood: Mood; y: number; spread?: number }> = ({
  mood,
  y,
  spread = 42,
}) => {
  // [inner y offset, outer y offset]
  const map: Record<Mood, [number, number]> = {
    neutral: [0, 0],
    smile: [-4, 2],
    worried: [-14, 6],
    shocked: [-22, -14],
    serious: [10, -4],
    think: [-12, 2],
  };
  const [inner, outer] = map[mood];
  const brow = (s: number) => (
    <path
      d={`M ${s * (spread + 26)} ${y + outer} Q ${s * (spread + 6)} ${y - 10 + (inner + outer) / 2} ${s * (spread - 18)} ${y + inner}`}
      stroke={INK}
      strokeWidth={10}
      fill="none"
      strokeLinecap="round"
    />
  );
  return (
    <g>
      {brow(-1)}
      {mood === "think" ? (
        <g transform={`translate(0 10)`}>{brow(1)}</g>
      ) : (
        brow(1)
      )}
    </g>
  );
};

const Eyes: React.FC<{
  look: number;
  blink: number;
  mood: Mood;
  spread?: number;
  y?: number;
  r?: number;
}> = ({ look, blink, mood, spread = 42, y = 0, r = 19 }) => {
  const big = mood === "shocked" ? 1.25 : 1;
  const eye = (s: number) => (
    <g transform={`translate(${s * spread} ${y}) scale(1 ${blink})`}>
      <ellipse
        rx={r * big}
        ry={r * 1.15 * big}
        fill="#fff"
        stroke={INK}
        strokeWidth={5}
      />
      <circle cx={look * 7} cy={2} r={r * 0.55} fill={INK} />
      <circle cx={look * 7 + 4} cy={-3} r={r * 0.2} fill="#fff" />
    </g>
  );
  return (
    <g>
      {eye(-1)}
      {eye(1)}
    </g>
  );
};

const Mouth: React.FC<{ talk: number; mood: Mood; y: number }> = ({
  talk,
  mood,
  y,
}) => {
  if (talk > 0.05 || mood === "shocked") {
    const h = mood === "shocked" ? Math.max(24, 10 + talk * 26) : 6 + talk * 28;
    const w = mood === "shocked" ? 22 : 30 - talk * 4;
    return (
      <g transform={`translate(0 ${y})`}>
        <ellipse rx={w} ry={h} fill="#5B1A22" stroke={INK} strokeWidth={6} />
        <ellipse cy={h * 0.45} rx={w * 0.6} ry={h * 0.35} fill="#E06A6A" />
      </g>
    );
  }
  const d: Record<Mood, string> = {
    neutral: "M -22 0 Q 0 8 22 0",
    smile: "M -30 -6 Q 0 26 30 -6",
    worried: "M -22 8 Q 0 -6 22 8",
    shocked: "",
    serious: "M -22 2 L 22 2",
    think: "M -20 4 Q 6 -2 22 -6",
  };
  return (
    <path
      d={d[mood]}
      transform={`translate(0 ${y})`}
      stroke={INK}
      strokeWidth={8}
      fill={mood === "smile" ? "#5B1A22" : "none"}
      strokeLinecap="round"
    />
  );
};

type ToonProps = {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  look?: number;
  talk?: number;
  mood?: Mood;
  armL?: ArmPose;
  armR?: ArmPose;
  bob?: number;
  rightHand?: React.ReactNode;
  leftHand?: React.ReactNode;
  seed?: number;
};

/** Torso, piernas y brazos genéricos. */
const Body: React.FC<{
  top: string;
  topShade: string;
  bottom: string;
  skin: string;
  armL: ArmPose;
  armR: ArmPose;
  leftHand?: React.ReactNode;
  rightHand?: React.ReactNode;
  children?: React.ReactNode;
}> = ({
  top,
  topShade,
  bottom,
  skin,
  armL,
  armR,
  leftHand,
  rightHand,
  children,
}) => (
  <g>
    {/* piernas */}
    <rect
      x={-92}
      y={-270}
      width={78}
      height={260}
      rx={30}
      fill={bottom}
      stroke={INK}
      strokeWidth={OUT}
    />
    <rect
      x={14}
      y={-270}
      width={78}
      height={260}
      rx={30}
      fill={bottom}
      stroke={INK}
      strokeWidth={OUT}
    />
    <path
      d="M -110 -10 Q -112 -44 -60 -44 L -10 -44 Q 6 -44 6 -10 Z"
      fill="#2B2530"
      stroke={INK}
      strokeWidth={OUT}
    />
    <path
      d="M 110 -10 Q 112 -44 60 -44 L 10 -44 Q -6 -44 -6 -10 Z"
      fill="#2B2530"
      stroke={INK}
      strokeWidth={OUT}
    />
    {/* brazo trasero */}
    <Arm x={-118} y={-520} pose={armL} color={top} skin={skin} side={1}>
      {leftHand}
    </Arm>
    {/* torso */}
    <path
      d="M -130 -540 Q -140 -580 -80 -590 L 80 -590 Q 140 -580 130 -540 L 118 -260 Q 0 -238 -118 -260 Z"
      fill={top}
      stroke={INK}
      strokeWidth={OUT}
    />
    <path
      d="M 40 -585 Q 120 -575 118 -520 L 108 -270 Q 70 -262 30 -258 Q 80 -420 40 -585 Z"
      fill={topShade}
      opacity={0.55}
    />
    {children}
    <Arm x={118} y={-520} pose={armR} color={top} skin={skin} side={-1}>
      {rightHand}
    </Arm>
  </g>
);

const Shadow: React.FC<{ w?: number }> = ({ w = 150 }) => (
  <ellipse cx={0} cy={0} rx={w} ry={22} fill="#000" opacity={0.22} />
);

/** ERIK — narrador: periodista de gafas redondas, barba y bufanda amarilla. */
export const Erik: React.FC<ToonProps> = ({
  x,
  y,
  s = 1,
  flip,
  look = 0,
  talk = 0,
  mood = "neutral",
  armL = [12, -10],
  armR = [12, -10],
  bob = 0,
  rightHand,
  leftHand,
  seed = 0,
}) => {
  const f = useCurrentFrame();
  const blink = useBlink(seed);
  const breathe = wob(f, 0.5, 3);
  const headTilt = wob(f, 0.33, 2.5) + talk * 2;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <Shadow />
      <g transform={`translate(0 ${breathe * 0.5})`}>
        <Body
          top="#2F7FC1"
          topShade="#1B4F86"
          bottom="#2E3A59"
          skin={C.skin1}
          armL={armL}
          armR={armR}
          leftHand={leftHand}
          rightHand={rightHand}
        >
          {/* bufanda */}
          <path
            d="M -86 -600 Q 0 -560 86 -600 L 92 -566 Q 0 -526 -92 -566 Z"
            fill={C.swedenYellow}
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M 30 -560 L 62 -440 L 22 -436 L 6 -548 Z"
            fill={C.swedenYellow}
            stroke={INK}
            strokeWidth={OUT}
          />
          {/* libreta en el bolsillo */}
          <rect
            x={-92}
            y={-430}
            width={50}
            height={64}
            rx={6}
            fill="#fff"
            stroke={INK}
            strokeWidth={5}
            transform="rotate(-8 -70 -400)"
          />
        </Body>
        {/* cabeza */}
        <g transform={`translate(0 ${-720 + breathe}) rotate(${headTilt})`}>
          <ellipse
            cx={-104}
            cy={10}
            rx={22}
            ry={30}
            fill={C.skin1}
            stroke={INK}
            strokeWidth={OUT}
          />
          <ellipse
            cx={104}
            cy={10}
            rx={22}
            ry={30}
            fill={C.skin1}
            stroke={INK}
            strokeWidth={OUT}
          />
          <ellipse
            rx={106}
            ry={118}
            fill={C.skin1}
            stroke={INK}
            strokeWidth={OUT}
          />
          <ellipse
            cx={40}
            cy={10}
            rx={58}
            ry={90}
            fill={C.skin2}
            opacity={0.25}
          />
          {/* barba */}
          <path
            d="M -100 10 Q -100 128 0 132 Q 100 128 100 10 Q 86 60 50 66 Q 0 50 -50 66 Q -86 60 -100 10 Z"
            fill="#7A4A2C"
            stroke={INK}
            strokeWidth={OUT}
          />
          {/* pelo */}
          <path
            d="M -108 -10 Q -128 -120 -30 -132 Q 60 -150 104 -80 Q 116 -50 108 -8 Q 92 -62 40 -78 Q -20 -60 -60 -90 Q -80 -50 -108 -10 Z"
            fill="#7A4A2C"
            stroke={INK}
            strokeWidth={OUT}
          />
          <Brows mood={mood} y={-48} />
          <Eyes look={look} blink={blink} mood={mood} y={-6} />
          {/* gafas */}
          <g fill="none" stroke={INK} strokeWidth={6}>
            <circle cx={-42} cy={-6} r={34} />
            <circle cx={42} cy={-6} r={34} />
            <path d="M -8 -10 Q 0 -16 8 -10" />
          </g>
          <path
            d="M -6 22 Q 4 42 14 26"
            stroke={INK}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
          />
          <g transform="translate(0 4)">
            <Mouth talk={talk} mood={mood} y={70} />
          </g>
        </g>
      </g>
    </g>
  );
};

/** NILS — policía: uniforme azul marino, gorra con visera y bigote rubio. */
export const Nils: React.FC<ToonProps> = ({
  x,
  y,
  s = 1,
  flip,
  look = 0,
  talk = 0,
  mood = "serious",
  armL = [10, -8],
  armR = [10, -8],
  bob = 0,
  rightHand,
  leftHand,
  seed = 3,
}) => {
  const f = useCurrentFrame();
  const blink = useBlink(seed);
  const breathe = wob(f, 0.45, 3, 1);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <Shadow />
      <g transform={`translate(0 ${breathe * 0.5})`}>
        <Body
          top={C.police}
          topShade="#0F1835"
          bottom="#1A2340"
          skin={C.skin1}
          armL={armL}
          armR={armR}
          leftHand={leftHand}
          rightHand={rightHand}
        >
          <rect
            x={-130}
            y={-330}
            width={260}
            height={30}
            fill="#111"
            stroke={INK}
            strokeWidth={5}
          />
          <rect
            x={-20}
            y={-334}
            width={40}
            height={38}
            rx={6}
            fill="#C9A227"
            stroke={INK}
            strokeWidth={5}
          />
          <rect
            x={30}
            y={-520}
            width={84}
            height={34}
            rx={8}
            fill={C.swedenYellow}
            stroke={INK}
            strokeWidth={5}
          />
          <text
            x={72}
            y={-494}
            fontSize={24}
            fontWeight={900}
            textAnchor="middle"
            fill={INK}
            fontFamily="sans-serif"
          >
            POLIS
          </text>
          <path
            d="M -60 -590 L 0 -520 L 60 -590"
            fill="#dfe6f2"
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M -14 -540 L 14 -540 L 8 -440 L 0 -430 L -8 -440 Z"
            fill="#111"
          />
        </Body>
        <g
          transform={`translate(0 ${-720 + breathe}) rotate(${wob(f, 0.3, 2)})`}
        >
          <ellipse
            cx={-102}
            cy={14}
            rx={22}
            ry={30}
            fill={C.skin1}
            stroke={INK}
            strokeWidth={OUT}
          />
          <ellipse
            cx={102}
            cy={14}
            rx={22}
            ry={30}
            fill={C.skin1}
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M -104 -40 Q -110 120 0 124 Q 110 120 104 -40 Z"
            fill={C.skin1}
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M -98 -30 Q -104 -2 -96 30 L -80 -20 Z"
            fill="#E7C15A"
            stroke={INK}
            strokeWidth={5}
          />
          <path
            d="M 98 -30 Q 104 -2 96 30 L 80 -20 Z"
            fill="#E7C15A"
            stroke={INK}
            strokeWidth={5}
          />
          {/* gorra */}
          <path
            d="M -118 -40 Q -120 -150 0 -158 Q 120 -150 118 -40 Z"
            fill={C.police}
            stroke={INK}
            strokeWidth={OUT}
          />
          <rect
            x={-120}
            y={-62}
            width={240}
            height={26}
            fill="#E9C43B"
            stroke={INK}
            strokeWidth={5}
          />
          <path
            d="M -124 -40 Q 0 -20 124 -40 Q 128 -8 0 -6 Q -128 -8 -124 -40 Z"
            fill="#0d0d12"
            stroke={INK}
            strokeWidth={5}
          />
          <circle
            cx={0}
            cy={-104}
            r={20}
            fill="#E9C43B"
            stroke={INK}
            strokeWidth={5}
          />
          <Brows mood={mood} y={-2} spread={40} />
          <Eyes
            look={look}
            blink={blink}
            mood={mood}
            y={32}
            r={17}
            spread={40}
          />
          <ellipse cx={0} cy={62} rx={14} ry={10} fill={C.skin2} />
          <path
            d="M -52 84 Q -26 64 0 78 Q 26 64 52 84 Q 26 92 0 86 Q -26 92 -52 84 Z"
            fill="#E7C15A"
            stroke={INK}
            strokeWidth={5}
          />
          <Mouth talk={talk} mood={mood} y={104} />
        </g>
      </g>
    </g>
  );
};

/** Celular con pantalla brillante. */
export const Phone: React.FC<{ glow?: number; rot?: number }> = ({
  glow = 1,
  rot = 0,
}) => (
  <g transform={`rotate(${rot})`}>
    <rect
      x={-26}
      y={-60}
      width={52}
      height={92}
      rx={10}
      fill="#1d1d24"
      stroke={INK}
      strokeWidth={5}
    />
    <rect
      x={-20}
      y={-52}
      width={40}
      height={74}
      rx={5}
      fill="#8FE3FF"
      opacity={0.4 + glow * 0.6}
    />
  </g>
);

/** LEO — adolescente con sudadera, sentado o de pie, iluminado por el celular. */
export const Teen: React.FC<{
  x: number;
  y: number;
  s?: number;
  look?: number;
  mood?: Mood;
  phoneGlow?: number;
  sitting?: boolean;
}> = ({
  x,
  y,
  s = 1,
  look = 0.5,
  mood = "think",
  phoneGlow = 1,
  sitting = true,
}) => {
  const f = useCurrentFrame();
  const blink = useBlink(5);
  const hood = "#4E7A63";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={170} ry={22} fill="#000" opacity={0.25} />
      {sitting ? (
        <g>
          <path
            d="M -90 -40 L -100 -200 L 40 -200 L 60 -40 Z"
            fill="#2A2F3A"
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M 20 -200 L 190 -196 L 190 -130 L 40 -130 Z"
            fill="#2A2F3A"
            stroke={INK}
            strokeWidth={OUT}
          />
          <rect
            x={150}
            y={-140}
            width={66}
            height={140}
            rx={24}
            fill="#2A2F3A"
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M 140 -6 Q 140 -40 200 -40 L 240 -40 Q 256 -40 256 -6 Z"
            fill="#EDEDED"
            stroke={INK}
            strokeWidth={OUT}
          />
        </g>
      ) : (
        <g>
          <rect
            x={-80}
            y={-260}
            width={70}
            height={250}
            rx={28}
            fill="#2A2F3A"
            stroke={INK}
            strokeWidth={OUT}
          />
          <rect
            x={10}
            y={-260}
            width={70}
            height={250}
            rx={28}
            fill="#2A2F3A"
            stroke={INK}
            strokeWidth={OUT}
          />
        </g>
      )}
      <g transform={`translate(0 ${sitting ? 40 : 0})`}>
        {/* torso con sudadera */}
        <path
          d="M -120 -470 Q -130 -520 -60 -530 L 60 -530 Q 130 -520 120 -470 L 110 -230 Q 0 -210 -110 -230 Z"
          fill={hood}
          stroke={INK}
          strokeWidth={OUT}
        />
        <path
          d="M -60 -330 L 60 -330 L 50 -260 L -50 -260 Z"
          fill="#3E6650"
          stroke={INK}
          strokeWidth={5}
        />
        <line
          x1={-24}
          y1={-520}
          x2={-30}
          y2={-420}
          stroke="#EDEDED"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <line
          x1={24}
          y1={-520}
          x2={30}
          y2={-420}
          stroke="#EDEDED"
          strokeWidth={8}
          strokeLinecap="round"
        />
        {/* brazos sosteniendo el celular */}
        <Arm
          x={-110}
          y={-470}
          pose={[-35, -95]}
          color={hood}
          skin={C.skin2}
          side={1}
          len={105}
        />
        <Arm
          x={110}
          y={-470}
          pose={[-28, -100]}
          color={hood}
          skin={C.skin2}
          side={-1}
          len={105}
        >
          <g transform="translate(-30 -10)">
            <Phone glow={phoneGlow} rot={-12} />
          </g>
        </Arm>
        {/* cabeza con capucha */}
        <g transform={`translate(0 -640) rotate(${8 + wob(f, 0.25, 2)})`}>
          <path
            d="M -130 60 Q -150 -150 0 -158 Q 150 -150 130 60 Q 100 120 0 124 Q -100 120 -130 60 Z"
            fill={hood}
            stroke={INK}
            strokeWidth={OUT}
          />
          <ellipse
            rx={92}
            ry={104}
            cy={10}
            fill={C.skin2}
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M -94 -20 Q -80 -96 0 -100 Q 80 -96 94 -20 Q 40 -60 0 -56 Q -40 -60 -94 -20 Z"
            fill="#1E1611"
            stroke={INK}
            strokeWidth={5}
          />
          <Brows mood={mood} y={-30} spread={36} />
          <Eyes
            look={look}
            blink={blink}
            mood={mood}
            y={10}
            r={16}
            spread={36}
          />
          <Mouth talk={0} mood={mood} y={64} />
          {/* luz de pantalla en la cara */}
          <ellipse
            cx={30}
            cy={40}
            rx={80}
            ry={70}
            fill="#8FE3FF"
            opacity={0.18 * phoneGlow}
          />
        </g>
      </g>
    </g>
  );
};

export type HairKind =
  | "short"
  | "long"
  | "bun"
  | "cap"
  | "scarf"
  | "curly"
  | "bald";

/** Persona genérica para multitudes (estilo coherente con los protagonistas). */
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  top: string;
  skin: string;
  hair?: HairKind;
  hairColor?: string;
  wave?: number;
  mood?: Mood;
  seed?: number;
  dim?: number;
}> = ({
  x,
  y,
  s = 1,
  top,
  skin,
  hair = "short",
  hairColor = "#3A2A20",
  wave = 0,
  mood = "smile",
  seed = 0,
  dim = 0,
}) => {
  const f = useCurrentFrame();
  const blink = useBlink(seed);
  const bob = Math.abs(wob(f, 0.6, 6, seed));
  const hairEl: Record<HairKind, React.ReactNode> = {
    short: (
      <path
        d="M -62 -10 Q -70 -80 0 -84 Q 70 -80 62 -10 Q 40 -50 0 -48 Q -40 -50 -62 -10 Z"
        fill={hairColor}
        stroke={INK}
        strokeWidth={5}
      />
    ),
    long: (
      <path
        d="M -70 60 Q -84 -86 0 -86 Q 84 -86 70 60 L 50 60 Q 56 -30 0 -44 Q -56 -30 -50 60 Z"
        fill={hairColor}
        stroke={INK}
        strokeWidth={5}
      />
    ),
    bun: (
      <g>
        <circle cy={-86} r={28} fill={hairColor} stroke={INK} strokeWidth={5} />
        <path
          d="M -62 -6 Q -70 -80 0 -82 Q 70 -80 62 -6 Q 40 -46 0 -46 Q -40 -46 -62 -6 Z"
          fill={hairColor}
          stroke={INK}
          strokeWidth={5}
        />
      </g>
    ),
    cap: (
      <g>
        <path
          d="M -64 -18 Q -66 -86 0 -88 Q 66 -86 64 -18 Z"
          fill="#D64545"
          stroke={INK}
          strokeWidth={5}
        />
        <path
          d="M 30 -26 L 104 -22 Q 100 -6 40 -8 Z"
          fill="#B53333"
          stroke={INK}
          strokeWidth={5}
        />
      </g>
    ),
    scarf: (
      <path
        d="M -76 70 Q -92 -96 0 -96 Q 92 -96 76 70 Q 60 30 54 -6 Q 40 -54 0 -54 Q -40 -54 -54 -6 Q -60 30 -76 70 Z"
        fill={hairColor}
        stroke={INK}
        strokeWidth={5}
      />
    ),
    curly: (
      <g fill={hairColor} stroke={INK} strokeWidth={5}>
        {[-50, -25, 0, 25, 50].map((cx, i) => (
          <circle key={i} cx={cx} cy={-60 - (i % 2) * 10} r={26} />
        ))}
      </g>
    ),
    bald: null,
  };
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      <ellipse cy={bob} rx={70} ry={12} fill="#000" opacity={0.2} />
      <rect
        x={-46}
        y={-130}
        width={38}
        height={130}
        rx={16}
        fill="#33384A"
        stroke={INK}
        strokeWidth={5}
      />
      <rect
        x={8}
        y={-130}
        width={38}
        height={130}
        rx={16}
        fill="#33384A"
        stroke={INK}
        strokeWidth={5}
      />
      <g transform={`translate(-62 -250) rotate(${12})`}>
        <line y2={110} stroke={INK} strokeWidth={36} strokeLinecap="round" />
        <line y2={110} stroke={top} strokeWidth={24} strokeLinecap="round" />
        <circle cy={118} r={16} fill={skin} stroke={INK} strokeWidth={5} />
      </g>
      <path
        d="M -66 -250 Q -70 -290 -30 -292 L 30 -292 Q 70 -290 66 -250 L 60 -120 Q 0 -108 -60 -120 Z"
        fill={top}
        stroke={INK}
        strokeWidth={5}
      />
      <g
        transform={`translate(62 -250) rotate(${-12 - wave + wob(f, 1.6, wave ? 18 : 0, seed)})`}
      >
        <line y2={110} stroke={INK} strokeWidth={36} strokeLinecap="round" />
        <line y2={110} stroke={top} strokeWidth={24} strokeLinecap="round" />
        <circle cy={118} r={16} fill={skin} stroke={INK} strokeWidth={5} />
      </g>
      <g transform="translate(0 -360)">
        {hair === "long" || hair === "scarf" ? hairEl[hair] : null}
        <ellipse rx={62} ry={68} fill={skin} stroke={INK} strokeWidth={5} />
        {hair !== "long" && hair !== "scarf" ? hairEl[hair] : null}
        {hair === "scarf" ? (
          <path
            d="M -60 -10 Q -50 -60 0 -62 Q 50 -60 60 -10 Q 40 -40 0 -40 Q -40 -40 -60 -10 Z"
            fill={hairColor}
          />
        ) : null}
        <Eyes look={0} blink={blink} mood={mood} spread={24} y={0} r={11} />
        <Mouth talk={0} mood={mood} y={34} />
      </g>
      {dim ? (
        <rect
          x={-120}
          y={-460}
          width={240}
          height={470}
          fill="#0B0A12"
          opacity={0}
        />
      ) : null}
    </g>
  );
};

/** Silueta encapuchada (banda criminal), sin rasgos: representa una estructura, no a un grupo. */
export const Shade: React.FC<{
  x: number;
  y: number;
  s?: number;
  o?: number;
  glow?: boolean;
}> = ({ x, y, s = 1, o = 1, glow }) => {
  const f = useCurrentFrame();
  return (
    <g
      transform={`translate(${x} ${y + wob(f, 0.4, 4)}) scale(${s})`}
      opacity={o}
    >
      <path
        d="M -110 0 L -96 -300 Q -100 -380 -60 -410 Q -90 -470 -70 -540 Q -40 -620 0 -622 Q 40 -620 70 -540 Q 90 -470 60 -410 Q 100 -380 96 -300 L 110 0 Z"
        fill="#16131D"
        stroke="#000"
        strokeWidth={6}
      />
      <ellipse cx={0} cy={-500} rx={46} ry={56} fill="#060509" />
      {glow ? (
        <rect
          x={30}
          y={-330}
          width={34}
          height={56}
          rx={6}
          fill="#FF5A5F"
          opacity={0.85}
        />
      ) : null}
    </g>
  );
};
