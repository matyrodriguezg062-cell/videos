import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { pop } from "./anim";
import { FREDOKA } from "./fonts";
import { FPS, SCENES } from "./timing";

const KEY = new Set(
  [
    "mujeres", "cabello", "mano", "encarcela", "irán", "2022", "mahsa", "amini", "veintidós", "custodia", "velo", "falta",
    "mujer", "vida", "libertad", "régimen", "comisión", "onu", "expulsaron", "protestas", "2025", "arabia", "saudita",
    "manejar", "2018", "presidió", "españa", "feminista", "buques", "guerra", "riad", "marzo", "pactos", "teherán",
    "feminismo", "bandera", "guardarla", "petróleo", "armas", "votos", "derechos", "aliado", "universales",
  ].map((s) => s.toLowerCase()),
);

type Tok = { text: string; key: boolean; start: number; end: number };
type Page = { start: number; end: number; toks: Tok[] };

const clean = (s: string) => s.toLowerCase().replace(/[¿?¡!.,:;…"]/g, "");

const buildPages = (): Page[] => {
  const pages: Page[] = [];
  for (const sc of SCENES) {
    const raw = sc.text.split(/\s+/).filter(Boolean);
    const useRaw = raw.length === sc.words.length;
    const toks: Tok[] = sc.words.map((wd, i) => {
      const text = useRaw ? raw[i] : wd.text;
      return {
        text,
        key: KEY.has(clean(text)),
        start: sc.from + wd.start * FPS,
        end: sc.from + wd.end * FPS,
      };
    });
    let cur: Tok[] = [];
    let chars = 0;
    const flush = () => {
      if (cur.length) pages.push({ start: cur[0].start, end: 0, toks: cur });
      cur = [];
      chars = 0;
    };
    toks.forEach((t) => {
      if (chars + t.text.length > 22 && cur.length) flush();
      cur.push(t);
      chars += t.text.length + 1;
      if (/[.?!…:,]$/.test(t.text) && cur.length >= 2) flush();
    });
    flush();
    const last = toks[toks.length - 1];
    pages[pages.length - 1].end = last.end + 0.25 * FPS;
  }
  for (let i = 0; i < pages.length; i++) {
    if (!pages[i].end) pages[i].end = pages[i + 1] ? pages[i + 1].start : pages[i].toks[pages[i].toks.length - 1].end + 8;
  }
  return pages;
};

const PAGES = buildPages();

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const page = PAGES.find((p) => f >= p.start - 1 && f < p.end);
  if (!page) return null;
  const s = 0.85 + 0.15 * pop(f, page.start - 1, 30, 14);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 430 }}>
      <div
        style={{
          width: 940,
          textAlign: "center",
          fontFamily: FREDOKA,
          fontWeight: 700,
          fontSize: 78,
          lineHeight: 1.12,
          transform: `scale(${s})`,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          padding: "10px 0",
        }}
      >
        {page.toks.map((t, i) => {
          const active = f >= t.start && f < (page.toks[i + 1]?.start ?? page.end);
          const spoken = f >= t.start;
          const color = t.key ? "#FFD84D" : "#FFFFFF";
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 15px",
                color,
                opacity: spoken ? 1 : 0.55,
                WebkitTextStroke: "14px #111",
                paintOrder: "stroke fill",
                textShadow: "0 8px 0 rgba(0,0,0,0.35)",
                transform: `scale(${active ? 1.1 : 1}) translateY(${active ? -4 : 0}px)`,
              }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
