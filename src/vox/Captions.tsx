import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "./theme";

export type Word = { w: string; s: number; e: number };

type Chunk = { words: Word[]; s: number; e: number };

const chunkWords = (words: Word[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const push = () => {
    if (cur.length) chunks.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (cur.length && prev && w.s - prev.e > 0.35) push();
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (/[.,?!:]$/.test(w.w) || cur.length >= 3 || len > 16) push();
  });
  push();
  return chunks;
};

export const Captions: React.FC<{ words: Word[]; bottom?: number }> = ({ words, bottom = 330 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = useMemo(() => chunkWords(words), [words]);
  const idx = chunks.findIndex((c, i) => t >= c.s - 0.05 && t < (chunks[i + 1]?.s ?? c.e + 0.6) - 0.05);
  if (idx < 0) return null;
  const c = chunks[idx];
  if (t > c.e + 0.6) return null;
  const pop = spring({ frame: frame - Math.round(c.s * fps), fps, config: { damping: 12, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        bottom,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 14,
        transform: `scale(${0.85 + 0.15 * pop})`,
      }}
    >
      {c.words.map((w, i) => {
        const active = t >= w.s - 0.03;
        const now = t >= w.s - 0.03 && t < w.e + 0.05;
        return (
          <span
            key={i}
            style={{
              fontFamily: "Display",
              fontWeight: 900,
              fontSize: 78,
              textTransform: "uppercase",
              color: now ? C.ink : C.white,
              background: now ? C.yellow : C.ink,
              padding: "2px 16px 6px",
              opacity: active ? 1 : 0.55,
              letterSpacing: -1,
            }}
          >
            {w.w.replace(/[,.:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};
