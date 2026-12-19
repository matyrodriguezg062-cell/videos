import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Baloo2";
import { INK, C, clamp } from "./lib";

export const { fontFamily: FONT } = loadFont("normal", { weights: ["600", "700", "800"], subsets: ["latin", "latin-ext"] });

export type Word = { text: string; startMs: number; endMs: number; highlight: boolean };
type Page = { words: Word[]; startMs: number; endMs: number };

/** Agrupa palabras en páginas cortas (máx. ~2 líneas). */
const paginate = (segments: { words: Word[] }[]): Page[] => {
  const pages: Page[] = [];
  for (const seg of segments) {
    let cur: Word[] = [];
    let chars = 0;
    const flush = () => {
      if (cur.length) pages.push({ words: cur, startMs: cur[0].startMs, endMs: cur[cur.length - 1].endMs });
      cur = [];
      chars = 0;
    };
    seg.words.forEach((w, i) => {
      const prev = seg.words[i - 1];
      const gap = prev ? w.startMs - prev.endMs : 0;
      if (cur.length && (chars + w.text.length > 20 || cur.length >= 4 || gap > 260)) flush();
      cur.push(w);
      chars += w.text.length + 1;
    });
    flush();
  }
  // cada página se mantiene hasta que empieza la siguiente (máx. +400ms)
  return pages.map((p, i) => ({
    ...p,
    endMs: Math.min(pages[i + 1]?.startMs ?? p.endMs + 400, p.endMs + 400),
  }));
};

export const Captions: React.FC<{ segments: { words: Word[] }[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pages = useMemo(() => paginate(segments), [segments]);
  const ms = (frame / fps) * 1000;
  const page = pages.find((p) => ms >= p.startMs - 40 && ms < p.endMs);
  if (!page) return null;
  const pf = ((page.startMs - 40) / 1000) * fps;
  const pop = spring({ frame: frame - pf, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1380,
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        alignContent: "flex-start",
        columnGap: 36,
        rowGap: 0,
        transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
        opacity: interpolate(pop, [0, 0.4], [0, 1], clamp),
      }}
    >
      {page.words.map((w, i) => {
        const active = ms >= w.startMs - 30 && ms < w.endMs + 80;
        const spoken = ms >= w.startMs - 30;
        const color = w.highlight ? C.gold : "#ffffff";
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 86,
              lineHeight: 1.12,
              color,
              WebkitTextStroke: `14px ${INK}`,
              paintOrder: "stroke fill",
              textShadow: "0 8px 0 rgba(20,10,30,0.55)",
              transform: `scale(${active ? 1.12 : 1}) translateY(${active ? -6 : 0}px)`,
              display: "inline-block",
              opacity: spoken ? 1 : 0.88,
              letterSpacing: 0.5,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/** Etiqueta de fuente verificable (esquina superior). */
export const SourceTag: React.FC<{ text: string; delay?: number; top?: number }> = ({ text, delay = 6, top = 210 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top,
        transform: `translateX(${interpolate(s, [0, 1], [-520, 0])}px)`,
        display: "flex",
        alignItems: "center",
        gap: 14,
        background: "rgba(18,12,28,0.82)",
        border: `4px solid ${INK}`,
        borderRadius: 999,
        padding: "10px 26px 10px 12px",
        boxShadow: "0 6px 0 rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ background: C.gold, color: INK, fontFamily: FONT, fontWeight: 800, fontSize: 26, borderRadius: 999, padding: "2px 14px", border: `3px solid ${INK}` }}>
        FUENTE
      </div>
      <div style={{ color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 32 }}>{text}</div>
    </div>
  );
};

/** Tarjeta de dato grande (cifras). */
export const StatCard: React.FC<{
  big: string;
  small?: string;
  delay?: number;
  top?: number;
  color?: string;
  bg?: string;
}> = ({ big, small, delay = 0, top = 330, color = C.gold, bg = "rgba(18,12,28,0.85)" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  if (frame < delay) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-6, -2])}deg)`,
      }}
    >
      <div
        style={{
          background: bg,
          border: `6px solid ${INK}`,
          borderRadius: 34,
          padding: "14px 44px 18px",
          textAlign: "center",
          boxShadow: "0 12px 0 rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 120, lineHeight: 1, color, WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill" }}>{big}</div>
        {small && <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#fff", marginTop: 4 }}>{small}</div>}
      </div>
    </div>
  );
};

/** Título del hook */
export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 150 } });
  const b = spring({ frame: frame - 14, fps, config: { damping: 10, stiffness: 150 } });
  const out = interpolate(frame, [92, 104], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", opacity: out, transform: `translateY(${(1 - out) * -60}px)` }}>
      <div
        style={{
          display: "inline-block",
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 150,
          color: "#fff",
          WebkitTextStroke: `16px ${INK}`,
          paintOrder: "stroke fill",
          transform: `scale(${a}) rotate(-3deg)`,
          textShadow: "0 10px 0 rgba(20,10,30,0.5)",
          lineHeight: 1,
        }}
      >
        CUBA
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 68,
          color: C.gold,
          WebkitTextStroke: `12px ${INK}`,
          paintOrder: "stroke fill",
          transform: `scale(${b}) rotate(-2deg)`,
          marginTop: 6,
          lineHeight: 1.05,
        }}
      >
        lo que NO ven los turistas
      </div>
    </div>
  );
};

/** Etiqueta con nombre de personaje */
export const NameTag: React.FC<{ name: string; role: string; x: number; y: number; delay: number }> = ({ name, role, x, y, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 170 } });
  if (frame < delay) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s}) rotate(3deg)`, transformOrigin: "left center" }}>
      <div style={{ background: "#fff", border: `6px solid ${INK}`, borderRadius: 24, padding: "6px 30px 10px", boxShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 72, color: INK, lineHeight: 1 }}>{name}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: "#5d9ccc" }}>{role}</div>
      </div>
    </div>
  );
};
