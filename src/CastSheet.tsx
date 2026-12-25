import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CAST, Char, walk } from "./lib/Char";

/** Hoja de personajes: referencia de consistencia visual. */
export const CastSheet: React.FC = () => {
  const t = useCurrentFrame() / 30 + 0.5;
  const names = Object.keys(CAST);
  return (
    <AbsoluteFill style={{ background: "#6f86a8" }}>
      <svg viewBox="0 0 1080 1920">
        {names.map((n, i) => (
          <g key={n}>
            <Char look={CAST[n]} t={t} seed={i} x={140 + (i % 4) * 265} y={400 + Math.floor(i / 4) * 370} s={0.6}
              pose={i % 3 === 1 ? walk(t) : i % 3 === 2 ? { armF: [120, 30] } : {}}
              face={{ mouth: (["smile", "sad", "flat", "o", "grit", "talk"] as const)[i % 6], brow: [-1, 0, 1][i % 3] }} />
            <text x={140 + (i % 4) * 265} y={440 + Math.floor(i / 4) * 370} textAnchor="middle" fontSize={24} fill="#fff">{n}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
