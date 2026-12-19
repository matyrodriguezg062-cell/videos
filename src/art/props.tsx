import React from "react";
import { INK, OUTLINE } from "../lib";

const s = {
  stroke: INK,
  strokeWidth: OUTLINE,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

/** Thermometer whose bulb is a suitcase. level 0..1 */
export const Thermometer: React.FC<{ level: number; color?: string; shake?: number }> = ({
  level,
  color = "#e8433a",
  shake = 0,
}) => {
  const tubeTop = -760;
  const tubeBottom = -150;
  const fillTop = tubeBottom - (tubeBottom - tubeTop) * level;
  return (
    <g transform={`rotate(${shake})`}>
      <rect x={-70} y={tubeTop - 70} width={140} height={tubeBottom - tubeTop + 120} rx={70} fill="#eef3f8" {...s} />
      <rect x={-34} y={fillTop} width={68} height={tubeBottom - fillTop + 20} fill={color} />
      <rect x={-34} y={tubeTop - 40} width={68} height={tubeBottom - tubeTop + 60} rx={34} fill="none" {...s} strokeWidth={5} />
      <rect x={-24} y={tubeTop - 20} width={14} height={tubeBottom - tubeTop} rx={7} fill="#fff" opacity={0.7} />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = tubeBottom - ((tubeBottom - tubeTop) * (i + 1)) / 10;
        return <path key={i} d={`M 70 ${y} L ${i % 2 ? 100 : 120} ${y}`} {...s} strokeWidth={6} />;
      })}
      {/* suitcase bulb */}
      <g transform="translate(0 -40)">
        <path d="M -50 -70 L -50 -100 Q 0 -130 50 -100 L 50 -70" fill="none" {...s} strokeWidth={14} />
        <rect x={-150} y={-80} width={300} height={220} rx={36} fill={color} {...s} />
        <rect x={-150} y={-10} width={300} height={26} fill="rgba(0,0,0,0.18)" />
        <rect x={-110} y={-80} width={26} height={220} fill="#a8542a" opacity={0.55} />
        <rect x={84} y={-80} width={26} height={220} fill="#a8542a" opacity={0.55} />
        <rect x={-130} y={-66} width={60} height={20} rx={10} fill="#fff" opacity={0.35} />
      </g>
    </g>
  );
};

export const Suitcase: React.FC<{ color?: string; scale?: number }> = ({ color = "#d9603b", scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <path d="M -30 -90 L -30 -112 Q 0 -130 30 -112 L 30 -90" fill="none" {...s} strokeWidth={10} />
    <rect x={-90} y={-92} width={180} height={130} rx={22} fill={color} {...s} />
    <rect x={-64} y={-92} width={16} height={130} fill="rgba(0,0,0,0.2)" />
    <rect x={48} y={-92} width={16} height={130} fill="rgba(0,0,0,0.2)" />
  </g>
);

/** Oil pumpjack. phase drives the nodding. rust 0..1 */
export const Pumpjack: React.FC<{ phase: number; rust?: number }> = ({ phase, rust = 0 }) => {
  const a = Math.sin(phase) * 14;
  const body = rust > 0.5 ? "#8a5a3c" : "#e0b23a";
  const dark = rust > 0.5 ? "#5e3b27" : "#b8861e";
  return (
    <g>
      <rect x={-260} y={-30} width={520} height={40} rx={8} fill="#6d6f78" {...s} />
      <path d="M -60 -30 L 0 -330 L 60 -30 Z" fill={dark} {...s} />
      <path d="M -30 -30 L 0 -260 L 30 -30" fill="none" {...s} strokeWidth={5} />
      <g transform={`translate(0 -330) rotate(${a})`}>
        <rect x={-260} y={-26} width={420} height={52} rx={14} fill={body} {...s} />
        <path d="M -260 -60 Q -330 0 -260 60 L -232 60 L -232 -60 Z" fill={body} {...s} />
        <circle cx={0} cy={0} r={18} fill="#444" {...s} strokeWidth={5} />
      </g>
      <g transform={`translate(150 ${-330 + Math.sin((a * Math.PI) / 180) * -150})`}>
        <path d={`M 0 0 L 40 ${280 + Math.sin((a * Math.PI) / 180) * 150}`} {...s} strokeWidth={8} />
      </g>
      <g transform={`translate(190 -110) rotate(${phase * 57})`}>
        <circle r={70} fill={body} {...s} />
        <rect x={-14} y={-70} width={28} height={70} fill={dark} />
      </g>
      <path d="M -270 -30 L -270 -140 L -230 -140 L -230 -30" fill="#555" {...s} />
      {rust > 0.2 &&
        [[-120, -330], [60, -340], [-20, -120]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={14 * rust} fill="#6b3a22" opacity={0.8} />
        ))}
    </g>
  );
};

