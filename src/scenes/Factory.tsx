import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { INK, RED, STROKE, YELLOW } from "../components/palette";
import { Barcode, Fist, Mug, Poster, PriceTag, TShirt } from "../components/Props";
import { LightRays } from "../components/Scenery";
import { Sfx } from "../components/Sfx";
import { easeIn, easeInOut, easeOut, lerp, pop, shake } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const BELT_Y = 1330;

const Gear: React.FC<{ r: number; teeth: number; rot: number; color: string }> = ({ r, teeth, rot, color }) => (
  <g transform={`rotate(${rot})`}>
    {new Array(teeth).fill(0).map((_, i) => (
      <rect key={i} x={-r * 0.16} y={-r - r * 0.22} width={r * 0.32} height={r * 0.4} rx={4} fill={color} stroke={INK} strokeWidth={6} transform={`rotate(${(360 / teeth) * i})`} />
    ))}
    <circle r={r} fill={color} stroke={INK} strokeWidth={STROKE} />
    <circle r={r * 0.35} fill="#3a3346" stroke={INK} strokeWidth={6} />
  </g>
);

const Bricks: React.FC = () => (
  <g>
    <defs>
      <pattern id="fac-brick" width="120" height="60" patternUnits="userSpaceOnUse">
        <rect width="120" height="60" fill="#9a5544" />
        <path d="M0 0 H120 M0 30 H120 M60 0 V30 M0 30 V60 M120 30 V60" stroke="#6e3a2e" strokeWidth={4} />
      </pattern>
      <linearGradient id="fac-shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#000" stopOpacity={0.45} />
        <stop offset="0.5" stopColor="#000" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.4} />
      </linearGradient>
    </defs>
    <rect x={-600} y={-400} width={2280} height={2800} fill="url(#fac-brick)" />
    <rect x={-600} y={-400} width={2280} height={2800} fill="url(#fac-shade)" />
  </g>
);

