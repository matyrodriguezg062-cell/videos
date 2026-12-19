import React from "react";
import { fontFamily } from "../fonts";
import { INK, OUTLINE } from "../lib";

/** Rounded label badge drawn in SVG, centred on (0,0). */
export const Chip: React.FC<{
  text: string;
  bg?: string;
  color?: string;
  size?: number;
  width?: number;
}> = ({ text, bg = "#ffd84a", color = INK, size = 54, width }) => {
  const w = width ?? text.length * size * 0.62 + size * 1.2;
  const h = size * 1.6;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2 + 10} width={w} height={h} rx={h / 2} fill="rgba(0,0,0,0.3)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={INK} strokeWidth={OUTLINE} />
      <text
        y={size * 0.36}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontWeight={900}
        fontSize={size}
        fill={color}
      >
        {text}
      </text>
    </g>
  );
};

/** Big outlined title text in SVG. */
export const BigText: React.FC<{
  text: string;
  size?: number;
  fill?: string;
  stroke?: number;
  anchor?: "start" | "middle" | "end";
}> = ({ text, size = 140, fill = "#fff", stroke = 22, anchor = "middle" }) => (
  <text
    textAnchor={anchor}
    fontFamily={fontFamily}
    fontWeight={900}
    fontSize={size}
    fill={fill}
    stroke={INK}
    strokeWidth={stroke}
    strokeLinejoin="round"
    paintOrder="stroke"
    style={{ letterSpacing: 2 }}
  >
    {text}
  </text>
);

/** A curved arrow that draws itself (progress 0..1). */
export const FlowArrow: React.FC<{
  d: string;
  progress: number;
  color?: string;
  width?: number;
  length?: number;
}> = ({ d, progress, color = "#ff6b4a", width = 16, length = 1400 }) => (
  <g>
    <path
      d={d}
      fill="none"
      stroke={INK}
      strokeWidth={width + 12}
      strokeLinecap="round"
      strokeDasharray={length}
      strokeDashoffset={length * (1 - progress)}
    />
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray={length}
      strokeDashoffset={length * (1 - progress)}
    />
  </g>
);

/** Speech/thought bubble. */
export const Bubble: React.FC<{ w: number; h: number; children?: React.ReactNode }> = ({ w, h, children }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={50} fill="#fff" stroke={INK} strokeWidth={OUTLINE} />
    <circle cx={-w / 4} cy={h / 2 + 40} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={-w / 4 - 30} cy={h / 2 + 90} r={12} fill="#fff" stroke={INK} strokeWidth={5} />
    {children}
  </g>
);
