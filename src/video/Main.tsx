import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import timeline from "../data/timeline.json";
import { Captions, Word } from "./ui";
import { clamp } from "./lib";
import { S1Postal, S2Gira, S3Rey, S4Dolares, S5Luz, S6Reuters, S7Nbc, S8Exodo, S9Giro, S10Final, SceneProps } from "./scenes";

type Seg = (typeof timeline.segments)[number];
type Trans = "none" | "fadeBlack" | "whip" | "whipUp" | "fade";

const OV = 8; // frames de solapamiento en transiciones

const SCENES: Record<string, { C: React.FC<SceneProps>; enter: Trans }> = {
  postal: { C: S1Postal, enter: "fadeBlack" },
  gira: { C: S2Gira, enter: "none" },
  rey: { C: S3Rey, enter: "whip" },
  dolares: { C: S4Dolares, enter: "whip" },
  luz: { C: S5Luz, enter: "none" },
  reuters: { C: S6Reuters, enter: "whipUp" },
  nbc: { C: S7Nbc, enter: "whip" },
  exodo: { C: S8Exodo, enter: "fade" },
  giro: { C: S9Giro, enter: "none" },
  final: { C: S10Final, enter: "whip" },
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w.%]/g, "");

const makeWf = (seg: Seg) => (w: string) => {
  const target = norm(w);
  const hit = seg.words.find((x) => norm(x.text).startsWith(target));
  if (!hit) throw new Error(`Palabra "${w}" no encontrada en ${seg.id}`);
  return Math.round((hit.startMs / 1000) * timeline.fps) - seg.startFrame;
};

const SceneWrap: React.FC<{ seg: Seg; next?: Seg }> = ({ seg, next }) => {
  const frame = useCurrentFrame(); // relativo al inicio de la Sequence
  const { C, enter } = SCENES[seg.id];
  const overlapIn = enter === "none" || enter === "fadeBlack" ? 0 : OV;
  const f = frame - overlapIn;
  const p = interpolate(frame, [0, OV], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  let style: React.CSSProperties = {};
  if (enter === "whip") style = { transform: `translateX(${(1 - p) * 1080}px)`, filter: p < 1 ? `blur(${(1 - p) * 24}px)` : undefined };
  if (enter === "whipUp") style = { transform: `translateY(${(1 - p) * 1920}px)`, filter: p < 1 ? `blur(${(1 - p) * 24}px)` : undefined };
  if (enter === "fade") style = { opacity: p };
  // salida: si la siguiente entra con whip, esta se desplaza un poco con desenfoque
  const nextEnter = next ? SCENES[next.id].enter : "none";
  const segEnd = seg.durationInFrames + overlapIn;
  if (nextEnter === "whip" || nextEnter === "whipUp") {
    const q = interpolate(frame, [segEnd - OV, segEnd], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
    if (q > 0) {
      const t = nextEnter === "whip" ? `translateX(${-q * 500}px)` : `translateY(${-q * 800}px)`;
      style = { ...style, transform: `${style.transform ?? ""} ${t}`, filter: `blur(${q * 20}px)` };
    }
  }
  const msAt = (lf: number) => ((seg.startFrame + lf) / timeline.fps) * 1000;
  return (
    <AbsoluteFill style={style}>
      <C f={f} dur={seg.durationInFrames} wf={makeWf(seg)} words={seg.words as Word[]} msAt={msAt} />
      {enter === "fadeBlack" && <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [0, 10], [1, 0], clamp) }} />}
    </AbsoluteFill>
  );
};

/* ---------- efectos de sonido sincronizados ---------- */
type Cue = { at: number; sfx: string; vol?: number };
const seg = (id: string) => timeline.segments.find((s) => s.id === id)!;
const at = (id: string, word?: string, off = 0) => {
  const s = seg(id);
  return s.startFrame + (word ? makeWf(s)(word) : 0) + off;
};

