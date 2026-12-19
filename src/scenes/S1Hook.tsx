import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { DawnVillage, DoorStep, PoliceCar, TimberHouse } from "../components/Backgrounds";
import { Phone, PostCard } from "../components/Props";
import { BigText, Burst, Camera, Chip, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { blink, ease, pop, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "hook" as const;

/** Meme: garabato de un hombre con traje y la palabra del meme original. */
export const MemeImg: React.FC = () => (
  <g>
    <circle cx={50} cy={36} r={9} fill="#f2c4a0" stroke="#16131c" strokeWidth={1.6} />
    <path d="M 38 56 Q 50 44 62 56 Z" fill="#3a4a6a" stroke="#16131c" strokeWidth={1.6} />
    <circle cx={47} cy={35} r={1.2} fill="#16131c" /><circle cx={53} cy={35} r={1.2} fill="#16131c" />
    <path d="M 46 40 Q 50 38 54 40" stroke="#16131c" strokeWidth={1.2} fill="none" />
    <rect x={14} y={24} width={72} height={8} fill="#ffd23f" opacity={0.0} />
  </g>
);

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const shotB = wordAt(ID, 3) - 2;
  const shotC = wordAt(ID, 11) - 2;
  const knock = wordAt(ID, 5);
  const openAt = wordAt(ID, 9);
  const memeAt = wordAt(ID, 13);

  // ---------- Plano A: gran plano general del pueblo al amanecer ----------
  if (f < shotB) {
    const carX = ease(f, 0, shotB - 4, -420, 330);
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.0, x: 540, y: 980 }, { f: shotB, s: 1.25, x: 520, y: 1180 }]}>
          <Stage>
            <DawnVillage f={f} sun={ease(f, 0, shotB, 0, 0.6)} />
            <g transform="translate(560 1500) scale(0.9)">
              <TimberHouse lit={0.3} />
            </g>
            <g transform={`translate(${carX} 1720) scale(0.75)`}>
              <PoliceCar f={f} />
            </g>
          </Stage>
        </Camera>
        <Chip at={6} text="Baviera, Alemania · nov. 2024" />
        <Sfx at={0} name="riser" volume={0.25} />
      </AbsoluteFill>
    );
  }

  // ---------- Plano B: policías en la puerta ----------
  if (f < shotC) {
    const lf = f - shotB;
    const open = ease(f, openAt, openAt + 10);
    const k = f - knock;
    const knockArm = k >= 0 && k < 22 ? 70 + Math.abs(Math.sin((k / 22) * Math.PI * 3)) * 25 : 20;
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: shotB, s: 1.08, x: 540, y: 1000 }, { f: openAt, s: 1.0, x: 540, y: 980 }, { f: shotC, s: 1.15, x: 560, y: 900 }]}>
          <Stage>
            <DoorStep f={f} open={open} />
            {open > 0.2 ? (
              <Character d={CAST.jubiladoPijama} x={560} y={1500} s={1.25} expr="surprised" blinkY={blink(f, 2)} look={-0.8}
                headTilt={wave(f, 30, 3)} opacity={Math.min(1, open * 1.5)} armR={{ sh: 40, el: 60 }} armL={{ sh: 10, el: 20 }} />
            ) : null}
            <Character d={CAST.policia2} x={180} y={1720} s={1.3} face={1} expr="neutral" blinkY={blink(f, 4)} look={1}
              bob={wave(lf, 40, 3)} armR={{ sh: 20, el: 10 }} />
            <Character d={CAST.policia} x={900} y={1760} s={1.35} face={-1} expr={open > 0.5 ? "smug" : "neutral"} blinkY={blink(f, 1)}
              look={1} armR={{ sh: knockArm, el: 70 }} bob={wave(lf, 36, 3, 1)} />
            <Burst x={640} y={1000} at={knock} f={f} />
            <Burst x={640} y={1000} at={knock + 7} f={f} r0={100} r1={220} />
          </Stage>
        </Camera>
        <Sfx at={shotB} name="whoosh" volume={0.35} />
        <Sfx at={knock} name="knock" volume={0.9} />
      </AbsoluteFill>
    );
  }

  // ---------- Plano C: "¿Su delito? Un meme." ----------
  const p = pop(f, memeAt - 2, 10, 0.7);
  const phoneS = 1 + p * 1.6;
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotC, s: 1.0, x: 540, y: 960 }, { f: memeAt, s: 1.08, x: 540, y: 900 }]} shake={f > memeAt && f < memeAt + 8 ? 6 : 0}>
        <Stage>
          <DoorStep f={f} open={1} />
          <Character d={CAST.jubiladoPijama} x={380} y={1650} s={1.5} expr={f > memeAt ? "shocked" : "worried"} blinkY={blink(f, 2)} look={1}
            headTilt={-6} armL={{ sh: 30, el: 80 }} armR={{ sh: 12, el: 20 }} />
          <Character d={CAST.policia} x={860} y={1800} s={1.5} face={-1} expr="neutral" blinkY={blink(f, 1)} look={1}
            armR={{ sh: 75 - p * 10, el: 40 }} />
          <g transform={`translate(${720 - p * 180} ${1060 - p * 200}) scale(${phoneS}) rotate(${(1 - p) * 14})`}>
            <Phone w={150} h={260} glow={p}>
              <rect width={100} height={170} fill="#f2f4fa" />
              <rect width={100} height={14} fill="#1d1d28" />
              <PostCard y={30} text="SCHWACHKOPF" img={<MemeImg />} />
              <rect x={10} y={108} width={80} height={6} rx={3} fill="#d5d7e0" />
              <rect x={10} y={120} width={60} height={6} rx={3} fill="#d5d7e0" />
            </Phone>
          </g>
          {f > memeAt ? <BigText x={540} y={560} text="¿UN MEME?" size={130} p={pop(f, memeAt + 4)} rot={-4} /> : null}
          <Burst x={540} y={560} at={memeAt + 4} f={f} r0={260} r1={420} />
        </Stage>
      </Camera>
      <Sfx at={shotC} name="whoosh" volume={0.3} />
      <Sfx at={memeAt} name="impact" volume={0.55} />
      <Sfx at={memeAt + 2} name="notif" volume={0.4} />
    </AbsoluteFill>
  );
};
