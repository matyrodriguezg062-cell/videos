import React from "react";
import { INK, lines, pop } from "./util";
import { FONT } from "./props";

const KEY = /^(sueldo|derretía|1989|corriendo|precios|varias|veces|leche|más!|roba|viejo|pasó|central|dólares|dólar|explota|17|1800|triplican|mes!|comida|saqueos|estado|sitio|catorce|muertos|alfonsín|democracia|resiste|poder|cinco|meses|cincuenta|cuánto|comenta)/i;
const SHOW: Record<string, string> = { "1800,": "1.800,", "¡en": "¡en" };
const MAX = 24;
type W = { t: number; e: number; w: string };
const groups: { w: W[]; from: number; to: number }[] = [];
for (const l of lines) {
  // 1) frases por puntuación  2) cada frase en bloques parejos, sin palabras sueltas
  const phr: W[][] = [[]];
  l.words.forEach((w, i) => {
    phr[phr.length - 1].push(w);
    if (/[.,:?!]$/.test(w.w) && i < l.words.length - 1) phr.push([]);
  });
  const len = (p: W[]) => p.map((x) => x.w).join(" ").length;
  for (let i = 0; i < phr.length - 1; i++) if (len(phr[i]) + len(phr[i + 1]) < 15) { phr[i].push(...phr[i + 1]); phr.splice(i + 1, 1); }
  for (const p of phr) {
    const n = Math.ceil(len(p) / MAX), goal = len(p) / n;
    let cur: W[] = [], k = 1;
    p.forEach((w, i) => {
      cur.push(w);
      const last = i === p.length - 1;
      if (last || (k < n && len(p.slice(0, i + 1)) + (p[i + 1].w.length + 1) / 2 >= goal * k)) { groups.push({ w: cur, from: cur[0].t, to: w.e }); cur = []; k++; }
    });
  }
}
groups.forEach((g, i) => { const n = groups[i + 1]; g.to = n ? Math.min(n.from, g.to + 0.35) : g.to + 0.4; });

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const g = groups.find((x) => t >= x.from - 0.03 && t < x.to - 0.03);
  if (!g) return null;
  const s = 0.86 + 0.14 * Math.min(1.08, pop(t, g.from - 0.06, 0.3));
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1340, height: 250, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 100, lineHeight: 1.0, wordSpacing: 22, textAlign: "center", textWrap: "balance", WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,.45))" }}>
        {g.w.map((w, i) => {
          const on = t >= w.t - 0.03, key = KEY.test(w.w.replace(/^[¡¿]/, ""));
          const act = on && t < (g.w[i + 1]?.t ?? g.to);
          return <React.Fragment key={i}><span style={{ display: "inline-block", color: key && on ? "#ffd22e" : "#fff", transform: `scale(${act ? 1.04 : 1})`, opacity: on ? 1 : 0.62 }}>{SHOW[w.w] ?? w.w}</span>{i < g.w.length - 1 ? " " : ""}</React.Fragment>;
        })}
      </div>
    </div>
  );
};
