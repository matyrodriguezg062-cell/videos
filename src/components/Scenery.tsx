import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { MARKER } from "../lib/fonts";
import { INK, STROKE } from "./palette";

export const SkyGradient: React.FC<{ id: string; stops: string[]; h?: number; y?: number }> = ({
  id,
  stops,
  h = 1920,
  y = 0,
}) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => (
          <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
    <rect x={-600} y={y - 400} width={2280} height={h + 800} fill={`url(#${id})`} />
  </>
);

/** Soft volumetric light shafts fanning out of (x, y). */
export const LightRays: React.FC<{
  x: number;
  y: number;
  frame: number;
  color?: string;
  count?: number;
  opacity?: number;
  spread?: number;
  rot?: number;
  len?: number;
  id: string;
}> = ({ x, y, frame, color = "#fff6d8", count = 7, opacity = 0.35, spread = 70, rot = 90, len = 2600, id }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={color} stopOpacity={0.9} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
      <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={18} />
      </filter>
      <radialGradient id={`${id}-sun`}>
        <stop offset="0" stopColor={color} stopOpacity={1} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={420} fill={`url(#${id}-sun)`} opacity={opacity * 1.6} />
    <g filter={`url(#${id}-blur)`} opacity={opacity}>
      {new Array(count).fill(0).map((_, i) => {
        const a = rot - spread / 2 + (spread / (count - 1)) * i + Math.sin(frame / 40 + i * 1.7) * 2.5;
        const wdt = 50 + random(`${id}w${i}`) * 90;
        const op = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame / 25 + i * 2.1));
        return (
          <path
            key={i}
            d={`M0 0 L ${len} ${-wdt} L ${len} ${wdt} Z`}
            fill={`url(#${id}-ray)`}
            opacity={op}
            transform={`translate(${x} ${y}) rotate(${a})`}
          />
        );
      })}
    </g>
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#fff3ea" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.9}>
    <path
      d="M-120 30 Q-130 -20 -80 -20 Q-70 -70 -10 -60 Q30 -100 80 -50 Q140 -50 130 30 Z"
      fill={color}
      stroke={INK}
      strokeWidth={STROKE - 2}
      strokeLinejoin="round"
    />
  </g>
);

/** Procedural skyline: deterministic buildings with lit windows. */
export const Skyline: React.FC<{
  seed: string;
  baseY: number;
  colors: string[];
  minH: number;
  maxH: number;
  windowColor?: string;
  windowOn?: number;
  outline?: boolean;
  x0?: number;
  x1?: number;
  frame?: number;
}> = ({ seed, baseY, colors, minH, maxH, windowColor = "#ffe9a8", windowOn = 0.5, outline = true, x0 = -400, x1 = 1480, frame = 0 }) => {
  const blds: React.ReactNode[] = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = 110 + random(`${seed}w${i}`) * 140;
    const h = minH + random(`${seed}h${i}`) * (maxH - minH);
    const c = colors[Math.floor(random(`${seed}c${i}`) * colors.length)];
    const wins: React.ReactNode[] = [];
    const cols = Math.max(2, Math.floor((w - 30) / 40));
    const rows = Math.floor((h - 50) / 56);
    for (let r = 0; r < rows; r++) {
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const key = `${seed}${i}-${r}-${cIdx}`;
        const on = random(key) < windowOn;
        const flicker = random(key + "f") < 0.04 ? 0.5 + 0.5 * Math.sin(frame / 6 + r) : 1;
        wins.push(
          <rect
            key={key}
            x={x + 18 + cIdx * ((w - 36) / cols)}
            y={baseY - h + 28 + r * 56}
            width={(w - 36) / cols - 12}
            height={30}
            rx={4}
            fill={on ? windowColor : "rgba(0,0,0,0.18)"}
            opacity={on ? flicker : 1}
          />,
        );
      }
    }
    blds.push(
      <g key={i}>
        <rect
          x={x}
          y={baseY - h}
          width={w}
          height={h + 400}
          fill={c}
          stroke={outline ? INK : "none"}
          strokeWidth={outline ? STROKE - 2 : 0}
        />
        <rect x={x} y={baseY - h} width={w * 0.22} height={h + 400} fill="#000" opacity={0.08} />
        {wins}
      </g>,
    );
    x += w + (random(`${seed}g${i}`) < 0.3 ? 14 : -2);
    i++;
  }
  return <g>{blds}</g>;
};

