import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog, talk } from "../anim";
import { Beam, Cam, Motes, Stage } from "../common";
import { Leila, Woman } from "../cast";
import { Skyline, Txt } from "../props";
import { FREDOKA } from "../fonts";
import { C, INK, SW } from "../theme";
import { wordFrame } from "../timing";

const w = (i: number) => wordFrame("s3", i);

const ScarfFlag: React.FC<{ color: string; f: number; ph: number }> = ({ color, f, ph }) => {
  const a = Math.sin(f * 0.25 + ph) * 25;
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={-260} stroke="#6d4a33" strokeWidth={14} strokeLinecap="round" />
      <path
        d={`M 0 -250 Q 80 ${-280 + a} 170 ${-250 - a * 0.5} Q 230 ${-230 + a} 270 ${-200 - a} L 250 ${-140 - a} Q 170 ${-170 + a * 0.5} 90 ${-150 - a} Q 40 -150 0 -150 Z`}
        fill={color}
        stroke={INK}
        strokeWidth={SW}
        strokeLinejoin="round"
      />
    </g>
  );
};

export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const cs = kf(f, [[0, 1.45], [w(7), 1.0], [w(10) + 20, 0.95]]);
  const cy = kf(f, [[0, 1350], [w(7), 1050]]);
  const chant = f >= w(8) ? 1 : 0;
  const fist = (i: number) => 120 + Math.sin(f * 0.35 + i * 1.3) * 25 * (0.5 + chant * 0.5);
  const slip = prog(f, w(6), w(8));
  const words: [string, number, string][] = [
    ["MUJER", w(8), "#ffffff"],
    ["VIDA", w(9), C.gold],
    ["LIBERTAD", w(10), "#ffffff"],
  ];
  return (
    <Stage>
      <Cam s={cs} cx={540} cy={cy} shake={f > w(8) ? 2 : 0}>
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a2366" />
            <stop offset="0.55" stopColor="#c2456b" />
            <stop offset="1" stopColor="#f3a35b" />
          </linearGradient>
        </defs>
        <rect x={-500} y={-400} width={2100} height={2800} fill="url(#dusk)" />
        <circle cx={540} cy={1050} r={420} fill="#ffd27a" opacity={0.35} filter="url(#soft)" />
        <Skyline y={1150} color="#5a2a5e" seed={4.2} win="#ffd98a" />
        <Skyline y={1300} color="#3a1b48" seed={5.1} win="#ffb96a" />
        <rect x={-500} y={1280} width={2100} height={1000} fill="#2a1638" />
        {/* back row */}
        {Array.from({ length: 9 }).map((_, i) => (
          <Woman
            key={`b${i}`}
            v={i + 2}
            x={-120 + i * 165}
            y={1460}
            s={0.5}
            expr="angry"
            mouth={chant ? talk(f + i * 5, true) : 0.3}
            armL={i % 2 ? { sh: fist(i), el: 10, hand: "fist" } : { sh: 15, el: 10 }}
            armR={i % 2 ? { sh: 15, el: 10 } : { sh: fist(i), el: 10, hand: "fist" }}
            wind={Math.sin(f * 0.1 + i) * 0.5}
            bob={Math.sin(f * 0.3 + i) * 6}
          />
        ))}
        {/* flags */}
        {[[120, 1400, C.green], [420, 1380, "#ffffff"], [760, 1410, C.red], [980, 1390, C.purple]].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x},${y as number}) rotate(${Math.sin(f * 0.12 + i) * 8})`}>
            <ScarfFlag color={c as string} f={f} ph={i} />
          </g>
        ))}
        {/* mid row */}
        {Array.from({ length: 6 }).map((_, i) => (
          <Woman
            key={`m${i}`}
            v={i}
            x={-60 + i * 240}
            y={1720}
            s={0.68}
            expr={i % 3 === 0 ? "determined" : "angry"}
            mouth={chant ? talk(f + i * 7, true) : 0.2}
            armL={{ sh: i % 2 ? fist(i + 3) : 20, el: 10, hand: "fist" }}
            armR={{ sh: i % 2 ? 20 : fist(i + 3), el: 10, hand: "fist" }}
            wind={Math.sin(f * 0.1 + i * 2) * 0.6}
            bob={Math.sin(f * 0.3 + i * 2) * 8}
          />
        ))}
        {/* Leila front center */}
        <Leila
          x={540}
          y={2020}
          s={0.95}
          slip={slip}
          expr={f < w(8) ? "determined" : "angry"}
          mouth={talk(f, f > w(7))}
          eyes={blink(f, 20)}
          wind={0.6 + Math.sin(f * 0.15) * 0.4}
          armR={{ sh: kf(f, [[w(2), 20], [w(4), 150]]) + (chant ? Math.sin(f * 0.35) * 15 : 0), el: 10, hand: "fist" }}
          armL={{ sh: kf(f, [[w(6), 20], [w(8), 120]]), el: 30 }}
          holdL={
            slip > 0.5 ? (
              <path
                d={`M 0 0 Q 60 ${40 + Math.sin(f * 0.4) * 30} 140 ${20 + Math.sin(f * 0.4 + 1) * 40} L 150 ${80 + Math.sin(f * 0.4 + 2) * 30} Q 60 ${90 + Math.sin(f * 0.4) * 20} 0 60 Z`}
                fill={C.green}
                stroke={INK}
                strokeWidth={SW}
                transform="rotate(180)"
              />
            ) : null
          }
          bob={Math.sin(f * 0.3) * 6}
        />
        <Beam x={540} y={-100} len={1600} w={900} o={0.3} color="#ffe0b0" />
        <Motes n={30} color="#ffd9a0" seed={7} />
      </Cam>
      {words.map(([t, at, col], i) =>
        f >= at ? (
          <g key={t} transform={`translate(540,${300 + i * 150}) scale(${pop(f, at, 30, 9)}) rotate(${(i - 1) * -3})`}>
            <Txt x={6} y={10} size={140} fill="#000" ls={6}>
              <tspan opacity={0.35}>{t}</tspan>
            </Txt>
            <text x={0} y={0} fontSize={140} textAnchor="middle" fontWeight={700} letterSpacing={6} fill={col} stroke={INK} strokeWidth={14} fontFamily={FREDOKA} style={{ paintOrder: "stroke" }}>
              <tspan>{t}</tspan>
            </text>
          </g>
        ) : null,
      )}
    </Stage>
  );
};
