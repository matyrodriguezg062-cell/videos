import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST, Design } from "../components/Character";
import { Stage as StageBg } from "../components/Backgrounds";
import { Flame, Megaphone, Scale } from "../components/Props";
import { BigText, Camera, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { INK, blink, ease, lin, pop, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "debate" as const;

const Bubble: React.FC<{ text: string }> = ({ text }) => (
  <g>
    <path d="M -110 -70 Q -120 -110 -60 -110 L 60 -110 Q 120 -110 110 -70 L 110 10 Q 110 40 60 40 L 10 40 L -20 80 L -20 40 L -60 40 Q -110 40 -110 10 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <text x={0} y={-16} fontSize={60} fontWeight={1000} textAnchor="middle" fill="#e0453a" fontFamily="Nunito">{text}</text>
  </g>
);

const LaughMask: React.FC = () => (
  <g>
    <circle r={80} fill="#ffd23f" stroke={INK} strokeWidth={7} />
    <path d="M -46 -18 Q -30 -40 -14 -18" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M 14 -18 Q 30 -40 46 -18" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M -48 10 Q 0 80 48 10 Z" fill={INK} />
    <path d="M -30 30 Q 0 50 30 30" fill="#e0707a" />
  </g>
);

export const S7Debate: React.FC = () => {
  const f = useCurrentFrame();
  const w = [wordAt(ID, 0), wordAt(ID, 1), wordAt(ID, 2)];
  const shotB = wordAt(ID, 3) - 2;
  const opinion = wordAt(ID, 6);
  const delito = wordAt(ID, 10);

  if (f < shotB) {
    const cols: { d: Design; x: number; label: string; color: string; icon: React.ReactNode; at: number }[] = [
      { d: CAST.jubilado, x: 190, label: "INSULTAR", color: "#7cc576", icon: <Bubble text="#@!%" />, at: w[0] },
      { d: CAST.periodista, x: 540, label: "BURLARSE", color: "#ffc53d", icon: <LaughMask />, at: w[1] },
      { d: CAST.mujer, x: 890, label: "INCITAR", color: "#ff5a4a", icon: <g><Megaphone /><g transform="translate(110 40) scale(0.5)"><Flame f={f} /></g></g>, at: w[2] },
    ];
    const meter = lin(f, [w[0], w[1], w[2], shotB], [0.15, 0.5, 0.88, 0.9]);
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: shotB, s: 1.04, x: 540, y: 960 }]}>
          <Stage>
            <StageBg f={f} />
            {/* termómetro opinión → delito */}
            <defs>
              <linearGradient id="meter" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#47c78a" />
                <stop offset="0.5" stopColor="#ffc53d" />
                <stop offset="1" stopColor="#e0453a" />
              </linearGradient>
            </defs>
            <rect x={90} y={420} width={900} height={70} rx={35} fill="url(#meter)" stroke={INK} strokeWidth={8} />
            <text x={110} y={380} fontSize={46} fontWeight={1000} fill="#9ff0c0" fontFamily="Nunito" stroke={INK} strokeWidth={8} paintOrder="stroke">OPINIÓN</text>
            <text x={970} y={380} fontSize={46} fontWeight={1000} textAnchor="end" fill="#ff9a8a" fontFamily="Nunito" stroke={INK} strokeWidth={8} paintOrder="stroke">DELITO</text>
            <g transform={`translate(${90 + meter * 900} 455)`}>
              <path d="M -30 60 L 30 60 L 0 10 Z" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={0} cy={0} r={30} fill="#fff" stroke={INK} strokeWidth={7} />
            </g>
            {cols.map((c, i) => {
              if (f < c.at - 2) return null;
              const p = pop(f, c.at - 2);
              return (
                <g key={i}>
                  <g transform={`translate(${c.x} ${820 + wave(f, 40, 8, i)}) scale(${p * 0.85})`}>{c.icon}</g>
                  <Character d={c.d} x={c.x} y={1350} s={0.62 * p} expr={i === 2 ? "angry" : i === 1 ? "smug" : "angry"} blinkY={blink(f, i)}
                    look={0} bob={wave(f, 30, 4, i)} armR={{ sh: 120 + wave(f, 14, 15, i), el: 30 }} />
                  <g transform={`translate(${c.x} 640) scale(${p * 0.95})`}>
                    <rect x={-150} y={-40} width={300} height={74} rx={16} fill={c.color} stroke={INK} strokeWidth={7} />
                    <text x={0} y={18} fontSize={44} fontWeight={1000} textAnchor="middle" fill={INK} fontFamily="Nunito">{c.label}</text>
                  </g>
                </g>
              );
            })}
          </Stage>
        </Camera>
        {w.map((t, i) => <Sfx key={i} at={t} name="pop" volume={0.5} />)}
      </AbsoluteFill>
    );
  }

  // ---------- B: la balanza ----------
  const tilt = f < opinion ? wave(f, 24, 14) : f < delito ? lin(f, [opinion, opinion + 8], [-16, -18]) : lin(f, [delito, delito + 10], [-18, 18]) + wave(f, 12, 2);
  const settle = ease(f, delito + 10, delito + 40);
  const t = tilt * (1 - settle) + wave(f, 30, 6) * settle;
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotB, s: 1.25, x: 540, y: 700 }, { f: opinion, s: 1.0, x: 540, y: 960 }]}>
        <Stage>
          <StageBg f={f} hue="#3a1f4a" />
          <g transform="translate(540 700)"><Scale tilt={t} left="OPINIÓN" right="DELITO" /></g>
          <BigText x={540} y={480} text="?" size={260} color="#fff" p={1 + wave(f, 20, 0.06)} />
          {f > delito ? <BigText x={540} y={1360} text="¿DÓNDE ESTÁ EL LÍMITE?" size={70} color="#ffd23f" p={pop(f, delito)} /> : null}
        </Stage>
      </Camera>
      <Sfx at={shotB} name="whoosh" volume={0.3} />
      <Sfx at={delito} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};
