import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog } from "../anim";
import { Beam, Cam, Motes, Stage, Stamp, Tag } from "../common";
import { Delegado, Woman } from "../cast";
import { Gavel, Hall, Nameplate, Txt } from "../props";
import { C, INK, SW } from "../theme";
import { scene, wordFrame } from "../timing";

const w = (i: number) => wordFrame("s5", i);

const Car: React.FC<{ f: number; driver?: React.ReactNode }> = ({ f, driver }) => {
  const bounce = Math.sin(f * 0.5) * 2;
  return (
    <g transform={`translate(540,${1420 + bounce})`}>
      <path d="M -470 0 L -470 -150 Q -460 -200 -380 -210 L -230 -220 L -130 -360 Q -110 -380 -60 -380 L 220 -380 Q 270 -380 300 -340 L 380 -220 L 440 -210 Q 480 -200 480 -150 L 480 0 Z" fill="#e2384d" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <clipPath id="carwin">
        <path d="M -200 -220 L -110 -345 L 70 -345 L 70 -220 Z M 100 -220 L 100 -345 L 230 -345 L 320 -220 Z" />
      </clipPath>
      <path d="M -200 -220 L -110 -345 L 70 -345 L 70 -220 Z M 100 -220 L 100 -345 L 230 -345 L 320 -220 Z" fill="#3a2a40" />
      <g clipPath="url(#carwin)">{driver}</g>
      <path d="M -200 -220 L -110 -345 L 70 -345 L 70 -220 Z" fill="#9fd3f2" stroke={INK} strokeWidth={5} opacity={0.3} />
      <path d="M 100 -220 L 100 -345 L 230 -345 L 320 -220 Z" fill="#9fd3f2" stroke={INK} strokeWidth={5} opacity={0.3} />
      <rect x={-470} y={-120} width={950} height={20} fill="#9e1b2e" />
      <circle cx={-280} cy={0} r={80} fill="#1a1a1a" stroke={INK} strokeWidth={SW} />
      <circle cx={-280} cy={0} r={32} fill="#9aa0ad" transform={`rotate(${f * 10} -280 0)`} />
      <circle cx={300} cy={0} r={80} fill="#1a1a1a" stroke={INK} strokeWidth={SW} />
      <circle cx={300} cy={0} r={32} fill="#9aa0ad" />
      <rect x={440} y={-180} width={40} height={30} rx={8} fill="#ffe28a" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const NoSign: React.FC<{ x: number; y: number; s: number; crack: number }> = ({ x, y, s, crack }) => (
  <g transform={`translate(${x},${y + crack * 700}) rotate(${crack * 40}) scale(${s})`}>
    <circle r={170} fill="#fff" stroke={C.red} strokeWidth={34} />
    <circle r={170} fill="none" stroke={INK} strokeWidth={SW} />
    <path d="M -90 30 L -90 -10 Q -80 -40 -40 -44 L -20 -80 L 50 -80 L 80 -40 Q 96 -36 96 -10 L 96 30 Z" fill={INK} />
    <circle cx={-50} cy={34} r={20} fill={INK} />
    <circle cx={60} cy={34} r={20} fill={INK} />
    <line x1={-120} y1={-120} x2={120} y2={120} stroke={C.red} strokeWidth={34} />
  </g>
);

export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const dur = scene("s5").durationInFrames;
  const bStart = w(5) - 4;
  const cStart = w(13) - 4;
  if (f >= bStart && f < cStart) {
    const t = f - bStart;
    const year = Math.round(kf(f, [[w(10), 1990], [w(12) + 2, 2018]]));
    const freed = prog(f, w(12) + 4, w(12) + 18);
    return (
      <Stage>
        <Cam s={kf(t, [[0, 1.2], [cStart - bStart, 1.0]])} cx={540} cy={1080}>
          <defs>
            <linearGradient id="desert" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f7b267" />
              <stop offset="0.6" stopColor="#f4845f" />
              <stop offset="1" stopColor="#c0583e" />
            </linearGradient>
          </defs>
          <rect x={-400} y={-300} width={1900} height={2600} fill="url(#desert)" />
          <circle cx={820} cy={520} r={130} fill="#ffe08f" stroke={INK} strokeWidth={SW} />
          <path d="M -400 1150 Q 200 1000 600 1120 Q 900 1200 1500 1080 L 1500 1500 L -400 1500 Z" fill="#e0a15e" stroke={INK} strokeWidth={SW} />
          <rect x={-400} y={1400} width={1900} height={800} fill="#5a4a52" />
          <rect x={-400} y={1560} width={1900} height={20} fill="#f6c445" />
          <Car
            f={freed > 0.5 ? f : 0}
            driver={
              <g>
                <Woman v={3} x={190} y={60} s={0.52} expr={freed > 0.5 ? "happy" : "sad"} eyes={blink(f)} gaze={[0.6, 0]} armL={{ sh: 70, el: 70 }} armR={{ sh: 70, el: 70 }} shadow={false} />
                <circle cx={285} cy={-235} r={44} fill="none" stroke={INK} strokeWidth={12} />
              </g>
            }
          />
          <NoSign x={540} y={720} s={pop(f, bStart + 6) * 1.0} crack={freed} />
        </Cam>
        {/* calendar */}
        <g transform={`translate(860,330) scale(${pop(f, w(10))})`}>
          <rect x={-150} y={-120} width={300} height={250} rx={20} fill="#fff" stroke={INK} strokeWidth={SW} />
          <rect x={-150} y={-120} width={300} height={70} rx={20} fill={C.red} stroke={INK} strokeWidth={SW} />
          <Txt x={0} y={60} size={96}>
            {String(year)}
          </Txt>
        </g>
        <Tag x={330} y={330} text="PROHIBIDO" at={bStart + 10} bg={C.red} fg="#fff" size={56} rot={-6} out={w(12) + 6} />
      </Stage>
    );
  }
  const afterC = f >= cStart;
  const t = afterC ? f - cStart : f;
  const gRot = afterC ? kf(t, [[0, -70], [w(13) - cStart + 4, -70], [w(13) - cStart + 7, 10], [w(13) - cStart + 14, -60], [w(16) - cStart + 2, -60], [w(16) - cStart + 5, 10], [w(16) - cStart + 12, -50]]) : -60;
  return (
    <Stage>
      <Cam s={afterC ? kf(t, [[0, 1.0], [dur - cStart, 1.25]]) : kf(f, [[0, 0.95], [bStart, 1.1]])} cx={540} cy={afterC ? 1050 : 900}>
        <Hall screenTitle={["COMISIÓN DE LA CONDICIÓN", "DE LA MUJER · 2025"]} tint="#2a1f55" />
        <Beam x={540} y={-50} len={1600} w={600} o={0.5} color="#fff0c0" />
        {/* presidency */}
        <rect x={380} y={880} width={320} height={380} rx={40} fill="#c9a24a" stroke={INK} strokeWidth={SW} />
        <Delegado
          x={540}
          y={1500}
          s={0.72}
          expr={afterC ? "smug" : "neutral"}
          eyes={blink(f)}
          mouth={0}
          armL={{ sh: 30, el: 60 }}
          armR={{ sh: 40, el: 70 }}
          head={Math.sin(f * 0.05) * 3}
        />
        <path d="M 260 1270 L 820 1270 L 840 1460 L 240 1460 Z" fill="#7a5236" stroke={INK} strokeWidth={SW} />
        {f >= w(3) ? <Nameplate x={540} y={1270} text="ARABIA SAUDITA" s={pop(f, w(3)) * 0.8} /> : null}
        <Gavel x={800} y={1220} rot={gRot} s={1} />
        <Motes n={24} seed={12} />
      </Cam>
      <Tag x={540} y={190} text="2025" at={w(2)} bg={C.gold} size={80} />
      {afterC ? <Stamp x={540} y={730} at={w(13)} lines={["PRESIDENCIA"]} color={C.gold} rot={-6} size={72} /> : null}
    </Stage>
  );
};
