import timings from "../timings.json";
import captions from "../captions.json";
import { FPS, msToFrame } from "./anim";

export type SceneId = "hook" | "niehoff" | "giro1" | "bendels" | "giro2" | "connolly" | "debate" | "cierre";

export const TRANSITION = 10; // frames de solapamiento entre escenas
export const VO_DELAY = 6; // la voz entra cuando la transición está casi completa
const TAIL_MS = 300; // respiro tras la última palabra
const END_TAIL = 30; // cierre final

type Word = { text: string; startMs: number; endMs: number };
type Timing = { id: SceneId; file: string; durationMs: number; words: Word[] };

export type SceneInfo = Timing & { from: number; duration: number; voFrom: number };

const list = timings as Timing[];

export const SCENES: SceneInfo[] = (() => {
  let cursor = 0;
  return list.map((t, i) => {
    const last = t.words[t.words.length - 1].endMs;
    const isLast = i === list.length - 1;
    const duration = VO_DELAY + msToFrame(last + TAIL_MS) + (isLast ? END_TAIL : TRANSITION);
    const from = cursor;
    cursor += duration - TRANSITION;
    return { ...t, from, duration, voFrom: from + VO_DELAY };
  });
})();

export const TOTAL_FRAMES = SCENES[SCENES.length - 1].from + SCENES[SCENES.length - 1].duration;

export const sceneById = (id: SceneId) => SCENES.find((s) => s.id === id)!;

/** Frame (relativo a la escena) en que empieza la palabra `i` de la narración. */
export const wordAt = (id: SceneId, i: number) => VO_DELAY + msToFrame(sceneById(id).words[i].startMs);
export const wordEnd = (id: SceneId, i: number) => VO_DELAY + msToFrame(sceneById(id).words[i].endMs);
/** ¿Está hablando el narrador en el frame f (relativo a la escena)? */
export const speaking = (id: SceneId, f: number) =>
  sceneById(id).words.some((w) => f >= VO_DELAY + msToFrame(w.startMs) && f <= VO_DELAY + msToFrame(w.endMs));

export type CapWord = Word & { key: boolean };
export type CapPage = { startMs: number; endMs: number; words: CapWord[] };
export const CAPTIONS = captions as Record<SceneId, CapPage[]>;
export { FPS };
