import React, { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame } from "remotion";
import { FPS, timeline } from "../lib/timeline";

const KEYWORDS = [
  "el salvador", "salvador", "haiti", "pandillas", "seguros", "gobierno", "2015", "violento", "mundo", "103",
  "2022", "62", "bukele", "excepcion", "85", "megacarcel", "40", "desplomaron", "2021", "asesinado", "90%",
  "2024", "5", "millon", "desplazados", "costo", "judicial", "masivos", "muertes", "custodia", "conductor",
  "frenos", "estado", "derecho", "seguridad", "elegirias", "protege",
];
const RED_WORDS = ["asesinado", "asesinatos", "muertes", "violento", "pandillas", "frenos", "conductor", "costo"];

const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9% ]/g, "");

type Tok = { text: string; start: number; end: number; key: boolean; red: boolean; punct: string };
type Page = { start: number; end: number; lines: Tok[][] };

const MAX_CHARS_LINE = 15;
const MAX_WORDS_PAGE = 5;

const buildPages = (): Page[] => {
  const pages: Page[] = [];
  for (const sc of timeline.scenes) {
    const raw = sc.text;
    // detect punctuation following each word in source text for natural page breaks
    let cursor = 0;
    const toks: Tok[] = sc.words.map((w) => {
      const idx = raw.indexOf(w.text, cursor);
      let punct = "";
      if (idx >= 0) {
        cursor = idx + w.text.length;
        const m = raw.slice(cursor).match(/^[.,:;!?…]+/);
        if (m) punct = m[0];
      }
      // display: keep accents/case from source; prefix opening marks
      let disp = w.text;
      if (idx > 0 && raw[idx - 1] === "¿") disp = "¿" + disp;
      const n = norm(w.text);
      const multiKey = n === "el" ? false : KEYWORDS.some((k) => n === k || n.startsWith(k + " ") || (k.length > 3 && n.startsWith(k)));
      return {
        text: disp + (punct === "?" ? "?" : ""),
        start: sc.start + w.start,
        end: sc.start + w.end,
        key: multiKey,
        red: RED_WORDS.some((r) => n.startsWith(r)),
        punct,
      };
    });
    // "El Salvador" should highlight both words
    toks.forEach((t, i) => {
      if (norm(t.text) === "el" && toks[i + 1] && norm(toks[i + 1].text) === "salvador") t.key = true;
      if (norm(t.text) === "de" && toks[i - 1] && norm(toks[i - 1].text) === "estado" && toks[i + 1] && norm(toks[i + 1].text) === "derecho") t.key = true;
    });
    let cur: Tok[] = [];
    const layout = (arr: Tok[]) => {
      const lines: Tok[][] = [[]];
      let len = 0;
      for (const t of arr) {
        if (len + t.text.length > MAX_CHARS_LINE && lines[lines.length - 1].length) {
          lines.push([]);
          len = 0;
        }
        lines[lines.length - 1].push(t);
        len += t.text.length + 1;
      }
      return lines;
    };
    const flush = () => {
      if (!cur.length) return;
      pages.push({ start: cur[0].start, end: cur[cur.length - 1].end, lines: layout(cur) });
      cur = [];
    };
    toks.forEach((t) => {
      if (cur.length >= MAX_WORDS_PAGE || layout([...cur, t]).length > 2) flush();
      cur.push(t);
      if (/[.:?…]/.test(t.punct) || (t.punct === "," && cur.length >= 2)) flush();
    });
    flush();
  }
  // extend each page until the next begins (max +0.6s) to avoid flicker
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + 0.6) : p.end + 0.6;
  });
  return pages;
};

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const pages = useMemo(buildPages, []);
  const t = f / FPS;
  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;
  const pf = Math.round(page.start * FPS);
  const enter = spring({ frame: f - pf, fps: FPS, config: { damping: 12, stiffness: 220, mass: 0.6 } });

  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1330,
          width: 980,
          textAlign: "center",
          transform: `scale(${0.85 + enter * 0.15}) translateY(${(1 - enter) * 20}px)`,
          opacity: Math.min(1, enter * 1.5),
        }}
      >
        {page.lines.map((line, li) => (
          <div key={li} style={{ lineHeight: 1.08 }}>
            {line.map((tok, i) => {
              const active = t >= tok.start - 0.02;
              const speaking = t >= tok.start && t < tok.end + 0.08;
              const wf = Math.round(tok.start * FPS);
              const bump = speaking ? spring({ frame: f - wf, fps: FPS, config: { damping: 9, stiffness: 300, mass: 0.4 } }) : 0;
              const color = tok.key ? (tok.red ? "#ff5a4e" : "#ffd23f") : "#ffffff";
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    margin: "0 26px",
                    fontFamily: "Fredoka, sans-serif",
                    fontWeight: 700,
                    fontSize: tok.key ? 96 : 88,
                    color,
                    opacity: active ? 1 : 0.55,
                    WebkitTextStroke: "12px #120e18",
                    paintOrder: "stroke fill",
                    textShadow: "0 8px 0 rgba(0,0,0,0.55)",
                    transform: `scale(${1 + bump * 0.06 - (speaking ? 0.06 : 0) * (1 - bump)}) rotate(${tok.key && speaking ? -2 : 0}deg)`,
                    letterSpacing: 1,
                  }}
                >
                  {tok.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
