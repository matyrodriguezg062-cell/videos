import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT, INK, fmt, ip, pop } from "./theme";

/** Texto SVG grueso con contorno negro (misma familia tipográfica que los subtítulos). */
export const T: React.FC<{
  x: number;
  y: number;
  size: number;
  children: React.ReactNode;
  color?: string;
  anchor?: "start" | "middle" | "end";
  stroke?: number;
  weight?: number;
  o?: number;
  ls?: number;
}> = ({
  x,
  y,
  size,
  children,
  color = "#fff",
  anchor = "middle",
  stroke,
  weight = 900,
  o = 1,
  ls = 0,
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontFamily={FONT}
    fontWeight={weight}
    textAnchor={anchor}
    fill={color}
    stroke={INK}
    strokeWidth={stroke ?? Math.max(6, size * 0.14)}
    strokeLinejoin="round"
    paintOrder="stroke"
    opacity={o}
    letterSpacing={ls}
  >
    {children}
  </text>
);

/** Grupo que entra con “pop” elástico en un frame dado. */
export const Pop: React.FC<{
  at: number;
  x: number;
  y: number;
  children: React.ReactNode;
  dur?: number;
  out?: number;
}> = ({ at, x, y, children, dur = 12, out }) => {
  const f = useCurrentFrame();
  let s = pop(f, at, dur);
  if (out !== undefined) s *= ip(f, [out, out + 8], [1, 0]);
  if (s <= 0.001) return null;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
};

/** Contador animado con ease-out. */
export const Counter: React.FC<{
  at: number;
  dur: number;
  from?: number;
  to: number;
  x: number;
  y: number;
  size: number;
  color?: string;
  suffix?: string;
  decimals?: number;
}> = ({
  at,
  dur,
  from = 0,
  to,
  x,
  y,
  size,
  color = "#fff",
  suffix = "",
  decimals = 0,
}) => {
  const f = useCurrentFrame();
  const v = ip(f, [at, at + dur], [from, to], (t) => 1 - Math.pow(1 - t, 3));
  const txt = decimals ? v.toFixed(decimals).replace(".", ",") : fmt(v);
  return (
    <T x={x} y={y} size={size} color={color}>
      {txt}
      {suffix}
    </T>
  );
};

/** Tarjeta redondeada con sombra. */
export const Card: React.FC<{
  w: number;
  h: number;
  fill?: string;
  children?: React.ReactNode;
  r?: number;
}> = ({ w, h, fill = "#FFF8EC", children, r = 36 }) => (
  <g>
    <rect
      x={-w / 2 + 10}
      y={-h / 2 + 14}
      width={w}
      height={h}
      rx={r}
      fill="#000"
      opacity={0.25}
    />
    <rect
      x={-w / 2}
      y={-h / 2}
      width={w}
      height={h}
      rx={r}
      fill={fill}
      stroke={INK}
      strokeWidth={7}
    />
    {children}
  </g>
);

export const Check: React.FC<{ s?: number; color?: string }> = ({
  s = 1,
  color = "#3FB37F",
}) => (
  <g transform={`scale(${s})`}>
    <circle r={60} fill={color} stroke={INK} strokeWidth={7} />
    <path
      d="M -28 2 L -6 24 L 30 -20"
      stroke="#fff"
      strokeWidth={16}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

export const Cross: React.FC<{ s?: number; color?: string }> = ({
  s = 1,
  color = "#E5383B",
}) => (
  <g transform={`scale(${s})`}>
    <circle r={60} fill={color} stroke={INK} strokeWidth={7} />
    <path
      d="M -24 -24 L 24 24 M 24 -24 L -24 24"
      stroke="#fff"
      strokeWidth={16}
      strokeLinecap="round"
    />
  </g>
);

/** Pequeñas chispas alrededor de algo que aparece. */
export const Sparks: React.FC<{
  at: number;
  x: number;
  y: number;
  color?: string;
  r?: number;
}> = ({ at, x, y, color = "#FFD43B", r = 140 }) => {
  const f = useCurrentFrame();
  const p = ip(f, [at, at + 16], [0, 1]);
  if (p <= 0 || p >= 1) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p}>
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const d = r * (0.5 + p * 0.8);
        return (
          <line
            key={i}
            x1={Math.cos(a) * d * 0.7}
            y1={Math.sin(a) * d * 0.7}
            x2={Math.cos(a) * d}
            y2={Math.sin(a) * d}
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