const buildCues = (): Cue[] => {
  const c: Cue[] = [
    { at: at("postal", undefined, 18), sfx: "horn", vol: 0.35 },
    { at: at("postal", "postal", -1), sfx: "shutter", vol: 0.9 },
    { at: at("gira", "gira", -2), sfx: "flip", vol: 0.8 },
    { at: at("gira", "gira", 2), sfx: "whoosh", vol: 0.6 },
    { at: at("rey", undefined, -8), sfx: "whoosh", vol: 0.55 },
    { at: at("rey", "rey"), sfx: "pop", vol: 0.6 },
    { at: at("dolares", undefined, -8), sfx: "whoosh", vol: 0.55 },
    { at: at("dolares", "13", -2), sfx: "coin", vol: 0.6 },
    { at: at("dolares", "cena", 6), sfx: "thud", vol: 0.8 },
    { at: at("luz", undefined, 6), sfx: "click", vol: 0.7 },
    { at: at("luz", "hasta", -6), sfx: "whoosh", vol: 0.4 },
    { at: at("luz", "colapsó") + 7 * 5 + 2, sfx: "powerdown", vol: 0.9 },
    { at: at("reuters", undefined, -8), sfx: "whoosh", vol: 0.55 },
    { at: at("reuters", "reuters", -4), sfx: "pop", vol: 0.6 },
    { at: at("nbc", undefined, -8), sfx: "whoosh", vol: 0.55 },
    { at: at("nbc", "comida", -2), sfx: "click", vol: 0.6 },
    { at: at("nbc", "cocinas", -8), sfx: "whoosh", vol: 0.5 },
    { at: at("exodo", undefined, 4), sfx: "whoosh", vol: 0.35 },
    { at: at("exodo", "estima", -6), sfx: "pop", vol: 0.55 },
    { at: at("exodo", "24", -2), sfx: "thud", vol: 0.7 },
    { at: at("giro", undefined, -36), sfx: "riser", vol: 0.55 },
    { at: at("giro", "apagón", -6), sfx: "whoosh", vol: 0.5 },
    { at: at("giro", "misma", -4), sfx: "thud", vol: 0.85 },
    { at: at("final", undefined, -8), sfx: "whoosh", vol: 0.55 },
    { at: at("final", "detrás", -4), sfx: "flip", vol: 0.8 },
  ];
  // ticks del contador de salario y de los rayos que se apagan
  for (let i = 0; i < 8; i++) c.push({ at: at("rey", "6.930", -4 + i * 3), sfx: "tick", vol: 0.35 });
  for (let i = 0; i < 8; i++) c.push({ at: at("luz", "colapsó") + i * 5, sfx: "tick", vol: 0.5 });
  for (let i = 0; i < 6; i++) c.push({ at: at("rey", "6.930", 2 + i * 3), sfx: "pop", vol: 0.15 });
  return c;
};
const CUES = buildCues();

export const CubaVideo: React.FC = () => {
  const segs = timeline.segments;
  const total = timeline.totalFrames;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {segs.map((s, i) => {
        const enter = SCENES[s.id].enter;
        const ov = enter === "none" || enter === "fadeBlack" ? 0 : OV;
        return (
          <Sequence key={s.id} from={s.startFrame - ov} durationInFrames={s.durationInFrames + ov} name={s.id}>
            <SceneWrap seg={s} next={segs[i + 1]} />
          </Sequence>
        );
      })}

      {/* narración */}
      {segs.map((s) => (
        <Sequence key={`vo-${s.id}`} from={s.startFrame + s.voOffsetFrames} name={`vo-${s.id}`}>
          <Html5Audio src={staticFile(s.audio)} volume={1} />
        </Sequence>
      ))}

      {/* música con "ducking" bajo la voz */}
      <Html5Audio
        src={staticFile("audio/music.mp3")}
        volume={(f) => {
          const ms = (f / timeline.fps) * 1000;
          const speaking = segs.some((s) => s.words.length && ms >= s.words[0].startMs - 150 && ms <= s.words[s.words.length - 1].endMs + 150);
          const base = speaking ? 0.2 : 0.42;
          return base * interpolate(f, [0, 12, total - 30, total], [0, 1, 1, 0], clamp);
        }}
      />

      {CUES.map((c, i) => (
        <Sequence key={`sfx-${i}`} from={Math.max(0, c.at)} durationInFrames={60} name={`sfx-${c.sfx}`}>
          <Html5Audio src={staticFile(`audio/sfx_${c.sfx}.wav`)} volume={() => c.vol ?? 0.6} />
        </Sequence>
      ))}

      <Captions segments={segs as { words: Word[] }[]} />
    </AbsoluteFill>
  );
};