export const Barrel: React.FC<{ color?: string }> = ({ color = "#2b2f3a" }) => (
  <g>
    <rect x={-60} y={-170} width={120} height={170} rx={16} fill={color} {...s} />
    <path d="M -60 -120 L 60 -120 M -60 -50 L 60 -50" {...s} strokeWidth={6} />
    <ellipse cx={0} cy={-170} rx={60} ry={14} fill="#41475a" {...s} strokeWidth={5} />
    <path d="M -18 -96 Q 0 -126 18 -96 Q 18 -76 0 -74 Q -18 -76 -18 -96 Z" fill="#f2c230" stroke="none" />
  </g>
);

export const Coin: React.FC<{ r?: number }> = ({ r = 46 }) => (
  <g>
    <circle r={r} fill="#f7c948" {...s} />
    <circle r={r * 0.68} fill="none" stroke="#d39b1f" strokeWidth={6} />
    <text y={r * 0.32} textAnchor="middle" fontSize={r} fontWeight={900} fill="#b07a10" fontFamily="Nunito, sans-serif">
      $
    </text>
  </g>
);

export const Bill: React.FC<{ rot?: number }> = ({ rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-70} y={-36} width={140} height={72} rx={8} fill="#9fd49a" {...s} strokeWidth={5} />
    <circle r={20} fill="#6fb36a" stroke={INK} strokeWidth={4} />
    <text y={8} textAnchor="middle" fontSize={24} fontWeight={900} fill="#2e6b2a" fontFamily="Nunito, sans-serif">
      Bs
    </text>
  </g>
);

/** Generic government palace — columns + dome, flag colours on top. */
export const Palace: React.FC<{ crack?: number }> = ({ crack = 0 }) => (
  <g>
    <rect x={-330} y={-60} width={660} height={60} fill="#d9cbb3" {...s} />
    <rect x={-300} y={-380} width={600} height={320} fill="#efe4cf" {...s} />
    {[-240, -120, 0, 120, 240].map((x) => (
      <rect key={x} x={x - 26} y={-360} width={52} height={300} fill="#fbf6ea" {...s} strokeWidth={5} />
    ))}
    <path d="M -340 -380 L 0 -520 L 340 -380 Z" fill="#e3d4b8" {...s} />
    <path d="M -120 -520 Q 0 -660 120 -520 Z" fill="#c8b48e" {...s} />
    <path d="M 0 -640 L 0 -760" {...s} strokeWidth={6} />
    <rect x={0} y={-760} width={120} height={22} fill="#f6c700" stroke={INK} strokeWidth={4} />
    <rect x={0} y={-738} width={120} height={22} fill="#1f4fbf" stroke={INK} strokeWidth={4} />
    <rect x={0} y={-716} width={120} height={22} fill="#d2232a" stroke={INK} strokeWidth={4} />
    {crack > 0 && (
      <path
        d={`M -60 -520 L -40 -460 L -80 -400 L -30 -300 L -70 ${-300 + 240 * crack}`}
        fill="none"
        {...s}
        strokeWidth={8}
        strokeDasharray={600}
        strokeDashoffset={600 * (1 - crack)}
      />
    )}
  </g>
);

