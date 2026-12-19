import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { Bench, Courtroom, Office, Stage as StageBg } from "../components/Backgrounds";
import { Coin, Folder, Gavel, Magnifier, Phone, PostCard, Stamp } from "../components/Props";
import { BigText, Burst, Camera, Chip, Flash, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { INK, blink, ease, lin, pop, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "giro1" as const;

/** Bloque pixelado que representa un símbolo prohibido (no se dibuja el símbolo). */
const Censored: React.FC = () => (
  <g>
    {Array.from({ length: 6 }).map((_, i) => Array.from({ length: 4 }).map((__, j) => (
      <rect key={`${i}${j}`} x={14 + i * 12} y={24 + j * 8} width={12} height={8} fill={(i + j) % 2 ? "#3a3a46" : "#5a5a66"} />
    )))}
    <rect x={14} y={24} width={72} height={32} fill="none" stroke="#e23b3b" strokeWidth={2} />
  </g>
);

export const S3Giro1: React.FC = () => {
  const f = useCurrentFrame();
  const archivo = wordAt(ID, 3);
  const shotB = wordAt(ID, 4) - 2;
  const simbolos = wordAt(ID, 9);
  const shotC = wordAt(ID, 12) - 2;
  const cifra = wordAt(ID, 13);

  // ---------- A: el cargo por insulto se archiva ----------
  if (f < shotB) {
    const stamp = pop(f, archivo - 3, 9, 0.5);
    const slide = ease(f, archivo + 8, shotB, 0, 1);
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.1, x: 540, y: 960 }, { f: shotB, s: 1.0, x: 540, y: 1000 }]} shake={f > archivo - 3 && f < archivo + 4 ? 8 : 0}>
          <Stage>
            <Office f={f} />
            <g transform={`translate(${540 + slide * 900} ${1000 - slide * 100}) rotate(${-4 + slide * 30}) scale(1.6)`}>
              <Folder label="CARGO: INSULTO" />
              {f > archivo - 3 ? (
                <g transform={`scale(${2.2 - stamp * 1.4})`} opacity={Math.min(1, stamp * 1.2)}>
                  <g transform="scale(0.55)"><Stamp text="ARCHIVADO" color="#2f8a4a" w={560} /></g>
                </g>
              ) : null}
            </g>
          </Stage>
        </Camera>
        <Chip at={0} text="El meme de «tonto»: sin condena" icon="📁" color="#9fe0b0" until={shotB - 8} />
        <Sfx at={archivo - 1} name="impact" volume={0.55} />
        <Sfx at={archivo + 10} name="whoosh" volume={0.3} />
      </AbsoluteFill>
    );
  }

  // ---------- B: revisan sus posteos ----------
  if (f < shotC) {
    const scroll = ease(f, shotB, simbolos, 0, 1);
    const magX = lin(f, [shotB, simbolos - 6, simbolos], [300, 760, 540]);
    const magY = lin(f, [shotB, simbolos - 6, simbolos], [700, 1000, 900]);
    const flagged = f > simbolos;
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: shotB, s: 1.0, x: 540, y: 960 }, { f: simbolos, s: 1.18, x: 540, y: 920 }, { f: shotC, s: 1.25, x: 540, y: 900 }]}>
          <Stage>
            <StageBg f={f} hue="#2a2a52" />
            <g transform="translate(540 960)">
              <Phone w={560} h={1000} glow={0.5}>
                <rect width={100} height={170} fill="#eef1f8" />
                <g transform={`translate(0 ${-scroll * 150})`}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <PostCard key={i} y={10 + i * 76} text={i === 2 ? "" : ["#X", "RT", "", "RT", "#X"][i]} color={["#4a7bd6", "#47c78a", "#ff9f2e", "#4a7bd6", "#9b59b6"][i]}
                      flagged={i === 2 && flagged} img={i === 2 ? <Censored /> : undefined} />
                  ))}
                </g>
                <rect width={100} height={10} fill="#1d1d28" />
              </Phone>
            </g>
            <g transform={`translate(${magX} ${magY}) rotate(${wave(f, 30, 6)})`}><Magnifier r={110} /></g>
            {flagged ? (
              <g transform={`translate(540 380) scale(${pop(f, simbolos)})`}>
                <rect x={-330} y={-56} width={660} height={112} rx={20} fill="#e23b3b" stroke={INK} strokeWidth={8} />
                <text x={0} y={18} fontSize={50} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Nunito">⚠ SÍMBOLO PROHIBIDO</text>
              </g>
            ) : null}
          </Stage>
        </Camera>
        <Sfx at={shotB} name="tick" volume={0.35} />
        <Sfx at={simbolos} name="ding" volume={0.35} />
        <Flash at={simbolos} color="#ff4040" max={0.25} />
      </AbsoluteFill>
    );
  }

  // ---------- C: multa de 825 € ----------
  const n = Math.round(lin(f, [cifra, cifra + 22], [0, 825]));
  const gav = f - (cifra + 22);
  const gavAngle = gav < 0 ? -40 : gav < 4 ? -40 + gav * 15 : 20 - Math.min(20, (gav - 4) * 3);
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotC, s: 1.1, x: 540, y: 1000 }, { f: cifra + 30, s: 1.0, x: 540, y: 960 }]} shake={gav >= 3 && gav < 9 ? 7 : 0}>
        <Stage>
          <Courtroom f={f} />
          <Character d={CAST.jueza} x={540} y={1330} s={0.9} expr="neutral" blinkY={blink(f, 6)} look={0.3}
            armR={{ sh: 90, el: gavAngle + 20 }} holdR={<g transform="rotate(-90) scale(0.7)"><Gavel /></g>} />
          <Bench />
          {/* lluvia de monedas */}
          {Array.from({ length: 16 }).map((_, i) => {
            const st = cifra + i * 1.6;
            if (f < st) return null;
            const t = Math.min(1, (f - st) / 14);
            const y = lin(t, [0, 1], [-100, 1700 - (i % 6) * 26 - Math.floor(i / 6) * 10]);
            return <g key={i} transform={`translate(${720 + ((i * 53) % 220) - 110} ${y})`}><Coin r={46} /></g>;
          })}
          <Character d={CAST.jubilado} x={250} y={1900} s={1.1} expr="worried" blinkY={blink(f, 3)} look={1} headTilt={-6}
            armL={{ sh: 10, el: 30 }} armR={{ sh: 15, el: 40 }} />
          <BigText x={540} y={560} text={`${n} €`} size={190} p={pop(f, cifra - 2)} rot={-3} />
          <Burst x={540} y={500} at={cifra + 22} f={f} r0={260} r1={420} />
        </Stage>
      </Camera>
      <Chip at={2} text="Juzgado de Haßfurt · junio 2025" icon="⚖️" />
      <Sfx at={cifra} name="coins" volume={0.5} />
      <Sfx at={cifra + 24} name="gavel" volume={0.7} />
    </AbsoluteFill>
  );
};
