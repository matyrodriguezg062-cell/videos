import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Camera, Particles, Stage } from "../components/fx";
import { ANA, Character, JEAN } from "../components/Character";
import { Flag, Gangster, Palace, SvgText } from "../components/props";
import { HaitiBG, SalvadorBG } from "../components/backgrounds";
import { clamp, pop, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("hook");

const Pin: React.FC<{ x: number; y: number; color: string; s: number; label: string; labelDx?: number }> = ({ x, y, color, s, label, labelDx = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={40} ry={12} fill="#000" opacity={0.3} />
    <circle cx={0} cy={0} r={70} fill={color} opacity={0.25} />
    <path d="M0 0 Q-60 -80 -60 -120 A60 60 0 1 1 60 -120 Q60 -80 0 0Z" fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <circle cx={0} cy={-122} r={24} fill="#fff" stroke={INK} strokeWidth={6} />
    <SvgText x={labelDx} y={-210} size={66} sw={14}>
      {label}
    </SvgText>
  </g>
);

const MapLayer: React.FC<{ f: number }> = ({ f }) => {
  const p1 = pop(f, W("países") - 2);
  const p2 = pop(f, W("países") + 8);
  const arc = tween(f, [W("mismo"), W("continente") + 14], [0, 1]);
  const lbl = pop(f, W("continente"));
  const wave = (k: number) => Math.sin(f * 0.05 + k) * 6;
  return (
    <g>
      <defs>
        <radialGradient id="ocean" cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor="#3fa9e8" />
          <stop offset="1" stopColor="#123f7a" />
        </radialGradient>
        <pattern id="waves" width="120" height="60" patternUnits="userSpaceOnUse">
          <path d="M0 30 Q30 18 60 30 T120 30" fill="none" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={4} />
        </pattern>
      </defs>
      <rect x={-500} y={-500} width={2080} height={2920} fill="url(#ocean)" />
      <rect x={-500} y={-500 + wave(0)} width={2080} height={2920} fill="url(#waves)" />
      {/* North/Central America land */}
      <path
        d="M-400 -200 L700 -200 Q760 120 600 330 Q520 430 380 470 Q250 560 260 760 Q300 900 470 980 Q600 1040 690 1160 Q760 1260 900 1330 Q980 1380 1000 1440 Q940 1470 860 1420 Q760 1360 640 1300 Q520 1220 420 1160 Q300 1100 200 1020 Q80 920 -40 860 L-400 800Z"
        fill="#7cc576"
        stroke={INK}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <path d="M-400 -200 L700 -200 Q760 120 600 330 Q520 430 380 470 Q300 520 270 600 Q240 400 -400 500Z" fill="#000" opacity={0.08} />
      {/* South America */}
      <path d="M980 1560 Q1120 1500 1300 1560 L1400 2400 L900 2400 Q860 2000 980 1560Z" fill="#7cc576" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {/* Cuba */}
      <path d="M560 560 Q700 520 860 590 Q900 610 870 630 Q760 610 640 620 Q570 620 560 560Z" fill="#8fd286" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* Hispaniola: Haiti (west) + DR */}
      <path d="M880 700 Q930 670 1000 690 L1000 790 Q950 780 920 800 Q900 770 870 760 Q900 740 880 700Z" fill="#ff9a8a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M1000 690 Q1080 690 1140 730 Q1120 790 1000 790Z" fill="#8fd286" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* El Salvador highlight */}
      <path d="M300 1040 Q350 1030 410 1062 Q400 1100 360 1100 Q320 1090 300 1040Z" fill="#7fb6ff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* connecting arc */}
      <path
        d="M360 1020 Q560 620 930 720"
        fill="none"
        stroke="#fff"
        strokeWidth={12}
        strokeDasharray="34 26"
        strokeLinecap="round"
        pathLength={1000}
        strokeDashoffset={0}
        style={{ clipPath: "none" }}
        opacity={arc > 0 ? 1 : 0}
        mask="url(#arcmask)"
      />
      <mask id="arcmask">
        <path d="M360 1020 Q560 620 930 720" fill="none" stroke="#fff" strokeWidth={40} pathLength={1} strokeDasharray={`${arc} 1`} />
      </mask>
      <Pin x={360} y={1060} color="#2f6fdb" s={p1} label="EL SALVADOR" labelDx={60} />
      <Pin x={935} y={745} color="#e8463a" s={p2} label="HAITÍ" labelDx={-40} />
      <g transform={`translate(540 380) scale(${lbl}) rotate(-3)`}>
        <rect x={-380} y={-70} width={760} height={130} rx={30} fill="#ffd23f" stroke={INK} strokeWidth={9} />
        <SvgText x={0} y={22} size={74} fill={INK} sw={0}>
          MISMO CONTINENTE
        </SvgText>
      </g>
      <Particles n={25} color="#ffffff" size={4} rise={0.4} opacity={0.35} />
    </g>
  );
};

