import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Finish, Shell } from "./common";
import { Captions } from "./Captions";
import { SCENES, NARRATION_END, TOTAL_FRAMES } from "./timing";
import { S1 } from "./scenes/S1";
import { S2 } from "./scenes/S2";
import { S3 } from "./scenes/S3";
import { S4 } from "./scenes/S4";
import { S5 } from "./scenes/S5";
import { S6 } from "./scenes/S6";
import { S7 } from "./scenes/S7";
import { S8 } from "./scenes/S8";
import { EndCard } from "./scenes/EndCard";
import { SFX } from "./sfx";

const COMPS: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8 };
const IN: Record<string, "whip" | "zoom" | "fade"> = { s1: "fade", s2: "zoom", s3: "whip", s4: "zoom", s5: "whip", s6: "whip", s7: "zoom", s8: "fade" };

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((s) => {
      const Comp = COMPS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={s.id}>
          <Shell dur={s.durationInFrames} inKind={IN[s.id]} noOut={s.id === "s8"}>
            <Comp />
          </Shell>
          <Audio src={staticFile(`audio/${s.id}.mp3`)} />
        </Sequence>
      );
    })}
    <Sequence from={NARRATION_END} durationInFrames={TOTAL_FRAMES - NARRATION_END} name="end">
      <EndCard />
    </Sequence>
    <Finish />
    <Captions />
    <Audio src={staticFile("audio/music.wav")} volume={0.22} />
    <SFX />
  </AbsoluteFill>
);
