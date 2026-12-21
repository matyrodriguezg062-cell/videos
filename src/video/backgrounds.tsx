import React from "react";
import { useCurrentFrame } from "remotion";
import { C, H, W } from "./lib";
import { Cloud } from "./characters";

const S = { stroke: C.ink, strokeWidth: 6, strokeLinejoin: "round" as const };

export const Sky: React.FC<{ id: string; top: string; bottom: string; w?: number; x?: number }> = ({ id, top, bottom, w = W, x = 0 }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={x - 400} y={-400} width={w + 800} height={H + 800} fill={`url(#${id})`} />
  </g>
);

export const DriftClouds: React.FC<{ y?: number; count?: number; speed?: number; width?: number; opacity?: number }> = ({
  y = 300,
  count = 4,
  speed = 0.6,
  width = W,
  opacity = 0.95,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const span = width + 600;
        const x = (((i * 397 + f * speed * (1 + (i % 3) * 0.4)) % span) + span) % span - 300;
        return <Cloud key={i} x={x} y={y + ((i * 173) % 260)} s={0.6 + ((i * 7) % 5) * 0.12} opacity={opacity} />;
      })}
    </g>
  );
};

/** Torre metálica genérica (silueta, a lo lejos). */
export const IronTower: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#8aa6c8" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.85}>
    <path d="M-150 0 Q -60 -200 -22 -560 L -10 -760 L 10 -760 L 22 -560 Q 60 -200 150 0 L 95 0 Q 40 -110 0 -110 Q -40 -110 -95 0 Z" fill={color} />
    <rect x={-70} y={-300} width={140} height={18} fill={color} />
    <rect x={-40} y={-560} width={80} height={14} fill={color} />
    <rect x={-3} y={-840} width={6} height={90} fill={color} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M${-120 + i * 3} ${-i * 45} l ${240 - i * 6} -40`} stroke="#ffffff" strokeOpacity={0.15} strokeWidth={3} />
    ))}
  </g>
);

/** Fila de edificios con techos de mansarda. */
export const Buildings: React.FC<{ y: number; x0?: number; n?: number; tone?: number }> = ({ y, x0 = -200, n = 8, tone = 0 }) => {
  const f = useCurrentFrame();
  const walls = ["#f4e4c6", "#efd9b4", "#f7ecd6", "#ead1a8"];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const w = 200 + ((i * 53) % 60);
        const x = x0 + i * 205;
        const h = 420 + ((i * 97) % 140);
        const lit = (i * 3 + Math.floor(f / 40)) % 5 === 0;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={0} y={-h} width={w} height={h} fill={walls[(i + tone) % 4]} {...S} />
            <path d={`M-10 ${-h} L ${w + 10} ${-h} L ${w - 20} ${-h - 90} L 20 ${-h - 90} Z`} fill="#5f7590" {...S} />
            {[0.3, 0.7].map((p) => (
              <rect key={p} x={w * p - 16} y={-h - 70} width={32} height={42} rx={14} fill="#cfe6ff" {...S} strokeWidth={4} />
            ))}
            {Array.from({ length: 3 }, (_, r) =>
              Array.from({ length: 3 }, (_, c) => (
                <g key={`${r}-${c}`}>
                  <rect
                    x={22 + c * ((w - 44) / 3)}
                    y={-h + 40 + r * 110}
                    width={(w - 44) / 3 - 18}
                    height={70}
                    rx={6}
                    fill={lit && r === 1 && c === 1 ? "#ffe7a0" : "#7ea6cf"}
                    {...S}
                    strokeWidth={4}
                  />
                  <rect x={18 + c * ((w - 44) / 3)} y={-h + 112 + r * 110} width={(w - 44) / 3 - 10} height={8} fill="#3b3b4a" />
                </g>
              )),
            )}
            <rect x={w / 2 - 30} y={-110} width={60} height={110} rx={28} fill="#4c5b7a" {...S} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

export const Mountains: React.FC<{ y: number; color: string; snow?: boolean; seed?: number; w?: number; x0?: number; height?: number }> = ({
  y,
  color,
  snow = true,
  seed = 0,
  w = W,
  x0 = 0,
  height = 520,
}) => {
  const peaks = 4 + (seed % 2);
  const step = (w + 600) / peaks;
  return (
    <g>
      {Array.from({ length: peaks }, (_, i) => {
        const cx = x0 - 300 + step * (i + 0.5);
        const h = height * (0.7 + (((i + seed) * 37) % 30) / 100);
        return (
          <g key={i}>
            <path d={`M${cx - step * 0.9} ${y} L ${cx} ${y - h} L ${cx + step * 0.9} ${y} Z`} fill={color} {...S} />
            {snow && (
              <path
                d={`M${cx - h * 0.28} ${y - h * 0.68} L ${cx} ${y - h} L ${cx + h * 0.28} ${y - h * 0.68} l -30 22 l -30 -18 l -30 24 l -30 -20 l -30 20 z`}
                fill="#ffffff"
                {...S}
                strokeWidth={5}
              />
            )}
            <path d={`M${cx} ${y - h} L ${cx + step * 0.9} ${y} L ${cx + step * 0.2} ${y} Z`} fill="#000" opacity={0.12} />
          </g>
        );
      })}
    </g>
  );
};

export const Aurora: React.FC<{ y?: number; w?: number }> = ({ y = 350, w = W }) => {
  const f = useCurrentFrame();
  return (
    <g filter="url(#fSoft)" opacity={0.85} style={{ mixBlendMode: "screen" }}>
      {[0, 1, 2].map((k) => {
        const pts = Array.from({ length: 13 }, (_, i) => {
          const x = -200 + ((w + 400) / 12) * i;
          const yy = y + k * 90 + Math.sin(i * 0.8 + f / 18 + k) * 70;
          return `${x},${yy}`;
        });
        return (
          <polyline
            key={k}
            points={pts.join(" ")}
            fill="none"
            stroke={["#4dffb5", "#38d6ff", "#b07bff"][k]}
            strokeWidth={70 - k * 15}
            opacity={0.6 - k * 0.12}
          />
        );
      })}
    </g>
  );
};

export const Stars: React.FC<{ n?: number; h?: number; w?: number }> = ({ n = 40, h = 900, w = W }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={(i * 263) % w}
          cy={(i * 151) % h}
          r={2 + (i % 3)}
          fill="#fff"
          opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 10 + i))}
        />
      ))}
    </g>
  );
};

export const Sparkles: React.FC<{ x: number; y: number; r: number; n?: number; color?: string }> = ({ x, y, r, n = 8, color = "#fff7c2" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const ph = (f / 14 + i * 0.37) % 1;
        const a = (i * 2.39) % (Math.PI * 2);
        const sc = Math.sin(ph * Math.PI);
        const px = x + Math.cos(a) * r * (0.4 + (i % 3) * 0.3);
        const py = y + Math.sin(a) * r * (0.4 + (i % 3) * 0.3);
        return (
          <path
            key={i}
            d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z"
            fill={color}
            transform={`translate(${px} ${py}) scale(${sc})`}
          />
        );
      })}
    </g>
  );
};
