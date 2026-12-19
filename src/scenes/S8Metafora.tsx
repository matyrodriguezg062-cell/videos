import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Camera, LightRays, Smoke, SpeedLines, Stage } from "../components/fx";
import { Character, PRESIDENT } from "../components/Character";
import { Car, Chip, Flag, SvgText } from "../components/props";
import { clamp, pop, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("metafora");

const Road: React.FC<{ sky: [string, string]; id: string; slope?: number }> = ({ sky, id, slope = 0 }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={sky[0]} />
        <stop offset="1" stopColor={sky[1]} />
      </linearGradient>
    </defs>
    <rect x={-600} y={-600} width={2280} height={3120} fill={`url(#${id})`} />
    <path d={`M-600 ${1050 - slope} Q300 ${900 - slope} 540 ${980} Q800 ${1060 + slope} 1680 ${1000 + slope} L1680 2600 L-600 2600Z`} fill="#4f8a4a" stroke={INK} strokeWidth={8} />
    <g transform={`rotate(${slope / 30} 540 1300)`}>
      <rect x={-600} y={1180} width={2280} height={260} fill="#3b3b48" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-600 + i * 220} y={1300} width={120} height={18} rx={9} fill="#fffaf0" />
      ))}
    </g>
  </g>
);

export const S8Metafora: React.FC = () => {
  const f = useF();
  const pan = tween(f, [W("El") - 10, W("El") + 6], [0, 1]);
  // Haiti car: swerving, nobody at the wheel
  const swerve = Math.sin(f * 0.22) * 90;
  const tilt = Math.cos(f * 0.22) * 8;
  const q = pop(f, W("conductor") - 4);
  const lbl1 = pop(f, W("conductor"));
  // El Salvador car: straight, too fast, no brakes
  const speed = interpolate(f, [W("El"), W("frenos") + 20], [0.4, 1.4], clamp);
  const lbl2 = pop(f, W("frenos"));
  const brake = pop(f, W("sin", 1) - 2);
  const shake = f > W("El") ? Math.sin(f * 2.1) * 4 * speed : 0;

  return (
    <AbsoluteFill style={{ background: "#111" }}>
      <Camera
        keys={[
          { f: -8, s: 1.15 },
          { f: W("conductor"), s: 1.02 },
          { f: W("El"), s: 1.0 },
          { f: 150, s: 1.1, y: 40 },
        ]}
      >
        {/* HAITI */}
        {pan < 1 && (
          <Stage style={{ transform: `translateX(${-pan * 1200}px)` }}>
            <Road sky={["#ff9e6b", "#ffd9a0"]} id="rd1" />
            <Smoke x={200} y={1100} scale={0.6} seed={2} opacity={0.7} />
            <g transform={`translate(${540 + swerve} 1330)`}>
              <Car x={0} y={0} scale={1.25} color="#d21034" tilt={tilt} wheelSpin={f * 14} />
              <g transform={`translate(${130} ${-420}) scale(${q})`}>
                <circle r={70} fill="#fffaf0" stroke={INK} strokeWidth={8} />
                <SvgText x={0} y={34} size={100} fill="#e8463a" sw={0}>
                  ?
                </SvgText>
              </g>
              {/* skid marks */}
              <path d={`M-300 60 Q-500 ${60 + Math.sin(f * 0.22 - 1) * 80} -800 60`} stroke="#111" strokeOpacity={0.4} strokeWidth={16} fill="none" />
            </g>
            <g transform="translate(110 260)">
              <Flag colors={["#1d3f91", "#d21034"]} w={130} h={88} />
              <SvgText x={160} y={70} size={96} anchor="start">
                HAITÍ
              </SvgText>
            </g>
            <Chip x={540} y={540} w={760} text="SIN CONDUCTOR" color="#e8463a" scale={lbl1} size={64} />
          </Stage>
        )}
        {/* EL SALVADOR */}
        {pan > 0 && (
          <Stage style={{ transform: `translateX(${(1 - pan) * 1200}px)` }}>
            <Road sky={["#4aa8ff", "#d9f0ff"]} id="rd2" />
            <LightRays x={900} y={100} opacity={0.3} angle={120} />
            <SpeedLines opacity={0.25 + speed * 0.25} />
            <g transform={`translate(${540} ${1330 + shake})`}>
              {/* motion streaks */}
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={-700 - i * 40} y={-200 + i * 50} width={360 * speed} height={14} rx={7} fill="#fff" opacity={0.7} />
              ))}
              <Car
                x={0}
                y={0}
                scale={1.25}
                color="#2f6fdb"
                tilt={-2}
                wheelSpin={f * 30 * speed}
                driver={<Character look={PRESIDENT} x={0} y={210} scale={0.42} expression="determined" shadow={false} seed={3} lookX={1} />}
              />
            </g>
            <g transform="translate(70 260)">
              <Flag colors={["#2f6fdb", "#ffffff", "#2f6fdb"]} w={130} h={88} />
              <SvgText x={160} y={70} size={84} anchor="start">
                EL SALVADOR
              </SvgText>
            </g>
            {/* brake pedal, crossed out */}
            <g transform={`translate(860 620) scale(${brake})`}>
              <circle r={110} fill="#fffaf0" stroke={INK} strokeWidth={9} />
              <rect x={-50} y={-60} width={100} height={110} rx={20} fill="#3b3b48" stroke={INK} strokeWidth={7} />
              <rect x={-40} y={-40} width={80} height={10} fill="#777" />
              <rect x={-40} y={-10} width={80} height={10} fill="#777" />
              <rect x={-40} y={20} width={80} height={10} fill="#777" />
              <path d="M-80 -80 L80 80" stroke="#e8463a" strokeWidth={20} strokeLinecap="round" />
              <circle r={110} fill="none" stroke="#e8463a" strokeWidth={16} />
            </g>
            <Chip x={420} y={560} w={620} text="SIN FRENOS" color="#e8463a" scale={lbl2} size={70} />
          </Stage>
        )}
      </Camera>
    </AbsoluteFill>
  );
};