/** Row of protesters (simple silhouettes) with bobbing signs. */
export const Crowd: React.FC<{
  frame: number;
  y: number;
  seed: string;
  count?: number;
  colors: string[];
  s?: number;
  signs?: string[];
  x0?: number;
  x1?: number;
  phones?: boolean;
}> = ({ frame, y, seed, count = 9, colors, s = 1, signs = [], x0 = -100, x1 = 1180, phones = false }) => (
  <g>
    {new Array(count).fill(0).map((_, i) => {
      const x = x0 + ((x1 - x0) / (count - 1)) * i + (random(`${seed}x${i}`) - 0.5) * 40;
      const c = colors[i % colors.length];
      const bob = Math.sin(frame / 7 + i * 1.3) * 8;
      const sc = s * (0.85 + random(`${seed}s${i}`) * 0.3);
      const sign = signs.length && i % 3 === 1 ? signs[Math.floor(i / 3) % signs.length] : null;
      return (
        <g key={i} transform={`translate(${x} ${y + bob}) scale(${sc})`}>
          {sign ? (
            <g transform={`translate(30 -260) rotate(${Math.sin(frame / 9 + i) * 6})`}>
              <rect x={-6} y={-60} width={12} height={150} fill="#9a6a3c" stroke={INK} strokeWidth={5} />
              <rect x={-90} y={-160} width={180} height={110} rx={6} fill="#f2dcb3" stroke={INK} strokeWidth={6} />
              <text y={-92} textAnchor="middle" fontFamily={MARKER} fontSize={36} fill="#c9312c">
                {sign}
              </text>
            </g>
          ) : null}
          <path d="M-80 0 Q-80 -150 0 -160 Q80 -150 80 0 Z" fill={c} stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={-210} r={56} fill={c} stroke={INK} strokeWidth={6} />
          {phones && i % 2 === 0 ? (
            <g transform="translate(40 -120)">
              <rect x={-16} y={-28} width={32} height={56} rx={6} fill="#bfe6ff" stroke={INK} strokeWidth={4} />
              <circle r={70} fill="#bfe6ff" opacity={0.18} />
            </g>
          ) : null}
        </g>
      );
    })}
  </g>
);

/** Film grain + vignette overlays for a cinematic finish. */
export const FilmFinish: React.FC<{ vignette?: number }> = ({ vignette = 0.45 }) => {
  const frame = useCurrentFrame();
  const ox = Math.floor(random(`gx${frame}`) * 200);
  const oy = Math.floor(random(`gy${frame}`) * 200);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,5,20,${vignette}) 100%)`,
        }}
      />
      <Img
        src={staticFile("textures/grain.png")}
        style={{
          position: "absolute",
          left: -ox,
          top: -oy,
          width: 1080 + 200,
          height: 1920 + 200,
          opacity: 0.07,
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

/** Radial halftone-ish backdrop for "presentation" beats. */
export const BurstBg: React.FC<{ frame: number; c1: string; c2: string; id: string; cx?: number; cy?: number }> = ({
  frame,
  c1,
  c2,
  id,
  cx = 540,
  cy = 900,
}) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={c1} />
    <g transform={`translate(${cx} ${cy}) rotate(${frame * 0.15})`}>
      {new Array(16).fill(0).map((_, i) => (
        <path key={i} d="M0 0 L 2400 -240 L 2400 240 Z" fill={c2} transform={`rotate(${i * 22.5})`} opacity={i % 2 ? 0 : 0.5} />
      ))}
    </g>
    <defs>
      <radialGradient id={`${id}-v`}>
        <stop offset="0" stopColor="#fff" stopOpacity={0.45} />
        <stop offset="1" stopColor="#fff" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={700} fill={`url(#${id}-v)`} />
  </g>
);
