import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Camera, LightRays, Particles, Stage } from "../components/fx";
import { Flag, Gangster, SvgText } from "../components/props";
import { HaitiBG } from "../components/backgrounds";
import { clamp, pop, rand, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("haiti");

const ChairPart: React.FC<{ f: number }> = ({ f }) => {
  const title = pop(f, W("Haití") - 2);
  const killed = W("asesinado");
  const flick = f < killed ? 1 : f < killed + 10 ? (rand(f) > 0.5 ? 1 : 0.2) : 0.15;
  const sashFall = tween(f, [killed + 2, killed + 18], [0, 1]);
  const date = pop(f, W("2021") - 2);
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#120d18" />
      {/* wall panels */}
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={-100 + i * 220} y={200} width={180} height={900} rx={14} fill="#1f1628" stroke="#2c2236" strokeWidth={6} />
      ))}
      <rect x={-600} y={1150} width={2280} height={1400} fill="#3a1e22" stroke={INK} strokeWidth={8} />
      <rect x={-600} y={1150} width={2280} height={1400} fill="url(#carpet)" opacity={0.4} />
      <defs>
        <pattern id="carpet" width="90" height="90" patternUnits="userSpaceOnUse">
          <path d="M45 10 L80 45 L45 80 L10 45Z" fill="none" stroke="#c9952a" strokeWidth={3} />
        </pattern>
        <radialGradient id="spot" cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#fff3c4" stopOpacity={0.55} />
          <stop offset="1" stopColor="#fff3c4" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* spotlight cone */}
      <path d="M440 -100 L640 -100 L900 1400 L180 1400Z" fill="url(#spot)" opacity={flick} />
      {/* presidential chair */}
      <g transform="translate(540 1260)">
        <ellipse cx={0} cy={10} rx={260} ry={40} fill="#000" opacity={0.4} />
        <path d="M-170 -700 Q-180 -860 0 -880 Q180 -860 170 -700 L170 -300 L-170 -300Z" fill="#8a1e2a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M-130 -690 Q-130 -800 0 -812 Q130 -800 130 -690 L130 -330 L-130 -330Z" fill="#a8293a" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-850} r={34} fill="#ffd23f" stroke={INK} strokeWidth={7} />
        <rect x={-220} y={-330} width={440} height={110} rx={30} fill="#b23a48" stroke={INK} strokeWidth={10} />
        <rect x={-250} y={-460} width={60} height={240} rx={24} fill="#c9952a" stroke={INK} strokeWidth={8} />
        <rect x={190} y={-460} width={60} height={240} rx={24} fill="#c9952a" stroke={INK} strokeWidth={8} />
        <rect x={-190} y={-220} width={36} height={220} fill="#c9952a" stroke={INK} strokeWidth={8} />
        <rect x={154} y={-220} width={36} height={220} fill="#c9952a" stroke={INK} strokeWidth={8} />
        {/* sash */}
        <g transform={`translate(${sashFall * 60} ${-560 + sashFall * 540}) rotate(${-30 + sashFall * 100})`}>
          <rect x={-40} y={-180} width={80} height={360} rx={16} fill="#1d3f91" stroke={INK} strokeWidth={7} />
          <rect x={0} y={-180} width={40} height={360} rx={0} fill="#d21034" />
          <rect x={-40} y={-180} width={80} height={360} rx={16} fill="none" stroke={INK} strokeWidth={7} />
        </g>
      </g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#000" opacity={(1 - flick) * 0.55} />
      <Particles n={30} color="#fff3c4" size={3} rise={0.3} opacity={0.35 * flick} area={[200, 0, 680, 1300]} />
      <g transform={`translate(540 230) scale(${title})`}>
        <g transform="translate(-300 -50)">
          <Flag colors={["#1d3f91", "#d21034"]} w={130} h={90} />
        </g>
        <SvgText x={60} y={40} size={130}>
          HAITÍ
        </SvgText>
      </g>
      <g transform={`translate(540 1500) scale(${date}) rotate(-4)`}>
        <rect x={-300} y={-80} width={600} height={140} rx={30} fill="#e8463a" stroke={INK} strokeWidth={9} />
        <SvgText x={0} y={22} size={70} sw={10}>
          7 JULIO 2021
        </SvgText>
      </g>
    </g>
  );
};