/** Little house, used for the sanctions / home scenes. */
export const House: React.FC<{ crack?: number; light?: number; door?: number }> = ({
  crack = 0,
  light = 0,
  door = 0,
}) => (
  <g>
    <rect x={-220} y={-300} width={440} height={300} fill="#f2d39a" {...s} />
    <path d="M -270 -290 L 0 -500 L 270 -290 Z" fill="#c4553b" {...s} />
    <rect x={-160} y={-230} width={110} height={100} fill={light > 0 ? `rgba(255,214,120,${0.4 + light * 0.6})` : "#8fb7d8"} {...s} />
    <path d="M -105 -230 L -105 -130 M -160 -180 L -50 -180" {...s} strokeWidth={5} />
    <rect x={40} y={-200} width={110} height={200} fill={`rgba(255,214,120,${light})`} {...s} />
    <g transform={`translate(40 -200) scale(${1 - door * 0.85} 1)`}>
      <rect x={0} y={0} width={110} height={200} fill="#7a4a2e" {...s} />
      <circle cx={88} cy={110} r={8} fill="#f2c230" />
    </g>
    {crack > 0 && (
      <path
        d="M -20 -470 L 10 -390 L -30 -310 L 20 -240 L -10 -150 L 30 -60"
        fill="none"
        {...s}
        strokeWidth={9}
        strokeDasharray={520}
        strokeDashoffset={520 * (1 - crack)}
      />
    )}
  </g>
);

export const Cloud: React.FC<{ dark?: boolean; scale?: number }> = ({ dark = false, scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <path
      d="M -220 40 Q -260 -40 -170 -60 Q -160 -150 -60 -130 Q 0 -200 90 -140 Q 190 -160 190 -60 Q 270 -40 230 40 Z"
      fill={dark ? "#4b4f63" : "#ffffff"}
      {...s}
    />
    <path d="M -200 30 Q 0 60 210 30 L 230 40 L -220 40 Z" fill={dark ? "#363a4b" : "#dfe8f2"} />
  </g>
);

export const Bolt: React.FC = () => (
  <path d="M 20 0 L -30 110 L 10 110 L -20 220 L 70 80 L 25 80 L 55 0 Z" fill="#ffd84a" {...s} />
);

export const PriceTag: React.FC<{ text: string; color?: string }> = ({ text, color = "#ffe08a" }) => (
  <g>
    <path d="M -150 -50 L 120 -50 L 170 0 L 120 50 L -150 50 Z" fill={color} {...s} />
    <circle cx={118} cy={0} r={10} fill="#fff" {...s} strokeWidth={4} />
    <text x={-20} y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK} fontFamily="Nunito, sans-serif">
      {text}
    </text>
  </g>
);

export const Lock: React.FC = () => (
  <g>
    <path d="M -30 -20 L -30 -50 Q 0 -86 30 -50 L 30 -20" fill="none" {...s} strokeWidth={10} />
    <rect x={-46} y={-24} width={92} height={74} rx={12} fill="#9aa3b5" {...s} />
    <circle cy={8} r={9} fill={INK} />
  </g>
);

export const Bus: React.FC<{ wheel: number }> = ({ wheel }) => (
  <g>
    <rect x={-380} y={-300} width={760} height={250} rx={40} fill="#f2b632" {...s} />
    <rect x={-380} y={-130} width={760} height={30} fill="#d1902a" />
    {[-300, -150, 0, 150].map((x) => (
      <rect key={x} x={x} y={-270} width={120} height={100} rx={14} fill="#bfe3f5" {...s} strokeWidth={5} />
    ))}
    <rect x={290} y={-270} width={70} height={160} rx={10} fill="#bfe3f5" {...s} strokeWidth={5} />
    {[-230, 230].map((x) => (
      <g key={x} transform={`translate(${x} -50) rotate(${wheel})`}>
        <circle r={58} fill="#2b2b33" {...s} />
        <circle r={22} fill="#b8bcc8" />
        <rect x={-4} y={-50} width={8} height={30} fill="#b8bcc8" />
      </g>
    ))}
  </g>
);

export const Plane: React.FC = () => (
  <g>
    <path d="M -160 0 Q -170 -30 -120 -30 L 150 -30 Q 200 -20 200 0 Q 200 20 150 30 L -120 30 Q -170 30 -160 0 Z" fill="#f4f6fa" {...s} />
    <path d="M -20 -20 L 60 -120 L 100 -120 L 60 -20 Z" fill="#3d6fd1" {...s} />
    <path d="M -20 20 L 60 110 L 100 110 L 60 20 Z" fill="#3d6fd1" {...s} />
    <path d="M -150 -20 L -170 -80 L -130 -80 L -110 -24 Z" fill="#3d6fd1" {...s} />
    {[-60, -20, 20, 60, 100].map((x) => (
      <circle key={x} cx={x} cy={-4} r={8} fill="#8fc1e8" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);
