import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Camera, LightRays, Particles, Stage } from "../components/fx";
import { Character, PRESIDENT } from "../components/Character";
import { Flag, SvgText } from "../components/props";
import { clamp, pop, rand, talk, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("excepcion");

const CalendarPart: React.FC<{ f: number }> = ({ f }) => {
  const cal = pop(f, W("2022") - 4);
  const n = Math.floor(tween(f, [W("62"), W("62") + 34], [0, 62], (t) => t));
  const clock = pop(f, W("en") - 2);
  const hand = tween(f, [W("en"), W("día") + 14], [0, 720]);
  return (
    <g>
      <defs>
        <radialGradient id="s3bg" cx="50%" cy="35%" r="80%">
          <stop offset="0" stopColor="#5a1f2a" />
          <stop offset="1" stopColor="#140a12" />
        </radialGradient>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill="url(#s3bg)" />
      <LightRays x={540} y={-100} color="#ff8a7a" opacity={0.18} />
      <Particles n={30} color="#ff6a5a" size={3} rise={0.5} opacity={0.4} />
      {/* calendar */}
      <g transform={`translate(540 520) scale(${cal}) rotate(${-3 + Math.sin(f * 0.04) * 1.5})`}>
        <rect x={-300} y={-260} width={600} height={560} rx={30} fill="#fffaf0" stroke={INK} strokeWidth={10} />
        <rect x={-300} y={-260} width={600} height={150} rx={30} fill="#e8463a" stroke={INK} strokeWidth={10} />
        {[-180, 180].map((x) => (
          <rect key={x} x={x - 14} y={-300} width={28} height={80} rx={14} fill="#9aa0ad" stroke={INK} strokeWidth={6} />
        ))}
        <SvgText x={0} y={-160} size={70} sw={10}>
          MARZO 2022
        </SvgText>
        <SvgText x={0} y={110} size={300} fill={INK} sw={0}>
          26
        </SvgText>
        <SvgText x={0} y={230} size={56} fill="#e8463a" sw={0}>
          SÁBADO
        </SvgText>
      </g>
      {/* tally of victims */}
      {n > 0 && (
        <g transform="translate(300 1060)">
          {Array.from({ length: n }).map((_, i) => {
            const c = i % 9;
            const r = Math.floor(i / 9);
            const local = f - (W("62") + (i / 62) * 34);
            const s = interpolate(local, [0, 4], [1.6, 1], clamp);
            return (
              <g key={i} transform={`translate(${c * 78} ${r * 34}) scale(${s}) rotate(${(rand(i) - 0.5) * 20})`}>
                <path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="#ff5a4e" strokeWidth={14} strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      )}
      {n > 0 && (
        <g transform={`translate(860 470) scale(${pop(f, W("62"))}) rotate(8)`}>
          <circle r={120} fill="#e8463a" stroke={INK} strokeWidth={10} />
          <SvgText x={0} y={42} size={130} sw={12}>
            {String(n)}
          </SvgText>
        </g>
      )}
      {/* clock: one single day */}
      <g transform={`translate(170 900) scale(${clock * 0.8})`}>
        <circle r={110} fill="#fffaf0" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={0} y1={-88} x2={0} y2={-72} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hand})`} />
        <line x1={0} y1={0} x2={0} y2={-48} stroke="#e8463a" strokeWidth={12} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
        <circle r={12} fill={INK} />
        <SvgText x={0} y={175} size={52}>
          24 h
        </SvgText>
      </g>
    </g>
  );
};

const PodiumPart: React.FC<{ f: number }> = ({ f }) => {
  const declared = W("declaró");
  const stamp = pop(f, W("régimen") - 2, 30, 8, 260);
  const flashes = [0, 1, 2, 3, 4, 5].map((i) => {
    const t0 = W("Bukele") + i * 9 + Math.floor(rand(i) * 6);
    return { x: 100 + rand(i + 4) * 880, y: 1050 + rand(i + 9) * 300, o: interpolate(f, [t0, t0 + 2, t0 + 7], [0, 1, 0], clamp) };
  });
  const raise = tween(f, [declared - 4, declared + 6], [0, 1]);
  return (
    <g>
      <defs>
        <linearGradient id="podbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1f4a" />
          <stop offset="1" stopColor="#2f6fdb" />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill="url(#podbg)" />
      <LightRays x={540} y={-200} opacity={0.3} count={9} spread={50} />
      {/* curtains/flags */}
      <g transform="translate(120 260)">
        <rect x={-6} y={0} width={12} height={760} fill="#c9952a" stroke={INK} strokeWidth={4} />
        <g transform="translate(6 10)">
          <Flag colors={["#2f6fdb", "#ffffff", "#2f6fdb"]} w={180} h={420} />
        </g>
      </g>
      <g transform="translate(960 260) scale(-1 1)">
        <rect x={-6} y={0} width={12} height={760} fill="#c9952a" stroke={INK} strokeWidth={4} />
        <g transform="translate(6 10)">
          <Flag colors={["#2f6fdb", "#ffffff", "#2f6fdb"]} w={180} h={420} />
        </g>
      </g>
      <Character
        look={PRESIDENT}
        x={540}
        y={1250}
        scale={1.05}
        expression={f > W("régimen") ? "determined" : "neutral"}
        mouth={talk(f, W("Bukele"), W("excepción") + 12)}
        armR={6 + raise * 150}
        elbowR={-8 + raise * 30}
        armL={20}
        elbowL={70}
        seed={3}
        shadow={false}
      />
      {/* podium */}
      <g transform="translate(540 1250)">
        <path d="M-260 -360 L260 -360 L220 300 L-220 300Z" fill="#6b3f26" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <rect x={-280} y={-400} width={560} height={60} rx={14} fill="#8a5434" stroke={INK} strokeWidth={10} />
        <circle cx={0} cy={-170} r={80} fill="#ffd23f" stroke={INK} strokeWidth={8} />
        <path d="M0 -220 L14 -186 L50 -186 L22 -164 L32 -130 L0 -150 L-32 -130 L-22 -164 L-50 -186 L-14 -186Z" fill="#2f6fdb" stroke={INK} strokeWidth={4} />
        {[-70, 0, 70].map((mx, i) => (
          <g key={i} transform={`translate(${mx} -400) rotate(${(i - 1) * 18})`}>
            <rect x={-6} y={-110} width={12} height={110} fill="#222" />
            <rect x={-18} y={-150} width={36} height={50} rx={18} fill="#2a2a35" stroke={INK} strokeWidth={5} />
          </g>
        ))}
      </g>
      {flashes.map((fl, i) => (
        <g key={i} opacity={fl.o}>
          <circle cx={fl.x} cy={fl.y} r={90} fill="#fff" opacity={0.6} style={{ filter: "blur(16px)" }} />
          <path d={`M${fl.x - 60} ${fl.y} L${fl.x + 60} ${fl.y} M${fl.x} ${fl.y - 60} L${fl.x} ${fl.y + 60}`} stroke="#fff" strokeWidth={8} />
        </g>
      ))}
      {/* the stamp */}
      {stamp > 0.01 && (
        <g transform={`translate(540 380) rotate(-7) scale(${3 - stamp * 2})`} opacity={Math.min(1, stamp * 2)}>
          <rect x={-470} y={-160} width={940} height={300} rx={26} fill="#fffaf0" opacity={0.9} stroke="#d12f24" strokeWidth={18} />
          <rect x={-445} y={-135} width={890} height={250} rx={18} fill="none" stroke="#d12f24" strokeWidth={6} />
          <SvgText x={0} y={-30} size={100} fill="#d12f24" sw={0}>
            RÉGIMEN DE
          </SvgText>
          <SvgText x={0} y={90} size={112} fill="#d12f24" sw={0}>
            EXCEPCIÓN
          </SvgText>
        </g>
      )}
    </g>
  );
};

export const S3Excepcion: React.FC = () => {
  const f = useF();
  const cut = W("Bukele") - 6;
  const slide = tween(f, [cut, cut + 10], [0, 1]);
  const shakeAmt = interpolate(f, [W("régimen") + 4, W("régimen") + 8, W("régimen") + 22], [0, 18, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#140a12" }}>
      <Camera
        shake={shakeAmt}
        keys={[
          { f: -8, s: 1.15 },
          { f: W("62"), s: 1.0 },
          { f: cut, s: 1.04 },
          { f: cut + 10, s: 1.12, y: 120 },
          { f: W("régimen"), s: 1.0, y: 0 },
          { f: 190, s: 1.06 },
        ]}
      >
        {slide < 1 && (
          <Stage style={{ transform: `translateX(${-slide * 1100}px)` }}>
            <CalendarPart f={f} />
          </Stage>
        )}
        {slide > 0 && (
          <Stage style={{ transform: `translateX(${(1 - slide) * 1100}px)` }}>
            <PodiumPart f={f} />
          </Stage>
        )}
      </Camera>
    </AbsoluteFill>
  );
};
