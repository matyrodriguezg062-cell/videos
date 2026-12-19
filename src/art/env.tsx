import React from "react";
import { useCurrentFrame } from "remotion";
import { H, INK, OUTLINE, W, wobble } from "../lib";

const s = { stroke: INK, strokeWidth: OUTLINE, strokeLinejoin: "round" as const };

export type Camera = { zoom: number; x: number; y: number; rot?: number };

/**
 * A full-frame SVG with a camera. Children are drawn in a 1080x1920 world;
 * the camera zooms around (x, y) — the point placed at screen centre.
 */
export const Stage: React.FC<{
  camera: Camera;
  children: React.ReactNode;
  bg?: React.ReactNode;
}> = ({ camera, children, bg }) => {
  const { zoom, x, y, rot = 0 } = camera;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
          <stop offset="60%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
        <linearGradient id="rayGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff6d8" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#fff6d8" stopOpacity={0} />
        </linearGradient>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      {bg}
      <g
        transform={`translate(${W / 2} ${H / 2}) rotate(${rot}) scale(${zoom}) translate(${-x} ${-y})`}
      >
        {children}
      </g>
      <rect width={W} height={H} fill="url(#vignette)" />
    </svg>
  );
};

/** Gradient sky as a full-frame background (not affected by camera). */
export const Sky: React.FC<{ top: string; bottom: string; id: string }> = ({ top, bottom, id }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </>
);

/** Volumetric light rays fanning down from (x,y). */
export const Rays: React.FC<{ x: number; y: number; opacity?: number; count?: number }> = ({
  x,
  y,
  opacity = 1,
  count = 7,
}) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={opacity} style={{ mixBlendMode: "screen" }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = -50 + (100 / (count - 1)) * i + wobble(frame, 0.08, 3, i);
        const w = 70 + (i % 3) * 40;
        return (
          <path
            key={i}
            transform={`translate(${x} ${y}) rotate(${a})`}
            d={`M 0 0 L ${-w} 2200 L ${w} 2200 Z`}
            fill="url(#rayGrad)"
            opacity={0.35 + 0.25 * Math.sin(frame / 25 + i)}
          />
        );
      })}
    </g>
  );
};

export const Sun: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({
  x,
  y,
  r = 120,
  color = "#ffd166",
}) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.9} fill={color} opacity={0.18} filter="url(#soft)" />
    <circle cx={x} cy={y} r={r} fill={color} {...s} />
  </g>
);

/** Rolling hills band. */
export const Hills: React.FC<{ y: number; color: string; amp?: number; seed?: number; shadow?: string }> = ({
  y,
  color,
  amp = 60,
  seed = 0,
  shadow,
}) => {
  const pts: string[] = [];
  for (let i = -2; i <= 14; i++) {
    const x = i * 200 - 600;
    const yy = y + Math.sin(i * 1.3 + seed) * amp + Math.cos(i * 0.7 + seed * 2) * amp * 0.5;
    pts.push(`${x},${yy}`);
  }
  let d = `M ${-1000} ${y + 2000} L ${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1].split(",").map(Number);
    const [x1, y1] = pts[i].split(",").map(Number);
    d += ` Q ${x0 + 100} ${y0} ${(x0 + x1) / 2} ${(y0 + y1) / 2}`;
    d += ` T ${x1} ${y1}`;
  }
  d += ` L 3000 ${y + 2000} Z`;
  return (
    <g>
      <path d={d} fill={color} {...s} />
      {shadow && <path d={d} fill={shadow} transform="translate(0 60)" opacity={0.35} />}
    </g>
  );
};

/** Drifting background clouds. */
export const DriftClouds: React.FC<{ y: number; color?: string; speed?: number }> = ({
  y,
  color = "#ffffff",
  speed = 0.6,
}) => {
  const frame = useCurrentFrame();
  return (
    <g opacity={0.85}>
      {[0, 1, 2, 3].map((i) => {
        const x = ((i * 520 + frame * speed * (1 + i * 0.3)) % 2400) - 700;
        const yy = y + (i % 2) * 160;
        const sc = 0.7 + (i % 3) * 0.25;
        return (
          <g key={i} transform={`translate(${x} ${yy}) scale(${sc})`}>
            <path
              d="M -160 30 Q -190 -30 -120 -40 Q -100 -110 -20 -90 Q 40 -140 100 -80 Q 180 -90 170 -20 Q 220 0 180 30 Z"
              fill={color}
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </g>
  );
};

/** Subtle animated paper grain on top of everything. */
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 8;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }}>
      <filter id={`grain${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#grain${seed})`} />
    </svg>
  );
};

/** Dust motes floating in light. */
export const Motes: React.FC<{ color?: string; count?: number }> = ({ color = "#fff4c2", count = 26 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const x = (i * 197) % W;
        const y = ((i * 331 - frame * (0.6 + (i % 5) * 0.25)) % H + H) % H;
        return (
          <circle
            key={i}
            cx={x + wobble(frame, 0.2, 20, i)}
            cy={y}
            r={2 + (i % 4)}
            fill={color}
            opacity={0.25 + (i % 3) * 0.15}
          />
        );
      })}
    </g>
  );
};
