import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, kf, pop, prog } from "./anim";
import { FREDOKA } from "./fonts";
import { INK, SW } from "./theme";

export const W = 1080;
export const H = 1920;

/** Full-frame SVG stage */
export const Stage: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#000" }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="soft6" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="beamGrad" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beamLin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8dd" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fff8dd" stopOpacity="0" />
        </linearGradient>
      </defs>
      {children}
    </svg>
  </AbsoluteFill>
);

/** Camera: focus point (cx,cy) is placed at screen center, scaled by s */
export const Cam: React.FC<{
  s: number;
  cx: number;
  cy: number;
  r?: number;
  shake?: number;
  children: React.ReactNode;
}> = ({ s, cx, cy, r = 0, shake = 0, children }) => {
  const f = useCurrentFrame();
  const dx = Math.sin(f * 0.05) * 4 + Math.sin(f * 1.7) * shake;
  const dy = Math.cos(f * 0.04) * 3 + Math.cos(f * 2.1) * shake;
  return (
    <g transform={`translate(${W / 2 + dx},${H / 2 + dy}) rotate(${r}) scale(${s}) translate(${-cx},${-cy})`}>{children}</g>
  );
};

/** Volumetric light beam from (x,y) pointing down with spread */
export const Beam: React.FC<{ x: number; y: number; len: number; w: number; angle?: number; color?: string; o?: number }> = ({
  x,
  y,
  len,
  w,
  angle = 0,
  color = "#fff6d0",
  o = 0.35,
}) => {
  const f = useCurrentFrame();
  const flick = 0.85 + Math.sin(f * 0.3 + x) * 0.08;
  return (
    <g transform={`translate(${x},${y}) rotate(${angle})`} opacity={o * flick} style={{ mixBlendMode: "screen" }}>
      <path d={`M -18 0 L 18 0 L ${w / 2} ${len} L ${-w / 2} ${len} Z`} fill={color} filter="url(#soft)" />
      <path d={`M -8 0 L 8 0 L ${w / 4} ${len} L ${-w / 4} ${len} Z`} fill={color} opacity={0.6} filter="url(#soft)" />
    </g>
  );
};

/** floating dust / embers */
export const Motes: React.FC<{ n?: number; color?: string; seed?: number; area?: [number, number, number, number]; speed?: number }> = ({
  n = 30,
  color = "#fff3c4",
  seed = 1,
  area = [0, 0, W, H],
  speed = 1,
}) => {
  const f = useCurrentFrame();
  const items = [];
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
    const r1 = a - Math.floor(a);
    const b = Math.sin(i * 39.3468 + seed * 11.135) * 24634.6345;
    const r2 = b - Math.floor(b);
    const x = area[0] + r1 * area[2] + Math.sin(f * 0.02 + i) * 20;
    const y = area[1] + ((r2 * area[3] - f * (0.6 + r1) * speed) % area[3] + area[3]) % area[3];
    items.push(<circle key={i} cx={x} cy={y} r={2 + r2 * 4} fill={color} opacity={0.25 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />);
  }
  return <g style={{ mixBlendMode: "screen" }}>{items}</g>;
};

export const Rain: React.FC<{ n?: number; o?: number }> = ({ n = 70, o = 0.35 }) => {
  const f = useCurrentFrame();
  const lines = [];
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 91.17) * 9999;
    const r = a - Math.floor(a);
    const x = (r * 1400 - 160 + f * 6) % 1300 - 100;
    const y = ((r * 7919 + f * 55) % 2100) - 100;
    lines.push(<line key={i} x1={x} y1={y} x2={x - 14} y2={y + 70} stroke="#b9d4ff" strokeWidth={3} strokeLinecap="round" />);
  }
  return <g opacity={o}>{lines}</g>;
};

