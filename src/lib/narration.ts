import narration from "../data/narration.json";
import timeline from "../data/timeline.json";
import { FPS } from "./anim";

export type SceneId =
  | "hook"
  | "leo"
  | "brands"
  | "phone"
  | "hater"
  | "twist"
  | "factory"
  | "ending";

export type Word = { text: string; startMs: number; endMs: number };

export const sceneNarration = (id: SceneId) => {
  const s = narration.find((n) => n.id === id);
  if (!s) throw new Error(`No narration for ${id}`);
  return s;
};

export const sceneTiming = (id: SceneId) => {
  const s = timeline.scenes.find((n) => n.id === id);
  if (!s) throw new Error(`No timing for ${id}`);
  return s;
};

/** Frame (relative to scene start) at which word `i` of the scene begins. */
export const wordFrames = (id: SceneId) =>
  sceneNarration(id).words.map((w) => Math.round((w.startMs / 1000) * FPS));

export const TOTAL_FRAMES = timeline.durationInFrames;
export const SCENES = timeline.scenes as Array<{
  id: SceneId;
  from: number;
  durationInFrames: number;
  startMs: number;
}>;
