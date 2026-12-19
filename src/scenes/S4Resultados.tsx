import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, LightRays, Particles, Stage } from "../components/fx";
import { ANA, Character } from "../components/Character";
import { Prisoner, Soldier, SvgText } from "../components/props";
import { SalvadorBG } from "../components/backgrounds";
import { pop, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("resultados");

const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const Detainees: React.FC<{ f: number }> = ({ f }) => {
  const count = Math.round(tween(f, [W("85 mil") - 4, W("detenidos") + 10], [0, 85000]));
  const badge = pop(f, W("85 mil") - 4);
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#d8d4cc" />
      <rect x={-600} y={-600} width={2280} height={3120} fill="url(#floorTiles)" opacity={0.25} />
      <defs>
        <pattern id="floorTiles" width="160" height="160" patternUnits="userSpaceOnUse">
          <rect width="160" height="160" fill="none" stroke="#8a857a" strokeWidth={4} />
        </pattern>
      </defs>
      {Array.from({ length: 9 }).map((_, r) =>
        Array.from({ length: 9 }).map((__, c) => {
          const appear = pop(f, -6 + r * 2 + c * 0.5);
          return <Prisoner key={`${r}-${c}`} x={-380 + c * 230 + (r % 2) * 115} y={-200 + r * 290} scale={0.95 * appear} seed={r * 9 + c} />;
        }),
      )}
      <Soldier x={980} y={1500} scale={0.7} seed={2} flip />
      <Soldier x={100} y={1520} scale={0.7} seed={3} />
      <g transform={`translate(540 330) scale(${badge})`}>
        <rect x={-400} y={-130} width={800} height={250} rx={40} fill="#16121c" opacity={0.85} stroke="#ffd23f" strokeWidth={10} />
        <SvgText x={0} y={20} size={150} fill="#ffd23f" sw={14}>
          {`+${fmt(count)}`}
        </SvgText>
        <SvgText x={0} y={95} size={56} sw={10}>
          DETENIDOS
        </SvgText>
      </g>
    </g>
  );
};

