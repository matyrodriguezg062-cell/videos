import React, { useMemo } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { inn, lerp, OL, out, pop, range, rnd, segs, TOTAL, W, H, words } from "./lib";
import { SHOTS } from "./scenes";

const h = delayRender("fuente");
new FontFace("Baloo", `url(${staticFile("fonts/baloo.woff2")})`, { weight: "800" }).load().then((f) => { document.fonts.add(f); continueRender(h); });

export const FPS = 30;
export const FRAMES = Math.round(TOTAL * FPS);

// ---------- subtítulos ----------
const KEY = /^(tres|batallas|muertos|europa|peleando|poitiers|martel|frena|al-ándalus|invasión|saqueo|lepanto|cuatrocientos|barcos|gana|rehacen|año|viena|asedio|alados|sobieski|cargan|simple|tártaros|musulmanes|húngaros|cristianos|resistió|comercio|alianzas|mezcla|terminaron|contarlas|no|comenta|debate|\d+)$/i;
type Tok = { x: string; s: number; e: number; k: boolean };
const chunks: { toks: Tok[]; s: number; e: number }[] = [];
segs.forEach((sg) => {
  const ws = words.filter((w) => w.seg === sg.id), tk = sg.text.split(/\s+/);
  if (ws.length !== tk.length) throw new Error(`subtítulos desalineados en ${sg.id}`);
  let cur: Tok[] = [];
  const all: Tok[][] = [];
  tk.forEach((x, i) => {
    const len = cur.reduce((n, y) => n + y.x.length + 1, 0) + x.length;
    if (cur.length && (len > 24 || cur.length >= 4 || /[,:.]$/.test(cur[cur.length - 1].x) && cur.length > 1)) { all.push(cur); cur = []; }
    cur.push({ x, s: ws[i].s, e: ws[i].e, k: KEY.test(x.replace(/[¡!¿?.,:]/g, "")) });
  });
  if (cur.length) all.push(cur);
  // evita dejar una palabra corta sola
  if (all.length > 1 && all[all.length - 1].length === 1 && all[all.length - 2].length > 2) all[all.length - 1].unshift(all[all.length - 2].pop() as Tok);
  all.forEach((c) => chunks.push({ toks: c, s: c[0].s, e: 0 }));
});
chunks.forEach((c, i) => { c.e = i < chunks.length - 1 ? Math.min(chunks[i + 1].s, c.toks[c.toks.length - 1].e + 0.4) : TOTAL; });

const Caps: React.FC<{ t: number }> = ({ t }) => {
  const c = chunks.find((x) => t >= x.s - 0.05 && t < x.e - 0.03);
  if (!c) return null;
  const k = 0.82 + 0.18 * pop(t, c.s - 0.1, 20, 18);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1385, height: 230, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
      <div style={{ fontFamily: "Baloo", fontWeight: 800, fontSize: 92, lineHeight: 1.02, textAlign: "center", textWrap: "balance" }}>
        {c.toks.map((w, i) => {
          const on = t >= w.s - 0.03, act = on && t < (c.toks[i + 1]?.s ?? w.e + 0.1) - 0.03;
          return (
            <React.Fragment key={i}>{" "}
              <span style={{ display: "inline-block", margin: "0 9px", color: w.k && on ? "#ffd62e" : "#fff", WebkitTextStroke: `20px ${OL}`, paintOrder: "stroke fill", transform: act ? "translateY(-5px) scale(1.07)" : "none", filter: `drop-shadow(0 7px 0 ${OL})` }}>{w.x}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

// ---------- transiciones ----------
const Trans: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {SHOTS.map((s) => {
      const d = t - s.t;
      if (!s.tr || d < -0.2 || d > 0.32) return null;
      if (s.tr === "flash") return d >= 0 && d < 0.16 ? <rect key={s.id} width={W} height={H} fill="#fff8e0" opacity={0.75 * (1 - d / 0.16)} /> : null;
      if (s.tr === "ink") {
        // mancha de tinta que cubre y destapa
        const r = d < 0 ? lerp(d, -0.2, 0, 0, 1500, inn) : 1500, r2 = lerp(d, 0, 0.3, 0, 1600, out);
        const blob = (R: number) => "M" + range(28).map((i) => { const a = (i / 28) * Math.PI * 2, q = R * (0.86 + 0.24 * rnd(i + 5)); return `${540 + Math.cos(a) * q},${960 + Math.sin(a) * q}`; }).join(" L") + " Z";
        return <path key={s.id} d={blob(r) + (d >= 0 ? blob(r2) : "")} fillRule="evenodd" fill="#1b1024" />;
      }
      if (s.tr === "page") {
        const x = d < 0 ? lerp(d, -0.12, 0, 1180, 0, inn) : lerp(d, 0, 0.2, 0, -1500, out);
        return <path key={s.id} d="M0,-20 H1080 C1180,500 1020,1300 1140,1960 H40 C-60,1300 80,600 0,-20 Z" fill="#f7e8c8" stroke={OL} strokeWidth={14} transform={`translate(${x} 0)`} />;
      }
      return d >= -0.06 && d < 0.14 ? <g key={s.id} opacity={1 - Math.abs(d - 0.02) * 6}>{range(16).map((i) => <rect key={i} x={-200} y={rnd(i + s.t) * H} width={1500} height={14 + rnd(i + 9) * 70} fill={i % 2 ? "#fff4dc" : "#1b1024"} opacity={0.75} transform={`translate(${(rnd(i) - 0.5) * 1300 + d * 5000} 0)`} />)}</g> : null;
    })}
  </svg>
);

export const Lepanto: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = useMemo(() => SHOTS.reduce((k, s, j) => (t + 1e-6 >= s.t ? j : k), 0), [t]);
  const s = SHOTS[i], d = t - s.t;
  const whip = s.tr === "whip" && d < 0.14 ? (1 - d / 0.14) ** 2 * 220 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1024", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${whip}px) scale(${1 + whip / 900})` }}><s.C t={t} /></AbsoluteFill>
      <Img src={staticFile("grano.png")} style={{ position: "absolute", inset: 0, width: W, height: H, mixBlendMode: "overlay", opacity: 0.35 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 62%, rgba(40,16,50,.3) 100%), linear-gradient(transparent 66%, rgba(27,16,36,.38) 84%)" }} />
      <Trans t={t} />
      <Caps t={t} />
      <Audio src={staticFile("audio/mezcla.m4a")} />
    </AbsoluteFill>
  );
};
