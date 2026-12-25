import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { B, FONT, INK, back, clamp, p } from "./lib";
import T from "./timing.json";
import * as S from "./shots";

const wait = delayRender("fuente");
if (typeof document !== "undefined") {
  const f = new FontFace(FONT, `url(${staticFile("baloo.woff2")})`, { weight: "800" });
  f.load().then(() => { document.fonts.add(f); continueRender(wait); });
}

type Cut = "cut" | "whip" | "zoom";
const LOOP: React.FC<{ t: number }> = ({ t }) => <S.Hook t={t - B.fin} />;
const SHOTS: [number, React.FC<{ t: number }>, Cut][] = [
  [0, S.Hook, "cut"], [B.aviso, S.Aviso, "zoom"], [B.expro, S.Expro, "whip"], [B.repsol, S.Llora, "zoom"], [B.bolsa, S.Bolsa, "whip"],
  [B.factura, S.Factura, "whip"], [B.efectivo, S.Billetera, "zoom"], [B.bonos, S.Bonos, "whip"], [B.interes, S.Bola, "whip"], [B.inversion, S.Inversion, "whip"],
  [B.fondo, S.Fondo, "whip"], [B.condena, S.Condena, "zoom"], [B.anulado, S.Anulado, "whip"], [B.corte, S.Corte, "whip"], [B.cierre, S.Mesa, "whip"],
  [B.tu, S.Tu, "zoom"], [B.pena, S.Pena, "whip"], [B.porque, LOOP, "whip"],
];
export const CUTS = SHOTS;

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const caps = T.caps, i = caps.findIndex((c, k) => t >= c.start - 0.03 && t < (caps[k + 1] ? Math.min(caps[k + 1].start - 0.03, c.end + 0.6) : B.fin));
  if (i < 0) return null;
  const c = caps[i], k = back(p(t, c.start - 0.03, 0.16));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1400, height: 230, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 98, lineHeight: 0.98, textAlign: "center", textWrap: "balance", color: "#fff", WebkitTextStroke: `24px ${INK}`, paintOrder: "stroke fill", transform: `scale(${0.8 + 0.2 * k})`, filter: "drop-shadow(0 8px 0 rgba(20,10,40,.55))" }}>
        {c.text.split(" ").map((w, j) => { const h = w.includes("*"); return <span key={j} style={{ color: h ? "#ffd23f" : undefined }}>{w.replace("*", "")}{" "}</span>; })}
      </div>
    </div>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / 30;
  let i = 0;
  SHOTS.forEach((s, k) => { if (t >= s[0] - 1e-6) i = k; });
  const [st, Shot] = SHOTS[i], kind = SHOTS[i][2], nx = SHOTS[i + 1];
  const inK = 1 - clamp((t - st) / 0.14), outK = nx ? clamp((t - nx[0] + 0.1) / 0.1) : 0;
  let tx = 0, sc = 1, bx = 0, by = 0;
  if (kind === "whip" && inK > 0) { tx = inK * inK * 520; bx = inK * 60; }
  if (kind === "zoom" && inK > 0) { sc = 1 + 0.35 * inK * inK; bx = by = inK * 7; }
  if (nx && outK > 0) { if (nx[2] === "whip") { tx = -outK * outK * 460; bx = outK * 50; } if (nx[2] === "zoom") { sc = 1 + 0.22 * outK * outK; bx = by = outK * 6; } }
  return (
    <AbsoluteFill style={{ background: "#1a1426" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <filter id="mb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} edgeMode="duplicate" /></filter>
        <g filter={bx + by > 0.5 ? "url(#mb)" : undefined}><g transform={`translate(${540 + tx} 960) scale(${sc}) translate(-540 -960)`}><Shot t={t} /></g></g>
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 46%, transparent 55%, rgba(16,6,40,.5) 100%)" }} />
      <Img src={staticFile("grano.png")} style={{ position: "absolute", width: 1080, height: 1920, mixBlendMode: "soft-light", opacity: 0.5 }} />
      <Captions t={t} />
      <Audio src={staticFile("mezcla.wav")} />
    </AbsoluteFill>
  );
};
