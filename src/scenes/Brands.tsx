import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Globe } from "../components/Globe";
import { Leo } from "../components/Leo";
import { INK, RED, STROKE, YELLOW } from "../components/palette";
import { Coffee, Coin, Fist, Heart, Phone, PriceTag } from "../components/Props";
import { Cloud, LightRays, Skyline, SkyGradient } from "../components/Scenery";
import { Sfx } from "../components/Sfx";
import { easeOut, lerp, pop } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const RX = 1700; // x-offset of the "platforms" region

/** Generic app icon (rounded square + glyph). */
const AppIcon: React.FC<{ color: string; glyph: "play" | "chat" | "cam" }> = ({ color, glyph }) => (
  <g>
    <rect x={-58} y={-58} width={116} height={116} rx={30} fill={color} stroke={INK} strokeWidth={STROKE} />
    {glyph === "play" ? <path d="M-16 -26 L 28 0 L -16 26 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
    {glyph === "chat" ? <path d="M-30 -22 h 60 v 36 h -30 l -18 16 v -16 h -12 z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
    {glyph === "cam" ? (
      <g>
        <rect x={-30} y={-24} width={60} height={48} rx={14} fill="none" stroke="#fff" strokeWidth={8} />
        <circle r={12} fill="none" stroke="#fff" strokeWidth={8} />
      </g>
    ) : null}
  </g>
);

const Tower: React.FC<{ h: number; frame: number }> = ({ h, frame }) => (
  <g>
    <rect x={-150} y={-h} width={300} height={h} fill="#5b6aa8" stroke={INK} strokeWidth={STROKE} />
    <rect x={-150} y={-h} width={70} height={h} fill="#000" opacity={0.12} />
    {new Array(Math.max(0, Math.floor((h - 260) / 70))).fill(0).map((_, r) => (
      <g key={r}>
        {[0, 1, 2].map((c) => (
          <rect
            key={c}
            x={-120 + c * 86}
            y={-h + 220 + r * 70}
            width={64}
            height={40}
            rx={5}
            fill={(r + c + Math.floor(frame / 12)) % 5 === 0 ? "#ffe9a8" : "#9fb3f5"}
            stroke={INK}
            strokeWidth={4}
          />
        ))}
      </g>
    ))}
    {/* generic corporate logo: three stacked bars in a circle */}
    <g transform={`translate(0 ${-h + 110})`}>
      <circle r={78} fill="#fff" stroke={INK} strokeWidth={STROKE} />
      <rect x={-46} y={-40} width={92} height={18} rx={9} fill={RED} />
      <rect x={-34} y={-9} width={68} height={18} rx={9} fill={RED} />
      <rect x={-22} y={22} width={44} height={18} rx={9} fill={RED} />
    </g>
    <path d={`M0 ${-h} v -90`} stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-h - 92} r={10} fill={frame % 30 < 15 ? RED : "#7a1f1a"} stroke={INK} strokeWidth={4} />
  </g>
);

const Vault: React.FC<{ fill: number; frame: number }> = ({ fill, frame }) => (
  <g>
    <rect x={-190} y={-330} width={380} height={560} rx={30} fill="#3a3f5c" stroke={INK} strokeWidth={STROKE} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(0 ${-250 + i * 110})`}>
        <rect x={-150} y={-36} width={300} height={72} rx={12} fill="#262a40" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((j) => (
          <circle key={j} cx={-110 + j * 26} cy={0} r={7} fill={(frame + i * 3 + j * 5) % 16 < 8 ? "#5fffa0" : "#1e5d3a"} />
        ))}
        <rect x={40} y={-10} width={90} height={20} rx={6} fill="#4f5675" />
      </g>
    ))}
    {/* money meter */}
    <rect x={220} y={-300} width={60} height={500} rx={28} fill="#262a40" stroke={INK} strokeWidth={STROKE} />
    <rect x={228} y={192 - 484 * fill} width={44} height={484 * fill} rx={22} fill={YELLOW} />
    <text x={250} y={-330} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={64} fill={YELLOW} stroke={INK} strokeWidth={8} paintOrder="stroke">
      $
    </text>
    <g transform="translate(0 290)">
      <rect x={-200} y={-40} width={400} height={80} rx={40} fill={YELLOW} stroke={INK} strokeWidth={STROKE} />
      <text y={20} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={50} fill={INK}>
        PLATAFORMA
      </text>
    </g>
  </g>
);

export const Brands: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("brands");
  const cafeAt = w[1];
  const globalAt = w[4];
  const shoesAt = w[6];
  const multiAt = w[10];
  const whipAt = w[11];
  const appsAt = w[16];
  const moneyAt = w[18];
  const likeAt = w[22];

  const globe = pop(frame, globalAt - 2);
  const towerH = lerp(frame, multiAt - 4, multiAt + 14, 0, 1250, easeOut);
  const shoeTag = pop(frame, shoesAt + 6);

  // likes → coins stream
  const STREAM = 12;
  const stream = new Array(STREAM).fill(0).map((_, i) => {
    const born = moneyAt - 6 + i * 5;
    const t = (frame - born) / 34;
    if (t < 0 || t > 1) return null;
    const x0 = RX + 120;
    const x1 = RX + 740;
    const x = x0 + (x1 - x0) * t;
    const y = 820 - Math.sin(t * Math.PI) * 260 + (i % 3) * 30;
    const isCoin = t > 0.45;
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${t * 360 * (isCoin ? 1 : 0)})`}>
        {isCoin ? <Coin r={36} /> : <Heart s={1.2} />}
      </g>
    );
  });
  const vaultFill = lerp(frame, moneyAt, likeAt + 30, 0.08, 0.95);
  const likes = Math.floor(lerp(frame, w[12], likeAt + 30, 120, 48210));

  return (
    <AbsoluteFill>
      <Camera
        keys={[
          { f: 0, x: 470, y: 1320, z: 1.9, r: -2 },
          { f: globalAt - 4, x: 500, y: 1250, z: 1.5 },
          { f: globalAt + 10, x: 540, y: 1000, z: 0.98 },
          { f: shoesAt - 2, x: 540, y: 1050, z: 1.0 },
          { f: shoesAt + 12, x: 540, y: 1660, z: 1.9, r: 2 },
          { f: multiAt - 6, x: 540, y: 1640, z: 1.8, r: 1 },
          { f: multiAt + 12, x: 640, y: 1000, z: 0.92 },
          { f: whipAt, x: 700, y: 1000, z: 0.95 },
          { f: whipAt + 10, x: RX + 440, y: 960, z: 1.0 },
          { f: likeAt + 30, x: RX + 440, y: 940, z: 1.04 },
        ]}
      >
        <Stage>
          <SkyGradient id="br-sky" stops={["#6fc3ff", "#a9e0ff", "#ffe2b8"]} h={1500} />
          <LightRays id="br-rays" x={-100} y={200} frame={frame} rot={40} spread={60} count={7} opacity={0.35} />
          <Cloud x={300 - frame * 0.3} y={260} s={1.2} />
          <Cloud x={900 + frame * 0.2} y={180} s={0.8} />
          <g opacity={0.5}>
            <Skyline seed="brfar" baseY={1380} colors={["#8fb4e6", "#a2c2ec", "#7fa6db"]} minH={500} maxH={900} outline={false} windowOn={0.2} x1={RX + 1200} />
          </g>
          {/* corporate tower rising behind Leo */}
          <g transform="translate(830 1460)">
            <Tower h={towerH} frame={frame} />
          </g>
          <Skyline seed="brmid" baseY={1460} colors={["#f2b880", "#e89a6a", "#f5cfa0", "#d98a6a"]} minH={200} maxH={420} windowOn={0.3} x0={-400} x1={600} />
          <rect x={-600} y={1440} width={RX + 2600} height={900} fill="#cfd6e2" stroke={INK} strokeWidth={STROKE} />
          <rect x={-600} y={1440} width={RX + 2600} height={36} fill="#e9eef5" stroke={INK} strokeWidth={6} />

          {/* globe with café pins */}
          <g transform={`translate(540 520) scale(${globe})`}>
            <Globe id="br-globe" r={230} spin={frame * 2}>
              {new Array(14).fill(0).map((_, i) => {
                const p = pop(frame, globalAt + i * 2);
                const a = (i * 137.5 * Math.PI) / 180;
                const rr = 40 + ((i * 53) % 170);
                return (
                  <g key={i} transform={`translate(${Math.cos(a) * rr} ${Math.sin(a) * rr}) scale(${p})`}>
                    <path d="M0 0 q -22 -26 -22 -44 a 22 22 0 0 1 44 0 q 0 18 -22 44 z" fill="#d9813a" stroke={INK} strokeWidth={5} />
                    <circle cy={-44} r={8} fill="#fff" />
                  </g>
                );
              })}
            </Globe>
          </g>

          {/* Leo */}
          <g transform="translate(540 1750) scale(1.2)">
            <Leo
              frame={frame}
              id="br-leo"
              expr={frame < whipAt ? "happy" : "smug"}
              armL={20}
              elbowL={-120}
              holdL={
                <g transform="translate(0 -40)">
                  <Coffee s={0.9} steam={frame} />
                </g>
              }
              armR={14}
              elbowR={20}
              holdR={
                <g transform="translate(0 40)">
                  <Phone id="br-small" w={70} h={130} />
                </g>
              }
              lookX={frame < shoesAt ? -0.6 : 0}
              lookY={frame >= shoesAt && frame < multiAt ? 1 : 0}
              headTilt={frame >= shoesAt && frame < multiAt ? 6 : 0}
            />
          </g>
          {/* shoe sparkle + tag */}
          {frame >= shoesAt ? (
            <g>
              {[0, 1, 2].map((i) => {
                const s = Math.max(0, Math.sin((frame - shoesAt) / 5 + i * 2));
                return (
                  <path
                    key={i}
                    transform={`translate(${430 + i * 110} ${1660 - (i % 2) * 70}) scale(${s})`}
                    d="M0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z"
                    fill="#fff"
                    stroke={INK}
                    strokeWidth={4}
                  />
                );
              })}
              <g transform={`translate(660 1600) rotate(-10) scale(${shoeTag * 0.55})`}>
                <PriceTag text="$180" />
              </g>
            </g>
          ) : null}

          {/* ---------- platforms region ---------- */}
          <defs>
            <linearGradient id="br-net" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1d1846" />
              <stop offset="0.6" stopColor="#3b2a7a" />
              <stop offset="1" stopColor="#7a3f8f" />
            </linearGradient>
            <pattern id="br-grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M80 0 H0 V80" fill="none" stroke="#9f8cff" strokeOpacity={0.16} strokeWidth={3} />
            </pattern>
          </defs>
          <rect x={RX - 380} y={-600} width={2200} height={3200} fill="url(#br-net)" />
          <rect x={RX - 380} y={-600} width={2200} height={3200} fill="url(#br-grid)" transform={`translate(0 ${(frame * 1.5) % 80})`} />
          <LightRays id="br-net-rays" x={RX + 800} y={1100} frame={frame} rot={-90} spread={80} count={7} opacity={0.3} color="#ffd98a" />
          {new Array(16).fill(0).map((_, i) => (
            <circle key={i} cx={RX - 300 + ((i * 151) % 1700)} cy={1600 - ((i * 233 + frame * (2 + (i % 3))) % 1900)} r={6 + (i % 4) * 3} fill="#ffd98a" opacity={0.35} />
          ))}
          <g transform={`translate(${RX + 120} 860)`}>
            <Phone id="br-big" w={400} h={760} screen="#f4f1ea" glow={0.3}>
              <rect x={-185} y={-345} width={370} height={70} fill="#fff" />
              <circle cx={-140} cy={-310} r={24} fill="#c98b5e" stroke={INK} strokeWidth={4} />
              <path d="M-164 -316 Q-162 -340 -140 -340 Q-118 -340 -116 -316 Z" fill={RED} />
              <text x={-104} y={-302} fontFamily={ROUNDED} fontWeight={700} fontSize={28} fill={INK}>
                @leo_resiste
              </text>
              <rect x={-185} y={-270} width={370} height={330} fill={RED} />
              <g transform="translate(0 -110) scale(1.4)">
                <Fist color="#fff" />
              </g>
              <text y={20} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={34} fill="#fff">
                #AbajoElSistema
              </text>
              <g transform="translate(-130 110)">
                <Heart s={0.9} />
              </g>
              <text x={-90} y={124} fontFamily={ROUNDED} fontWeight={700} fontSize={34} fill={INK}>
                {likes.toLocaleString("es-MX")}
              </text>
              <rect x={-160} y={170} width={320} height={22} rx={11} fill="#ddd6c8" />
              <rect x={-160} y={210} width={240} height={22} rx={11} fill="#ddd6c8" />
            </Phone>
          </g>
          {/* orbiting app icons */}
          {(["play", "chat", "cam"] as const).map((g, i) => {
            const p = pop(frame, appsAt + i * 3);
            const a = frame / 22 + (i * Math.PI * 2) / 3;
            return (
              <g key={g} transform={`translate(${RX + 120 + Math.cos(a) * 300} ${860 + Math.sin(a) * 120 - 470}) scale(${p})`}>
                <AppIcon color={["#ef4b3f", "#3d7bd9", "#a55eea"][i]} glyph={g} />
              </g>
            );
          })}
          <g transform={`translate(${RX + 790} 1080) scale(${pop(frame, moneyAt - 8)})`}>
            <Vault fill={vaultFill} frame={frame} />
          </g>
          {stream}
        </Stage>
      </Camera>
      <Sfx name="pop" at={cafeAt} volume={0.3} />
      <Sfx name="pop" at={globalAt} volume={0.25} rate={1.2} />
      <Sfx name="click" at={globalAt + 6} volume={0.3} />
      <Sfx name="whoosh" at={shoesAt} volume={0.3} />
      <Sfx name="cash" at={shoesAt + 6} volume={0.3} />
      <Sfx name="whoosh" at={multiAt - 4} volume={0.35} rate={0.8} />
      <Sfx name="whoosh" at={whipAt} volume={0.45} rate={1.2} />
      {[0, 3, 6].map((d) => (
        <Sfx key={d} name="pop" at={appsAt + d} volume={0.3} rate={1 + d / 10} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Sfx key={i} name="coin" at={moneyAt + 10 + i * 5} volume={0.22} />
      ))}
    </AbsoluteFill>
  );
};
