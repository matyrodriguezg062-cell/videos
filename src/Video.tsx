import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./components/Captions";
import { Grain, Vignette } from "./components/fx";
import { clamp } from "./lib/anim";
import { FPS, OVERLAP, TOTAL_FRAMES, sceneFrames, timeline, wordFrame } from "./lib/timeline";
import { SCENES } from "./scenes";
import { SFX } from "./sfx";

/** Zoom-blur push transition in/out around each scene */
const SceneShell: React.FC<{ duration: number; children: React.ReactNode; first?: boolean; last?: boolean }> = ({ duration, children, first, last }) => {
  const f = useCurrentFrame() - OVERLAP;
  const inP = first ? 1 : interpolate(f, [-OVERLAP, OVERLAP * 0.6], [0, 1], clamp);
  const outP = last ? 0 : interpolate(f, [duration - OVERLAP * 0.4, duration + OVERLAP], [0, 1], clamp);
  const scale = 1 + (1 - inP) * 0.18 - outP * 0.06;
  const blur = (1 - inP) * 14 + outP * 10;
  const opacity = Math.min(inP * 1.2, 1 - outP);
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity }}>{children}</AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#0d0b14" }}>
      {timeline.scenes.map((s, i) => {
        const { from, duration } = sceneFrames(s.id);
        const Comp = SCENES[s.id];
        const first = i === 0;
        const last = i === timeline.scenes.length - 1;
        const tail = last ? TOTAL_FRAMES - from - duration : 0;
        return (
          <Sequence key={s.id} name={s.id} from={from - OVERLAP} durationInFrames={duration + OVERLAP * 2 + tail} premountFor={30}>
            <SceneShell duration={duration + tail} first={first} last={last}>
              <Comp />
            </SceneShell>
          </Sequence>
        );
      })}
      <Vignette strength={0.45} />
      <Grain opacity={0.07} />
      <Captions />
      {/* Narration */}
      {timeline.scenes.map((s) => (
        <Sequence key={`vo-${s.id}`} from={Math.round(s.start * FPS)} durationInFrames={Math.ceil(s.audioDuration * FPS) + 20}>
          <Audio src={staticFile(`audio/vo_${s.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {/* Music bed, ducked */}
      <Audio src={staticFile("audio/music.wav")} volume={0.22} />
      {/* Sound effects */}
      {SFX.map((e, i) => {
        const at = sceneFrames(e.scene).from + (e.word ? wordFrame(e.scene, e.word, e.nth ?? 0) : 0) + (e.offset ?? 0);
        return (
          <Sequence key={`sfx-${i}`} from={Math.max(0, at)} durationInFrames={FPS * 5}>
            <Audio src={staticFile(`sfx/${e.file}.wav`)} volume={e.vol ?? 0.5} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
