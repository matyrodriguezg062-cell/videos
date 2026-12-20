import React from "react";
import { INK, SW } from "./theme";

export type Expr =
  | "neutral"
  | "happy"
  | "smug"
  | "sad"
  | "angry"
  | "shock"
  | "determined";

export type Arm = { sh: number; el: number; hand?: "open" | "fist" };

export type PersonProps = {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  skin: string;
  top: string;
  topDark?: string;
  bottom: string;
  shoes?: string;
  suit?: boolean; // lapels + shirt
  tie?: string;
  pin?: boolean; // purple feminist pin
  military?: boolean;
  sash?: string[]; // presidential sash colors
  hair: { style: "long" | "slick" | "short" | "curly" | "bun" | "none"; color: string };
  scarf?: { color: string; slip: number; pattern?: string };
  cap?: boolean;
  sunglasses?: boolean;
  mustache?: string;
  armL?: Arm;
  armR?: Arm;
  head?: number;
  lean?: number;
  legL?: number;
  legR?: number;
  expr?: Expr;
  mouth?: number;
  eyes?: number;
  gaze?: [number, number];
  wind?: number; // hair wind -1..1
  holdR?: React.ReactNode; // rendered at right hand (local, pointing along +y)
  holdL?: React.ReactNode;
  shadow?: boolean;
  bob?: number;
};

const Limb: React.FC<{
  len: number;
  w: number;
  color: string;
}> = ({ len, w, color }) => (
  <>
    <line x1={0} y1={0} x2={0} y2={len} stroke={INK} strokeWidth={w + SW * 2} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={len} stroke={color} strokeWidth={w} strokeLinecap="round" />
  </>
);

