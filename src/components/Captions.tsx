import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import narration from "../data/narration.json";
import timeline from "../data/timeline.json";
import { FPS, pop } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { YELLOW } from "./palette";

/** Words that get the accent colour (normalised: lowercase, no punctuation). */
const KEYWORDS = new Set([
  "capitalismo",
  "mil",
  "dólares",
  "leo",
  "cliente",
  "perfecto",
  "global",
  "multinacional",
  "dinero",
  "like",
  "cientos",
  "países",
  "bolsillo",
  "hipócrita",
  "criticarlo",
  "falacia",
  "tu",
  "quoque",
  "tráfico",
  "auto",
  "rebeldía",
  "producto",
  "código",
  "barras",
  "mercado",
  "haces",
]);

const norm = (s: string) => s.toLowerCase().replace(/[¿?¡!.,…:;"]/g, "");

type Token = { text: string; startMs: number; endMs: number; key: boolean };
type Page = { tokens: Token[]; startMs: number; endMs: number };

const MAX_WORDS = 4;
const MAX_CHARS = 24;

const buildPages = (): Page[] => {
  const pages: Page[] = [];
  for (const scene of narration) {
    const offset = timeline.scenes.find((s) => s.id === scene.id)!.startMs;
    // Re-attach punctuation from the script to the TTS word timings.
    const display = scene.text.split(/\s+/).filter((t) => norm(t).length > 0);
    const tokens: Token[] = scene.words.map((w, i) => {
      const shown = display[i] && norm(display[i]) === norm(w.text) ? display[i] : w.text;
      return {
        text: shown,
        startMs: offset + w.startMs,
        endMs: offset + w.endMs,
        key: KEYWORDS.has(norm(w.text)),
      };
    });
    let cur: Token[] = [];
    const flush = () => {
      if (cur.length) {
        pages.push({ tokens: cur, startMs: cur[0].startMs, endMs: cur[cur.length - 1].endMs });
      }
      cur = [];
    };
    tokens.forEach((t) => {
      const chars = cur.reduce((a, b) => a + b.text.length + 1, 0) + t.text.length;
      if (cur.length >= MAX_WORDS || chars > MAX_CHARS) flush();
      cur.push(t);
      if (/[.?!…:]$/.test(t.text) || (/,$/.test(t.text) && cur.length >= 2)) flush();
    });
    flush();
  }
  // Each page stays up until the next one starts (short gaps are bridged).
  return pages.map((p, i) => {
    const next = pages[i + 1];
    const hold = next && next.startMs - p.endMs < 700 ? next.startMs : p.endMs + 450;
    return { ...p, endMs: hold };
  });
};

/**
 * Bottom-centre captions: heavy rounded white type with thick black outline,
 * max two lines, active word pops, keywords in yellow.
 */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const pages = useMemo(buildPages, []);
  const ms = (frame / FPS) * 1000;
  const page = pages.find((p) => ms >= p.startMs && ms < p.endMs);
  if (!page) return null;
  const pageFrame = Math.round((page.startMs / 1000) * FPS);
  const enter = pop(frame, pageFrame, { damping: 12, mass: 0.5, stiffness: 180 });

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          marginBottom: 330,
          width: 940,
          textAlign: "center",
          fontFamily: ROUNDED,
          fontWeight: 700,
          fontSize: 86,
          lineHeight: 1.08,
          letterSpacing: 0.5,
          transform: `scale(${0.82 + 0.18 * enter}) translateY(${(1 - enter) * 24}px)`,
          opacity: Math.min(1, enter * 2),
        }}
      >
        {page.tokens.map((t, i) => {
          const active = ms >= t.startMs && ms < (page.tokens[i + 1]?.startMs ?? page.endMs);
          const said = ms >= t.startMs;
          const wFrame = Math.round((t.startMs / 1000) * FPS);
          const bump = active ? pop(frame, wFrame, { damping: 9, mass: 0.4, stiffness: 220 }) : 1;
          const scale = active ? 1 + 0.12 * Math.min(bump, 1.3) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 20px",
                color: t.key ? YELLOW : "#ffffff",
                opacity: said ? 1 : 0.92,
                transform: `scale(${scale}) rotate(${active ? -2 : 0}deg)`,
                WebkitTextStroke: "16px #0d0b12",
                paintOrder: "stroke fill",
                textShadow: "0 8px 0 rgba(0,0,0,0.45)",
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
