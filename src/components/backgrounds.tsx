import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { INK } from "../lib/colors";
import { rand } from "../lib/anim";
import { House, Palm } from "./props";
import { LightRays, Particles, Smoke } from "./fx";

const lerpC = (t: number, a: string, b: string) => interpolateColors(t, [0, 1], [a, b]);

/** El Salvador: volcano, colonial church, houses and palms. night: 0 = sunny day, 1 = night */
export const SalvadorBG: React.FC<{ night: number; w?: number; h?: number; horizon?: number; showStreetLamp?: boolean; id?: string }> = ({
  night,
  w = 1080,
  h = 1920,
  horizon = 1180,
  showStreetLamp = true,
  id = "sv",
}) => {
  const f = useCurrentFrame();
  const skyTop = lerpC(night, "#53b4ff", "#0d1030");
  const skyBot = lerpC(night, "#ffe2a8", "#3a2d5c");
  const volc = lerpC(night, "#6d8fb5", "#1d1d3d");
  const hill = lerpC(night, "#4f9a5a", "#18263a");
  const street = lerpC(night, "#b9a58e", "#2a2633");
  const dim = night * 0.55;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
        <radialGradient id={`${id}sun`}>
          <stop offset="0" stopColor="#fff6c9" stopOpacity={1} />
          <stop offset="1" stopColor="#ffd36b" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-400} y={-400} width={w + 800} height={h + 800} fill={`url(#${id}sky)`} />
      {/* sun / moon */}
      <circle cx={w * 0.78} cy={horizon * 0.28 + night * 60} r={260} fill={`url(#${id}sun)`} opacity={1 - night * 0.85} />
      <circle cx={w * 0.78} cy={horizon * 0.28 + night * 60} r={74} fill={lerpC(night, "#fff4b8", "#e9ecff")} stroke={INK} strokeWidth={6} />
      {night > 0.3 && <Particles n={50} color="#ffffff" size={3} rise={0} area={[0, 0, w, horizon * 0.7]} opacity={night * 0.8} seed={4} />}
      {/* clouds */}
      {[0, 1, 2].map((i) => {
        const cx = ((i * 420 + f * (0.4 + i * 0.15)) % (w + 600)) - 300;
        const cy = 220 + i * 160;
        return (
          <g key={i} transform={`translate(${cx} ${cy})`} opacity={0.9 - night * 0.6}>
            <path d="M-120 20 Q-130 -30 -70 -34 Q-50 -80 10 -70 Q60 -100 100 -40 Q150 -36 140 20Z" fill={lerpC(night, "#ffffff", "#3c3a66")} stroke={INK} strokeWidth={6} />
          </g>
        );
      })}
      {/* volcano */}
      <path d={`M${w * 0.05} ${horizon - 120} L${w * 0.38} ${horizon - 560} Q${w * 0.45} ${horizon - 590} ${w * 0.52} ${horizon - 560} L${w * 0.95} ${horizon - 120}Z`} fill={volc} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M${w * 0.38} ${horizon - 560} Q${w * 0.45} ${horizon - 520} ${w * 0.52} ${horizon - 560} L${w * 0.58} ${horizon - 480} Q${w * 0.45} ${horizon - 440} ${w * 0.32} ${horizon - 480}Z`} fill="#ffffff" opacity={0.25} />
      <path d={`M-200 ${horizon - 60} Q${w * 0.25} ${horizon - 260} ${w * 0.55} ${horizon - 150} Q${w * 0.8} ${horizon - 260} ${w + 200} ${horizon - 120} L${w + 200} ${horizon + 40} L-200 ${horizon + 40}Z`} fill={hill} stroke={INK} strokeWidth={7} />
      {/* colonial church */}
      <g transform={`translate(${w * 0.55} ${horizon})`}>
        <rect x={-150} y={-300} width={300} height={300} fill={lerpC(night, "#f3e2c3", "#4a4466")} stroke={INK} strokeWidth={7} />
        <path d="M-80 -300 Q0 -420 80 -300Z" fill={lerpC(night, "#e8b65a", "#5a4a50")} stroke={INK} strokeWidth={7} />
        <rect x={-210} y={-380} width={70} height={380} fill={lerpC(night, "#f7ead2", "#4f4a6c")} stroke={INK} strokeWidth={7} />
        <rect x={140} y={-380} width={70} height={380} fill={lerpC(night, "#f7ead2", "#4f4a6c")} stroke={INK} strokeWidth={7} />
        <path d="M-218 -380 L-175 -440 L-132 -380Z M132 -380 L175 -440 L218 -380Z" fill={lerpC(night, "#e8b65a", "#5a4a50")} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-40 0 L-40 -110 Q0 -160 40 -110 L40 0Z" fill="#5a3a2a" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-220} r={30} fill={night > 0.5 ? "#ffd979" : "#9fc8ff"} stroke={INK} strokeWidth={6} />
      </g>
      {/* houses */}
      {[
        { x: -60, w: 230, h: 300, wall: "#ff9e7a", roof: "#c0503a" },
        { x: 160, w: 200, h: 250, wall: "#7fd1c2", roof: "#2e7f73" },
        { x: 780, w: 220, h: 280, wall: "#ffd36b", roof: "#c0853a" },
        { x: 990, w: 220, h: 330, wall: "#b9a3ff", roof: "#6a52b8" },
      ].map((hh, i) => (
        <g key={i} opacity={1}>
          <House x={hh.x} y={horizon + 60} w={hh.w} h={hh.h} wall={lerpC(night * 0.85, hh.wall, "#2d2a46")} roof={lerpC(night * 0.85, hh.roof, "#1d1a2e")} seed={i + 3} lit={night * 0.6} />
        </g>
      ))}
      <Palm x={120} y={horizon + 70} scale={1.1} seed={1} />
      <Palm x={980} y={horizon + 80} scale={0.95} seed={2} />
      {/* street */}
      <rect x={-400} y={horizon + 50} width={w + 800} height={h - horizon + 400} fill={street} stroke={INK} strokeWidth={7} />
      <rect x={-400} y={horizon + 50} width={w + 800} height={40} fill="#000" opacity={0.12} />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={-300 + i * 230} y={horizon + 330} width={130} height={18} rx={9} fill={lerpC(night, "#f6efe0", "#5a566a")} opacity={0.8} />
      ))}
      {showStreetLamp && (
        <g transform={`translate(${w * 0.86} ${horizon + 120})`}>
          <rect x={-10} y={-520} width={20} height={520} fill="#2a2a35" stroke={INK} strokeWidth={5} />
          <path d="M0 -520 Q0 -560 -60 -560 L-90 -560" fill="none" stroke="#2a2a35" strokeWidth={14} />
          <path d="M-120 -560 L-60 -560 L-70 -530 L-110 -530Z" fill="#3a3a48" stroke={INK} strokeWidth={5} />
          {night > 0.3 && (
            <>
              <path d="M-112 -530 L-68 -530 L40 100 L-220 100Z" fill="#ffe7a1" opacity={night * (0.22 + 0.06 * Math.sin(f * 0.8) * (rand(Math.floor(f / 6)) > 0.85 ? 3 : 0))} />
              <ellipse cx={-90} cy={-528} rx={22} ry={8} fill="#fff3c4" />
            </>
          )}
        </g>
      )}
      {night < 0.5 && <LightRays x={w * 0.78} y={horizon * 0.28} opacity={(0.5 - night) * 0.6} angle={110} spread={80} />}
      <rect x={-400} y={-400} width={w + 800} height={h + 800} fill="#0b0b30" opacity={dim * 0.4} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

/** Haiti: hillside of stacked colourful houses, hazy orange sky, smoke */
export const HaitiBG: React.FC<{ w?: number; h?: number; horizon?: number; chaos: number; dusk?: number; id?: string }> = ({
  w = 1080,
  h = 1920,
  horizon = 1180,
  chaos,
  dusk = 0.5,
  id = "ht",
}) => {
  const skyTop = lerpC(dusk, "#ffb36b", "#3a2140");
  const skyBot = lerpC(dusk, "#ffe0a0", "#c4573a");
  const hillCols = ["#4aa3df", "#ff7eb0", "#ffd23f", "#6fd08c", "#ff8a4c", "#b28dff", "#5fd3d0"];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBot} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={w + 800} height={h + 800} fill={`url(#${id}sky)`} />
      <circle cx={w * 0.22} cy={horizon * 0.36} r={90} fill="#ffcf7a" stroke={INK} strokeWidth={6} opacity={0.9 - chaos * 0.5} />
      {/* distant mountains */}
      <path d={`M-200 ${horizon - 420} Q${w * 0.2} ${horizon - 700} ${w * 0.45} ${horizon - 500} Q${w * 0.7} ${horizon - 760} ${w + 200} ${horizon - 480} L${w + 200} ${horizon} L-200 ${horizon}Z`} fill={lerpC(dusk, "#8a6a8f", "#3d2a46")} stroke={INK} strokeWidth={7} />
      {/* stacked hillside houses */}
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 9 }).map((__, c) => {
          const s = row * 13 + c;
          const hw = 110 + rand(s) * 60;
          const hh = 90 + rand(s + 2) * 70;
          const x = -120 + c * 150 + (row % 2) * 70 + rand(s + 5) * 20;
          const y = horizon - 380 + row * 95 + Math.sin(c * 0.7) * 20;
          const wall = lerpC(dusk * 0.6 + chaos * 0.2, hillCols[s % hillCols.length], "#3a2a3a");
          return (
            <g key={s} transform={`translate(${x} ${y})`}>
              <rect x={0} y={-hh} width={hw} height={hh} fill={wall} stroke={INK} strokeWidth={5} />
              <rect x={0} y={-hh - 14} width={hw} height={16} fill={lerpC(dusk, "#d9d2c4", "#5a4a4a")} stroke={INK} strokeWidth={5} />
              <rect x={hw * 0.25} y={-hh + 22} width={26} height={30} fill={chaos > 0.5 && rand(s + 9) > 0.6 ? "#ff9a3c" : "#2a2235"} stroke={INK} strokeWidth={4} />
              <rect x={hw * 0.6} y={-hh + 22} width={26} height={30} fill="#2a2235" stroke={INK} strokeWidth={4} />
            </g>
          );
        }),
      )}
      {chaos > 0.05 && (
        <>
          <Smoke x={w * 0.18} y={horizon - 200} scale={0.8} seed={1} opacity={chaos * 0.85} />
          <Smoke x={w * 0.7} y={horizon - 260} scale={1.0} seed={3} opacity={chaos * 0.85} />
          <Smoke x={w * 0.45} y={horizon - 120} scale={0.6} seed={6} opacity={chaos * 0.7} color="#4a3f4a" />
        </>
      )}
      {/* ground street */}
      <rect x={-400} y={horizon} width={w + 800} height={h - horizon + 400} fill={lerpC(dusk, "#9b7f66", "#3c2c2c")} stroke={INK} strokeWidth={7} />
      <rect x={-400} y={horizon} width={w + 800} height={36} fill="#000" opacity={0.15} />
      {Array.from({ length: 10 }).map((_, i) => (
        <ellipse key={i} cx={-200 + rand(i * 4) * (w + 400)} cy={horizon + 120 + rand(i * 7) * 500} rx={30 + rand(i) * 40} ry={8 + rand(i + 1) * 8} fill="#000" opacity={0.15} />
      ))}
      <Particles n={Math.round(40 * chaos)} color="#ff9a3c" size={4} rise={2} seed={9} opacity={0.8} />
      <rect x={-400} y={-400} width={w + 800} height={h + 800} fill="#ff4a1a" opacity={chaos * 0.1} style={{ mixBlendMode: "overlay" }} />
    </g>
  );
};
