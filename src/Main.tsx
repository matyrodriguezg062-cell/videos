import React from "react";
import { AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile } from "remotion";
import { Captions } from "./components/Captions";
import { FilmFinish } from "./components/Scenery";
import { SceneShell } from "./components/SceneShell";
import { Sfx } from "./components/Sfx";
import { sceneNarration, SceneId, SCENES, TOTAL_FRAMES } from "./lib/narration";
import { Brands } from "./scenes/Brands";
import { Ending } from "./scenes/Ending";
import { Factory } from "./scenes/Factory";
import { Hater } from "./scenes/Hater";
import { Hook } from "./scenes/Hook";
import { MeetLeo } from "./scenes/MeetLeo";
import { PhoneChain } from "./scenes/PhoneChain";
import { Twist } from "./scenes/Twist";

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  hook: Hook,
  leo: MeetLeo,
  brands: Brands,
  phone: PhoneChain,
  hater: Hater,
  twist: Twist,
  factory: Factory,
  ending: Ending,
};

/** Scenes whose entrance should be a hard cut (no zoom-blur whip). */
const HARD_CUT_IN = new Set<SceneId>(["hook", "twist"]);

export const MAIN_DURATION = TOTAL_FRAMES;

export const Main: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#120d1c" }}>
    {SCENES.map((s) => {
      const C = SCENE_COMPONENTS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={s.id}>
          <SceneShell dur={s.durationInFrames} enter={!HARD_CUT_IN.has(s.id)} exit={s.id !== "ending" && s.id !== "hater"}>
            <C />
          </SceneShell>
          <Html5Audio src={staticFile(sceneNarration(s.id).file)} volume={1} />
          {!HARD_CUT_IN.has(s.id) ? <Sfx name="whoosh" at={0} volume={0.28} rate={1.15} /> : null}
        </Sequence>
      );
    })}
    <Html5Audio
      src={staticFile("music/bed.mp3")}
      volume={(f) => interpolate(f, [0, 10, TOTAL_FRAMES - 20, TOTAL_FRAMES], [0, 0.2, 0.2, 0], { extrapolateRight: "clamp" })}
    />
    <FilmFinish />
    <Captions />
  </AbsoluteFill>
);
