import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, TL } from "./lib";

type Tok = { text: string; start: number; end: number; key: boolean };
type Page = { start: number; end: number; toks: Tok[] };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const MAX_WORDS = 5;
const MAX_CHARS = 22;

/** Agrupa palabras en "páginas" de máx. ~22 caracteres (≤ 2 líneas). */
const buildPages = (): Page[] => {
  const pages: Page[] = [];
  for (const sc of TL.scenes) {
    const kws = sc.keywords.map(norm);
    let cur: Tok[] = [];
    const flush = () => {
      if (cur.length) pages.push({ start: cur[0].start, end: cur[cur.length - 1].end, toks: cur });
      cur = [];
    };
    sc.words.forEach((w, i) => {
      const tok: Tok = { ...w, key: kws.some((k) => norm(w.text).includes(k)) };
      const chars = cur.reduce((a, t) => a + t.text.length + 1, 0) + w.text.length;
      const prev = sc.words[i - 1];
      const pause = prev ? w.start - prev.end : 0;
      if (cur.length >= MAX_WORDS || chars > MAX_CHARS || pause > 0.38) flush();
      cur.push(tok);
    });
    flush();
  }
  // cada página dura hasta que empieza la siguiente (máx. +0.6 s de cola)
  return pages.map((p, i) => ({
    ...p,
    end: Math.min(pages[i + 1]?.start ?? p.end + 0.8, p.end + 0.6),
  }));
};

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pages = useMemo(buildPages, []);
  const page = pages.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page) return null;
  const enter = spring({ frame: frame - Math.round(page.start * fps), fps, config: { damping: 13, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1395,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${0.85 + 0.15 * enter}) translateY(${(1 - enter) * 30}px)`,
      }}
    >
      <div
        style={{
          fontFamily: "Nunito",
          fontWeight: 900,
          fontSize: 84,
          lineHeight: 1.12,
          textAlign: "center",
          textWrap: "balance",
          maxWidth: 940,
          textTransform: "uppercase",
        }}
      >
        {page.toks.map((tk, i) => {
          const active = t >= tk.start && t < (page.toks[i + 1]?.start ?? page.end);
          const said = t >= tk.start;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 20px",
                color: tk.key ? C.yellow : C.white,
                WebkitTextStroke: "14px #120d1d",
                paintOrder: "stroke fill",
                textShadow: "0 8px 0 rgba(0,0,0,0.35)",
                transform: `scale(${active ? 1.08 : 1}) translateY(${active ? -6 : 0}px)`,
                opacity: said ? 1 : 0.55,
              }}
            >
              {tk.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
