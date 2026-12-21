import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile } from "remotion";
import { Captions } from "./Captions";
import { FPS, SceneProvider, TL, sceneById } from "./lib";
import {
  SceneCierre,
  SceneDiferencia,
  SceneFrancia,
  SceneFuga,
  SceneGiro,
  SceneHook,
  SceneLeccion,
  SceneNoruega,
  SceneOcde,
  SceneRecaudacion,
  SceneReemplazo,
  Wipe,
} from "./scenes";

const SCENES: Record<string, React.FC> = {
  hook: SceneHook,
  francia: SceneFrancia,
  recaudacion: SceneRecaudacion,
  fuga: SceneFuga,
  reemplazo: SceneReemplazo,
  noruega: SceneNoruega,
  ocde: SceneOcde,
  giro: SceneGiro,
  diferencia: SceneDiferencia,
  leccion: SceneLeccion,
  cierre: SceneCierre,
};

const WIPE_COLORS = ["#ffc93c", "#ef3b4f", "#2f7de1", "#2fb37a", "#7b4bd6", "#ff8a3d", "#16a3a3", "#e84393", "#ffc93c", "#2f7de1"];

export const TOTAL_FRAMES = Math.ceil(TL.total * FPS) + 6;

// ---------- efectos de sonido sincronizados con palabras ----------
const word = (id: string, i: number) => sceneById(id).words[i].start;
type Cue = { at: number; file: string; vol: number };
const CUES: Cue[] = [
  { at: 0.1, file: "coin", vol: 0.35 },
  { at: word("hook", 11) - 0.05, file: "stamp", vol: 0.9 },
  { at: word("hook", 11), file: "coin", vol: 0.4 },
  { at: word("francia", 0), file: "pop", vol: 0.5 },
  { at: word("francia", 4), file: "pop", vol: 0.5 },
  { at: word("francia", 11), file: "ding", vol: 0.35 },
  { at: word("recaudacion", 2), file: "coin", vol: 0.3 },
  { at: word("recaudacion", 5), file: "pop", vol: 0.6 },
  ...Array.from({ length: 7 }, (_, k) => ({ at: word("recaudacion", 7) + k * 0.1, file: "tick", vol: 0.45 })),
  { at: word("recaudacion", 13), file: "stamp", vol: 0.7 },
  { at: word("recaudacion", 13) + 0.15, file: "sad", vol: 0.45 },
  { at: word("fuga", 7), file: "steps", vol: 0.4 },
  { at: word("fuga", 9), file: "pop", vol: 0.5 },
  { at: word("fuga", 15), file: "ding", vol: 0.3 },
  { at: word("fuga", 16), file: "ding", vol: 0.3 },
  { at: word("fuga", 18), file: "ding", vol: 0.3 },
  { at: word("reemplazo", 1), file: "pop", vol: 0.5 },
  { at: word("reemplazo", 3), file: "whoosh", vol: 0.45 },
  { at: word("reemplazo", 10), file: "ding", vol: 0.4 },
  { at: word("noruega", 0), file: "pop", vol: 0.5 },
  { at: word("noruega", 1), file: "riser", vol: 0.4 },
  { at: word("noruega", 8), file: "steps", vol: 0.45 },
  ...Array.from({ length: 6 }, (_, k) => ({ at: word("noruega", 12) + k * 0.11, file: "tick", vol: 0.45 })),
  { at: word("noruega", 21), file: "whoosh", vol: 0.45 },
  { at: word("noruega", 25), file: "pop", vol: 0.5 },
  ...Array.from({ length: 12 }, (_, k) => ({ at: word("ocde", 2) + k * 0.066, file: "tick", vol: 0.4 })),
  ...Array.from({ length: 4 }, (_, k) => ({ at: word("ocde", 9) + 0.1 + k * 0.3, file: "boing", vol: 0.3 })),
  { at: word("ocde", 12), file: "pop", vol: 0.5 },
  { at: word("giro", 0) - 0.8, file: "riser", vol: 0.35 },
  { at: word("giro", 8), file: "boing", vol: 0.6 },
  { at: word("giro", 8) + 0.05, file: "stamp", vol: 0.4 },
  { at: word("diferencia", 3), file: "pop", vol: 0.55 },
  { at: word("diferencia", 5), file: "pop", vol: 0.55 },
  { at: word("diferencia", 11), file: "pop", vol: 0.55 },
  { at: word("diferencia", 11) + 0.3, file: "ding", vol: 0.3 },
  { at: word("leccion", 8), file: "coin", vol: 0.45 },
  { at: word("leccion", 13), file: "steps", vol: 0.5 },
  { at: word("leccion", 17), file: "whoosh", vol: 0.5 },
  { at: word("cierre", 3), file: "ding", vol: 0.4 },
];

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const fonts = [
      new FontFace("Nunito", `url(${staticFile("fonts/Nunito-Black.woff2")})`, { weight: "900" }),
      new FontFace("Fredoka", `url(${staticFile("fonts/Fredoka-Bold.woff2")})`, { weight: "700" }),
    ];
    Promise.all(fonts.map((f) => f.load()))
      .then((loaded) => {
        loaded.forEach((f) => document.fonts.add(f));
        continueRender(handle);
      })
      .catch(() => continueRender(handle));
  }, [handle]);
};

export const Main: React.FC = () => {
  useFonts();
  const scenes = TL.scenes;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1726" }}>
      {scenes.map((sc, i) => {
        const from = i === 0 ? 0 : Math.round(sc.start * FPS);
        const next = i < scenes.length - 1 ? Math.round(scenes[i + 1].start * FPS) : TOTAL_FRAMES;
        const Comp = SCENES[sc.id];
        // la primera escena absorbe el silencio inicial
        const data = i === 0 ? { ...sc, start: 0, duration: sc.duration + sc.start } : sc;
        return (
          <Sequence key={sc.id} from={from} durationInFrames={next - from} name={sc.id}>
            <SceneProvider scene={data}>
              <Comp />
            </SceneProvider>
          </Sequence>
        );
      })}
      {scenes.slice(1).map((sc, i) => (
        <Sequence key={`w${sc.id}`} from={Math.round(sc.start * FPS) - 7} durationInFrames={15} name={`wipe-${sc.id}`}>
          <Wipe color={WIPE_COLORS[i % WIPE_COLORS.length]} />
        </Sequence>
      ))}
      <Captions />
      {/* audio */}
      <Audio src={staticFile("audio/narracion.wav")} />
      <Audio src={staticFile("audio/musica.wav")} volume={0.17} />
      {scenes.slice(1).map((sc) => (
        <Sequence key={`ws${sc.id}`} from={Math.max(0, Math.round(sc.start * FPS) - 8)} durationInFrames={30}>
          <Audio src={staticFile("audio/sfx_whoosh.wav")} volume={0.28} />
        </Sequence>
      ))}
      {CUES.map((c, i) => (
        <Sequence key={`c${i}`} from={Math.max(0, Math.round(c.at * FPS))} durationInFrames={75}>
          <Audio src={staticFile(`audio/sfx_${c.file}.wav`)} volume={c.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
