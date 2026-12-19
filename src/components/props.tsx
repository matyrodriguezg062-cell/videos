import React from "react";
import { useCurrentFrame } from "remotion";
import { INK } from "../lib/colors";
import { rand, wob } from "../lib/anim";

const SW = 7;
export const FONT = "Fredoka, 'Inter', sans-serif";

/** Outlined cartoon text inside SVG */
export const SvgText: React.FC<{
  x: number;
  y: number;
  size: number;
  fill?: string;
  stroke?: string;
  sw?: number;
  anchor?: "start" | "middle" | "end";
  children: React.ReactNode;
  rotate?: number;
  opacity?: number;
  weight?: number;
  spacing?: number;
}> = ({ x, y, size, fill = "#fff", stroke = INK, sw = 12, anchor = "middle", children, rotate = 0, opacity = 1, weight = 700, spacing = 0 }) => (
  <text
    x={x}
    y={y}
    fontFamily={FONT}
    fontWeight={weight}
    fontSize={size}
    textAnchor={anchor}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
    paintOrder="stroke"
    letterSpacing={spacing}
    transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
    opacity={opacity}
  >
    {children}
  </text>
);

/** Hooded gang silhouette with glowing eyes */
export const Gangster: React.FC<{ x: number; y: number; scale?: number; seed?: number; flip?: boolean; glow?: string; tone?: string }> = ({
  x,
  y,
  scale = 1,
  seed = 0,
  flip = false,
  glow = "#ff3b30",
  tone = "#1c1726",
}) => {
  const f = useCurrentFrame();
  const sway = wob(f, 1.2, 3, seed);
  const bp = (f + seed * 23) % 90;
  const eyeH = bp < 4 ? 2 : 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) rotate(${sway} 0 -200)`}>
      <ellipse cx={0} cy={4} rx={110} ry={20} fill="#000" opacity={0.35} />
      <rect x={-50} y={-250} width={44} height={250} rx={18} fill={tone} stroke={INK} strokeWidth={SW} />
      <rect x={8} y={-250} width={44} height={250} rx={18} fill={tone} stroke={INK} strokeWidth={SW} />
      <path d="M-100 -460 Q-110 -500 -60 -510 L60 -510 Q110 -500 100 -460 L88 -240 Q0 -220 -88 -240Z" fill={tone} stroke={INK} strokeWidth={SW} />
      <rect x={-130} y={-480} width={46} height={200} rx={22} fill={tone} stroke={INK} strokeWidth={SW} transform="rotate(8 -110 -470)" />
      <rect x={84} y={-480} width={46} height={200} rx={22} fill={tone} stroke={INK} strokeWidth={SW} transform="rotate(-8 110 -470)" />
      {/* hood */}
      <path d="M-100 -520 Q-110 -690 0 -700 Q110 -690 100 -520 Q60 -490 0 -492 Q-60 -490 -100 -520Z" fill={tone} stroke={INK} strokeWidth={SW} />
      <path d="M-70 -540 Q-74 -650 0 -656 Q74 -650 70 -540 Q40 -520 0 -520 Q-40 -520 -70 -540Z" fill="#07060a" />
      <ellipse cx={-26} cy={-590} rx={14} ry={eyeH} fill={glow} />
      <ellipse cx={26} cy={-590} rx={14} ry={eyeH} fill={glow} />
      <ellipse cx={0} cy={-590} rx={70} ry={30} fill={glow} opacity={0.18} style={{ filter: "blur(10px)" }} />
    </g>
  );
};

/** Helmeted soldier / police */
export const Soldier: React.FC<{ x: number; y: number; scale?: number; seed?: number; flip?: boolean; walk?: number; armR?: number }> = ({
  x,
  y,
  scale = 1,
  seed = 0,
  flip = false,
  walk,
  armR = 0,
}) => {
  const f = useCurrentFrame();
  const ph = walk !== undefined ? walk * 0.42 : 0;
  const leg = walk !== undefined ? Math.sin(ph) * 20 : 0;
  const bob = walk !== undefined ? Math.abs(Math.cos(ph)) * -8 : Math.sin((f + seed * 9) * 0.1) * 2;
  const uni = "#2f3b2c";
  const uniD = "#1f281d";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <ellipse cx={0} cy={4} rx={115} ry={20} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${bob})`}>
        <g transform={`rotate(${leg} -28 -250)`}>
          <rect x={-54} y={-262} width={48} height={250} rx={18} fill={uniD} stroke={INK} strokeWidth={SW} />
          <rect x={-60} y={-40} width={58} height={40} rx={12} fill="#111" stroke={INK} strokeWidth={SW} />
        </g>
        <g transform={`rotate(${-leg} 28 -250)`}>
          <rect x={6} y={-262} width={48} height={250} rx={18} fill={uniD} stroke={INK} strokeWidth={SW} />
          <rect x={2} y={-40} width={58} height={40} rx={12} fill="#111" stroke={INK} strokeWidth={SW} />
        </g>
        <rect x={-130} y={-470} width={46} height={200} rx={22} fill={uni} stroke={INK} strokeWidth={SW} transform="rotate(10 -108 -460)" />
        <path d="M-96 -460 Q-100 -486 -60 -490 L60 -490 Q100 -486 96 -460 L86 -250 Q0 -232 -86 -250Z" fill={uni} stroke={INK} strokeWidth={SW} />
        {/* vest */}
        <path d="M-74 -470 L74 -470 L70 -300 Q0 -288 -70 -300Z" fill="#17191d" stroke={INK} strokeWidth={6} />
        <rect x={-50} y={-430} width={100} height={34} rx={6} fill="#e8e4d4" stroke={INK} strokeWidth={4} />
        <rect x={-62} y={-370} width={44} height={50} rx={8} fill="#22252b" stroke={INK} strokeWidth={4} />
        <rect x={18} y={-370} width={44} height={50} rx={8} fill="#22252b" stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${-10 - armR} 108 -460)`}>
          <rect x={84} y={-470} width={46} height={200} rx={22} fill={uni} stroke={INK} strokeWidth={SW} />
          <circle cx={107} cy={-262} r={24} fill="#c4875a" stroke={INK} strokeWidth={SW} />
        </g>
        <rect x={-24} y={-520} width={48} height={40} rx={10} fill="#c4875a" stroke={INK} strokeWidth={SW} />
        {/* head with balaclava + helmet */}
        <ellipse cx={0} cy={-600} rx={88} ry={96} fill="#141418" stroke={INK} strokeWidth={SW} />
        <rect x={-62} y={-628} width={124} height={44} rx={20} fill="#c4875a" stroke={INK} strokeWidth={5} />
        <circle cx={-26} cy={-606} r={8} fill={INK} />
        <circle cx={26} cy={-606} r={8} fill={INK} />
        <path d="M-102 -630 Q-100 -720 0 -724 Q100 -720 102 -630 L112 -620 L-112 -620Z" fill="#3a4a35" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-80 -690 Q0 -716 80 -690" fill="none" stroke="#56684f" strokeWidth={8} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Seated prisoner seen from behind (shaved head, white shorts) */
export const Prisoner: React.FC<{ x: number; y: number; scale?: number; seed?: number }> = ({ x, y, scale = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const b = Math.sin((f + seed * 11) * 0.09) * 2;
  const skin = ["#b47a50", "#a86e45", "#c48a5c", "#9a6340"][seed % 4];
  return (
    <g transform={`translate(${x} ${y + b}) scale(${scale})`}>
      <ellipse cx={0} cy={0} rx={70} ry={14} fill="#000" opacity={0.25} />
      <path d="M-60 -10 Q-70 -60 -40 -70 L40 -70 Q70 -60 60 -10Z" fill="#f4f2ec" stroke={INK} strokeWidth={6} />
      <path d="M-62 -66 Q-70 -170 0 -176 Q70 -170 62 -66Z" fill={skin} stroke={INK} strokeWidth={6} />
      <path d="M-8 -170 L-8 -80" stroke="#000" strokeOpacity={0.15} strokeWidth={6} />
      <circle cx={0} cy={-216} r={46} fill={skin} stroke={INK} strokeWidth={6} />
      <path d="M-40 -238 Q0 -268 40 -238" fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={10} />
    </g>
  );
};

/** Hand-drawn style house */
export const House: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  wall: string;
  roof: string;
  seed?: number;
  lit?: number; // 0..1 window glow
  broken?: boolean;
  door?: boolean;
}> = ({ x, y, w, h, wall, roof, seed = 0, lit = 0, broken = false, door = true }) => {
  const cols = Math.max(1, Math.floor(w / 70));
  const rows = Math.max(1, Math.floor((h - 60) / 90));
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={6} />
      <rect x={w * 0.62} y={-h} width={w * 0.38} height={h} fill="#000" opacity={0.12} />
      <path d={`M-14 ${-h} L${w / 2} ${-h - 46 - rand(seed) * 30} L${w + 14} ${-h}Z`} fill={roof} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const wx = (w / cols) * c + (w / cols) / 2 - 18;
          const wy = -h + 30 + r * 90;
          const on = rand(seed * 31 + r * 7 + c) < lit;
          return (
            <g key={`${r}-${c}`}>
              <rect x={wx} y={wy} width={36} height={46} rx={4} fill={on ? "#ffd979" : broken ? "#1a1418" : "#3b4a6b"} stroke={INK} strokeWidth={5} />
              {on && <rect x={wx - 10} y={wy - 10} width={56} height={66} rx={10} fill="#ffd979" opacity={0.25} style={{ filter: "blur(6px)" }} />}
              {broken && rand(seed + r + c * 3) > 0.5 && <path d={`M${wx} ${wy} L${wx + 36} ${wy + 46} M${wx + 36} ${wy} L${wx + 14} ${wy + 30}`} stroke={INK} strokeWidth={4} />}
            </g>
          );
        }),
      )}
      {door && <rect x={w / 2 - 22} y={-62} width={44} height={62} rx={6} fill="#5a3a2a" stroke={INK} strokeWidth={5} />}
      {broken && <path d={`M${w * 0.2} ${-h} L${w * 0.35} ${-h * 0.6} L${w * 0.25} ${-h * 0.4}`} stroke={INK} strokeWidth={5} fill="none" />}
    </g>
  );
};

export const Palm: React.FC<{ x: number; y: number; scale?: number; seed?: number }> = ({ x, y, scale = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const sway = wob(f, 0.8, 4, seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-14 0 Q-20 -200 10 -380 L30 -378 Q8 -200 14 0Z" fill="#8a5a36" stroke={INK} strokeWidth={6} />
      <g transform={`translate(20 -380) rotate(${sway})`}>
        {[-150, -110, -60, -10, 40, 90, 140].map((a, i) => (
          <path
            key={i}
            transform={`rotate(${a})`}
            d="M0 0 Q60 -30 150 10 Q80 0 0 12Z"
            fill={i % 2 ? "#2f8f4a" : "#3aa95a"}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        ))}
        <circle cx={0} cy={6} r={14} fill="#6b4024" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** Cartoon car (side view). driver: whether someone is at the wheel */
export const Car: React.FC<{ x: number; y: number; scale?: number; color: string; driver?: React.ReactNode; wheelSpin?: number; tilt?: number }> = ({
  x,
  y,
  scale = 1,
  color,
  driver,
  wheelSpin = 0,
  tilt = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
    <ellipse cx={0} cy={10} rx={260} ry={24} fill="#000" opacity={0.3} />
    <path d="M-250 -40 Q-260 -120 -180 -130 L-120 -132 Q-80 -230 20 -232 Q120 -230 160 -132 L220 -126 Q262 -110 256 -40 Z" fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-96 -136 Q-66 -206 10 -208 L10 -136Z" fill="#2a3550" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M30 -136 L30 -208 Q110 -204 136 -136Z" fill="#2a3550" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <clipPath id="carwin">
      <path d="M30 -136 L30 -208 Q110 -204 136 -136Z" />
    </clipPath>
    {driver && <g clipPath="url(#carwin)"><g transform="translate(80 -136)">{driver}</g></g>}
    <path d="M-96 -136 Q-66 -206 10 -208 L10 -136Z M30 -136 L30 -208 Q110 -204 136 -136Z" fill="#bfe6ff" opacity={0.35} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-70 -150 L-30 -196 M50 -150 L80 -196" stroke="#fff" strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" />
    <path d="M-250 -70 L256 -70" stroke="#000" strokeOpacity={0.18} strokeWidth={14} />
    <rect x={226} y={-100} width={30} height={20} rx={6} fill="#ffe58a" stroke={INK} strokeWidth={5} />
    {[-150, 150].map((wx) => (
      <g key={wx} transform={`translate(${wx} -30) rotate(${wheelSpin})`}>
        <circle r={56} fill="#1d1b22" stroke={INK} strokeWidth={8} />
        <circle r={26} fill="#9aa0ad" stroke={INK} strokeWidth={5} />
        <path d="M-26 0 L26 0 M0 -26 L0 26" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** Rounded badge / chip with icon text */
export const Chip: React.FC<{ x: number; y: number; text: string; color: string; scale?: number; icon?: string; w?: number; textColor?: string; size?: number }> = ({
  x,
  y,
  text,
  color,
  scale = 1,
  icon,
  w = 760,
  textColor = "#fff",
  size = 52,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-w / 2 + 8} y={-50 + 10} width={w} height={100} rx={50} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-50} width={w} height={100} rx={50} fill={color} stroke={INK} strokeWidth={8} />
    {icon && (
      <>
        <circle cx={-w / 2 + 52} cy={0} r={34} fill="#fff" stroke={INK} strokeWidth={6} />
        <SvgText x={-w / 2 + 52} y={16} size={44} fill={INK} sw={0}>
          {icon}
        </SvgText>
      </>
    )}
    <SvgText x={icon ? 34 : 0} y={size * 0.34} size={size} fill={textColor} sw={10}>
      {text}
    </SvgText>
  </g>
);

/** Balance scale */
export const Scale: React.FC<{ x: number; y: number; scale?: number; tilt: number; left: React.ReactNode; right: React.ReactNode }> = ({ x, y, scale = 1, tilt, left, right }) => {
  const rad = (tilt * Math.PI) / 180;
  const L = { x: -300 * Math.cos(rad), y: -300 * Math.sin(rad) };
  const R = { x: 300 * Math.cos(rad), y: 300 * Math.sin(rad) };
  const pan = (p: { x: number; y: number }, content: React.ReactNode, key: string) => (
    <g key={key} transform={`translate(${p.x} ${p.y})`}>
      <path d="M0 0 L-110 220 M0 0 L110 220" stroke={INK} strokeWidth={6} />
      <path d="M-150 220 Q0 300 150 220Z" fill="#e8b23a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <g transform="translate(0 210)">{content}</g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-30 520 L30 520 L16 0 L-16 0Z" fill="#c9952a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-160} y={510} width={320} height={50} rx={20} fill="#c9952a" stroke={INK} strokeWidth={8} />
      <g transform={`rotate(${tilt})`}>
        <rect x={-320} y={-14} width={640} height={28} rx={14} fill="#e8b23a" stroke={INK} strokeWidth={8} />
      </g>
      <circle r={36} fill="#ffd23f" stroke={INK} strokeWidth={8} />
      {pan(L, left, "l")}
      {pan(R, right, "r")}
    </g>
  );
};

/** Small walking/standing crowd person icon */
export const PersonIcon: React.FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-62} r={18} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M-24 0 L-22 -32 Q-20 -44 0 -44 Q20 -44 22 -32 L24 0Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** Generic white government palace with domes */
export const Palace: React.FC<{ x: number; y: number; scale?: number; dark?: number; flag?: React.ReactNode }> = ({ x, y, scale = 1, dark = 0, flag }) => {
  const wall = dark > 0.5 ? "#9c98a8" : "#f4f1ea";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-420} y={-60} width={840} height={60} fill="#cfcabd" stroke={INK} strokeWidth={7} />
      <rect x={-380} y={-300} width={760} height={240} fill={wall} stroke={INK} strokeWidth={7} />
      <rect x={-130} y={-380} width={260} height={320} fill={wall} stroke={INK} strokeWidth={7} />
      <path d="M-110 -380 Q0 -520 110 -380Z" fill={wall} stroke={INK} strokeWidth={7} />
      <rect x={-8} y={-560} width={16} height={110} fill={INK} />
      {flag && <g transform="translate(8 -556)">{flag}</g>}
      {[-300, 300].map((dx) => (
        <g key={dx}>
          <rect x={dx - 60} y={-360} width={120} height={60} fill={wall} stroke={INK} strokeWidth={7} />
          <path d={`M${dx - 54} -360 Q${dx} -440 ${dx + 54} -360Z`} fill={wall} stroke={INK} strokeWidth={7} />
        </g>
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={-350 + i * 82} y={-250} width={40} height={130} rx={18} fill={dark > 0.3 ? "#1d1a24" : "#5b7fae"} stroke={INK} strokeWidth={5} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={-110 + i * 42} y={-340} width={16} height={280} fill="#fffdf6" stroke={INK} strokeWidth={4} />
      ))}
      <rect x={-380} y={-300} width={760} height={300} fill="#000" opacity={dark * 0.35} />
    </g>
  );
};

/** Little flag on a pole */
export const Flag: React.FC<{ colors: string[]; w?: number; h?: number; wave?: number }> = ({ colors, w = 120, h = 80, wave = 0 }) => {
  const f = useCurrentFrame();
  const sh = colors.length;
  return (
    <g>
      {colors.map((c, i) => {
        const y0 = (h / sh) * i;
        const y1 = (h / sh) * (i + 1);
        const wv = (k: number) => Math.sin(f * 0.15 + k) * 6 * (1 + wave);
        return (
          <path
            key={i}
            d={`M0 ${y0} Q${w / 2} ${y0 + wv(0)} ${w} ${y0 + wv(1)} L${w} ${y1 + wv(1)} Q${w / 2} ${y1 + wv(0)} 0 ${y1}Z`}
            fill={c}
            stroke={INK}
            strokeWidth={4}
          />
        );
      })}
    </g>
  );
};
