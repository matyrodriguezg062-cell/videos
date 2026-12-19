import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CAPTIONS, SceneId, VO_DELAY } from "../lib/timeline";
import { FPS, INK, W, H, pop, wave } from "../lib/anim";

export type CamKey = { f: number; s: number; x: number; y: number; r?: number };

/** Cámara virtual: interpola zoom/encuadre entre keyframes con easing y leve movimiento "en mano". */
export const Camera: React.FC<{ keys: CamKey[]; children: React.ReactNode; shake?: number }> = ({ keys, children, shake = 0 }) => {
  const f = useCurrentFrame();
  const fs = keys.map((k) => k.f);
  const opt = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) } as const;
  const pick = (sel: (k: CamKey) => number) => (keys.length === 1 ? sel(keys[0]) : interpolate(f, fs, keys.map(sel), opt));
  const s = pick((k) => k.s);
  const x = pick((k) => k.x) + wave(f, 140, 4) + (shake ? Math.sin(f * 2.7) * shake : 0);
  const y = pick((k) => k.y) + wave(f, 170, 3, 1) + (shake ? Math.cos(f * 3.1) * shake : 0);
  const r = pick((k) => k.r ?? 0) + wave(f, 200, 0.25);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${W / 2}px, ${H / 2}px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)` }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Lienzo SVG a pantalla completa. */
export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

const FONT = "Nunito";
export const FontFace: React.FC = () => (
  <style>{`@font-face { font-family: '${FONT}'; src: url('${staticFile("fonts/Nunito.ttf")}') format('truetype'); font-weight: 200 1000; }`}</style>
);

/** Subtítulos estilo shorts: blancos, contorno negro, palabra activa con pop y claves en amarillo. */
export const Subtitles: React.FC<{ id: SceneId }> = ({ id }) => {
  const f = useCurrentFrame();
  const ms = ((f - VO_DELAY) / FPS) * 1000;
  const pages = CAPTIONS[id];
  const page = pages.find((p, i) => ms >= p.startMs - 60 && ms < (pages[i + 1]?.startMs ?? p.endMs + 500) - 60);
  if (!page) return null;
  const pageStart = VO_DELAY + (page.startMs / 1000) * FPS;
  const enter = pop(f, pageStart - 2, 12, 0.5);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1395, pointerEvents: "none" }}>
      <div style={{
        width: 940, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.08,
        color: "#fff", transform: `scale(${0.85 + 0.15 * enter})`, display: "-webkit-box", WebkitLineClamp: 2,
        WebkitBoxOrient: "vertical", overflow: "hidden", textWrap: "balance", letterSpacing: -0.5,
      }}>
        {page.words.map((w, i) => {
          const active = ms >= w.startMs - 40 && ms < w.endMs + 80;
          const done = ms >= w.startMs - 40;
          const color = w.key ? "#ffd23f" : "#ffffff";
          return (
            <span key={i} style={{
              display: "inline-block", margin: "0 22px", color,
              WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill",
              textShadow: "0 8px 0 rgba(0,0,0,0.35)",
              transform: `scale(${active ? 1.12 : 1}) translateY(${active ? -4 : 0}px)`,
              opacity: done ? 1 : 0.9,
            }}>{w.text}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Etiqueta de contexto (lugar / fecha) en la parte superior. */
export const Chip: React.FC<{ at: number; text: string; icon?: string; color?: string; until?: number }> = ({ at, text, icon = "📍", color = "#ffd23f", until = 9999 }) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 13, 0.6);
  const out = interpolate(f, [until, until + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (f < at) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 200, pointerEvents: "none" }}>
      <div style={{
        fontFamily: FONT, fontWeight: 900, fontSize: 44, color: INK, background: color, padding: "14px 30px",
        borderRadius: 999, border: `6px solid ${INK}`, boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
        transform: `translateY(${(1 - p) * -60}px) scale(${0.7 + 0.3 * p})`, opacity: Math.min(p, out) , whiteSpace: "nowrap",
      }}>
        <span style={{ marginRight: 12 }}>{icon}</span>{text}
      </div>
    </AbsoluteFill>
  );
};

/** Viñeta y grano sutil para look cinematográfico. */
export const Grade: React.FC<{ tint?: string; vignette?: number }> = ({ tint, vignette = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {tint ? <AbsoluteFill style={{ background: tint, mixBlendMode: "soft-light" }} /> : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)` }} />
      <AbsoluteFill style={{
        opacity: 0.06, mixBlendMode: "overlay",
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        backgroundPosition: `${(f * 37) % 160}px ${(f * 53) % 160}px`,
      }} />
    </AbsoluteFill>
  );
};

/** Destello blanco breve (impactos). */
export const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({ at, dur = 8, color = "#fff", max = 0.8 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + dur], [0, max, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} /> : null;
};

/** Líneas de impacto radiales tipo cómic. */
export const Burst: React.FC<{ x: number; y: number; at: number; f: number; color?: string; r0?: number; r1?: number }> = ({ x, y, at, f, color = "#ffd23f", r0 = 140, r1 = 300 }) => {
  const t = (f - at) / 10;
  if (t < 0 || t > 1.4) return null;
  const o = 1 - Math.min(1, t / 1.4);
  return (
    <g opacity={o}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const a0 = r0 + t * 60, a1 = r1 + t * 90;
        return <line key={i} x1={x + Math.cos(a) * a0} y1={y + Math.sin(a) * a0} x2={x + Math.cos(a) * a1} y2={y + Math.sin(a) * a1}
          stroke={color} strokeWidth={14} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Texto grande ilustrado (dentro del SVG). */
export const BigText: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; p?: number; rot?: number }> = ({
  x, y, text, size = 120, color = "#ffd23f", p = 1, rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`}>
    <text x={0} y={0} fontSize={size} fontWeight={1000} textAnchor="middle" fill={color} stroke={INK} strokeWidth={size * 0.14}
      paintOrder="stroke" strokeLinejoin="round" fontFamily={FONT} style={{ filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.35))" }}>
      {text}
    </text>
  </g>
);
