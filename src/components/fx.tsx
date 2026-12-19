import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { clamp, rand, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF } from "../lib/timeline";

export type CamKey = { f: number; s?: number; x?: number; y?: number; r?: number };

/** Interpolated virtual camera: scale around frame centre, then pan (in px of 1080x1920 frame) */
export const Camera: React.FC<{ keys: CamKey[]; children: React.ReactNode; shake?: number }> = ({ keys, children, shake = 0 }) => {
  const f = useF();
  const fs = keys.map((k) => k.f);
  const get = (p: "s" | "x" | "y" | "r", d: number) => {
    let last = d;
    const vals = keys.map((k) => {
      if (k[p] !== undefined) last = k[p] as number;
      return last;
    });
    if (keys.length === 1) return vals[0];
    // piecewise eased
    for (let i = 0; i < keys.length - 1; i++) {
      if (f <= fs[i + 1]) return tween(f, [fs[i], fs[i + 1]], [vals[i], vals[i + 1]]);
    }
    return vals[vals.length - 1];
  };
  const s = get("s", 1);
  const x = get("x", 0) + (shake ? Math.sin(f * 2.3) * shake + Math.sin(f * 3.7) * shake * 0.6 : 0);
  const y = get("y", 0) + (shake ? Math.cos(f * 2.9) * shake : 0);
  const r = get("r", 0);
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`, transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>
  );
};

/** Full-frame SVG layer in the 1080x1920 coordinate space, with overflow allowed */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={style}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ overflow: "visible" }}>
      {children}
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{ strength?: number; color?: string }> = ({ strength = 0.55, color = "0,0,0" }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(${color},0) 55%, rgba(${color},${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Subtle animated paper grain for an illustrated texture */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.08 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 3) % 6;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width={1080} height={1920}>
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={1080} height={1920} filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Volumetric god-rays from a point */
export const LightRays: React.FC<{ x: number; y: number; color?: string; opacity?: number; count?: number; spread?: number; len?: number; angle?: number }> = ({
  x,
  y,
  color = "#fff3c4",
  opacity = 0.25,
  count = 7,
  spread = 70,
  len = 2200,
  angle = 90,
}) => {
  const f = useCurrentFrame();
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={opacity}>
      <defs>
        <linearGradient id={`ray${x}${y}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.9} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {Array.from({ length: count }).map((_, i) => {
        const a = angle - spread / 2 + (spread / (count - 1)) * i + Math.sin(f * 0.02 + i) * 2;
        const w = 4 + rand(i + 3) * 6 + Math.sin(f * 0.05 + i * 2) * 1.5;
        return (
          <polygon
            key={i}
            transform={`translate(${x} ${y}) rotate(${a - 90})`}
            points={`0,0 ${len * Math.tan((w * Math.PI) / 360)},${len} ${-len * Math.tan((w * Math.PI) / 360)},${len}`}
            fill={`url(#ray${x}${y})`}
            opacity={0.4 + rand(i) * 0.6}
          />
        );
      })}
    </g>
  );
};

/** Floating particles (dust, embers, fireflies) */
export const Particles: React.FC<{ n?: number; color?: string; seed?: number; rise?: number; size?: number; area?: [number, number, number, number]; opacity?: number }> = ({
  n = 40,
  color = "#fff",
  seed = 1,
  rise = 1,
  size = 5,
  area = [-100, -100, 1280, 2120],
  opacity = 0.6,
}) => {
  const f = useCurrentFrame();
  const [x0, y0, w, h] = area;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const r = rand(i * 7 + seed);
        const sp = 0.5 + rand(i * 3 + seed) * 1.5;
        const yy = y0 + ((rand(i + seed * 11) * h - f * sp * rise * 2) % h + h) % h;
        const xx = x0 + rand(i * 5 + seed) * w + Math.sin(f * 0.03 * sp + i) * 30;
        const tw = 0.5 + 0.5 * Math.sin(f * 0.15 + i * 1.3);
        return <circle key={i} cx={xx} cy={yy} r={size * (0.4 + r)} fill={color} opacity={opacity * tw} />;
      })}
    </g>
  );
};

/** Billowing cartoon smoke column */
export const Smoke: React.FC<{ x: number; y: number; scale?: number; color?: string; seed?: number; opacity?: number; dark?: boolean }> = ({
  x,
  y,
  scale = 1,
  color = "#3a3440",
  seed = 0,
  opacity = 0.85,
}) => {
  const f = useCurrentFrame();
  const puffs = 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {Array.from({ length: puffs }).map((_, i) => {
        const life = ((f * 0.9 + i * (110 / puffs) + seed * 17) % 110) / 110;
        const py = -life * 700;
        const px = Math.sin(life * 3 + i + seed) * 40 + life * 120;
        const r = 50 + life * 130;
        return (
          <circle key={i} cx={px} cy={py} r={r} fill={color} stroke={INK} strokeWidth={5} opacity={interpolate(life, [0, 0.1, 0.7, 1], [0, 1, 0.8, 0], clamp)} />
        );
      })}
    </g>
  );
};

/** Flickering cartoon fire */
export const Fire: React.FC<{ x: number; y: number; scale?: number; seed?: number }> = ({ x, y, scale = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  const flick = (k: number) => 1 + Math.sin(f * 0.6 + k + seed) * 0.08 + Math.sin(f * 1.3 + k * 2) * 0.05;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={-60} rx={140} ry={120} fill="#ff8a2a" opacity={0.25} style={{ filter: "blur(18px)" }} />
      <path
        transform={`scale(${flick(0)} ${flick(1)})`}
        d="M-60 0 Q-80 -60 -40 -110 Q-30 -70 -10 -80 Q-20 -140 20 -170 Q20 -110 50 -100 Q60 -60 60 0Z"
        fill="#ff5a1f"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path transform={`scale(${flick(2)} ${flick(3)})`} d="M-34 0 Q-44 -40 -16 -70 Q-6 -40 6 -60 Q10 -100 30 -110 Q30 -60 38 0Z" fill="#ffc53d" />
    </g>
  );
};

/** Flash overlay for transitions */
export const Flash: React.FC<{ at: number; color?: string; dur?: number }> = ({ at, color = "#fff", dur = 8 }) => {
  const f = useF();
  const o = interpolate(f, [at - 1, at, at + dur], [0, 0.85, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

/** Speed lines radiating from centre */
export const SpeedLines: React.FC<{ opacity?: number; color?: string }> = ({ opacity = 0.5, color = "#fff" }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={opacity}>
      {Array.from({ length: 34 }).map((_, i) => {
        const a = (i / 34) * Math.PI * 2 + rand(i) * 0.1;
        const r0 = 520 + ((f * 40 + rand(i * 9) * 400) % 400);
        const r1 = r0 + 200 + rand(i) * 300;
        return (
          <line
            key={i}
            x1={540 + Math.cos(a) * r0}
            y1={960 + Math.sin(a) * r0}
            x2={540 + Math.cos(a) * r1}
            y2={960 + Math.sin(a) * r1}
            stroke={color}
            strokeWidth={6 + rand(i * 2) * 8}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
