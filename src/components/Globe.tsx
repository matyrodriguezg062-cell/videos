import React from "react";
import { INK, STROKE } from "./palette";

/** Simple stylised continents, as blobs on a flat strip that scrolls (rotation). */
const LAND = [
  "M-40 -60 q 40 -50 90 -20 q 30 30 0 60 q -20 40 -60 30 q -40 -20 -30 -70 z",
  "M30 40 q 30 -10 40 30 q 0 50 -30 70 q -30 -20 -20 -60 z",
  "M140 -80 q 60 -30 120 0 q 40 30 10 60 q -40 10 -70 -10 q -40 10 -60 -50 z",
  "M170 10 q 30 -10 40 30 q -10 40 -40 30 q -20 -30 0 -60 z",
  "M300 -40 q 50 -30 100 10 q 20 60 -40 70 q -60 0 -60 -80 z",
  "M330 90 q 40 -10 60 20 q -10 30 -50 20 z",
];
const PERIOD = 480;

export const Globe: React.FC<{
  r?: number;
  spin?: number;
  id: string;
  children?: React.ReactNode;
}> = ({ r = 260, spin = 0, id, children }) => {
  const off = (((spin % PERIOD) + PERIOD) % PERIOD) - PERIOD;
  const s = r / 200;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`${id}-sea`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#7fd3ff" />
          <stop offset="0.7" stopColor="#3d8fd9" />
          <stop offset="1" stopColor="#24589c" />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="0.3" cy="0.25" r="0.9">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.35} />
        </radialGradient>
        <radialGradient id={`${id}-atmo`}>
          <stop offset="0.8" stopColor="#9fe0ff" stopOpacity={0.5} />
          <stop offset="1" stopColor="#9fe0ff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle r={r * 1.18} fill={`url(#${id}-atmo)`} />
      <circle r={r} fill={`url(#${id}-sea)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <g transform={`scale(${s})`}>
          {[0, 1, 2].map((k) => (
            <g key={k} transform={`translate(${off + k * PERIOD - 160} 0)`}>
              {LAND.map((d, i) => (
                <path key={i} d={d} fill="#5fcf80" stroke={INK} strokeWidth={STROKE / s} strokeLinejoin="round" />
              ))}
            </g>
          ))}
        </g>
        {children}
        <circle r={r} fill={`url(#${id}-shade)`} />
      </g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={STROKE} />
      <path
        d={`M${-r * 0.55} ${-r * 0.55} q ${r * 0.2} ${-r * 0.2} ${r * 0.45} ${-r * 0.25}`}
        stroke="#fff"
        strokeOpacity={0.5}
        strokeWidth={10}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
};
