import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { at, DURATION, inn, m, out, range } from "./util";
import * as S from "./shots";
import { Captions } from "./Captions";

type Tr = "cut" | "whip" | "whipL" | "up" | "zoom" | "flash" | "fade";
/** Montaje: cada plano arranca en la palabra que ilustra. */
export const SHOTS: { from: number; C: S.ShotFC; tr: Tr }[] = [
  { from: 0, C: S.Hook, tr: "cut" },
  { from: at("corre") - 0.12, C: S.City, tr: "whip" },
  { from: at("corre", 2) - 0.1, C: S.Payday, tr: "zoom" },
  { from: at("corre", 4) - 0.06, C: S.Run, tr: "whip" },
  { from: at("precios") - 0.08, C: S.Prices, tr: "whip" },
  { from: at("leche") - 0.05, C: S.Grab, tr: "zoom" },
  { from: at("leche", 3) + 0.02, C: S.Checkout, tr: "whipL" },
  { from: at("robo") - 0.08, C: S.Thief, tr: "whip" },
  { from: at("robo", 7) - 0.12, C: S.OldPrice, tr: "zoom" },
  { from: at("banco") - 0.12, C: S.Rewind, tr: "flash" },
  { from: at("banco", 4) - 0.05, C: S.Bank, tr: "zoom" },
  { from: at("dolar") - 0.08, C: S.Dollar, tr: "up" },
  { from: at("julio") - 0.12, C: S.July, tr: "up" },
  { from: at("hambre") - 0.2, C: S.Hunger, tr: "fade" },
  { from: at("hambre", 8) - 0.25, C: S.Looting, tr: "cut" },
  { from: at("sitio") - 0.05, C: S.Siege, tr: "flash" },
  { from: at("sitio", 3) - 0.35, C: S.Candles, tr: "fade" },
  { from: at("alfonsin") - 0.2, C: S.President, tr: "fade" },
  { from: at("alfonsin", 3) - 0.08, C: S.Balcony, tr: "flash" },
  { from: at("alfonsin", 9) - 0.1, C: S.Exhausted, tr: "fade" },
  { from: at("entrega") - 0.06, C: S.Handover, tr: "whip" },
  { from: at("x50") - 0.1, C: S.Fifty, tr: "zoom" },
  { from: at("cta") - 0.12, C: S.Cta, tr: "whip" },
];
const D: Record<Tr, number> = { cut: 0, whip: 0.24, whipL: 0.24, up: 0.26, zoom: 0.2, flash: 0.22, fade: 0.3 };

const Layer: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const { C, tr, from } = SHOTS[i], next = SHOTS[i + 1];
  let tf = "", blur = 0, op = 1, z = 1;
  const p = m(t, from, from + D[tr], 0, 1, out);
  if (D[tr] && p < 1) {
    if (tr === "whip") { tf = `translateX(${(1 - p) * 100}%)`; blur = (1 - p) * 14; }
    if (tr === "whipL") { tf = `translateX(${(p - 1) * 100}%)`; blur = (1 - p) * 14; }
    if (tr === "up") { tf = `translateY(${(p - 1) * 100}%)`; blur = (1 - p) * 12; }
    if (tr === "zoom") { z = 1 + (1 - p) * 0.5; op = m(t, from, from + 0.1, 0, 1); blur = (1 - p) * 8; }
    if (tr === "fade") op = p;
  }
  if (next && t > next.from) {
    const q = m(t, next.from, next.from + D[next.tr], 0, 1, out);
    if (next.tr === "whip") tf = `translateX(${-q * 100}%)`;
    if (next.tr === "whipL") tf = `translateX(${q * 100}%)`;
    if (next.tr === "up") tf = `translateY(${q * 100}%)`;
    if (next.tr === "zoom") z = 1 + q * 0.4;
    if (["whip", "whipL", "up", "zoom"].includes(next.tr)) blur = q * 10;
  }
  return (
    <AbsoluteFill style={{ transform: `${tf} scale(${z})`, opacity: op, filter: blur > 0.4 ? `blur(${blur}px)` : undefined, overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}><C t={t} /></svg>
      {tr === "flash" && t < from + 0.25 && <AbsoluteFill style={{ background: "#fff", opacity: m(t, from, from + 0.25, 0.9, 0, inn) }} />}
    </AbsoluteFill>
  );
};

export const Hiperinflacion: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill style={{ background: "#120a1a" }}>
      <style>{`@font-face{font-family:'Baloo 2';font-weight:800;src:url(${staticFile("fonts/baloo-2-latin-800-normal.woff2")}) format('woff2');font-display:block}`}</style>
      {SHOTS.map((s, i) => { const n = SHOTS[i + 1], end = n ? n.from + D[n.tr] : DURATION + 1; return t >= s.from && t < Math.max(end, n ? n.from + 0.001 : end) ? <Layer key={i} t={t} i={i} /> : null; })}
      {/* viñeta, luz y textura */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 44%, transparent 55%, rgba(18,6,28,.62) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(160deg, rgba(255,214,140,.22), transparent 45%, rgba(60,20,120,.25))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ overflow: "hidden", opacity: 0.2 }}><div style={{ position: "absolute", left: -256, top: -256, width: 1536, height: 2560, transform: `translate(${((f >> 1) * 97) % 256}px,${((f >> 1) * 61) % 256}px)` }}>{range(15).map((i) => <Img key={i} src={staticFile("grain.png")} style={{ position: "absolute", left: (i % 3) * 512, top: Math.floor(i / 3) * 512 }} />)}</div></AbsoluteFill>
      <Captions t={t} />
      {audio && <Audio src={staticFile("audio/mix.m4a")} />}
    </AbsoluteFill>
  );
};
