import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Leo } from "../components/Leo";
import { INK, RED, STROKE, YELLOW } from "../components/palette";
import { Badge, Fist, ShoppingBag } from "../components/Props";
import { BurstBg } from "../components/Scenery";
import { Sfx } from "../components/Sfx";
import { lerp, pop, shake } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const Bulb: React.FC = () => (
  <g>
    <circle r={34} fill="#fff59e" stroke={INK} strokeWidth={6} />
    <rect x={-16} y={30} width={32} height={22} rx={5} fill="#9aa3b8" stroke={INK} strokeWidth={5} />
    <path d="M-10 6 q 10 -16 20 0" stroke="#e0a91c" strokeWidth={5} fill="none" />
  </g>
);

export const MeetLeo: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("leo");
  const nameAt = w[2];
  const actAt = w[3];
  const idealAt = w[4];
  const clientAt = w[6];
  const stampAt = w[7];

  const name = pop(frame, nameAt - 2);
  const act = pop(frame, actAt);
  const ideal = pop(frame, idealAt);
  const stampT = lerp(frame, stampAt, stampAt + 6, 0, 1);
  const sh = shake(frame, stampAt + 6, 12, 22);
  const afterClient = frame >= clientAt;
  const waving = frame < clientAt;
  const waveArm = waving ? 140 + Math.sin(frame / 3.2) * 18 : lerp(frame, clientAt, clientAt + 8, 140, 35);

  // shopping bags falling into his hands on "cliente"
  const bagDrop = (delay: number) => lerp(frame, clientAt + delay, clientAt + delay + 10, -700, 0);

  return (
    <AbsoluteFill>
      <Camera
        offset={sh}
        keys={[
          { f: 0, x: 540, y: 1000, z: 1.0 },
          { f: clientAt - 4, x: 540, y: 980, z: 1.08 },
          { f: clientAt + 10, x: 540, y: 1060, z: 1.16, r: -1.5 },
          { f: 140, x: 540, y: 1060, z: 1.2, r: -1.5 },
        ]}
      >
        <Stage>
          <BurstBg id="leo-bg" frame={frame} c1="#1fa39a" c2="#4fd1c0" cy={950} />
          {/* floor */}
          <ellipse cx={540} cy={1640} rx={520} ry={90} fill="#13786f" stroke={INK} strokeWidth={STROKE} />
          <g transform="translate(540 1640) scale(1.18)">
            <Leo
              frame={frame}
              id="meet-leo"
              expr={stampT > 0.5 ? "worried" : afterClient ? "shock" : "happy"}
              sweat={stampT > 0.5 ? lerp(frame, stampAt + 6, stampAt + 30, 0, 1) : 0}
              blush={afterClient ? 0.7 : 0}
              armR={waveArm}
              elbowR={waving ? 20 + Math.sin(frame / 3.2) * 25 : 10}
              armL={afterClient ? 35 : 12}
              elbowL={afterClient ? 10 : 6}
              holdL={
                afterClient ? (
                  <g transform={`translate(0 ${70 + bagDrop(0)})`}>
                    <ShoppingBag color="#ff9f43" s={0.9} />
                  </g>
                ) : null
              }
              holdR={
                afterClient ? (
                  <g transform={`translate(0 ${70 + bagDrop(4)})`}>
                    <ShoppingBag color="#a55eea" s={0.85} />
                  </g>
                ) : null
              }
              headTilt={waving ? Math.sin(frame / 9) * 4 : 0}
              lookY={afterClient ? 0.6 : 0}
            />
          </g>

          {/* name card */}
          <g transform={`translate(540 ${300 - (1 - name) * 120}) scale(${name})`}>
            <rect x={-230} y={-95} width={460} height={190} rx={40} fill={INK} transform="translate(10 12)" />
            <rect x={-230} y={-95} width={460} height={190} rx={40} fill="#fff" stroke={INK} strokeWidth={STROKE} />
            <text y={50} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={150} fill={RED} stroke={INK} strokeWidth={6} paintOrder="stroke">
              LEO
            </text>
          </g>

          {/* labels */}
          <g transform={`translate(300 640) rotate(-6) scale(${act})`}>
            <Badge text="ACTIVISTA" fill={YELLOW} size={50} />
            <g transform="translate(-170 -90) scale(0.6)">
              <Fist color={RED} />
            </g>
          </g>
          <g transform={`translate(770 760) rotate(5) scale(${ideal})`}>
            <Badge text="IDEALISTA" fill="#c3b5ff" size={50} />
            <g transform="translate(150 -95) scale(0.9)">
              <Bulb />
            </g>
          </g>

          {/* CLIENTE PERFECTO stamp */}
          {frame >= stampAt ? (
            <g transform={`translate(540 1180) rotate(-12) scale(${2.6 - 1.6 * stampT})`} opacity={stampT}>
              <rect x={-420} y={-110} width={840} height={220} rx={26} fill="rgba(255,255,255,0.82)" stroke={RED} strokeWidth={16} />
              <rect x={-396} y={-86} width={792} height={172} rx={16} fill="none" stroke={RED} strokeWidth={5} />
              <text y={30} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={92} fill={RED}>
                CLIENTE PERFECTO
              </text>
            </g>
          ) : null}
        </Stage>
      </Camera>
      <Sfx name="pop" at={nameAt - 2} volume={0.4} />
      <Sfx name="pop" at={actAt} volume={0.35} rate={1.1} />
      <Sfx name="pop" at={idealAt} volume={0.35} rate={1.25} />
      <Sfx name="cash" at={clientAt + 6} volume={0.35} />
      <Sfx name="stamp" at={stampAt + 5} volume={0.7} />
    </AbsoluteFill>
  );
};
