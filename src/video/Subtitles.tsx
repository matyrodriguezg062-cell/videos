import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT, ip } from "./theme";
import { FPS, SCENES, displayWords, type DisplayWord } from "./timing";

type Page = {
  start: number;
  end: number;
  words: (DisplayWord & { abs: number; absEnd: number })[];
};

const MAX_CHARS = 22; // ≈ dos líneas a 76 px en 940 px de ancho
const MAX_WORDS = 5;

/** Agrupa palabras en “páginas” cortas, cortando en signos de puntuación. */
const buildPages = (): Page[] => {
  const pages: Page[] = [];
  for (const s of SCENES) {
    let cur: Page["words"] = [];
    const flush = () => {
      if (!cur.length) return;
      pages.push({
        start: cur[0].abs,
        end: cur[cur.length - 1].absEnd,
        words: cur,
      });
      cur = [];
    };
    for (const w of displayWords(s)) {
      const item = { ...w, abs: s.start + w.start, absEnd: s.start + w.end };
      const len =
        cur.map((c) => c.display).join(" ").length + item.display.length + 1;
      if (cur.length && (len > MAX_CHARS || cur.length >= MAX_WORDS)) flush();
      cur.push(item);
      if (/[.,:;?!]$/.test(item.display)) flush();
    }
    flush();
  }
  // cada página dura hasta que empieza la siguiente (máx. +0.5 s tras la última palabra)
  return pages.map((p, i) => ({
    ...p,
    end: Math.min(pages[i + 1]?.start ?? Infinity, p.end + 0.5),
  }));
};

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const pages = useMemo(buildPages, []);
  const page = pages.find((p) => t >= p.start - 0.05 && t < p.end);
  if (!page) return null;
  const local = (t - page.start) * FPS;
  const enter = ip(local, [0, 5], [0.85, 1]);
  return (
    <AbsoluteFill
      style={{ justifyContent: "flex-start", alignItems: "center" }}
    >
      <div
        style={{
          position: "absolute",
          top: 1440,
          width: 940,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 78,
          lineHeight: 1.12,
          color: "#fff",
          textTransform: "uppercase",
          transform: `scale(${enter})`,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          padding: "10px 0",
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.abs - 0.03;
          const speaking = t >= w.abs - 0.03 && t < w.absEnd + 0.05;
          const bump = speaking
            ? ip((t - w.abs) * FPS, [0, 3, 7], [1, 1.12, 1.06])
            : 1;
          return (
            <React.Fragment key={i}>
              {i > 0 ? " " : null}
              <span
                style={{
                  display: "inline-block",
                  margin: "0 4px",
                  transform: `scale(${bump})`,
                  color: w.key ? "#FFD43B" : "#FFFFFF",
                  opacity: active ? 1 : 0.55,
                  WebkitTextStroke: "14px #120E18",
                  paintOrder: "stroke fill",
                  textShadow: "0 8px 0 rgba(0,0,0,0.35)",
                }}
              >
                {w.display}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