const ArmG: React.FC<{
  side: 1 | -1;
  arm: Arm;
  sleeve: string;
  skin: string;
  hold?: React.ReactNode;
  cuff?: string;
}> = ({ side, arm, sleeve, skin, hold, cuff }) => {
  const sh = side === 1 ? -arm.sh : arm.sh;
  const el = side === 1 ? -arm.el : arm.el;
  return (
    <g transform={`translate(${side * 108},-498) rotate(${sh})`}>
      <Limb len={135} w={52} color={sleeve} />
      <g transform={`translate(0,135) rotate(${el})`}>
        <Limb len={112} w={46} color={sleeve} />
        {cuff ? <line x1={0} y1={104} x2={0} y2={114} stroke={cuff} strokeWidth={44} /> : null}
        {hold ? <g transform="translate(0,140)">{hold}</g> : null}
        <circle cx={0} cy={138} r={arm.hand === "fist" ? 27 : 30} fill={skin} stroke={INK} strokeWidth={SW} />
        {arm.hand === "fist" ? (
          <path d={`M -14 130 q 14 -8 28 0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : (
          <path d={`M ${side * 22} 128 q ${side * 16} -2 ${side * 18} -16`} stroke={INK} strokeWidth={SW} fill={skin} strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};

const Face: React.FC<{
  expr: Expr;
  mouth: number;
  eyes: number;
  gaze: [number, number];
  sunglasses?: boolean;
  mustache?: string;
  skin: string;
}> = ({ expr, mouth, eyes, gaze, sunglasses, mustache }) => {
  const brow: Record<Expr, [number, number]> = {
    neutral: [0, 0],
    happy: [-6, -6],
    smug: [8, -14],
    sad: [-16, -4],
    angry: [20, 6],
    shock: [-4, -16],
    determined: [14, 0],
  };
  const [rot, dy] = brow[expr];
  const eo = Math.max(0.08, eyes) * (expr === "shock" ? 1.15 : expr === "smug" ? 0.7 : 1);
  const my = -582;
  let mouthEl: React.ReactNode;
  if (mouth > 0.06 || expr === "shock") {
    const h = expr === "shock" ? 26 + mouth * 10 : 6 + mouth * 24;
    mouthEl = (
      <g>
        <ellipse cx={0} cy={my + 4} rx={expr === "shock" ? 22 : 30} ry={h} fill="#6b1a2a" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={my + 4 + h * 0.5} rx={16} ry={h * 0.35} fill="#e0607a" />
      </g>
    );
  } else if (expr === "happy") {
    mouthEl = <path d={`M -38 ${my - 8} Q 0 ${my + 40} 38 ${my - 8} Z`} fill="#6b1a2a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  } else if (expr === "smug") {
    mouthEl = <path d={`M -30 ${my + 2} Q 5 ${my + 14} 36 ${my - 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  } else if (expr === "sad") {
    mouthEl = <path d={`M -26 ${my + 10} Q 0 ${my - 12} 26 ${my + 10}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  } else if (expr === "angry" || expr === "determined") {
    mouthEl = <path d={`M -28 ${my + 2} Q 0 ${my - 4} 28 ${my + 2}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  } else {
    mouthEl = <path d={`M -22 ${my} Q 0 ${my + 10} 22 ${my}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  }
  return (
    <g>
      {/* cheeks */}
      <ellipse cx={-66} cy={-604} rx={20} ry={12} fill="#ff6f8a" opacity={0.35} />
      <ellipse cx={66} cy={-604} rx={20} ry={12} fill="#ff6f8a" opacity={0.35} />
      {sunglasses ? (
        <g>
          <rect x={-86} y={-672} width={74} height={44} rx={16} fill="#111" stroke={INK} strokeWidth={5} />
          <rect x={12} y={-672} width={74} height={44} rx={16} fill="#111" stroke={INK} strokeWidth={5} />
          <line x1={-12} y1={-660} x2={12} y2={-660} stroke={INK} strokeWidth={6} />
          <path d="M -74 -664 l 22 0" stroke="#fff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
          <path d="M 24 -664 l 22 0" stroke="#fff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <ellipse cx={sd * 44} cy={-650} rx={22} ry={27 * eo} fill="#fff" stroke={INK} strokeWidth={5} />
              {eo > 0.2 ? <circle cx={sd * 44 + gaze[0] * 9} cy={-648 + gaze[1] * 8} r={12} fill={INK} /> : null}
              {eo > 0.2 ? <circle cx={sd * 44 + gaze[0] * 9 + 4} cy={-653 + gaze[1] * 8} r={4} fill="#fff" /> : null}
            </g>
          ))}
        </g>
      )}
      {/* brows */}
      {[-1, 1].map((sd) => (
        <line
          key={sd}
          x1={sd * 44 - 22}
          y1={-694 + dy + (expr === "smug" && sd === -1 ? 10 : 0)}
          x2={sd * 44 + 22}
          y2={-694 + dy + (expr === "smug" && sd === -1 ? 10 : 0)}
          stroke={INK}
          strokeWidth={9}
          strokeLinecap="round"
          transform={`rotate(${sd * -rot} ${sd * 44} ${-694 + dy})`}
        />
      ))}
      {/* nose */}
      <path d="M 0 -630 q -10 22 6 26" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {mustache ? (
        <path d="M -48 -594 Q -24 -620 0 -604 Q 24 -620 48 -594 Q 24 -600 0 -592 Q -24 -600 -48 -594 Z" fill={mustache} stroke={INK} strokeWidth={4} />
      ) : null}
      {mouthEl}
    </g>
  );
};

export const Person: React.FC<PersonProps> = (p) => {
  const {
    x,
    y,
    s = 1,
    flip,
    skin,
    top,
    bottom,
    shoes = "#2a2433",
    armL = { sh: 8, el: 6 },
    armR = { sh: 8, el: 6 },
    head = 0,
    lean = 0,
    legL = 0,
    legR = 0,
    expr = "neutral",
    mouth = 0,
    eyes = 1,
    gaze = [0, 0],
    wind = 0,
    hair,
    scarf,
    shadow = true,
    bob = 0,
  } = p;
  const topDark = p.topDark ?? top;
  const hairBack = () => {
    const w = wind * 40;
    if (hair.style === "long")
      return (
        <path
          d={`M -128 -660 Q -150 -560 ${-150 + w} -440 Q -60 ${-410 + Math.abs(w) * 0.3} 0 -440 Q 60 ${-410} ${150 + w} -440 Q 150 -560 128 -660 Q 128 -790 0 -790 Q -128 -790 -128 -660 Z`}
          fill={hair.color}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
      );
    if (hair.style === "curly")
      return (
        <g fill={hair.color} stroke={INK} strokeWidth={SW}>
          {[
            [-120, -700], [-135, -630], [-120, -560], [120, -700], [135, -630], [120, -560], [-70, -770], [0, -790], [70, -770],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx + w * 0.2} cy={cy} r={52} />
          ))}
        </g>
      );
    if (hair.style === "bun")
      return <circle cx={0} cy={-790} r={56} fill={hair.color} stroke={INK} strokeWidth={SW} />;
    return null;
  };
  const hairFront = () => {
    if (hair.style === "long" || hair.style === "bun" || hair.style === "curly")
      return (
        <path
          d="M -122 -650 Q -128 -770 0 -772 Q 128 -770 122 -650 Q 96 -720 30 -728 Q 0 -690 -60 -712 Q -100 -700 -122 -650 Z"
          fill={hair.color}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
      );
    if (hair.style === "slick")
      return (
        <g>
          <path d="M -124 -640 Q -130 -780 10 -778 Q 130 -772 124 -640 Q 110 -700 60 -716 L -30 -722 Q -100 -712 -124 -640 Z" fill={hair.color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M -30 -722 Q 20 -752 92 -730" stroke="#fff" strokeWidth={6} opacity={0.35} fill="none" strokeLinecap="round" />
        </g>
      );
    if (hair.style === "short")
      return <path d="M -120 -650 Q -122 -770 0 -772 Q 122 -770 120 -650 Q 80 -725 0 -728 Q -80 -725 -120 -650 Z" fill={hair.color} stroke={INK} strokeWidth={SW} />;
    return null;
  };
  const slip = scarf?.slip ?? 0;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${flip ? -s : s},${s})`}>
      {shadow ? <ellipse cx={0} cy={0} rx={150} ry={26} fill="#000" opacity={0.25} /> : null}
      <g transform={`rotate(${lean} 0 -250)`}>
        {/* legs */}
        <g transform={`rotate(${legL} -50 -270)`}>
          <path d="M -92 -280 L -88 -30 L -18 -30 L -14 -280 Z" fill={bottom} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <ellipse cx={-62} cy={-18} rx={50} ry={24} fill={shoes} stroke={INK} strokeWidth={SW} />
        </g>
        <g transform={`rotate(${legR} 50 -270)`}>
          <path d="M 92 -280 L 88 -30 L 18 -30 L 14 -280 Z" fill={bottom} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <ellipse cx={62} cy={-18} rx={50} ry={24} fill={shoes} stroke={INK} strokeWidth={SW} />
        </g>
        {/* back hair & scarf back */}
        <g transform={`rotate(${head} 0 -530)`}>{hairBack()}</g>
        {scarf && slip > 0.01 ? (
          <path
            d={`M -150 -520 Q -160 -600 -110 -640 Q 0 -560 110 -640 Q 160 -600 150 -520 Q 0 -470 -150 -520 Z`}
            fill={scarf.color}
            stroke={INK}
            strokeWidth={SW}
            opacity={Math.min(1, slip * 2)}
          />
        ) : null}
        {/* arms behind? keep in front for readability. torso */}
        <path
          d="M -112 -522 Q 0 -548 112 -522 Q 132 -400 128 -262 Q 0 -240 -128 -262 Q -132 -400 -112 -522 Z"
          fill={top}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <path d="M 60 -500 Q 110 -420 110 -270 Q 120 -262 128 -262 Q 132 -400 112 -522 Z" fill={topDark} opacity={0.55} />
        {p.suit ? (
          <g>
            <path d="M -40 -530 L 0 -420 L 40 -530 Z" fill="#fff" stroke={INK} strokeWidth={5} />
            {p.tie ? <path d="M -12 -515 L 12 -515 L 18 -420 L 0 -395 L -18 -420 Z" fill={p.tie} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
            <path d="M -40 -530 L -70 -460 L -40 -470 L 0 -400" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M 40 -530 L 70 -460 L 40 -470 L 0 -400" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={0} cy={-330} r={7} fill={INK} />
            <circle cx={0} cy={-290} r={7} fill={INK} />
          </g>
        ) : null}
        {p.military ? (
          <g>
            <line x1={0} y1={-525} x2={0} y2={-260} stroke={INK} strokeWidth={5} />
            {[-480, -420, -360, -300].map((yy) => (
              <circle key={yy} cx={16} cy={yy} r={7} fill="#e9c44a" stroke={INK} strokeWidth={3} />
            ))}
            <rect x={-118} y={-532} width={56} height={22} rx={8} fill="#e9c44a" stroke={INK} strokeWidth={4} />
            <rect x={62} y={-532} width={56} height={22} rx={8} fill="#e9c44a" stroke={INK} strokeWidth={4} />
            {["#e2384d", "#2fae76", "#f6c445", "#3f6fd8", "#e2384d", "#f6c445"].map((c, i) => (
              <rect key={i} x={-96 + (i % 3) * 22} y={-470 + Math.floor(i / 3) * 18} width={20} height={14} fill={c} stroke={INK} strokeWidth={3} />
            ))}
            <rect x={-128} y={-300} width={256} height={30} fill="#2e2618" stroke={INK} strokeWidth={5} />
            <rect x={-18} y={-302} width={36} height={34} fill="#e9c44a" stroke={INK} strokeWidth={4} />
          </g>
        ) : null}
        {p.sash ? (
          <g>
            {p.sash.map((c, i) => (
              <path key={i} d={`M ${-100 + i * 22} -525 L ${90 + i * 22} -280 L ${68 + i * 22} -270 L ${-122 + i * 22} -515 Z`} fill={c} stroke={INK} strokeWidth={3} />
            ))}
          </g>
        ) : null}
        {p.pin ? (
          <g transform="translate(-70,-470)">
            <circle r={20} fill="#8b4fd6" stroke={INK} strokeWidth={4} />
            <circle cy={-4} r={7} fill="none" stroke="#fff" strokeWidth={4} />
            <path d="M 0 3 v 10 M -5 9 h 10" stroke="#fff" strokeWidth={4} />
          </g>
        ) : null}
        {/* neck + head */}
        <g transform={`rotate(${head} 0 -530)`}>
          <rect x={-30} y={-560} width={60} height={50} fill={p.skin} stroke={INK} strokeWidth={SW} />
          <circle cx={-116} cy={-640} r={24} fill={skin} stroke={INK} strokeWidth={SW} />
          <circle cx={116} cy={-640} r={24} fill={skin} stroke={INK} strokeWidth={SW} />
          <ellipse cx={0} cy={-645} rx={120} ry={126} fill={skin} stroke={INK} strokeWidth={SW} />
          <path d="M -110 -600 Q -60 -520 60 -530 Q 0 -540 -110 -600 Z" fill="#000" opacity={0.08} />
          {hairFront()}
          {scarf && slip < 0.99 ? (
            <g opacity={1 - slip} transform={`translate(0,${-slip * 60})`}>
              <path
                d="M -150 -560 Q -170 -700 -110 -780 Q 0 -850 110 -780 Q 170 -700 150 -560 Q 140 -620 118 -660 Q 100 -740 0 -748 Q -100 -740 -118 -660 Q -140 -620 -150 -560 Z"
                fill={scarf.color}
                stroke={INK}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
              {scarf.pattern ? <path d="M -100 -770 Q 0 -820 100 -770" stroke={scarf.pattern} strokeWidth={8} fill="none" strokeDasharray="4 16" strokeLinecap="round" /> : null}
            </g>
          ) : null}
          <Face expr={expr} mouth={mouth} eyes={eyes} gaze={gaze} sunglasses={p.sunglasses} mustache={p.mustache} skin={skin} />
          {p.cap ? (
            <g>
              <path d="M -130 -720 Q -150 -830 0 -850 Q 150 -830 130 -720 Z" fill={p.top} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              <rect x={-132} y={-742} width={264} height={30} fill="#c22a3a" stroke={INK} strokeWidth={SW} />
              <path d="M -120 -712 Q 0 -660 120 -712 Q 0 -690 -120 -712 Z" fill="#111" stroke={INK} strokeWidth={SW} />
              <path d="M 0 -805 l 9 18 20 3 -15 13 4 20 -18 -10 -18 10 4 -20 -15 -13 20 -3 Z" fill="#e9c44a" stroke={INK} strokeWidth={3} />
            </g>
          ) : null}
        </g>
        {/* arms */}
        <ArmG side={-1} arm={armL} sleeve={top} skin={skin} hold={p.holdL} cuff={p.suit ? "#fff" : undefined} />
        <ArmG side={1} arm={armR} sleeve={top} skin={skin} hold={p.holdR} cuff={p.suit ? "#fff" : undefined} />
      </g>
    </g>
  );
};
