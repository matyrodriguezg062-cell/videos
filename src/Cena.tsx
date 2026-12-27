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

const FONT = "Poppins";
loadFont({ family: FONT, url: staticFile("fonts/poppins-latin-600-normal.woff2"), weight: "600" });
loadFont({ family: FONT, url: staticFile("fonts/poppins-latin-800-normal.woff2"), weight: "800" });

type Line = { id: string; at: number; dur: number; text: string };
type Shot = { id: string; img: string; start: number; frames: number; lines: Line[] };
const shots = timeline.shots as Shot[];
const get = (id: string) => shots.find((s) => s.id === id)!;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Camera per shot: [scale, x%, y%] from -> to. Origin is the frame centre.
type Cam = [number, number, number];
const CAM: Record<string, { from: Cam; to: Cam; flip?: boolean; still?: string }> = {
  s01: { from: [1.02, 0, 0], to: [1.1, -1, -1], still: "A" },
  s02: { from: [1.06, 0, 3], to: [1.1, 0, 4], flip: true },
  s03: { from: [1.02, 0, 0], to: [1.08, 0, 2] },
  s04: { from: [1.02, 0, 0], to: [1.08, -1, -1] },
  s05: { from: [1.04, 0, 0], to: [1.1, -1, 0] },
  s06: { from: [1.01, 0, 0], to: [1.07, 0, 0] },
  s07: { from: [1.03, 0, 0], to: [1.08, 0, 0] },
  s08: { from: [1.25, 3, 8], to: [1.32, 3, 10] },
  s09: { from: [1.02, 0, 0], to: [1.05, 1, 1] },
  s09c: { from: [1.01, 0, 0], to: [1.08, -1, 0] },
  s09b: { from: [1.32, 3, 10], to: [1.36, 3, 11] },
  s10: { from: [1.02, 0, 0], to: [1.09, 1, -1] },
  s11: { from: [1.02, 0, 0], to: [1.14, 0, -1], still: "H" },
  s12: { from: [1.02, 0, 0], to: [1.06, 0, 0] },
  s13: { from: [1.05, 1, 1], to: [1.09, 2, 2] },
  s13b: { from: [1.06, -1, 0], to: [1.12, -1, 0] },
  s14: { from: [1.12, 1, 0], to: [1.18, 1, 0] },
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const c = CAM[shot.id];
  const p = interpolate(f, [0, shot.frames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const [s, x, y] = c.from.map((a, i) => a + (c.to[i] - a) * p);
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x}%, ${y}%) scale(${s}) scaleX(${c.flip ? -1 : 1})` }}>
        {c.still ? (
          <Img src={staticFile(`shots/${c.still}.jpg`)} style={style} />
        ) : (
          <OffthreadVideo muted src={staticFile(`shots/${shot.id}.mp4`)} style={style} />
        )}
      </AbsoluteFill>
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
      return (
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: s.id === "s12" ? 1090 : 1370, // keep the card visible
            textAlign: "center",
            textWrap: "balance",
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 58,
            lineHeight: 1.25,
            color: "#fff",
            textShadow: "0 2px 4px rgba(0,0,0,.95), 0 0 12px rgba(0,0,0,.8), 0 0 30px rgba(0,0,0,.6)",
            WebkitTextStroke: "5px rgba(0,0,0,.6)",
            paintOrder: "stroke fill",
          }}
        >
          {text}
        </div>
      );
    }
  }
  return null;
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
  const b = interpolate(f, [36, 44], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const pulse = f > 48 ? 1 + 0.02 * Math.sin((f - 48) * 0.21) : 1;
  const shadow = "0 4px 22px rgba(0,20,50,.55), 0 0 4px rgba(0,20,50,.5)";
  return (
    <AbsoluteFill style={{ fontFamily: FONT, color: "#fff", textAlign: "center" }}>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(8,28,58,.5), rgba(8,28,58,.42) 45%, rgba(8,28,58,.62))", opacity: dim }} />
      <div style={{ position: "absolute", top: 560, width: "100%", fontWeight: 800, fontSize: 122, lineHeight: 1.08, letterSpacing: -3, textShadow: shadow }}>
        <div style={line(0)}>Empezá antes</div>
        <div style={line(1)}>de sentirte</div>
        <div style={line(2)}>listo.</div>
      </div>
      <div
        style={{
          position: "absolute", top: 1045, width: "100%", fontWeight: 600, fontSize: 60, textShadow: shadow,
          opacity: interpolate(f, [24, 32], [0, 1], clamp),
        }}
      >
        @matyux._
      </div>
      <div style={{ position: "absolute", top: 1200, width: "100%", display: "flex", justifyContent: "center" }}>
        <div
          style={{
            transform: `scale(${b * pulse})`, background: "#fff", color: "#0c0c0e", borderRadius: 999, padding: "36px 62px",
            fontWeight: 600, fontSize: 56, lineHeight: 1, boxShadow: "0 14px 40px rgba(0,15,40,.4)", whiteSpace: "nowrap",
          }}
        >
          Escribime DEMO por DM
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Cena: React.FC = () => {
  const walk = get("s15");
  const card = get("s16");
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
      <Sequence from={card.start} durationInFrames={card.frames}>
        <Placa />
      </Sequence>
      <Subtitles />
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