export const Factory: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("factory");
  const marketAt = w[5];
  const fistAt = w[7];
  const rebelAt = w[9];
  const productAt = w[11];
  const shirtAt = w[12];
  const posterAt = w[13];
  const mugAt = w[14];
  const stopAt = w[17];
  // "con código de barras" is spoken fast: spread the three stamps evenly from "con".
  const stamps = [w[18], w[18] + 12, w[18] + 24];

  const machineIn = pop(frame, 0, { damping: 14 });
  const beltRunning = frame < stopAt;
  const beltOffset = beltRunning ? frame * 6 : stopAt * 6;
  const gearRot = (beltRunning ? frame : stopAt + (frame - stopAt) * 0.1) * 3;

  // the fist of rebellion falls into the hopper
  const fistY = lerp(frame, fistAt, rebelAt + 6, -200, 520, easeIn);
  const fistS = lerp(frame, rebelAt + 2, rebelAt + 8, 1, 0.2);
  const swallowed = frame > rebelAt + 8;
  const machineShake = shake(frame, rebelAt + 8, 22, 10);

  // products come out of the chute and slide to their final slots
  const items = [
    { at: shirtAt, el: <TShirt s={1.05} />, slot: 230 },
    { at: posterAt, el: <Poster s={1.0} />, slot: 540 },
    { at: mugAt, el: <Mug s={1.0} />, slot: 850 },
  ];
  const itemX = (at: number, slot: number) => {
    const exitX = 120;
    if (frame < at) return null;
    return lerp(frame, at, Math.min(at + 26, stopAt), exitX, slot, easeOut);
  };

  // stamper arm moves to each item and stamps
  const armX = (() => {
    if (frame < stamps[0] - 10) return 230;
    if (frame < stamps[1] - 8) return lerp(frame, stamps[0] + 4, stamps[1] - 6, 230, 540, easeInOut);
    return lerp(frame, stamps[1] + 4, stamps[2] - 6, 540, 850, easeInOut);
  })();
  const armDown = stamps.reduce((acc, s) => {
    const t = frame - (s - 4);
    if (t < 0 || t > 12) return acc;
    return Math.max(acc, t < 4 ? t / 4 : 1 - (t - 4) / 8);
  }, 0);

  return (
    <AbsoluteFill>
      <Camera
        offset={machineShake}
        keys={[
          { f: 0, x: 540, y: 900, z: 1.0 },
          { f: fistAt, x: 540, y: 720, z: 1.15 },
          { f: rebelAt + 8, x: 520, y: 760, z: 1.3 },
          { f: productAt + 4, x: 420, y: 980, z: 1.2 },
          { f: shirtAt + 6, x: 540, y: 1150, z: 1.0 },
          { f: stopAt, x: 540, y: 1150, z: 1.02 },
          { f: stamps[0] - 6, x: 540, y: 1180, z: 1.08 },
          { f: 266, x: 540, y: 1180, z: 1.14 },
        ]}
      >
        <Stage>
          <Bricks />
          {/* windows with volumetric light */}
          {[150, 930].map((x) => (
            <g key={x}>
              <rect x={x - 110} y={120} width={220} height={320} rx={10} fill="#ffe9b0" stroke={INK} strokeWidth={STROKE} />
              <path d={`M${x} 120 V440 M${x - 110} 280 H${x + 110}`} stroke={INK} strokeWidth={8} />
            </g>
          ))}
          <LightRays id="fac-r1" x={150} y={280} frame={frame} rot={65} spread={30} count={5} opacity={0.32} len={1800} color="#fff2c4" />
          <LightRays id="fac-r2" x={930} y={280} frame={frame} rot={115} spread={30} count={5} opacity={0.32} len={1800} color="#fff2c4" />
          {/* dust motes */}
          {new Array(20).fill(0).map((_, i) => (
            <circle key={i} cx={(i * 97 + Math.sin(frame / 30 + i) * 30) % 1080} cy={300 + ((i * 131 + frame * (0.5 + (i % 3) * 0.3)) % 900)} r={3 + (i % 3)} fill="#fff6d8" opacity={0.5} />
          ))}
          {/* wall gears */}
          <g transform="translate(110 760)">
            <Gear r={80} teeth={10} rot={gearRot} color="#c9a25a" />
          </g>
          <g transform="translate(225 680)">
            <Gear r={50} teeth={8} rot={-gearRot * 1.6 + 12} color="#b8b2c8" />
          </g>
          <g transform="translate(980 820)">
            <Gear r={70} teeth={9} rot={-gearRot} color="#c9a25a" />
          </g>

          {/* machine */}
          <g transform={`translate(540 ${880}) scale(${machineIn})`}>
            {/* hopper */}
            <path d="M-200 -330 L 200 -330 L 110 -200 L -110 -200 Z" fill="#7b8299" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            <rect x={-300} y={-210} width={600} height={420} rx={40} fill="#5b6aa8" stroke={INK} strokeWidth={STROKE} />
            <rect x={-300} y={-210} width={120} height={420} rx={40} fill="#000" opacity={0.12} />
            <rect x={-240} y={-160} width={480} height={100} rx={20} fill="#2b2f45" stroke={INK} strokeWidth={6} />
            <text y={-92} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={56} fill={YELLOW}>
              MERCADO S.A.
            </text>
            {/* lights */}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={-160 + i * 80} cy={0} r={20} fill={swallowed && (frame + i * 4) % 12 < 6 ? ["#ff5e5e", "#ffd23f", "#5fffa0", "#7fd3ff", "#ff9ff3"][i] : "#3a3f5c"} stroke={INK} strokeWidth={5} />
            ))}
            {/* dials */}
            <g transform="translate(-170 110)">
              <circle r={50} fill="#fff" stroke={INK} strokeWidth={6} />
              <path d="M0 0 L 0 -38" stroke={RED} strokeWidth={8} strokeLinecap="round" transform={`rotate(${swallowed ? -60 + Math.sin(frame / 2) * 70 : -60})`} />
            </g>
            <g transform="translate(170 110)">
              <circle r={50} fill="#fff" stroke={INK} strokeWidth={6} />
              <text y={18} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={48} fill={INK}>
                $
              </text>
            </g>
            {/* chute */}
            <path d="M-300 120 L -440 260 L -360 300 L -260 200 Z" fill="#7b8299" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          </g>

          {/* falling fist (rebellion) */}
          {!swallowed && frame >= fistAt - 2 ? (
            <g transform={`translate(540 ${fistY}) scale(${fistS}) rotate(${Math.sin(frame / 4) * 10})`}>
              <circle r={120} fill={YELLOW} opacity={0.35} />
              <Fist s={1.6} color={RED} />
              <text y={160} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={48} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
                REBELDÍA
              </text>
            </g>
          ) : null}

          {/* product box with price tag */}
          {frame >= productAt - 2 ? (
            <g transform={`translate(${lerp(frame, productAt - 2, productAt + 10, 120, 210, easeOut)} ${lerp(frame, productAt - 2, productAt + 10, 1140, 1060, easeOut)}) scale(${pop(frame, productAt - 2)})`} opacity={lerp(frame, shirtAt - 2, shirtAt + 6, 1, 0)}>
              <rect x={-80} y={-80} width={160} height={160} rx={12} fill="#d9a066" stroke={INK} strokeWidth={STROKE} />
              <path d="M-80 -20 H80" stroke={INK} strokeWidth={6} />
              <g transform="scale(0.5) translate(0 50)">
                <Fist color={RED} />
              </g>
              <g transform="translate(60 -120) rotate(-15) scale(0.5)">
                <PriceTag text="$29.99" />
              </g>
            </g>
          ) : null}

          {/* conveyor belt */}
          <g>
            <rect x={-100} y={BELT_Y} width={1280} height={70} rx={35} fill="#2b2b38" stroke={INK} strokeWidth={STROKE} />
            <g>
              {new Array(26).fill(0).map((_, i) => (
                <rect key={i} x={-100 + ((i * 60 + beltOffset) % 1560) - 200} y={BELT_Y + 8} width={30} height={10} rx={5} fill="#565670" />
              ))}
            </g>
            {new Array(11).fill(0).map((_, i) => (
              <g key={i} transform={`translate(${-40 + i * 116} ${BELT_Y + 35}) rotate(${beltOffset * 2})`}>
                <circle r={22} fill="#9aa3b8" stroke={INK} strokeWidth={5} />
                <path d="M-14 0 H14" stroke={INK} strokeWidth={5} />
              </g>
            ))}
            {[60, 540, 1020].map((x) => (
              <rect key={x} x={x - 20} y={BELT_Y + 70} width={40} height={560} fill="#4a4a5e" stroke={INK} strokeWidth={6} />
            ))}
            <rect x={-600} y={BELT_Y + 360} width={2280} height={800} fill="#3a3346" stroke={INK} strokeWidth={STROKE} />
          </g>

          {/* items on the belt */}
          {items.map((it, i) => {
            const x = itemX(it.at, it.slot);
            if (x === null) return null;
            const stamped = frame >= stamps[i];
            return (
              <g key={i} transform={`translate(${x} ${BELT_Y - 95}) scale(${pop(frame, it.at, { damping: 12 })})`}>
                {it.el}
                {stamped ? (
                  <g transform={`translate(0 30) scale(${pop(frame, stamps[i], { damping: 8 }) * 0.9}) rotate(-6)`}>
                    <Barcode w={120} h={64} />
                  </g>
                ) : null}
                {stamped ? (
                  <g transform={`translate(30 -150) rotate(-12) scale(${pop(frame, stamps[i] + 4) * 0.42})`}>
                    <PriceTag text={["$24.99", "$19.99", "$14.99"][i]} />
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* stamper arm */}
          <g transform={`translate(${armX} ${BELT_Y - 470 + armDown * 230})`} opacity={lerp(frame, stamps[0] - 24, stamps[0] - 12, 0, 1)}>
            <rect x={-14} y={-900} width={28} height={820} fill="#9aa3b8" stroke={INK} strokeWidth={6} />
            <rect x={-70} y={-90} width={140} height={90} rx={14} fill="#c9a25a" stroke={INK} strokeWidth={STROKE} />
            <rect x={-60} y={0} width={120} height={30} rx={6} fill={INK} />
          </g>
          <rect x={-600} y={BELT_Y - 1400} width={2280} height={40} fill="#4a4a5e" stroke={INK} strokeWidth={6} />
        </Stage>
      </Camera>
      <Sfx name="click" at={marketAt} volume={0.3} />
      <Sfx name="whoosh" at={fistAt} volume={0.35} rate={0.8} />
      <Sfx name="impact" at={rebelAt + 8} volume={0.4} rate={1.3} />
      <Sfx name="pop" at={productAt - 2} volume={0.4} />
      <Sfx name="cash" at={productAt + 2} volume={0.4} />
      <Sfx name="pop" at={shirtAt} volume={0.3} rate={1.1} />
      <Sfx name="pop" at={posterAt} volume={0.3} rate={1.2} />
      <Sfx name="pop" at={mugAt} volume={0.3} rate={1.3} />
      <Sfx name="stamp" at={stopAt} volume={0.3} rate={1.6} />
      {stamps.map((s, i) => (
        <Sfx key={i} name="stamp" at={s} volume={0.6} rate={1 + i * 0.05} />
      ))}
      {stamps.map((s, i) => (
        <Sfx key={`c${i}`} name="coin" at={s + 5} volume={0.18} />
      ))}
    </AbsoluteFill>
  );
};
