import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { NARRATION_END, SCENES, scene, wordFrame } from "./timing";

type Cue = [string, number, number?]; // file, absolute frame, volume

const at = (id: string, i: number) => scene(id).from + wordFrame(id, i);
const st = (id: string) => scene(id).from;

const cues = (): Cue[] => {
  const c: Cue[] = [];
  // transitions
  SCENES.forEach((s, i) => {
    if (i > 0) c.push(["whoosh", s.from - 4, 0.45]);
  });
  // s1
  c.push(["pop", at("s1", 1), 0.4], ["thump", at("s1", 9), 0.7], ["impact", at("s1", 13), 0.5], ["impact", at("s1", 14) - 2, 0.6], ["riser", at("s1", 14) - 40, 0.25]);
  // s2
  c.push(["thump", at("s2", 0), 0.6], ["pop", at("s2", 2), 0.3], ["siren", at("s2", 7) - 4, 0.35], ["impact", at("s2", 7) + 10, 0.45], ["pop", at("s2", 11), 0.4], ["stamp", at("s2", 16), 0.8]);
  // s3
  c.push(["crowd", at("s3", 2), 0.35], ["crowd", at("s3", 7), 0.45], ["impact", at("s3", 8), 0.5], ["impact", at("s3", 9), 0.5], ["impact", at("s3", 10), 0.6]);
  // s4
  c.push(["pop", at("s4", 3), 0.4], ["pop", at("s4", 4), 0.3], ["gavel", at("s4", 18) - 3, 0.9], ["stamp", at("s4", 18), 0.8], ["whoosh", at("s4", 18) + 6, 0.4], ["crowd", at("s4", 20), 0.25]);
  // s5
  c.push(["pop", at("s5", 2), 0.4], ["pop", at("s5", 3), 0.3], ["thump", at("s5", 5), 0.5], ["ding", at("s5", 12) + 4, 0.4], ["gavel", at("s5", 13) + 2, 0.8], ["stamp", at("s5", 13), 0.6], ["gavel", at("s5", 16), 0.7]);
  // s6
  c.push(["pop", at("s6", 1), 0.4], ["pop", at("s6", 6), 0.35], ["scribble", at("s6", 7), 0.6], ["ding", at("s6", 13), 0.45], ["pop", at("s6", 13), 0.3], ["pop", at("s6", 15), 0.3], ["pop", at("s6", 20), 0.3], ["stamp", at("s6", 24), 0.8], ["pop", at("s6", 26), 0.35]);
  // s7
  c.push(["riser", st("s7"), 0.2], ["whoosh", at("s7", 11), 0.5], ["impact", at("s7", 14), 0.55], ["impact", at("s7", 15), 0.55], ["impact", at("s7", 17), 0.6]);
  // s8
  c.push(["pop", at("s8", 6), 0.35], ["pop", at("s8", 12), 0.35], ["riser", at("s8", 13) - 30, 0.25], ["impact", at("s8", 15), 0.5], ["impact", at("s8", 19), 0.7]);
  // end
  c.push(["thump", NARRATION_END + 2, 0.6], ["pop", NARRATION_END + 6, 0.4]);
  return c;
};

const CUES = cues();

export const SFX: React.FC = () => (
  <>
    {CUES.map(([file, from, vol], i) => (
      <Sequence key={i} from={Math.max(0, Math.round(from))} durationInFrames={120} name={`sfx-${file}`}>
        <Audio src={staticFile(`audio/${file}.wav`)} volume={vol ?? 0.5} />
      </Sequence>
    ))}
  </>
);
