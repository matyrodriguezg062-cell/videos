import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Leo } from "../components/Leo";
import { INK, RED } from "../components/palette";
import { Heart, Megaphone, Phone, PriceTag, Sign } from "../components/Props";
import { Crowd, LightRays, Skyline, SkyGradient, Cloud } from "../components/Scenery";
import { Sfx } from "../components/Sfx";
import { lerp, pop, shake } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const LEO_X = 540;
const LEO_Y = 1500;
const LEO_S = 1.05;

/** Megaphone sound-wave arcs. */
const Waves: React.FC<{ frame: number; on: boolean }> = ({ frame, on }) => (
  <g opacity={on ? 1 : 0}>
    {[0, 1, 2].map((i) => {
      const t = ((frame + i * 6) % 18) / 18;
      return (
        <path
          key={i}
          d="M0 -60 Q 40 0 0 60"
          fill="none"
          stroke="#fff"
          strokeWidth={10}
          strokeLinecap="round"
          opacity={1 - t}
          transform={`translate(${-30 - t * 120} 0) scale(${-(0.7 + t * 0.9)} ${0.7 + t * 0.9})`}
        />
      );
    })}
  </g>
);

const LiveScreen: React.FC<{ frame: number; start: number }> = ({ frame, start }) => {
  const t = frame - start;
  return (
    <g>
      <rect x={-80} y={-150} width={160} height={300} fill="#2a2140" />
      {/* mini selfie of Leo on screen */}
      <circle cx={0} cy={10} r={48} fill="#c98b5e" />
      <path d="M-50 0 Q-48 -56 0 -58 Q48 -56 50 0 Z" fill="#ef4b3f" />
      <path d="M-50 110 Q-50 60 0 58 Q50 60 50 110 Z" fill="#3fae74" />
      <circle cx={-16} cy={14} r={11} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={16} cy={14} r={11} fill="none" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={38} rx={10} ry={8} fill="#5a1a1f" />
      <rect x={-64} y={-126} width={62} height={24} rx={8} fill={RED} />
      <circle cx={-54} cy={-114} r={5} fill="#fff" opacity={t % 20 < 10 ? 1 : 0.3} />
      <text x={-25} y={-107} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={15} fill="#fff">
        EN VIVO
      </text>
      <text x={42} y={-108} textAnchor="middle" fontFamily={ROUNDED} fontWeight={600} fontSize={16} fill="#fff">
        {Math.max(1, Math.floor(1200 + t * 37)).toLocaleString("es-MX")}
      </text>
    </g>
  );
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("hook");
  const reveal = w[6]; // "transmite"
  const phoneAt = w[11]; // "teléfono"
  const priceAt = w[13]; // "mil"
  const shouting = frame < reveal + 4;
  const mouth = shouting ? 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.55)) : 0;
  const sh = shake(frame % 14 === 0 && shouting ? frame : -999, frame, 6, 10);
  const shout = shouting ? { x: Math.sin(frame * 2.1) * 4, y: Math.cos(frame * 1.7) * 4, r: 0 } : sh;
  const priceShake = shake(frame, priceAt, 10, 16);

  const phoneIn = pop(frame, reveal - 4, { damping: 12 });
  const tag = pop(frame, priceAt, { damping: 8, mass: 0.7 });

  // hearts floating out of the phone after the reveal
  const hearts = new Array(9).fill(0).map((_, i) => {
    const born = reveal + 4 + i * 7;
    const t = frame - born;
    if (t < 0 || t > 50) return null;
    const p = t / 50;
    return (
      <g key={i} transform={`translate(${40 + Math.sin(t / 6 + i) * 24} ${-60 - p * 260}) scale(${0.5 + pop(frame, born) * 0.5})`} opacity={1 - p}>
        <Heart s={0.8} />
      </g>
    );
  });

  return (
    <AbsoluteFill>
      <Camera
        offset={{ x: shout.x + priceShake.x, y: shout.y + priceShake.y, r: priceShake.r }}
        keys={[
          { f: 0, x: 470, y: 880, z: 2.25, r: -3 },
          { f: reveal - 2, x: 480, y: 900, z: 2.05, r: -2 },
          { f: reveal + 16, x: 560, y: 1010, z: 1.0, r: 0 },
          { f: phoneAt, x: 600, y: 960, z: 1.12 },
          { f: phoneAt + 16, x: 690, y: 760, z: 1.9, r: 2 },
          { f: 150, x: 690, y: 740, z: 2.0, r: 2 },
        ]}
      >
        <Stage>
          <SkyGradient id="hook-sky" stops={["#4b3591", "#c2508a", "#ff8a65", "#ffc078"]} h={1500} />
          <LightRays id="hook-rays" x={260} y={980} frame={frame} rot={-20} spread={140} count={9} opacity={0.4} />
          <Cloud x={200 + frame * 0.4} y={360} s={1.1} color="#ffd9c7" />
          <Cloud x={860 - frame * 0.3} y={520} s={0.8} color="#ffc9b5" />
          <g opacity={0.55}>
            <Skyline seed="hookfar" baseY={1260} colors={["#7b4f9e", "#8d5aa8", "#6d4590"]} minH={420} maxH={760} outline={false} windowOn={0.25} frame={frame} />
          </g>
          <Skyline seed="hookmid" baseY={1330} colors={["#d4685f", "#e07b5f", "#b95466", "#e89a6a"]} minH={260} maxH={520} windowOn={0.4} frame={frame} />
          {/* street */}
          <rect x={-600} y={1320} width={2280} height={900} fill="#b9876f" stroke={INK} strokeWidth={8} />
          <rect x={-600} y={1320} width={2280} height={40} fill="#d9a88a" stroke={INK} strokeWidth={6} />
          <Crowd
            frame={frame}
            y={1440}
            seed="hookcrowd"
            colors={["#5c3d7a", "#7a4a6e", "#4a3f73", "#8a5070"]}
            count={10}
            s={0.95}
            signs={["¡RESISTE!", "¡NO AL LUCRO!", "¡FUERA!"]}
          />
          {/* big sign behind Leo */}
          <g transform={`translate(210 1460) rotate(${-8 + Math.sin(frame / 8) * 3})`}>
            <Sign lines={["¡ABAJO EL", "CAPITALISMO!"]} w={420} h={240} />
          </g>
          {/* Leo */}
          <g transform={`translate(${LEO_X} ${LEO_Y}) scale(${LEO_S})`}>
            <Leo
              frame={frame}
              id="hook-leo"
              expr={shouting ? "angry" : frame < priceAt ? "happy" : "smug"}
              mouth={mouth}
              headTilt={shouting ? -6 : 4}
              lookX={shouting ? -1 : 1}
              lookY={shouting ? 0 : -1}
              armL={62}
              elbowL={-190}
              holdL={
                <g transform="translate(-20 -60) rotate(-12)">
                  <g transform="scale(-1 1)">
                    <Megaphone scale={1.1} />
                  </g>
                  <g transform="translate(-90 0)">
                    <Waves frame={frame} on={shouting} />
                  </g>
                </g>
              }
              armR={lerp(frame, reveal - 6, reveal + 6, 10, 150)}
              elbowR={20}
              holdR={
                <g transform={`translate(0 -100) scale(${phoneIn}) rotate(6)`}>
                  <Phone id="hook-phone" w={170} h={320} glow={0.6}>
                    <LiveScreen frame={frame} start={reveal} />
                  </Phone>
                  {hearts}
                </g>
              }
            />
          </g>
          {/* price tag */}
          <g transform={`translate(470 560) rotate(${-14 + Math.sin(frame / 5) * 3 * (1 - Math.min(1, (frame - priceAt) / 30))}) scale(${tag * 0.8})`}>
            <path d="M0 0 L 230 150" stroke={INK} strokeWidth={6} />
            <PriceTag text="$1,000" />
          </g>
        </Stage>
      </Camera>
      <Sfx name="feedback" at={0} volume={0.12} />
      <Sfx name="whoosh" at={reveal - 4} volume={0.5} />
      <Sfx name="pop" at={reveal + 4} volume={0.35} />
      <Sfx name="pop" at={reveal + 18} volume={0.3} rate={1.2} />
      <Sfx name="whoosh" at={phoneAt} volume={0.3} rate={1.3} />
      <Sfx name="cash" at={priceAt} volume={0.55} />
    </AbsoluteFill>
  );
};
