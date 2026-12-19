import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { Bench, Courtroom, Newsroom } from "../components/Backgrounds";
import { Gavel, Laptop, Stamp } from "../components/Props";
import { Burst, Camera, Chip, Flash, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { INK, blink, ease, pop, talk, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "bendels" as const;

/** Foto (coords 0..160 x 0..100): una mujer sostiene un cartel. `edit` 0..1 cambia el texto. */
export const PhotoSign: React.FC<{ edit: number; f: number }> = ({ edit, f }) => {
  const glitch = edit > 0 && edit < 1 ? Math.sin(f * 7) * 3 : 0;
  return (
    <g>
      <rect width={160} height={100} fill="#cfd8e6" />
      <rect y={70} width={160} height={30} fill="#9aa6bb" />
      {/* figura */}
      <path d="M 66 100 L 66 66 Q 80 58 94 66 L 94 100 Z" fill="#2d3e5c" stroke={INK} strokeWidth={1.4} />
      <circle cx={80} cy={50} r={11} fill="#e9b995" stroke={INK} strokeWidth={1.4} />
      <path d="M 69 48 Q 70 36 80 37 Q 92 36 91 48 Q 88 42 80 43 Q 72 42 69 48 Z" fill="#c99a5a" stroke={INK} strokeWidth={1.2} />
      <circle cx={76} cy={50} r={1.2} fill={INK} /><circle cx={84} cy={50} r={1.2} fill={INK} />
      {/* cartel */}
      <g transform={`translate(${glitch} 0)`}>
        <rect x={42} y={62} width={76} height={30} rx={2} fill="#fff" stroke={INK} strokeWidth={1.4} />
        <text x={80} y={80} fontSize={9} fontWeight={900} textAnchor="middle" fill="#1d1d28" fontFamily="Nunito" opacity={1 - edit}>WE REMEMBER</text>
        <g opacity={edit}>
          <text x={80} y={74} fontSize={6.4} fontWeight={900} textAnchor="middle" fill="#c0262b" fontFamily="Nunito">ODIO LA LIBERTAD</text>
          <text x={80} y={83} fontSize={6.4} fontWeight={900} textAnchor="middle" fill="#c0262b" fontFamily="Nunito">DE OPINIÓN</text>
        </g>
      </g>
      {edit > 0 && edit < 1 ? <rect x={40 + edit * 80} y={60} width={2} height={34} fill="#4a7bd6" /> : null}
    </g>
  );
};

export const S4Bendels: React.FC = () => {
  const f = useCurrentFrame();
  const publico = wordAt(ID, 4);
  const trucada = wordAt(ID, 7);
  const ministra = wordAt(ID, 10);
  const shotB = wordAt(ID, 13) - 2;
  const siete = wordAt(ID, 16);
  const suspenso = wordAt(ID, 21);

  if (f < shotB) {
    const edit = ease(f, trucada - 6, trucada + 8);
    const typing = f < publico + 10;
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.0, x: 540, y: 1000 }, { f: publico, s: 1.05, x: 540, y: 1000 }, { f: trucada - 8, s: 2.0, x: 560, y: 1010 }, { f: shotB, s: 2.1, x: 560, y: 1000 }]}>
          <Stage>
            <Newsroom f={f} />
            <Character d={CAST.periodista} x={290} y={1600} s={1.0} expr={f > trucada ? "smug" : "neutral"} blinkY={blink(f, 7)} look={1}
              mouth={0} headTilt={wave(f, 40, 2)}
              armR={{ sh: 75 + (typing ? Math.sin(f * 1.8) * 5 : 0), el: 30 }} armL={{ sh: 70 + (typing ? Math.cos(f * 1.6) * 5 : 0), el: 34 }} />
            <g transform="translate(600 1300)">
              <Laptop w={480}>
                <rect width={160} height={100} fill="#eef2fb" />
                <g transform="translate(6 6) scale(0.925 0.8)"><PhotoSign edit={edit} f={f} /></g>
                <rect x={110} y={88} width={44} height={10} rx={3} fill={f > publico ? "#47c78a" : "#4a7bd6"} />
                <text x={132} y={95.5} fontSize={6} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Nunito">PUBLICAR</text>
              </Laptop>
            </g>
            {f > trucada ? (
              <g transform={`translate(730 860) scale(${pop(f, trucada) * 0.55}) rotate(8)`}>
                <rect x={-150} y={-40} width={300} height={80} rx={14} fill="#e0453a" stroke={INK} strokeWidth={7} />
                <text x={0} y={16} fontSize={44} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Nunito">TRUCADA</text>
              </g>
            ) : null}
            {f > ministra ? (
              <g transform={`translate(470 1140) scale(${pop(f, ministra) * 0.5})`}>
                <rect x={-220} y={-36} width={440} height={72} rx={14} fill="#ffd23f" stroke={INK} strokeWidth={7} />
                <text x={0} y={14} fontSize={38} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Nunito">Ministra del Interior</text>
              </g>
            ) : null}
          </Stage>
        </Camera>
        <Chip at={2} text="Alemania · feb. 2024" />
        <Sfx at={2} name="tick" volume={0.3} />
        <Sfx at={publico} name="notif" volume={0.4} />
        <Sfx at={trucada - 6} name="riser" volume={0.2} />
        <Sfx at={trucada + 6} name="pop" volume={0.45} />
      </AbsoluteFill>
    );
  }

  // ---------- B: condena ----------
  const gav = f - siete;
  const gavAngle = gav < 0 ? -40 : gav < 4 ? -40 + gav * 15 : 20 - Math.min(20, (gav - 4) * 3);
  const st = pop(f, siete + 4, 9, 0.5);
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotB, s: 1.15, x: 540, y: 1100 }, { f: siete, s: 1.0, x: 540, y: 980 }]} shake={gav >= 3 && gav < 9 ? 8 : 0}>
        <Stage>
          <Courtroom f={f} />
          <Character d={CAST.jueza} x={540} y={1330} s={0.9} expr="neutral" blinkY={blink(f, 6)} look={0.3}
            mouth={talk(f, f > shotB && f < siete - 2)} armR={{ sh: 90, el: gavAngle + 20 }} holdR={<g transform="rotate(-90) scale(0.7)"><Gavel /></g>} />
          <Bench />
          <Character d={CAST.periodista} x={830} y={1900} s={1.15} face={-1} expr={f > siete ? "shocked" : "worried"} blinkY={blink(f, 7)} look={1}
            headTilt={f > siete ? -8 : 0} armL={{ sh: 10, el: 20 }} armR={{ sh: f > siete ? 140 : 20, el: f > siete ? 40 : 20 }} />
          {f > siete + 4 ? (
            <g transform={`translate(520 620) scale(${2.4 - st * 1.4})`} opacity={Math.min(1, st * 1.3)}>
              <Stamp text="7 MESES" color="#d22c2c" w={460} sub={f > suspenso - 4 ? "de prisión EN SUSPENSO" : "de prisión"} />
            </g>
          ) : null}
          <Burst x={540} y={1110} at={siete + 3} f={f} r0={90} r1={220} />
        </Stage>
      </Camera>
      <Chip at={2} text="Juzgado de Bamberg · abril 2025" icon="⚖️" />
      <Sfx at={siete + 3} name="gavel" volume={0.7} />
      <Sfx at={siete + 6} name="impact" volume={0.45} />
      <Flash at={siete + 4} max={0.35} />
    </AbsoluteFill>
  );
};