/** Rounded label that pops in */
export const Tag: React.FC<{
  x: number;
  y: number;
  text: string;
  at: number;
  bg?: string;
  fg?: string;
  size?: number;
  rot?: number;
  out?: number;
}> = ({ x, y, text, at, bg = "#fff", fg = INK, size = 52, rot = 0, out }) => {
  const f = useCurrentFrame();
  const sc = pop(f, at);
  const o = out !== undefined ? 1 - prog(f, out, out + 6) : 1;
  if (f < at) return null;
  const wdt = text.length * size * 0.56 + size * 1.1;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
      <rect x={-wdt / 2 + 8} y={-size * 0.85 + 10} width={wdt} height={size * 1.7} rx={size * 0.5} fill="#000" opacity={0.3} />
      <rect x={-wdt / 2} y={-size * 0.85} width={wdt} height={size * 1.7} rx={size * 0.5} fill={bg} stroke={INK} strokeWidth={SW} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FREDOKA} fontWeight={700} fontSize={size} fill={fg}>
        {text}
      </text>
    </g>
  );
};

/** Ink stamp that slams in */
export const Stamp: React.FC<{ x: number; y: number; at: number; lines: string[]; color?: string; rot?: number; size?: number }> = ({
  x,
  y,
  at,
  lines,
  color = "#e2384d",
  rot = -12,
  size = 64,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = prog(f, at, at + 5);
  const sc = interpolate(t, [0, 1], [2.4, 1]);
  const longest = Math.max(...lines.map((l) => l.length));
  const wdt = longest * size * 0.6 + 70;
  const hgt = lines.length * size * 1.1 + 40;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${sc})`} opacity={t}>
      <rect x={-wdt / 2} y={-hgt / 2} width={wdt} height={hgt} rx={18} fill="rgba(255,255,255,0.12)" stroke={color} strokeWidth={12} />
      <rect x={-wdt / 2 + 14} y={-hgt / 2 + 14} width={wdt - 28} height={hgt - 28} rx={10} fill="none" stroke={color} strokeWidth={4} />
      {lines.map((l, i) => (
        <text
          key={i}
          x={0}
          y={-hgt / 2 + 20 + size * 0.95 + i * size * 1.1}
          textAnchor="middle"
          fontFamily={FREDOKA}
          fontWeight={700}
          fontSize={size}
          fill={color}
          letterSpacing={2}
        >
          {l}
        </text>
      ))}
    </g>
  );
};

/** Wraps a scene with in/out camera transitions (zoom-whip) */
export const Shell: React.FC<{ dur: number; children: React.ReactNode; inKind?: "whip" | "zoom" | "fade"; noOut?: boolean }> = ({
  dur,
  children,
  inKind = "whip",
  noOut,
}) => {
  const f = useCurrentFrame();
  const tin = prog(f, 0, 8, ease);
  const tout = noOut ? 0 : prog(f, dur - 6, dur, ease);
  let transform = "";
  let filter = "none";
  let opacity = 1;
  if (inKind === "whip") {
    transform = `translateX(${(1 - tin) * 260}px) scale(${1 + (1 - tin) * 0.12})`;
    filter = tin < 1 ? `blur(${(1 - tin) * 16}px)` : "none";
  } else if (inKind === "zoom") {
    transform = `scale(${1.25 - 0.25 * tin})`;
    filter = tin < 1 ? `blur(${(1 - tin) * 12}px)` : "none";
  } else {
    opacity = tin;
  }
  if (tout > 0) {
    transform += ` translateX(${-tout * 260}px) scale(${1 + tout * 0.1})`;
    filter = `blur(${tout * 16}px)`;
  }
  return (
    <AbsoluteFill style={{ transform, filter, opacity, background: "#000" }}>
      {children}
    </AbsoluteFill>
  );
};

/** Film grain + vignette overlay */
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const ox = (f * 137) % 400;
  const oy = (f * 251) % 400;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      <Img
        src={staticFile("img/grain.png")}
        style={{
          position: "absolute",
          left: -ox,
          top: -oy,
          width: width + 400,
          height: 1920 + 400,
          objectFit: "cover",
          opacity: 0.07,
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

export { kf };