const CityPart: React.FC<{ f: number }> = ({ f }) => {
  const g = W("pandillas");
  const mapIn = pop(f, W("controlan") - 4);
  const fill = tween(f, [W("controlan"), W("90%") + 8], [0, 0.9]);
  const pct = Math.round(fill * 100);
  const capLbl = pop(f, W("capital") - 2);
  const roofGang = [
    { x: 120, y: 905, s: 0.32 },
    { x: 330, y: 990, s: 0.36 },
    { x: 560, y: 880, s: 0.3 },
    { x: 760, y: 1000, s: 0.36 },
    { x: 960, y: 920, s: 0.32 },
    { x: 220, y: 1350, s: 0.6 },
    { x: 840, y: 1380, s: 0.62 },
  ];
  return (
    <g>
      <HaitiBG chaos={0.75} dusk={0.75} id="s5" />
      {roofGang.map((gg, i) => (
        <Gangster key={i} x={gg.x} y={gg.y} scale={gg.s * pop(f, g - 6 + i * 3, 30, 10)} seed={20 + i} flip={i % 2 === 1} />
      ))}
      <rect x={-600} y={-600} width={2280} height={3120} fill="#0b0710" opacity={mapIn * 0.45} />
      {mapIn > 0.01 && (
        <g transform={`translate(540 560) scale(${mapIn}) rotate(${(1 - mapIn) * -8})`}>
          <rect x={-420} y={-360} width={840} height={720} rx={40} fill="#efe3c8" stroke={INK} strokeWidth={10} />
          <defs>
            <clipPath id="cityclip">
              <path d="M-330 -120 Q-300 -280 -80 -270 Q120 -300 260 -200 Q360 -100 320 80 Q300 240 120 270 Q-60 300 -200 240 Q-360 160 -330 -120Z" />
            </clipPath>
          </defs>
          {/* sea */}
          <path d="M-420 -360 L-60 -360 Q-140 -300 -330 -200 L-420 -160Z" fill="#7cc4ff" stroke={INK} strokeWidth={6} />
          <path d="M-330 -120 Q-300 -280 -80 -270 Q120 -300 260 -200 Q360 -100 320 80 Q300 240 120 270 Q-60 300 -200 240 Q-360 160 -330 -120Z" fill="#fffaf0" stroke={INK} strokeWidth={8} />
          <g clipPath="url(#cityclip)">
            {/* streets */}
            {Array.from({ length: 8 }).map((_, i) => (
              <path key={i} d={`M-400 ${-300 + i * 80} L400 ${-260 + i * 80}`} stroke="#d8ccb0" strokeWidth={10} />
            ))}
            {Array.from({ length: 8 }).map((_, i) => (
              <path key={`v${i}`} d={`M${-360 + i * 100} -320 L${-320 + i * 100} 320`} stroke="#d8ccb0" strokeWidth={10} />
            ))}
            {/* red takeover radiating from the edges toward a shrinking safe zone */}
            <circle cx={60} cy={20} r={700} fill="none" stroke="#e8463a" strokeWidth={interpolate(fill, [0, 0.9], [0, 1180], clamp)} opacity={0.88} />
            {Array.from({ length: 18 }).map((_, i) => {
              const a = (i / 18) * Math.PI * 2;
              const r = 380 - fill * 300 + Math.sin(f * 0.2 + i) * 8;
              return <circle key={i} cx={60 + Math.cos(a) * r} cy={20 + Math.sin(a) * r * 0.8} r={30} fill="#e8463a" opacity={fill > 0.05 ? 0.8 : 0} />;
            })}
          </g>
          <path d="M-330 -120 Q-300 -280 -80 -270 Q120 -300 260 -200 Q360 -100 320 80 Q300 240 120 270 Q-60 300 -200 240 Q-360 160 -330 -120Z" fill="none" stroke={INK} strokeWidth={8} />
          <g transform="translate(60 20)">
            <circle r={18} fill="#2f6fdb" stroke={INK} strokeWidth={5} />
          </g>
          <SvgText x={0} y={-10} size={190} fill="#fff" stroke={INK} sw={18}>
            {`${pct}%`}
          </SvgText>
          <g transform={`scale(${capLbl})`}>
            <SvgText x={0} y={110} size={54} fill="#e8463a" sw={10}>
              PUERTO PRÍNCIPE
            </SvgText>
          </g>
        </g>
      )}
      <LightRays x={200} y={-200} color="#ffb36b" opacity={0.15} angle={70} />
    </g>
  );
};

export const S5Haiti: React.FC = () => {
  const f = useF();
  const cut = W("Hoy") - 4;
  const x = tween(f, [cut - 4, cut + 8], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#120d18" }}>
      {x < 1 && (
        <Camera
          keys={[
            { f: -8, s: 1.05, y: -60 },
            { f: W("presidente"), s: 1.15, y: 80 },
            { f: W("asesinado") + 4, s: 1.3, y: 140 },
            { f: W("2021"), s: 1.05, y: 0 },
          ]}
        >
          <Stage style={{ opacity: 1 - x }}>
            <ChairPart f={f} />
          </Stage>
        </Camera>
      )}
      {x > 0 && (
        <Camera
          keys={[
            { f: cut - 4, s: 1.3, y: 220 },
            { f: W("pandillas") + 10, s: 1.0, y: 0 },
            { f: W("controlan"), s: 1.0 },
            { f: W("90%") + 10, s: 1.1, y: 140 },
            { f: 240, s: 1.12, y: 140 },
          ]}
        >
          <Stage style={{ opacity: x }}>
            <CityPart f={f} />
          </Stage>
        </Camera>
      )}
    </AbsoluteFill>
  );
};
