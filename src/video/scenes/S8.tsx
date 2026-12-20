import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog } from "../anim";
import { Beam, Cam, Motes, Stage } from "../common";
import { Leila, Woman } from "../cast";
import { Bird, Skyline, Sun } from "../props";
import { FREDOKA } from "../fonts";
import { C, INK, SW } from "../theme";
import { scene, wordFrame } from "../timing";

const w = (i: number) => wordFrame("s8", i);

const BigLine: React.FC<{ y: number; text: string; at: number; color: string; size?: number }> = ({ y, text, at, color, size = 104 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <g transform={`translate(540,${y}) scale(${pop(f, at, 30, 10)})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily={FREDOKA} fontWeight={700} fontSize={size} fill={color} stroke={INK} strokeWidth={16} style={{ paintOrder: "stroke" }}>
        {text}
      </text>
    </g>
  );
};

export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const dur = scene("s8").durationInFrames;
  const bS = w(13) - 4;
  if (f < bS) {
    const rise = prog(f, 0, bS);
    return (
      <Stage>
        <Cam s={kf(f, [[0, 1.0], [bS, 1.15]])} cx={540} cy={kf(f, [[0, 1000], [bS, 1050]])}>
          <defs>
            <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b4aa8" />
              <stop offset="0.45" stopColor="#e86f8a" />
              <stop offset="0.8" stopColor="#ffc46b" />
            </linearGradient>
          </defs>
          <rect x={-400} y={-300} width={1900} height={2600} fill="url(#dawn)" />
          <Sun x={760} y={1200 - rise * 300} r={120} />
          <Skyline y={1380} color="#6a3a6e" seed={6.6} win="#ffe0a0" />
          <Skyline y={1520} color="#4a2350" seed={7.7} win="#ffd080" />
          {/* rooftop */}
          <rect x={-400} y={1500} width={1900} height={700} fill="#2e1a38" stroke={INK} strokeWidth={SW} />
          <rect x={-400} y={1480} width={1900} height={40} fill="#4b2c58" stroke={INK} strokeWidth={SW} />
          <Leila
            x={460}
            y={1560}
            s={1.0}
            slip={1}
            expr={f > w(7) ? "happy" : "determined"}
            eyes={blink(f, 30)}
            gaze={[0.6, -0.3]}
            head={6}
            wind={0.8 + Math.sin(f * 0.12) * 0.3}
            armR={{ sh: 120 + Math.sin(f * 0.1) * 6, el: 20 }}
            armL={{ sh: 20, el: 15 }}
            holdR={
              <path
                d={`M 0 0 Q 80 ${-40 + Math.sin(f * 0.3) * 40} 200 ${-20 + Math.sin(f * 0.3 + 1) * 50} L 220 ${60 + Math.sin(f * 0.3 + 2) * 40} Q 100 ${70 + Math.sin(f * 0.3) * 30} 0 50 Z`}
                fill={C.green}
                stroke={INK}
                strokeWidth={SW}
              />
            }
          />
          {[0, 1, 2, 3].map((i) => (
            <Bird key={i} x={200 + i * 160 + f * (2 + i * 0.4)} y={500 + i * 60 - f * 0.8} s={0.8 + i * 0.1} ph={i} />
          ))}
          <Beam x={760} y={900} len={1400} w={900} angle={40} o={0.25} color="#ffe0a0" />
          <Motes n={30} color="#fff1c4" seed={41} />
        </Cam>
        <BigLine y={330} text="NO DEPENDEN" at={w(6)} color="#fff" size={100} />
        <BigLine y={460} text="DE TU ALIADO" at={w(12)} color={C.gold} size={100} />
      </Stage>
    );
  }
  const t = f - bS;
  const ringN = 12;
  const spin = t * 0.4;
  return (
    <Stage>
      <Cam s={kf(t, [[0, 1.4], [26, 0.9], [dur - bS, 0.85]])} cx={540} cy={900}>
        <rect x={-600} y={-600} width={2300} height={3200} fill="#140f2e" />
        {Array.from({ length: 60 }).map((_, i) => (
          <circle key={i} cx={(i * 197) % 2000 - 450} cy={(i * 331) % 2600 - 300} r={i % 4 ? 2 : 4} fill="#fff" opacity={0.6} />
        ))}
        <circle cx={540} cy={1100} r={560} fill="#7ec8f0" opacity={0.3} filter="url(#soft)" />
        <g transform={`rotate(${spin} 540 1100)`}>
          <circle cx={540} cy={1100} r={380} fill="#2c6fb7" stroke={INK} strokeWidth={SW} />
          <path d="M 330 900 Q 420 860 470 950 Q 500 1050 440 1120 Q 410 1240 460 1330 Q 400 1350 370 1260 Q 320 1120 330 980 Z" fill="#4caf6e" stroke={INK} strokeWidth={5} />
          <path d="M 600 880 Q 720 840 800 920 Q 840 1000 790 1070 Q 720 1100 660 1060 Q 610 1000 600 880 Z" fill="#d9b25a" stroke={INK} strokeWidth={5} />
          <path d="M 640 1120 Q 720 1180 700 1320 Q 660 1340 630 1240 Z" fill="#4caf6e" stroke={INK} strokeWidth={5} />
          {Array.from({ length: ringN }).map((_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / ringN} 540 1100)`}>
              <Woman v={i} x={540} y={720} s={0.26} expr="happy" eyes={blink(f, i * 9)} armL={{ sh: 80, el: 0 }} armR={{ sh: 80, el: 0 }} shadow={false} />
            </g>
          ))}
        </g>
        <circle cx={540} cy={1100} r={380} fill="url(#g8)" pointerEvents="none" />
        <defs>
          <radialGradient id="g8" cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </radialGradient>
        </defs>
        <Motes n={30} color="#d9e8ff" seed={51} />
      </Cam>
      <BigLine y={250} text="O SON" at={w(13)} color="#fff" size={110} />
      <BigLine y={370} text="UNIVERSALES..." at={w(15)} color={C.gold} size={110} />
      <BigLine y={520} text="...O NO SON" at={w(16)} color="#fff" size={96} />
      <BigLine y={650} text="DERECHOS." at={w(19)} color={C.red} size={120} />
      {f >= w(19) ? <Beam x={540} y={-100} len={2000} w={1100} o={prog(f, w(19), w(19) + 10) * 0.25} /> : null}
    </Stage>
  );
};
