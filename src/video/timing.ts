import narration from "../narration.json";

export const FPS = 30;
export const TAIL = 0.3; // seconds of breathing room after last word
export const END_CARD = 1.6; // seconds

export type Word = { text: string; start: number; end: number };
export type Seg = {
  id: string;
  text: string;
  duration: number;
  words: Word[];
};

const segs = narration as Seg[];

export type SceneTiming = {
  id: string;
  from: number; // absolute frame
  durationInFrames: number;
  words: Word[]; // local seconds
  text: string;
};

let cursor = 0;
export const SCENES: SceneTiming[] = segs.map((s) => {
  const len = Math.ceil((s.words[s.words.length - 1].end + TAIL) * FPS);
  const t: SceneTiming = {
    id: s.id,
    from: cursor,
    durationInFrames: len,
    words: s.words,
    text: s.text,
  };
  cursor += len;
  return t;
});

export const NARRATION_END = cursor;
export const TOTAL_FRAMES = cursor + Math.round(END_CARD * FPS);

export const scene = (id: string) => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error("no scene " + id);
  return s;
};

/** local frame where word i of a scene starts */
export const wordFrame = (id: string, i: number) =>
  Math.round(scene(id).words[Math.min(i, scene(id).words.length - 1)].start * FPS);
