import data from "../data/timeline.json";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
/** Frames each scene is extended on both sides for transitions */
export const OVERLAP = 8;

export type Word = { text: string; start: number; end: number };
export type SceneData = {
  id: string;
  text: string;
  start: number;
  audioDuration: number;
  duration: number;
  words: Word[];
};

export const timeline = data as { total: number; scenes: SceneData[] };
export const TOTAL_FRAMES = Math.ceil(timeline.total * FPS);

export const sceneById = (id: string): SceneData => {
  const s = timeline.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
};

export const sceneFrames = (id: string) => {
  const s = sceneById(id);
  const from = Math.round(s.start * FPS);
  const to = Math.round((s.start + s.duration) * FPS);
  return { from, to, duration: to - from };
};

const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9% ]/g, "");

/**
 * Local frame (relative to scene start) at which a narrated word begins.
 * `needle` is matched against the start of each spoken token; `nth` picks repeated occurrences.
 */
export const wordFrame = (sceneId: string, needle: string, nth = 0): number => {
  const s = sceneById(sceneId);
  const n = norm(needle);
  let count = 0;
  for (const w of s.words) {
    if (norm(w.text).startsWith(n)) {
      if (count === nth) return Math.round(w.start * FPS);
      count++;
    }
  }
  throw new Error(`Word "${needle}" (#${nth}) not found in scene ${sceneId}`);
};

/** Helper bound to a scene id */
export const words = (sceneId: string) => (needle: string, nth = 0) => wordFrame(sceneId, needle, nth);

import { useCurrentFrame } from "remotion";
/** Frame relative to the scene's narration start (scenes are mounted OVERLAP frames early) */
export const useF = () => useCurrentFrame() - OVERLAP;
