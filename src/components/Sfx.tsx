import React from "react";
import { Html5Audio, Sequence, staticFile } from "remotion";

export type SfxName = "knock" | "whoosh" | "gavel" | "ding" | "notif" | "pop" | "coins" | "clang" | "impact" | "riser" | "fire" | "camera" | "tick" | "bell";

export const Sfx: React.FC<{ at: number; name: SfxName; volume?: number }> = ({ at, name, volume = 0.5 }) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none" name={`sfx:${name}`}>
    <Html5Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