const MegaPrison: React.FC<{ f: number }> = ({ f }) => {
  const cap = pop(f, W("40 mil") - 2);
  const sweep = Math.sin(f * 0.06) * 25;
  return (
    <g>
      <defs>
        <linearGradient id="prisky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1330" />
          <stop offset="1" stopColor="#3b3f6e" />
        </linearGradient>
      </defs>
      <rect x={-600} y={-600} width={2280} height={3120} fill="url(#prisky)" />
      <Particles n={60} color="#fff" size={3} rise={0} area={[-200, -200, 1480, 1000]} opacity={0.7} seed={3} />
      {/* searchlights */}
      {[150, 930].map((x, i) => (
        <path
          key={x}
          transform={`translate(${x} 620) rotate(${(i ? -1 : 1) * (20 + sweep)})`}
          d="M0 0 L-140 -1100 L140 -1100Z"
          fill="#fff7c9"
          opacity={0.18}
        />
      ))}
      {/* hills */}
      <path d="M-300 980 Q200 800 540 900 Q900 780 1400 960 L1400 2300 L-300 2300Z" fill="#20283f" stroke={INK} strokeWidth={8} />
      {/* outer wall */}
      <rect x={-120} y={900} width={1320} height={360} fill="#8f94a3" stroke={INK} strokeWidth={9} />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-120 + i * 110} y={900} width={6} height={360} fill="#000" opacity={0.15} />
      ))}
      <path d="M-120 900 L1200 900" stroke="#c9ccd6" strokeWidth={16} />
      {/* razor wire */}
      <path d={`M-120 880 ${Array.from({ length: 34 }).map((_, i) => `Q${-100 + i * 40} ${860 + (i % 2) * 40} ${-80 + i * 40} 880`).join(" ")}`} fill="none" stroke="#d6d9e2" strokeWidth={5} />
      {/* inner blocks */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${30 + i * 260} 900)`}>
          <rect x={0} y={-220} width={220} height={220} fill="#b9bdc8" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 4 }).map((__, k) => (
            <rect key={k} x={20 + k * 50} y={-180} width={24} height={140} fill="#2a2d3a" stroke={INK} strokeWidth={4} />
          ))}
        </g>
      ))}
      {/* towers */}
      {[150, 930].map((x) => (
        <g key={x} transform={`translate(${x} 900)`}>
          <rect x={-40} y={-340} width={80} height={340} fill="#a3a7b3" stroke={INK} strokeWidth={8} />
          <rect x={-80} y={-420} width={160} height={90} fill="#c3c7d1" stroke={INK} strokeWidth={8} />
          <path d="M-100 -420 L0 -480 L100 -420Z" fill="#5a5f70" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={0} cy={-374} r={22} fill="#fff7c9" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* gate */}
      <rect x={440} y={1060} width={200} height={200} fill="#4a4f60" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={452 + i * 32} y={1060} width={10} height={200} fill="#22252f" />
      ))}
      <g transform={`translate(540 420) scale(${cap})`}>
        <rect x={-390} y={-140} width={780} height={250} rx={40} fill="#fffaf0" stroke={INK} strokeWidth={10} />
        <SvgText x={0} y={-60} size={50} fill="#5a5f70" sw={0}>
          CAPACIDAD
        </SvgText>
        <SvgText x={0} y={75} size={150} fill={INK} sw={0}>
          40.000
        </SvgText>
      </g>
    </g>
  );
};

const Plunge: React.FC<{ f: number }> = ({ f }) => {
  const g = pop(f, W("homicidios") - 4);
  const draw = tween(f, [W("se") - 2, W("desplomaron") + 14], [0, 1]);
  const pts = [
    [0, 0],
    [110, 30],
    [220, 70],
    [330, 140],
    [440, 300],
    [550, 330],
    [660, 345],
  ];
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const endLbl = pop(f, W("desplomaron") + 12);
  return (
    <g>
      <SalvadorBG night={0} id="s4" />
      <Character look={ANA} x={tween(f, [W("homicidios") - 10, 200], [-80, 380])} y={1330} scale={0.9} walk={f} expression="happy" seed={1} armR={10} lookX={0.4} />
      <Character look={{ ...ANA, shirt: "#f0b43c", shirtDark: "#c98d22", hair: "short", hairColor: "#2b1a12", collar: undefined, skin: "#a8724a" }} x={tween(f, [W("homicidios") - 10, 200], [880, 760])} y={1340} scale={0.82} flip expression="happy" seed={4} mouth={Math.abs(Math.sin(f * 0.5)) * 0.4} />
      <g transform={`translate(200 170) scale(${g})`}>
        <rect x={-60} y={-60} width={800} height={520} rx={36} fill="#fffaf0" stroke={INK} strokeWidth={10} opacity={0.95} />
        <SvgText x={340} y={0} size={46} fill={INK} sw={0}>
          HOMICIDIOS (por 100.000 hab.)
        </SvgText>
        <g transform="translate(20 60)">
          <path d="M0 0 L0 360 L700 360" fill="none" stroke={INK} strokeWidth={6} />
          <path d={path} fill="none" stroke="#e8463a" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} />
          <circle cx={0} cy={0} r={14} fill="#e8463a" stroke={INK} strokeWidth={5} />
          <SvgText x={60} y={-12} size={44} fill="#e8463a" sw={0}>
            103
          </SvgText>
          <SvgText x={0} y={410} size={36} fill={INK} sw={0}>
            2015
          </SvgText>
          <SvgText x={660} y={410} size={36} fill={INK} sw={0}>
            2024
          </SvgText>
          <g transform={`translate(660 345) scale(${endLbl})`}>
            <circle r={16} fill="#3ec46d" stroke={INK} strokeWidth={5} />
            <SvgText x={-40} y={-40} size={64} fill="#3ec46d" sw={10} stroke={INK}>
              1,9
            </SvgText>
          </g>
        </g>
        <SvgText x={680} y={30} size={26} fill="#6b6b7a" sw={0} anchor="end">
          Cifras oficiales
        </SvgText>
      </g>
    </g>
  );
};

export const S4Resultados: React.FC = () => {
  const f = useF();
  const t1 = W("una") - 2;
  const t2 = W("y") - 6;
  const a = tween(f, [t1 - 4, t1 + 6], [1, 0]);
  const b = tween(f, [t1 - 4, t1 + 6, t2 - 4, t2 + 6], [0, 1, 1, 0]);
  const c = tween(f, [t2 - 4, t2 + 6], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#0c1330" }}>
      {a > 0 && (
        <Camera
          keys={[
            { f: -8, s: 1.6, y: 200 },
            { f: t1, s: 0.95, y: 0 },
          ]}
        >
          <Stage style={{ opacity: a }}>
            <Detainees f={f} />
          </Stage>
        </Camera>
      )}
      {b > 0 && (
        <Camera
          keys={[
            { f: t1 - 4, s: 1.35, y: -150 },
            { f: t2, s: 1.0, y: 0 },
          ]}
        >
          <Stage style={{ opacity: b }}>
            <MegaPrison f={f} />
            <LightRays x={540} y={-200} opacity={0.12} />
          </Stage>
        </Camera>
      )}
      {c > 0 && (
        <Camera
          keys={[
            { f: t2 - 4, s: 1.2, y: 80 },
            { f: t2 + 20, s: 1.02, y: 0 },
            { f: 190, s: 1.06 },
          ]}
        >
          <Stage style={{ opacity: c }}>
            <Plunge f={f} />
          </Stage>
        </Camera>
      )}
    </AbsoluteFill>
  );
};
