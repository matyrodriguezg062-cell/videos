import React from "react";
import { AbsoluteFill, Audio, Composition, Img, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Calle, Cuenta, Domino, Pesif } from "./EscenasC";
import { Corralito, Corrida, Estallido, Mega } from "./EscenasB";
import { Deuda, Hook, Ley, Maquina } from "./EscenasA";
import { Bill, INK, P, clamp, lerp, segIn, segOut } from "./kit";
import { LINES, T, TOTAL, Wd } from "./tiempos";

export const FPS = 30;
export const FRAMES = Math.round(TOTAL * FPS);
const h = delayRender("fuente");
const ff = new FontFace("Baloo", `url(${staticFile("fonts/baloo-2-latin-800-normal.woff2")})`, { weight: "100 900" });
ff.load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(cancelRender);

/* ---- montaje: cada escena arranca un instante antes de su frase ---- */
type Tr = "iris" | "whipL" | "whipU" | "whipD" | "bills" | "zoom" | "flash";
const S: { at: number; C: React.FC<{ t: number }>; tr: Tr }[] = [
  { at: 0, C: Hook, tr: "flash" },
  { at: T("ley") - 0.12, C: Ley, tr: "zoom" },
  { at: T("maquina") - 0.06, C: Maquina, tr: "whipU" },
  { at: T("deuda") - 0.06, C: Deuda, tr: "bills" },
  { at: T("mega1") - 0.08, C: Mega, tr: "iris" },
  { at: T("corrida") - 0.06, C: Corrida, tr: "whipL" },
  { at: T("corralito1") - 0.04, C: Corralito, tr: "whipL" },
  { at: T("estallido") - 0.06, C: Estallido, tr: "zoom" },
  { at: T("pesif1") - 0.06, C: Pesif, tr: "iris" },
  { at: Wd("pesif2", "Pero") - 0.05, C: Calle, tr: "whipU" },
  { at: T("leccion") - 0.06, C: Domino, tr: "bills" },
  { at: T("factura") - 0.05, C: Cuenta, tr: "whipL" },
  { at: T("cta") - 0.08, C: ({ t }) => <Hook t={t - TOTAL} />, tr: "iris" },
];
const D = 0.17; // media transición

const Escena: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const { at, C, tr } = S[i], nx = S[i + 1];
  const start = i ? at - D : -1, end = nx ? nx.at + D : 1e9;
  if (t < start || t >= end) return null;
  const inn = i ? clamp((t - at + D) / (2 * D)) : 1, out = nx ? clamp((t - nx.at + D) / (2 * D)) : 0;
  let tx = 0, ty = 0, sc = 1, op = 1, clip = "";
  const e = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const o = nx?.tr;
  if (out > 0) { if (o === "whipL") tx = -1080 * e(out); if (o === "whipU") ty = -1920 * e(out); if (o === "whipD") ty = 1920 * e(out); if (o === "zoom") { sc = 1 + 2.4 * e(out); op = out > 0.5 ? 0 : 1; } if ((o === "bills" || o === "iris") && out > 0.5) return null; }
  if (i && inn < 1) {
    if (tr === "whipL") tx = 1080 * (1 - e(inn)); if (tr === "whipU") ty = 1920 * (1 - e(inn));
    if (tr === "zoom") { if (inn < 0.5) return null; sc = 0.55 + 0.45 * e(inn); if (sc < 1) sc = lerp(1.35, 1, (inn - 0.5) * 2); }
    if ((tr === "bills" || tr === "iris") && inn < 0.5) return null;
  }
  if (tr === "iris" && inn < 1) clip = `circle(${1150 * segOut(inn, 0.5, 1)}px at 540px 960px)`;
  if (o === "iris" && out > 0) clip = `circle(${1150 * (1 - segIn(out, 0, 0.5) ** 0.4)}px at 540px 960px)`;
  return (
    <AbsoluteFill style={{ transform: `translate(${tx}px,${ty}px) scale(${sc})`, opacity: op, clipPath: clip || undefined }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}><C t={t} /></svg>
    </AbsoluteFill>
  );
};
const Barrido: React.FC<{ t: number }> = ({ t }) => <>{S.map((s, i) => {
  if (s.tr !== "bills") return null; const k = (t - s.at + 0.26) / 0.52; if (k <= 0 || k >= 1) return null;
  return <svg key={i} width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute" }}>{Array.from({ length: 77 }, (_, j) => <Bill key={j} x={-60 + (j % 7) * 200 + (Math.floor(j / 7) % 2) * 90} y={lerp(2300, -2300, k) + Math.floor(j / 7) * 190 - 0} r={((j * 53) % 60) - 30 + k * 50} s={1.85} kind={j % 4 === 0 ? "peso" : "usd"} />)}</svg>;
})}</>;

