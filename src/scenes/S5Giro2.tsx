import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { Bench, Courtroom, LightRays, Stage as StageBg } from "../components/Backgrounds";
import { Gavel, Stamp } from "../components/Props";
import { BigText, Burst, Camera, Chip, Flash, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { INK, blink, ease, pop, talk, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "giro2" as const;

const CalendarPage: React.FC<{ month: string; year: string; flip: number }> = ({ month, year, flip }) => (
  <g transform={`translate(0 -260) scale(1 ${Math.cos(flip * Math.PI * 0.5)}) translate(0 260)`} opacity={flip >= 1 ? 0 : 1}>
    <rect x={-300} y={-260} width={600} height={560} rx={30} fill="#fff" stroke={INK} strokeWidth={10} />
    <rect x={-300} y={-260} width={600} height={150} rx={30} fill="#e0453a" stroke={INK} strokeWidth={10} />
    <text x={0} y={-160} fontSize={80} fontWeight={1000} textAnchor="middle" fill="#fff" fontFamily="Nunito">{month}</text>
    <text x={0} y={150} fontSize={190} fontWeight={1000} textAnchor="middle" fill={INK} fontFamily="Nunito">{year}</text>
  </g>
);

const Mask: React.FC = () => (
  <g>
    <path d="M -80 -60 Q 0 -90 80 -60 Q 90 30 0 80 Q -90 30 -80 -60 Z" fill="#ffd23f" stroke={INK} strokeWidth={8} />
    <path d="M -50 -20 Q -32 -36 -14 -20" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M 14 -20 Q 32 -36 50 -20" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M -40 14 Q 0 60 40 14 Z" fill={INK} />
  </g>
);

export const S5Giro2: React.FC = () => {
  const f = useCurrentFrame();
  const anio = wordAt(ID, 4);
  const shotB = wordAt(ID, 7) - 2;
  const absolvio = wordAt(ID, 10);
  const satira = wordAt(ID, 12);
  const libertad = wordAt(ID, 16);

  if (f < shotB) {
    const pages: [string, string][] = [["ABR", "2025"], ["JUL", "2025"], ["OCT", "2025"], ["DIC", "2025"]];
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.0, x: 540, y: 960 }, { f: shotB, s: 1.12, x: 540, y: 940 }]}>
          <Stage>
            <StageBg f={f} hue="#3a2a5a" />
            <g transform="translate(540 960)">
              <CalendarPage month="ENE" year="2026" flip={0} />
              {pages.map(([m, y], i) => {
                const start = 2 + i * ((anio - 4) / pages.length);
                return <CalendarPage key={i} month={m} year={y} flip={ease(f, start, start + 6)} />;
              }).reverse()}
              <g transform="translate(0 -250)">
                {[-200, -70, 70, 200].map((x) => <rect key={x} x={x - 12} y={-40} width={24} height={60} rx={12} fill="#bbb" stroke={INK} strokeWidth={6} />)}
              </g>
            </g>
            {f > anio + 2 ? <BigText x={540} y={330} text="¡GIRO!" size={140} color="#7cf0a0" p={pop(f, anio + 2)} rot={-4} /> : null}
          </Stage>
        </Camera>
        <Sfx at={2} name="tick" volume={0.45} />
        <Sfx at={anio} name="ding" volume={0.45} />
      </AbsoluteFill>
    );
  }

  const gav = f - absolvio;
  const gavAngle = gav < 0 ? -40 : gav < 4 ? -40 + gav * 15 : 20 - Math.min(20, (gav - 4) * 3);
  const st = pop(f, absolvio + 3, 9, 0.5);
  const glow = ease(f, libertad - 4, libertad + 10);
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotB, s: 1.12, x: 540, y: 1050 }, { f: absolvio, s: 1.0, x: 540, y: 980 }, { f: libertad + 30, s: 0.94, x: 540, y: 930 }]} shake={gav >= 3 && gav < 8 ? 7 : 0}>
        <Stage>
          <Courtroom f={f} grand />
          {glow > 0 ? (
            <g opacity={glow}>
              <LightRays x={540} y={760} f={f} angle={0} spread={360} n={14} len={900} opacity={0.35} color="#fff1b0" />
            </g>
          ) : null}
          <Character d={CAST.juez2} x={540} y={1330} s={0.9} expr={f > absolvio ? "happy" : "neutral"} blinkY={blink(f, 8)} look={0.3}
            mouth={talk(f, f < absolvio - 2)} armR={{ sh: 90, el: gavAngle + 20 }} holdR={<g transform="rotate(-90) scale(0.7)"><Gavel /></g>} />
          <Bench grand />
          <Character d={CAST.periodista} x={820} y={1900} s={1.15} face={-1} expr={f > absolvio + 4 ? "relieved" : "worried"} blinkY={blink(f, 7)} look={1}
            bob={f > absolvio + 4 ? -Math.abs(Math.sin((f - absolvio) / 5)) * 16 : 0}
            armL={{ sh: f > absolvio + 4 ? 160 : 10, el: f > absolvio + 4 ? 20 + wave(f, 10, 10) : 20 }} armR={{ sh: f > absolvio + 4 ? 160 : 20, el: f > absolvio + 4 ? 20 + wave(f, 10, 10, 1) : 20 }} />
          {f > absolvio + 3 ? (
            <g transform={`translate(540 520) scale(${2.4 - st * 1.4})`} opacity={Math.min(1, st * 1.3)}>
              <Stamp text="ABSUELTO" color="#1f8a4a" w={500} />
            </g>
          ) : null}
          {f > satira ? (
            <g transform={`translate(200 1250) scale(${pop(f, satira)}) rotate(${wave(f, 30, 6)})`}>
              <Mask />
              <rect x={-110} y={90} width={220} height={64} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
              <text x={0} y={136} fontSize={40} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Nunito">SÁTIRA</text>
            </g>
          ) : null}
          <Burst x={540} y={520} at={absolvio + 3} f={f} color="#7cf0a0" r0={260} r1={420} />
        </Stage>
      </Camera>
      <Chip at={2} text="Tribunal Regional de Bamberg · ene. 2026" icon="🏛️" color="#9fe0b0" />
      <Sfx at={absolvio + 2} name="gavel" volume={0.7} />
      <Sfx at={absolvio + 5} name="bell" volume={0.5} />
      <Sfx at={satira} name="pop" volume={0.45} />
      <Flash at={absolvio + 4} color="#e8ffe8" max={0.4} />
    </AbsoluteFill>
  );
};
