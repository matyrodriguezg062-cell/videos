import React from "react";
import lines from "../haiti-words.json";
import { FONT, INK, pop } from "./lib";

const KEY = new Set(
  "esclavistas libre 1804 imposible esclavizados napoleón nación francia 1825 catorce quinientos cañones paguen ciento cincuenta millones francos guerra colonos tierras personas esclavizaban prestado bancos franceses deuda 1947 veintidós años escuelas caminos hospitales veintiún mil dólares pobre cuéntale"
    .split(" "),
);
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
type Tok = { x: string; s: number };
const MAX = 25; // caracteres por página: garantiza ≤ 2 renglones

export const pages: { s: number; e: number; toks: Tok[] }[] = [];
lines.forEach((l) => {
  const raw = l.text.split(" ");
  if (raw.length !== l.words.length) throw new Error(`Subtítulos desalineados en ${l.id}`);
  let cur: Tok[] = [];
  const flush = () => { if (cur.length) pages.push({ s: cur[0].s, e: 0, toks: cur }); cur = []; };
  raw.forEach((x, i) => {
    if (cur.length && [...cur.map((c) => c.x), x].join(" ").length > MAX) flush();
    cur.push({ x, s: l.words[i].s });
    if (/[.,:?!]$/.test(x)) flush();
  });
  flush();
});
pages.forEach((p, i) => { p.e = i + 1 < pages.length ? pages[i + 1].s : p.s + 9; });
pages[0].s = 0;

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const p = pages.find((q) => t >= q.s && t < q.e);
  if (!p) return null;
  const k = 0.86 + 0.14 * pop(t, p.s - 0.05, 0.3);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1360, height: 230, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${k})`, fontFamily: FONT, fontWeight: 800, fontSize: 92, lineHeight: 1.02, textAlign: "center", textWrap: "balance", color: "#fff", WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,.45))" }}>
        {p.toks.map((w, i) => {
          const on = t >= w.s && t < (p.toks[i + 1]?.s ?? p.e);
          return (
            <React.Fragment key={i}>
              <span style={{ display: "inline-block", margin: "0 5px", color: KEY.has(norm(w.x)) ? "#ffd23f" : "#fff", transform: on ? "translateY(-5px) scale(1.07)" : "none" }}>{w.x}</span>{" "}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