/* ---- subtítulos sincronizados por palabra ---- */
type Tk = { s: string; a: number; b: number };
const FUS: [string, string][] = [["dos mil uno.", "2001."], ["diez mil", "10.000"], ["treinta mil millones", "30.000 millones"], ["doscientos cincuenta", "$250"], ["uno cuarenta.", "$1,40."]];
const STOP = /^(en|el|la|los|de|a|y|por|un|casi|cómo|más|que|al|no|se)$/i;
const HOT = /legal|mitad|cara|peor|peligro|corralito|estalló|ahorró|deuda|cuatro|pesificación|devaluación|emisión/i;
const COOL = /10\.000|30\.000|\$250|\$1,40|megacanje|dólar|2001|ley|sígueme|siempre|cinco|once/i;
const PAG: Tk[][] = LINES.flatMap((l) => {
  const raw = l.text.split(/\s+/); let tk: Tk[] = raw.map((s, i) => ({ s, a: l.words[i][1], b: l.words[i][2] }));
  for (const [f, r] of FUS) { const n = f.split(" ").length; for (let i = 0; i + n <= tk.length; i++) if (n > 1 && r !== f && tk.slice(i, i + n).map((q) => q.s).join(" ") === f) tk = [...tk.slice(0, i), { s: r, a: tk[i].a, b: tk[i + n - 1].b }, ...tk.slice(i + n)]; }
  const pg: Tk[][] = []; let cur: Tk[] = [];
  tk.forEach((q, i) => { cur.push(q); const len = cur.map((c) => c.s).join(" ").length, nxt = tk[i + 1]; if (!nxt || (/[.,:?!]$/.test(q.s) && len > 8) || len + nxt.s.length > 22) { const mv: Tk[] = []; while (nxt && cur.length > 1 && STOP.test(cur[cur.length - 1].s)) mv.unshift(cur.pop()!); pg.push(cur); cur = mv; } });
  return pg;
});
const Subs: React.FC<{ t: number }> = ({ t }) => {
  let i = PAG.findIndex((p, j) => t >= p[0].a - 0.03 && t < (PAG[j + 1]?.[0].a ?? 1e9) - 0.03); if (i < 0) i = 0;
  const p = PAG[i]; if (t > p[p.length - 1].b + 0.45) return null;
  const k = segOut(t, p[0].a - 0.03, p[0].a + 0.1); const full = i === 0 ? 1 : k;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1405, height: 230, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", alignContent: "center", columnGap: 32, rowGap: 0, transform: `scale(${0.8 + 0.2 * full})`, fontFamily: "Baloo", fontWeight: 800, fontSize: 94, lineHeight: 1.06, textAlign: "center" }}>
      {p.map((q, j) => { const on = t >= q.a - 0.03 && t < (p[j + 1]?.a ?? q.b + 0.3) - 0.03; const said = t >= q.a - 0.03; const col = HOT.test(q.s) ? "#ff5563" : COOL.test(q.s) ? P.gold : "#fff";
        return <span key={j} style={{ color: said ? col : "#fff", WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", display: "inline-block", transform: `scale(${on ? 1.09 : 1}) translateY(${on ? -5 : 0}px)`, textShadow: `0 9px 0 ${INK}` }}>{q.s}</span>; })}
    </div>);
};

export const Corralito2001: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
      <Audio src={staticFile("audio/mezcla.wav")} />
      {S.map((_, i) => <Escena key={i} i={i} t={t} />)}
      <Barrido t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 45%, transparent 55%, rgba(20,8,40,.55) 100%)" }} />
      <Img src={staticFile("grano.png")} style={{ position: "absolute", width: 1200, height: 2040, left: -((f * 37) % 100), top: -((f * 53) % 110), opacity: 0.09, mixBlendMode: "overlay" }} />
      <Subs t={t} />
    </AbsoluteFill>
  );
};
export const CorralitoComp = () => <Composition id="Corralito2001" component={Corralito2001} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />;
