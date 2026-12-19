import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { LivingRoom } from "../components/Backgrounds";
import { Box, Laptop, Phone, PostCard } from "../components/Props";
import { BigText, Burst, Camera, Chip, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { blink, ease, lin, pop, talk, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";
import { MemeImg } from "./S1Hook";
import { INK } from "../lib/anim";

const ID = "niehoff" as const;

const Armchair: React.FC = () => (
  <g>
    <rect x={-210} y={-330} width={420} height={300} rx={60} fill="#a0442f" stroke={INK} strokeWidth={8} />
    <rect x={-250} y={-190} width={90} height={200} rx={40} fill="#b8513a" stroke={INK} strokeWidth={8} />
    <rect x={160} y={-190} width={90} height={200} rx={40} fill="#b8513a" stroke={INK} strokeWidth={8} />
    <rect x={-170} y={-120} width={340} height={110} rx={30} fill="#c55c43" stroke={INK} strokeWidth={8} />
    <rect x={-200} y={-10} width={30} height={40} fill="#5a3a24" stroke={INK} strokeWidth={5} />
    <rect x={170} y={-10} width={30} height={40} fill="#5a3a24" stroke={INK} strokeWidth={5} />
  </g>
);

const Icon: React.FC<{ x: number; y: number; s: number; kind: "heart" | "share" | "eye" }> = ({ x, y, s, kind }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={46} fill={kind === "heart" ? "#ff5a7a" : kind === "share" ? "#4a9bff" : "#47c78a"} stroke={INK} strokeWidth={7} />
    {kind === "heart" ? <path d="M 0 22 L -24 -2 Q -32 -22 -14 -26 Q -4 -28 0 -16 Q 4 -28 14 -26 Q 32 -22 24 -2 Z" fill="#fff" /> : null}
    {kind === "share" ? <path d="M -20 14 L 14 -10 L 14 -22 L 30 0 L 14 22 L 14 10 L -20 24 Z" fill="#fff" /> : null}
    {kind === "eye" ? <g><ellipse rx={26} ry={16} fill="#fff" /><circle r={9} fill={INK} /></g> : null}
  </g>
);

export const S2Niehoff: React.FC = () => {
  const f = useCurrentFrame();
  const share = wordAt(ID, 2);
  const tonto = wordAt(ID, 7);
  const ministro = wordAt(ID, 9);
  const shotB = wordAt(ID, 11) - 2;
  const registro = wordAt(ID, 12);

  if (f < shotB) {
    const fly = ease(f, share + 4, share + 22);
    const tapping = f > share - 6 && f < share + 4;
    return (
      <AbsoluteFill>
        <Camera keys={[{ f: 0, s: 1.25, x: 480, y: 1150 }, { f: share + 6, s: 1.0, x: 540, y: 1000 }, { f: shotB, s: 1.06, x: 560, y: 900 }]}>
          <Stage>
            <LivingRoom f={f} />
            <g transform="translate(400 1520)"><Armchair /></g>
            <Character d={CAST.jubilado} x={400} y={1560} s={1.0} expr={f > share ? "smug" : "happy"} blinkY={blink(f, 3)} look={0.6}
              mouth={f > share + 4 && f < share + 30 ? talk(f, true) * 0.6 : 0} headTilt={wave(f, 50, 3)}
              armR={{ sh: 60, el: tapping ? 70 + Math.sin(f * 2) * 8 : 70 }} armL={{ sh: 40, el: 60 }}
              holdR={<g transform="translate(10 -10) rotate(-20)"><Phone w={70} h={120}><rect width={100} height={170} fill="#f2f4fa" /><PostCard y={40} text="SCHWACHKOPF" img={<MemeImg />} /></Phone></g>} />
            {/* el post vuela desde el teléfono hacia arriba */}
            {f > share ? (
              <g transform={`translate(${lin(fly, [0, 1], [560, 640])} ${lin(fly, [0, 1], [1120, 640])}) scale(${0.6 + fly * 1.6}) rotate(${wave(f, 60, 3)})`}>
                <svg x={-150} y={-120} width={300} height={240} viewBox="0 10 100 80">
                  <PostCard y={15} text="SCHWACHKOPF" img={<MemeImg />} />
                </svg>
              </g>
            ) : null}
            {f > share + 10 ? (
              <g>
                <Icon x={360} y={520 - ease(f, share + 10, share + 60, 0, 60)} s={pop(f, share + 10)} kind="heart" />
                <Icon x={920} y={600 - ease(f, share + 14, share + 60, 0, 60)} s={pop(f, share + 14)} kind="share" />
                <Icon x={880} y={380 - ease(f, share + 18, share + 60, 0, 60)} s={pop(f, share + 18)} kind="eye" />
              </g>
            ) : null}
            {/* traducción */}
            {f > tonto - 2 ? (
              <g transform={`translate(640 330) scale(${pop(f, tonto - 2)}) rotate(-3)`}>
                <rect x={-330} y={-70} width={660} height={130} rx={24} fill="#fff" stroke={INK} strokeWidth={8} />
                <text x={0} y={18} fontSize={58} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Nunito">
                  Schwachkopf = <tspan fill="#e0453a">«tonto»</tspan>
                </text>
              </g>
            ) : null}
            {f > ministro - 2 ? (
              <g transform={`translate(250 870) scale(${pop(f, ministro - 2)}) rotate(4)`}>
                <rect x={-150} y={-46} width={300} height={92} rx={18} fill="#ffd23f" stroke={INK} strokeWidth={7} />
                <text x={0} y={-4} fontSize={30} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Nunito">Ministro de</text>
                <text x={0} y={30} fontSize={30} fontWeight={900} textAnchor="middle" fill={INK} fontFamily="Nunito">Economía</text>
              </g>
            ) : null}
          </Stage>
        </Camera>
        <Chip at={0} text="Stefan Niehoff, 64 años · jubilado" icon="👴" until={shotB - 10} />
        <Sfx at={share} name="pop" volume={0.5} />
        <Sfx at={share + 6} name="notif" volume={0.35} />
        <Sfx at={tonto} name="ding" volume={0.25} />
      </AbsoluteFill>
    );
  }

  // ---------- Plano B: registro de la casa ----------
  const lf = f - shotB;
  const walkX = (start: number, speed: number) => start + lf * speed;
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: shotB, s: 1.2, x: 540, y: 1100 }, { f: shotB + 50, s: 1.0, x: 540, y: 980 }]}>
        <Stage>
          <LivingRoom f={f} mess={ease(f, registro, registro + 15)} />
          {/* papeles volando */}
          {f > registro ? Array.from({ length: 8 }).map((_, i) => {
            const t = (f - registro) / 30;
            return (
              <rect key={i} x={200 + i * 90 + Math.sin(t * 3 + i) * 40} y={1200 - t * (180 + i * 30) + t * t * 160} width={70} height={90}
                fill="#fffaf0" stroke={INK} strokeWidth={4} transform={`rotate(${t * 200 + i * 40} ${235 + i * 90} ${1245 - t * 180})`} />
            );
          }) : null}
          <Character d={CAST.jubiladoPijama} x={540} y={1640} s={1.05} expr="worried" blinkY={blink(f, 3)} look={Math.sin(f / 10)}
            headTilt={wave(f, 20, 4)} armL={{ sh: 20, el: 110 }} armR={{ sh: 20, el: 110 }} />
          <Character d={CAST.policia} x={walkX(-150, 9)} y={1760} s={1.05} walk={lf * 0.35} expr="neutral" blinkY={blink(f, 1)} look={1}
            armR={{ sh: 80, el: 20 }} armL={{ sh: 80, el: 20 }}
            holdR={<g transform="translate(-60 30) rotate(-80)"><Box /></g>} />
          <Character d={CAST.policia2} x={walkX(1250, -8)} y={1800} s={1.1} face={-1} walk={lf * 0.33} expr="neutral" blinkY={blink(f, 5)} look={1}
            armR={{ sh: 70, el: 30 }} holdR={<g transform="translate(0 40) rotate(-70) scale(0.5)"><Laptop /></g>} />
          {f > registro - 2 ? <BigText x={540} y={560} text="¡REGISTRO!" size={130} color="#ff6b5a" p={pop(f, registro - 2)} rot={-5} /> : null}
          <Burst x={540} y={520} at={registro} f={f} color="#ff6b5a" r0={280} r1={430} />
        </Stage>
      </Camera>
      <Sfx at={registro} name="impact" volume={0.5} />
      <Sfx at={registro + 6} name="camera" volume={0.5} />
      <Sfx at={registro + 16} name="camera" volume={0.4} />
    </AbsoluteFill>
  );
};
