import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { Kitchen, UKStreet } from "../components/Backgrounds";
import { Bars, Flame, Phone } from "../components/Props";
import { BigText, Burst, Camera, Chip, Flash, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { INK, blink, ease, pop, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "connolly" as const;

const Hotel: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-260} y={-620} width={520} height={620} fill="#7d7a92" stroke={INK} strokeWidth={8} />
    <rect x={-290} y={-660} width={580} height={50} fill="#5d5a72" stroke={INK} strokeWidth={8} />
    <text x={0} y={-622} fontSize={40} fontWeight={1000} textAnchor="middle" fill="#ffd27a" fontFamily="Nunito">HOTEL</text>
    {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 4 }).map((__, c) => (
      <rect key={`${r}${c}`} x={-220 + c * 115} y={-570 + r * 130} width={80} height={90} fill={(r + c + Math.floor(f / 6)) % 3 === 0 ? "#ffb04a" : "#ffd27a"} stroke={INK} strokeWidth={5} />
    )))}
    <rect x={-60} y={-110} width={120} height={110} fill="#3a3346" stroke={INK} strokeWidth={6} />
    {[-200, -60, 90, 210].map((x, i) => <g key={x} transform={`translate(${x} ${-640 + (i % 2) * 40})`}><Flame f={f} s={0.9 + (i % 2) * 0.3} seed={i} /></g>)}
  </g>
);

export const S6Connolly: React.FC = () => {
  const f = useCurrentFrame();
  const shotB = wordAt(ID, 3) - 2;
  const pidio = wordAt(ID, 5);
  const incendiar = wordAt(ID, 8);
  const shotC = wordAt(ID, 14) - 2;
  const carcel = wordAt(ID, 19);

  // ---------- A: Reino Unido, noche lluviosa ----------
  if (f < shotB) {
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.0, x: 540, y: 820 }, { f: shotB, s: 1.15, x: 540, y: 1000 }]}>
          <Stage><UKStreet f={f} /></Stage>
        </Camera>
        <Chip at={2} text="Reino Unido · julio 2024" />
        <Sfx at={0} name="riser" volume={0.2} />
      </AbsoluteFill>
    );
  }

  // ---------- B: el post ----------
  if (f < shotC) {
    const typing = f < pidio + 18;
    const postP = pop(f, pidio + 4);
    const hotel = ease(f, incendiar - 2, incendiar + 10);
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: shotB, s: 1.1, x: 540, y: 1100 }, { f: incendiar, s: 1.0, x: 540, y: 960 }, { f: shotC, s: 1.05, x: 540, y: 900 }]}>
          <Stage>
            <Kitchen f={f} glow={1} />
            {hotel > 0 ? (
              <g opacity={hotel * 0.92} transform={`translate(540 ${1000 - hotel * 40}) scale(${0.8 + hotel * 0.2})`}>
                <circle cx={0} cy={-300} r={520} fill="#ff6a2b" opacity={0.25} />
                <Hotel f={f} />
              </g>
            ) : null}
            <rect x={60} y={1300} width={960} height={50} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={8} />
            <Character d={CAST.mujer} x={540} y={1700} s={1.1} expr={f > pidio ? "angry" : "neutral"} blinkY={blink(f, 9)} look={0}
              headTilt={wave(f, 20, 2)} armR={{ sh: 70 + (typing ? Math.sin(f * 2.2) * 4 : 0), el: 60 }} armL={{ sh: 70, el: 60 }}
              holdR={<g transform="translate(-40 -10) rotate(-140)"><Phone w={80} h={140} glow={0.6}><rect width={100} height={170} fill="#f2f4fa" /></Phone></g>} />
            {f > pidio + 4 ? (
              <g transform={`translate(540 ${hotel > 0 ? 470 : 640}) scale(${postP})`}>
                <rect x={-360} y={-120} width={720} height={220} rx={30} fill="#fff" stroke="#e23b3b" strokeWidth={10} />
                <circle cx={-290} cy={-60} r={34} fill="#7b4fb3" stroke={INK} strokeWidth={5} />
                <text x={-240} y={-48} fontSize={36} fontWeight={900} fill="#555" fontFamily="Nunito">@usuario · X</text>
                <text x={0} y={50} fontSize={56} fontWeight={1000} textAnchor="middle" fill="#c0262b" fontFamily="Nunito">🔥 «incendien los hoteles» 🔥</text>
              </g>
            ) : null}
          </Stage>
        </Camera>
        <Sfx at={shotB} name="tick" volume={0.3} />
        <Sfx at={pidio + 4} name="notif" volume={0.4} />
        <Sfx at={incendiar} name="fire" volume={0.45} />
      </AbsoluteFill>
    );
  }

  // ---------- C: 31 meses de cárcel ----------
  const drop = ease(f, carcel - 6, carcel, 0, 1);
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotC, s: 1.0, x: 540, y: 960 }, { f: carcel + 20, s: 1.08, x: 540, y: 980 }]} shake={f > carcel && f < carcel + 8 ? 10 : 0}>
        <Stage>
          <Kitchen f={f} />
          <rect width={1080} height={1920} fill="#101428" opacity={0.45} />
          <Character d={CAST.mujer} x={540} y={1760} s={1.4} expr={f > carcel ? "shocked" : "worried"} blinkY={blink(f, 9)} look={0}
            headTilt={-4} armL={{ sh: 20, el: 30 }} armR={{ sh: 20, el: 30 }} />
          <Bars drop={drop} />
          <BigText x={540} y={600} text="31 MESES" size={170} color="#ff6b5a" p={pop(f, shotC + 4)} rot={-3} />
          <Burst x={540} y={560} at={shotC + 6} f={f} color="#ff6b5a" r0={280} r1={440} />
        </Stage>
      </Camera>
      <Chip at={2} text="Condenada en oct. 2024 · libre en ago. 2025" icon="⛓️" color="#ffb0a8" />
      <Sfx at={shotC + 4} name="impact" volume={0.5} />
      <Sfx at={carcel} name="clang" volume={0.7} />
      <Flash at={carcel} max={0.3} />
    </AbsoluteFill>
  );
};
