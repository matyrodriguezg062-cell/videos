import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { fontFamily } from "./fonts";
import words from "./words.json";
import { FPS, pop } from "./lib";


type Word = { text: string; display?: string; startMs: number; endMs: number };

const KEY = new Set(
  [
    "termómetro", "maletas", "ocho", "millones", "cinco", "éxodo", "petróleo", "chavista",
    "controles", "expropiaciones", "ahorro", "2014", "desplomó", "tres", "medio", "millón",
    "cuartas", "2018", "ciento", "treinta", "mil", "sanciones", "derrumbe", "luis", "enfermero",
    "frontera", "pie", "médicos", "maestros", "ingenieros", "futuro", "2026", "maduro", "regresan",
    "discursos", "lento", "poco",
  ],
);

const MAX_CHARS = 20;

/** Split narration into caption pages (max 2 short lines each). */
const paginate = (ws: Word[]) => {
  const pages: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  ws.forEach((w, i) => {
    const prev = ws[i - 1];
    const gap = prev ? w.startMs - prev.endMs : 0;
    const prevEndsSentence = prev && /[.!?:]$/.test(textOf(prev, i - 1));
    if (cur.length && (len + w.text.length > MAX_CHARS * 2 - 6 || gap > 450 || prevEndsSentence)) {
      pages.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += w.text.length + 1;
  });
  if (cur.length) pages.push(cur);
  return pages;
};

const textOf = (w: Word, _i: number) => w.display ?? w.text;

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = (frame / FPS) * 1000;
  const ws = words as Word[];
  const pages = useMemo(() => {
    let idx = 0;
    return paginate(ws).map((p) => p.map((w) => ({ ...w, i: idx++ })));
  }, [ws]);

  const page = pages.find((p, k) => {
    const start = p[0].startMs - 80;
    const next = pages[k + 1];
    const end = next ? Math.min(next[0].startMs - 80, p[p.length - 1].endMs + 700) : p[p.length - 1].endMs + 900;
    return t >= start && t < end;
  });
  if (!page) return null;
  const pageStartFrame = Math.round(((page[0].startMs - 80) / 1000) * FPS);
  const enter = pop(frame, pageStartFrame, 14);

  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 1330,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${0.85 + enter * 0.15})`,
        opacity: enter,
      }}
    >
      <div
        style={{
          fontFamily,
          fontWeight: 900,
          fontSize: 82,
          lineHeight: 1.12,
          textAlign: "center",
          maxWidth: 900,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {page.map((w) => {
          const raw = textOf(w, w.i);
          const clean = raw.replace(/[¿?¡!.,:…]/g, "").toLowerCase();
          const active = t >= w.startMs - 40;
          const speaking = t >= w.startMs - 40 && t < w.endMs + 60;
          const isKey = KEY.has(clean);
          const wp = pop(frame, Math.round(((w.startMs - 40) / 1000) * FPS), 9);
          return (
            <span
              key={w.i}
              style={{
                display: "inline-block",
                margin: "0 20px",
                color: isKey && active ? "#ffd84a" : "#ffffff",
                opacity: active ? 1 : 0.78,
                WebkitTextStroke: "14px #120f18",
                paintOrder: "stroke fill",
                textShadow: "0 8px 0 rgba(0,0,0,0.35)",
                transform: `scale(${speaking ? 1 + 0.08 * wp : 1}) translateY(${speaking ? -4 * wp : 0}px)`,
              }}
            >
              {raw.replace(/\.\.\.$/, "…")}
            </span>
          );
        })}
      </div>
    </div>
  );
};