export const S1Hook: React.FC = () => {
  const f = useF();
  const split = W("Hace") - 8;
  const today = W("Hoy");
  const other = W("El");

  const mapOpacity = interpolate(f, [split, split + 10], [1, 0], clamp);
  const splitIn = tween(f, [split - 4, split + 12], [0, 1]);

  // El Salvador night->day
  const svNight = tween(f, [today, today + 30], [1, 0]);
  const gangOut = tween(f, [today + 6, today + 20], [1, 0]);
  const gangIn = pop(f, W("pandillas") - 4, 30, 10);
  const htChaos = tween(f, [W("pandillas"), W("pandillas") + 20, other, other + 30], [0.25, 0.5, 0.5, 1]);
  const extraGang = pop(f, other + 8, 30, 10);
  const govStamp = pop(f, W("gobierno"), 30, 9, 200);

  const yearBadge = pop(f, W("Hace"));
  const hoyBadge = pop(f, today);
  const checkPop = pop(f, W("seguros"));

  const anaExp = f > today + 14 ? "happy" : f > W("pandillas") ? "scared" : "worried";
  const jeanExp = f > other ? "sad" : f > W("pandillas") ? "scared" : "worried";

  const cam =
    f < split
      ? [
          { f: -8, s: 1.25, y: 60 },
          { f: split, s: 1.02, y: 0 },
        ]
      : [
          { f: split, s: 1.08 },
          { f: split + 20, s: 1 },
          { f: today, s: 1, y: 0 },
          { f: today + 24, s: 1.18, y: 470 },
          { f: other - 6, s: 1.2, y: 490 },
          { f: other + 14, s: 1.22, y: -520 },
          { f: 330, s: 1.28, y: -560 },
        ];

  return (
    <AbsoluteFill style={{ background: "#0d1030" }}>
      <Camera keys={cam}>
        {mapOpacity > 0 && (
          <Stage style={{ opacity: mapOpacity }}>
            <MapLayer f={f} />
          </Stage>
        )}
        {splitIn > 0 && (
          <Stage style={{ opacity: splitIn }}>
            <defs>
              <clipPath id="top">
                <path d="M-300 -300 L1380 -300 L1380 930 L900 950 L620 925 L300 955 L-300 935Z" />
              </clipPath>
              <clipPath id="bot">
                <path d="M-300 965 L300 985 L620 955 L900 980 L1380 960 L1380 2300 L-300 2300Z" />
              </clipPath>
            </defs>
            {/* TOP: El Salvador */}
            <g clipPath="url(#top)">
              <g transform={`translate(0 ${(1 - splitIn) * -200})`}>
                <SalvadorBG night={svNight} h={960} horizon={640} id="svh" />
                <g opacity={gangOut} transform={`translate(0 0)`}>
                  <Gangster x={760} y={900} scale={0.42 * gangIn * (0.6 + 0.4 * gangOut)} seed={1} />
                  <Gangster x={900} y={880} scale={0.38 * gangIn * (0.6 + 0.4 * gangOut)} seed={2} flip />
                </g>
                <Character
                  look={ANA}
                  x={320}
                  y={935}
                  scale={0.64}
                  expression={anaExp}
                  armR={f > today + 14 ? 150 : 10}
                  elbowR={f > today + 14 ? 30 : -10}
                  armL={f > today + 14 ? 40 : 10}
                  lookX={f > today + 14 ? 0 : 0.8}
                  headTilt={f > today + 14 ? -6 : 4}
                  seed={1}
                />
                <g transform={`translate(560 220) scale(${checkPop})`}>
                  <circle r={70} fill="#3ec46d" stroke={INK} strokeWidth={9} />
                  <path d="M-32 0 L-8 26 L36 -26" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
                </g>
                <g transform="translate(40 70)">
                  <Flag colors={["#2f6fdb", "#ffffff", "#2f6fdb"]} w={110} h={72} />
                  <SvgText x={135} y={58} size={60} anchor="start">
                    EL SALVADOR
                  </SvgText>
                </g>
              </g>
            </g>
            {/* BOTTOM: Haiti */}
            <g clipPath="url(#bot)">
              <g transform={`translate(0 ${960 + (1 - splitIn) * 200})`}>
                <HaitiBG chaos={htChaos} h={960} horizon={470} dusk={0.6} id="hth" />
                <Palace x={560} y={470} scale={0.42} dark={htChaos} flag={<Flag colors={["#1d3f91", "#d21034"]} w={80} h={54} />} />
                <Gangster x={700} y={600} scale={0.4 * gangIn} seed={3} />
                <Gangster x={860} y={615} scale={0.42 * gangIn} seed={4} flip />
                <Gangster x={110} y={590} scale={0.36 * extraGang} seed={5} />
                <Gangster x={990} y={600} scale={0.36 * extraGang} seed={6} flip />
                <Character look={JEAN} x={330} y={690} scale={0.62} expression={jeanExp} lookX={0.8} headTilt={f > other ? 8 : 0} seed={2} armL={f > other ? 4 : 20} armR={f > other ? 4 : 30} elbowR={f > other ? 0 : 60} />
                {govStamp > 0.01 && (
                  <g transform={`translate(640 150) rotate(-8) scale(${2 - govStamp})`} opacity={Math.min(1, govStamp * 1.4)}>
                    <rect x={-250} y={-70} width={500} height={130} rx={18} fill="none" stroke="#e8463a" strokeWidth={14} />
                    <SvgText x={0} y={26} size={78} fill="#e8463a" stroke="#fff" sw={8}>
                      ¿GOBIERNO?
                    </SvgText>
                  </g>
                )}
                <g transform="translate(40 80)">
                  <Flag colors={["#1d3f91", "#d21034"]} w={110} h={72} />
                  <SvgText x={135} y={58} size={60} anchor="start">
                    HAITÍ
                  </SvgText>
                </g>
              </g>
            </g>
            {/* divider */}
            <path d="M-300 935 L300 955 L620 925 L900 950 L1380 930 L1380 960 L900 980 L620 955 L300 985 L-300 965Z" fill="#fffaf0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            {/* year badge */}
            <g transform={`translate(540 955) scale(${yearBadge * (1 - hoyBadge)})`}>
              <circle r={92} fill="#ffd23f" stroke={INK} strokeWidth={9} />
              <SvgText x={0} y={22} size={64} fill={INK} sw={0}>
                2015
              </SvgText>
            </g>
            <g transform={`translate(540 955) scale(${hoyBadge})`}>
              <circle r={92} fill="#3ec46d" stroke={INK} strokeWidth={9} />
              <SvgText x={0} y={24} size={70} fill="#fff" sw={10}>
                HOY
              </SvgText>
            </g>
          </Stage>
        )}
      </Camera>
    </AbsoluteFill>
  );
};
