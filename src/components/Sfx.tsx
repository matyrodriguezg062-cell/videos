import React from "react";
import { Html5Audio, Sequence, staticFile } from "remotion";

export type SfxName =
  | "whoosh"
  | "pop"
  | "coin"
  | "cash"
  | "notif"
  | "scratch"
  | "stamp"
  | "horns"
  | "riser"
  | "feedback"
  | "boing"
  | "click"
  | "impact";

/** One-shot sound effect placed at a frame (relative to the parent sequence). */
export const Sfx: React.FC<{ name: SfxName; at: number; volume?: number; rate?: number }> = ({
  name,
  at,
  volume = 0.5,
  rate = 1,
}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={90} layout="none" name={`sfx:${name}`}>
    <Html5Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} playbackRate={rate} />
  </Sequence>
);
