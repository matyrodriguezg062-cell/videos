import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { at, FONT, lineStart, out, pr } from "./lib";
import * as S from "./scenes";

export const DURATION = 43.2; // s
type Tr = "cut" | "whip" | "whipL" | "up" | "iris" | "flash";
type Shot = { a: number; C: React.FC<{ t: number }>; tr: Tr };

/** Lista de tomas: cada corte cae sobre una palabra de la narración. */
export const SHOTS: Shot[] = [
  { a: 0, C: S.Hook, tr: "cut" },
  { a: at("hook", "por") - 0.05, C: S.Bill, tr: "flash" },
  { a: lineStart("rev") - 0.06, C: S.Year1804, tr: "iris" },
  { a: at("rev", "los") - 0.05, C: S.Battle, tr: "whip" },
  { a: at("rev", "fundaron") - 0.1, C: S.Nation, tr: "up" },
  { a: lineStart("fleet") - 0.06, C: S.Return, tr: "whipL" },
  { a: at("fleet", "En") - 0.05, C: S.Fleet, tr: "up" },
  { a: at("fleet", "quinientos") - 0.1, C: S.Guns, tr: "whip" },
  { a: lineStart("demand") - 0.06, C: S.Ultimatum, tr: "flash" },
  { a: at("demand", "o") - 0.05, C: S.War, tr: "cut" },
  { a: lineStart("why") - 0.02, C: S.Colonists, tr: "flash" },
  { a: at("why", "por") - 0.05, C: S.Ledger, tr: "whip" },
  { a: lineStart("loan") - 0.06, C: S.Empty, tr: "iris" },
  { a: at("loan", "Así") - 0.06, C: S.Bank, tr: "whip" },
  { a: lineStart("years") - 0.06, C: S.Hill, tr: "whipL" },
  { a: lineStart("cost") - 0.06, C: S.Lost, tr: "iris" },
  { a: at("cost", "El") - 0.08, C: S.Cost, tr: "up" },
  { a: lineStart("cta") - 0.06, C: S.Today, tr: "flash" },
];
const D = 0.2;
const Layer: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={style}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg>
  </AbsoluteFill>
);

export const HaitiVideo: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const [h] = useState(() => delayRender("fuente"));
  useEffect(() => {
    const ff = new FontFace(FONT, `url(${staticFile("haiti/baloo2-800.woff2")})`, { weight: "800" });
    ff.load().then((x) => { document.fonts.add(x); continueRender(h); });
  }, [h]);

  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].a) i++;
  const { C, a, tr } = SHOTS[i];
  const k = pr(t, a, a + D, out);
  const Prev = i > 0 && k < 1 && tr !== "cut" && tr !== "flash" ? SHOTS[i - 1].C : null;
  const off = (1 - k) * 100;
  const style: React.CSSProperties =
    tr === "whip" ? { transform: `translateX(${off}%)` }
    : tr === "whipL" ? { transform: `translateX(${-off}%)` }
    : tr === "up" ? { transform: `translateY(${off}%)` }
    : tr === "iris" && k < 1 ? { clipPath: `circle(${k * 1150}px at 50% 45%)` } : {};
  const prevStyle: React.CSSProperties = tr === "whip" ? { transform: `translateX(${off - 100}%)` } : tr === "whipL" ? { transform: `translateX(${100 - off}%)` } : tr === "up" ? { transform: `translateY(${off - 100}%)` } : {};
  // Bucle: los últimos cuadros se abren en iris hacia el primer cuadro del gancho.
  const loop = pr(t, DURATION - 0.27, DURATION - 0.03);
  return (
    <AbsoluteFill style={{ background: "#170d14", overflow: "hidden" }}>
      {Prev && <Layer style={prevStyle}><Prev t={t} /></Layer>}
      <Layer style={style}><C t={t} /></Layer>
      {tr === "flash" && k < 1 && <AbsoluteFill style={{ background: "#fff6dc", opacity: 1 - k }} />}
      {loop > 0 && <Layer style={{ clipPath: `circle(${loop * 1150}px at 50% 45%)` }}><S.Hook t={0} /></Layer>}
      {/* viñeta + grano: acabado cinematográfico */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 68% at 50% 45%, transparent 55%, rgba(20,6,36,.5) 100%)" }} />
      <Img src={staticFile("haiti/grain.png")} style={{ position: "absolute", width: 1300, height: 2311, left: -((f * 37) % 200), top: -((f * 61) % 380), opacity: 0.11, mixBlendMode: "overlay" }} />
      {loop < 0.4 && <Captions t={t} />}
      {audio && <Audio src={staticFile("haiti/mix.mp3")} />}
    </AbsoluteFill>
  );
};
