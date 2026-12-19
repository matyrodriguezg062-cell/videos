import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { Grain } from "./art/env";
import { FPS, H, SceneId, TOTAL_FRAMES, W, sceneLength, sceneStart, tween } from "./lib";
import { Exodo, Hook, Petroleo } from "./scenes/ScenesA";
import { Desplome, Inflacion, Modelo, Sanciones } from "./scenes/ScenesB";
import { Final, Luis, Retorno, Talento } from "./scenes/ScenesC";

const SCENES: [SceneId, React.FC][] = [
  ["hook", Hook],
  ["exodo", Exodo],
  ["petroleo", Petroleo],
  ["modelo", Modelo],
  ["desplome", Desplome],
  ["inflacion", Inflacion],
  ["sanciones", Sanciones],
  ["luis", Luis],
  ["talento", Talento],
  ["retorno", Retorno],
  ["final", Final],
];

const OVERLAP = 8;

/** Each scene enters with a quick zoom-through + fade so cuts feel like camera moves. */
const Enter: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : tween(f, 0, OVERLAP, 0, 1);
  const sc = first ? 1 : tween(f, 0, OVERLAP + 4, 1.12, 1);
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${sc})` }}>{children}</AbsoluteFill>;
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#111" }}>
    {SCENES.map(([id, Comp], i) => (
      <Sequence key={id} from={sceneStart(id)} durationInFrames={sceneLength(id) + OVERLAP} name={id}>
        <Enter first={i === 0}>
          <Comp />
        </Enter>
      </Sequence>
    ))}
    <Grain />
    <Captions />
    <Audio src={staticFile("audio/mix.wav")} />
  </AbsoluteFill>
);

export const MyComposition = () => (
  <Composition id="Venezuela" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
