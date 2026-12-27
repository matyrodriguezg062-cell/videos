import React from "react";
import { loadFont } from "@remotion/fonts";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import timeline from "./timeline.json";

const FONT = "Barlow Condensed";
loadFont({ family: FONT, url: staticFile("fonts/barlow-condensed-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: FONT, url: staticFile("fonts/barlow-condensed-latin-800-normal.woff2"), weight: "800" });

type Line = { id: string; at: number; dur: number; text: string };
type Shot = { id: string; img: string; start: number; frames: number; lines: Line[] };
const shots = timeline.shots as Shot[];
const get = (id: string) => shots.find((s) => s.id === id)!;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Camera per shot: [scale, x%, y%] from -> to. Origin is the frame centre.
type Cam = [number, number, number];
const CAM: Record<string, { from: Cam; to: Cam; flip?: boolean; still?: string }> = {
  s01: { from: [1.0, 0, 0], to: [1.13, 0, -1], still: "A" },
  s02: { from: [1.12, -3, 6], to: [1.17, -3, 7], flip: true },
  s03: { from: [1.03, 0, 1], to: [1.13, 0, 4] },
  s04: { from: [1.95, -44, -26], to: [2.15, -52, -32], still: "A" },
  s05: { from: [1.06, 0, 0], to: [1.12, -1, 0] },
  s06: { from: [1.02, 0, 0], to: [1.08, 0, 1] },
  s07: { from: [1.34, -5, 11], to: [1.38, -5, 12] },
  s08: { from: [1.2, 2, 6], to: [1.25, 2, 8] },
  s09: { from: [1.02, 0, 0], to: [1.15, 4, 5] },
  s09b: { from: [1.32, 2, 9], to: [1.36, 2, 10] },
  s10: { from: [1.02, 0, 0], to: [1.09, 2, -2] },
  s11: { from: [1.0, 0, 0], to: [1.16, 0, 0], still: "H" },
  s12: { from: [1.03, 0, 0], to: [1.08, 0, 1] },
  s13: { from: [1.3, 8, 11], to: [1.38, 9, 13] },
  s14: { from: [1.1, 0, 0], to: [1.16, 0, 0] },
};

const COLORS: Record<string, string> = { mozo: "#d9d2c4", vos: "#ffd27a", jov: "#a9d3ff", off: "#ffffff" };

const Scan: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "repeating-linear-gradient(0deg, rgba(0,0,0,.13) 0 2px, transparent 2px 5px)",
      mixBlendMode: "multiply",
    }}
  />
);

