import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, HEAD, useVertical } from "./ui";

// Inflación anual (IPC INDEC, diciembre contra diciembre).
export const INFLACION: { year: number; v: number; label: string }[] = [
  { year: 2017, v: 24.8, label: "24,8%" },
  { year: 2018, v: 47.6, label: "47,6%" },
  { year: 2019, v: 53.8, label: "53,8%" },
  { year: 2020, v: 36.1, label: "36,1%" },
  { year: 2021, v: 50.9, label: "50,9%" },
  { year: 2022, v: 94.8, label: "94,8%" },
  { year: 2023, v: 211.4, label: "211,4%" },
  { year: 2024, v: 117.8, label: "117,8%" },
  { year: 2025, v: 31.5, label: "31,5%" },
];


export const Chart: React.FC<{
  reveal: Record<number, number>; // año -> frame en que aparece (relativo)
  title: string;
  dimBefore?: number; // atenúa barras anteriores a este año
}> = ({ reveal, title, dimBefore }) => {
  const frame = useCurrentFrame();
  const { fps, width: W } = useVideoConfig();
  const vertical = useVertical();
  const MAX_H = vertical ? 760 : 560;
  const BAR_W = vertical ? 84 : 120;
  const GAP = vertical ? 28 : 52;
  const totalW = INFLACION.length * BAR_W + (INFLACION.length - 1) * GAP;
  const baseY = vertical ? 1300 : 850;
  const LBL = vertical ? 28 : 36;
  const YEAR = vertical ? 26 : 30;

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <div
        style={{
          position: "absolute",
          left: vertical ? 60 : 90,
          top: vertical ? 170 : 70,
          width: vertical ? 960 : undefined,
          fontFamily: HEAD,
          fontSize: vertical ? 64 : 58,
          lineHeight: 1.1,
          color: C.ink,
        }}
      >
        {title}
      </div>
      <div style={{ position: "absolute", left: vertical ? 62 : 92, top: vertical ? 330 : 150, fontFamily: BODY, fontWeight: 500, fontSize: 28, color: C.mute }}>
        Inflación anual · Fuente: INDEC (dic. a dic.)
      </div>
      {/* línea base */}
      <div
        style={{
          position: "absolute",
          left: (W - totalW) / 2 - 30,
          width: totalW + 60,
          top: baseY,
          height: 4,
          background: C.ink,
        }}
      />
      {INFLACION.map((d, i) => {
        const at = reveal[d.year];
        if (at === undefined) return null;
        const s = spring({ frame: frame - at, fps, config: { damping: d.year === 2023 ? 9 : 15, mass: 0.7 } });
        const h = (d.v / 211.4) * MAX_H * s;
        const x = (W - totalW) / 2 + i * (BAR_W + GAP);
        const isNew = d.year >= 2024;
        const isPeak = d.year === 2023;
        const shake = isPeak && frame - at > 8 && frame - at < 30 ? Math.sin((frame - at) * 2.2) * 6 : 0;
        const dim = dimBefore && d.year < dimBefore ? 0.35 : 1;
        if (frame < at) {
          return (
            <div
              key={d.year}
              style={{ position: "absolute", left: x, top: baseY + 14, width: BAR_W, textAlign: "center", fontFamily: BODY, fontWeight: 700, fontSize: YEAR, color: C.mute }}
            >
              {d.year}
            </div>
          );
        }
        return (
          <React.Fragment key={d.year}>
            <div
              style={{
                position: "absolute",
                left: x + shake,
                top: baseY - h,
                width: BAR_W,
                height: h,
                background: isNew ? C.teal : C.coral,
                opacity: dim,
                boxShadow: "6px 6px 0 rgba(0,0,0,0.15)",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x - 40 + shake,
                width: BAR_W + 80,
                top: baseY - h - (isPeak ? 84 : LBL + 16),
                textAlign: "center",
                fontFamily: HEAD,
                fontSize: isPeak ? 64 : LBL,
                color: C.ink,
                opacity: interpolate(frame - at, [4, 10], [0, dim], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              }}
            >
              {d.label}
            </div>
            <div
              style={{
                position: "absolute",
                left: x,
                top: baseY + 14,
                width: BAR_W,
                textAlign: "center",
                fontFamily: BODY,
                fontWeight: 700,
                fontSize: YEAR,
                color: C.ink,
                opacity: dim,
              }}
            >
              {d.year}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
