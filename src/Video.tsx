import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { clamp, cue, DURATION, FPS, INK, rnd } from "./lib/anim";
import { Deporta, Exilio, Guerra, Hook, Mapa } from "./scenes/acto1";
import { Costo, Cta, Excepcion, Maras, Pacto, Plan, Resultado } from "./scenes/acto2";

export const FRAMES = Math.round(DURATION * FPS);

type Trans = "whip" | "smoke" | "ink" | "flash" | "cut";
const SHOTS: { id: string; C: React.FC<{ t: number; end: number }>; tr: Trans }[] = [
  { id: "hook", C: Hook, tr: "cut" },
  { id: "origen", C: Mapa, tr: "whip" },
  { id: "guerra", C: Guerra, tr: "smoke" },
  { id: "exilio", C: Exilio, tr: "ink" },
  { id: "deporta", C: Deporta, tr: "whip" },
  { id: "maras", C: Maras, tr: "ink" },
  { id: "plan", C: Plan, tr: "flash" },
  { id: "pacto", C: Pacto, tr: "ink" },
  { id: "excepcion", C: Excepcion, tr: "flash" },
  { id: "resultado", C: Resultado, tr: "smoke" },
  { id: "costo", C: Costo, tr: "ink" },
  { id: "cta", C: Cta, tr: "whip" },
];
const START = SHOTS.map((s, i) => (i ? cue(s.id) - 0.09 : 0));

const Overlay: React.FC<{ t: number; at: number; tr: Trans }> = ({ t, at, tr }) => {
  const k = (t - at) / (tr === "ink" ? 0.15 : 0.2); // -1..1 alrededor del corte
  if (k < -1 || k > 1.3) return null;
  if (tr === "flash") return <AbsoluteFill style={{ background: "#fff", opacity: k < 0 ? clamp(1 + k * 2) : clamp(1 - k) }} />;
  if (tr === "ink") {
    const x = k * 1900;
    return (
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${x} 0)`}>
          <path d="M-560 -60L-300 -60L200 1980H-1000Z" fill="#ffd21f" stroke={INK} strokeWidth={16} />
          <path d="M-420 -60Q-300 420 -430 900T-300 1980H1300Q1420 1500 1290 1000T1480 -60Z" fill="#d4142f" stroke={INK} strokeWidth={18} />
          <path d="M-250 -60Q-130 420 -260 900T-130 1980H1130Q1250 1500 1120 1000T1310 -60Z" fill={INK} />
        </g>
      </svg>
    );
  }
  if (tr === "smoke") {
    const s = k < 0 ? 1 + k : 1 - k / 1.3;
    return (
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g opacity={Math.max(0, Math.min(1, s * 2.2 - 0.5))}>{[16, 0].map((o) => Array.from({ length: 40 }, (_, i) => {
          const r = 260 * Math.min(1, s * 1.5 - rnd(i) * 0.4);
          if (r < 110) return null;
          const x = (i % 5) * 260 + (Math.floor(i / 5) % 2) * 120 - 60 + k * 160 * (rnd(i) - 0.2);
          const y = Math.floor(i / 5) * 270 + 20 - k * 120;
          return <g key={`${o}${i}`}><circle cx={x} cy={y} r={r + o} fill={o ? INK : "#554c68"} />{o ? null : <circle cx={x - r * 0.16} cy={y - r * 0.2} r={r * 0.66} fill="#7a7092" opacity={0.4} />}</g>;
        }))}</g>
      </svg>
    );
  }
  return null;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const end = FRAMES / FPS;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {SHOTS.map(({ id, C, tr }, i) => {
        const a = START[i];
        const b = START[i + 1] ?? end + 1;
        const wi = tr === "whip" ? 0.13 : 0;
        const wo = SHOTS[i + 1]?.tr === "whip" ? 0.13 : 0;
        if (t < a - wi || t >= b + wo) return null;
        const ki = wi ? clamp((a + wi - t) / (2 * wi)) : 0;
        const ko = wo ? clamp((t - (b - wo)) / (2 * wo)) : 0;
        const x = -ko * ko * (3 - 2 * ko) * 1080;
        const xi = ki ? (1 - (1 - ki) * (1 - ki) * (3 - 2 * (1 - ki))) * 1080 : 0;
        const blur = ki || ko ? Math.sin(Math.PI * (ki || ko)) * 26 : 0;
        return (
          <AbsoluteFill key={id} style={{ transform: `translateX(${ki ? xi : x}px)`, filter: blur > 1 ? `blur(${blur * 0.45}px)` : undefined }}>
            <C t={t} end={end} />
          </AbsoluteFill>
        );
      })}
      {SHOTS.map((s, i) => (i ? <Overlay key={s.id} t={t} at={START[i]} tr={s.tr} /> : null))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 68% at 50% 48%, rgba(0,0,0,0) 55%, rgba(12,4,28,.62) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.32, overflow: "hidden" }}>
        <Img src={staticFile("grain.png")} style={{ position: "absolute", width: 1536, height: 2304, maxWidth: "none", left: -rnd(Math.floor(frame / 2)) * 400, top: -rnd(Math.floor(frame / 2) + 50) * 360 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(18,8,36,0) 68%, rgba(18,8,36,.55) 78%, rgba(18,8,36,.5) 100%)" }} />
      <Captions t={t} />
      <Audio src={staticFile("audio/mezcla.wav")} />
    </AbsoluteFill>
  );
};