const Flicker: React.FC = () => {
  const f = useCurrentFrame();
  const o = 0.07 + 0.035 * Math.sin(f * 0.61) + 0.025 * Math.sin(f * 1.43 + 1) + 0.02 * Math.sin(f * 0.23);
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(circle at 52% 60%, rgba(255,170,80,${o}), transparent 62%)`, mixBlendMode: "screen" }}
    />
  );
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const c = CAM[shot.id];
  const p = interpolate(f, [0, shot.frames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const [s, x, y] = c.from.map((a, i) => a + (c.to[i] - a) * p);
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden", filter: "brightness(1.16)" }}>
      <AbsoluteFill style={{ transform: `translate(${x}%, ${y}%) scale(${s}) scaleX(${c.flip ? -1 : 1})` }}>
        {c.still ? (
          <Img src={staticFile(`shots/${c.still}.jpg`)} style={style} />
        ) : (
          <OffthreadVideo muted src={staticFile(`shots/${shot.id}.mp4`)} style={style} />
        )}
      </AbsoluteFill>
      <Flicker />
    </AbsoluteFill>
  );
};

// Voice-over is long, so it is broken into short on-screen chunks.
const CHUNKS: Record<string, [string, number][]> = {
  "09_off_a": [
    ["Si vos también estás por empezar,", 0.5],
    ["arrancá con una web que venda.", 1],
  ],
  "09_off_b": [["Escribime DEMO.", 1]],
};

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / timeline.fps;
  for (const s of shots) {
    for (const l of s.lines) {
      const a = s.start / timeline.fps + l.at;
      if (t < a - 0.04 || t > a + l.dur + 0.22) continue;
      const u = (t - a) / l.dur;
      const parts = CHUNKS[l.id] ?? [[l.text, 1]];
      const text = (parts.find(([, end]) => u < end) ?? parts[parts.length - 1])[0];
      const color = COLORS[l.id.split("_")[1]];
      return (
        <div
          style={{
            position: "absolute",
            left: 50,
            right: 50,
            top: s.id === "s12" ? 1165 : 1370, // keep the card visible
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 72,
            lineHeight: 1.08,
            color,
            WebkitTextStroke: "10px #0b0605",
            paintOrder: "stroke fill",
            textShadow: "0 5px 0 rgba(0,0,0,.55)",
          }}
        >
          {text.split(/(DEMO)/).map((w, i) =>
            w === "DEMO" ? <span key={i} style={{ color: "#6fe04a", fontWeight: 800 }}>{w}</span> : w,
          )}
        </div>
      );
    }
  }
  return null;
};

// The HUD of the original character render comes back when "the game" starts.
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [6, 16], [0, 1], clamp);
  const life = interpolate(f, [16, 150], [12, 100], { ...clamp, easing: Easing.out(Easing.quad) });
  const col = life < 35 ? "#e0402c" : life < 65 ? "#e6b32c" : "#45c22a";
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", left: 70, top: 250, width: 420, height: 48, background: "#0d0d0d", padding: 9 }}>
        <div style={{ width: `${life}%`, height: "100%", background: `linear-gradient(${col}, ${col}cc)` }} />
      </div>
      <svg width={210} height={210} viewBox="0 0 210 210" style={{ position: "absolute", right: 70, top: 215 }}>
        <defs>
          <clipPath id="m"><circle cx={105} cy={105} r={96} /></clipPath>
        </defs>
        <circle cx={105} cy={105} r={103} fill="#0d0d0d" />
        <g clipPath="url(#m)">
          <rect width={210} height={210} fill="#3b4030" />
          <g transform={`translate(0 ${(f * 0.9) % 120})`}>
            {[-240, -120, 0, 120].map((y) => (
              <g key={y}>
                <rect x={8} y={y + 14} width={66} height={78} fill="#54573f" />
                <rect x={136} y={y + 14} width={66} height={78} fill="#4b5a35" />
                <rect x={0} y={y + 98} width={210} height={16} fill="#a2937f" />
              </g>
            ))}
          </g>
          <rect x={90} width={30} height={210} fill="#a2937f" />
        </g>
        <path d="M105 86 L118 122 L105 113 L92 122 Z" fill="#fff" stroke="#111" strokeWidth={4} />
      </svg>
    </AbsoluteFill>
  );
};

const Placa: React.FC = () => {
  const f = useCurrentFrame();
  const dim = interpolate(f, [0, 10], [0, 1], clamp);
  const line = (i: number) => {
    const d = 3 + i * 6;
    return {
      opacity: interpolate(f, [d, d + 3], [0, 1], clamp),
      transform: `scale(${interpolate(f, [d, d + 7], [1.35, 1], { ...clamp, easing: Easing.out(Easing.cubic) })})`,
    };
  };
  const b = interpolate(f, [48, 56], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const pulse = f > 60 ? 1 + 0.025 * Math.sin((f - 60) * 0.21) : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(20,6,4,.62), rgba(20,6,4,.5) 45%, rgba(20,6,4,.78))", opacity: dim }} />
      <div
        style={{
          position: "absolute", top: 560, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 800,
          fontSize: 168, lineHeight: 0.98, color: "#ffd27a", WebkitTextStroke: "14px #120705", paintOrder: "stroke fill",
        }}
      >
        <div style={line(0)}>Empezá antes</div>
        <div style={line(1)}>de sentirte</div>
        <div style={{ ...line(2), color: "#fff" }}>listo.</div>
      </div>
      <div
        style={{
          position: "absolute", top: 1145, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 76,
          color: "#fff", opacity: interpolate(f, [30, 38], [0, 1], clamp), WebkitTextStroke: "8px #120705", paintOrder: "stroke fill",
        }}
      >
        @matyux._
      </div>
      <div style={{ position: "absolute", top: 1285, width: "100%", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            transform: `scale(${b * pulse})`, background: "linear-gradient(#57d236, #2f9a1b)", border: "9px solid #0d0d0d",
            color: "#0b1606", padding: "26px 52px 30px", fontFamily: FONT, fontWeight: 800, fontSize: 80, lineHeight: 1,
            boxShadow: "0 12px 0 rgba(0,0,0,.45)", whiteSpace: "nowrap",
          }}
        >
          Escribime DEMO por DM
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Cena: React.FC = () => {
  const f = useCurrentFrame();
  const walk = get("s15");
  const card = get("s16");
  const flash = interpolate(f, [walk.start - 6, walk.start, walk.start + 12], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {shots.filter((s) => CAM[s.id]).map((s) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames}>
          <ShotView shot={s} />
        </Sequence>
      ))}
      <Sequence from={walk.start} durationInFrames={walk.frames + card.frames}>
        <OffthreadVideo muted src={staticFile("shots/s15.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
      <Sequence from={walk.start} durationInFrames={walk.frames}>
        <Hud />
      </Sequence>
      <Sequence from={card.start} durationInFrames={card.frames}>
        <Placa />
      </Sequence>
      <AbsoluteFill style={{ background: "#ffb25e", opacity: flash }} />
      <Scan />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 58%, rgba(0,0,0,.42))" }} />
      <Subtitles />
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
