import narration from "../data/narration.json";

export const FPS = 30;

export type Word = { text: string; start: number; end: number };
export type SceneData = {
  id: string;
  start: number;
  file: string;
  duration: number;
  words: Word[];
  highlight: string[];
  text: string;
};

export const SCENES = narration.scenes as SceneData[];
export const TOTAL_FRAMES = Math.ceil(narration.total * FPS);

export const sceneById = (id: string) => {
  const s = SCENES.find((x) => x.id === id);
  if (!s) throw new Error(`Escena desconocida: ${id}`);
  return s;
};

/** Frame absoluto en que empieza la escena. */
export const sceneStart = (id: string) => Math.round(sceneById(id).start * FPS);

/** Frame absoluto en que termina el tramo visual de la escena (inicio de la siguiente). */
export const sceneEnd = (id: string) => {
  const i = SCENES.findIndex((x) => x.id === id);
  return i < SCENES.length - 1 ? sceneStart(SCENES[i + 1].id) : TOTAL_FRAMES;
};

const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

/**
 * Frame LOCAL (relativo al inicio de la escena) en que se pronuncia una palabra.
 * Así cada acción visual queda anclada a la narración.
 */
export const wf = (sceneId: string, word: string, nth = 0) => {
  const s = sceneById(sceneId);
  const matches = s.words.filter((w) =>
    w.text.split(/\s+/).some((t) => norm(t) === norm(word)),
  );
  const w = matches[nth];
  if (!w) throw new Error(`Palabra "${word}" no encontrada en ${sceneId}`);
  return Math.round(w.start * FPS);
};

/** Frame local al terminar de hablar en la escena. */
export const speechEnd = (sceneId: string) => {
  const s = sceneById(sceneId);
  return Math.round(s.words[s.words.length - 1].end * FPS);
};

/** Apertura de boca 0..1 para un frame absoluto (lip-flap sincronizado con la voz). */
export const mouthAt = (absFrame: number) => {
  const t = absFrame / FPS;
  for (const s of SCENES) {
    const local = t - s.start;
    if (local < 0 || local > s.duration) continue;
    for (const w of s.words) {
      if (local >= w.start && local <= w.end) {
        const p = (local - w.start) / Math.max(0.08, w.end - w.start);
        // 2-3 sílabas por palabra aprox.
        return Math.abs(
          Math.sin(p * Math.PI * Math.max(1, Math.round(w.text.length / 3))),
        );
      }
    }
  }
  return 0;
};

export type DisplayWord = Word & { display: string; key: boolean };

/**
 * Une los tiempos de edge-tts con el texto del guion (para recuperar puntuación,
 * signos de interrogación y números agrupados).
 */
export const displayWords = (s: SceneData): DisplayWord[] => {
  const tokens = s.text.split(/\s+/).filter(Boolean);
  const keys = new Set(s.highlight.map(norm));
  let ti = 0;
  return s.words.map((w) => {
    const target = norm(w.text);
    let acc = "";
    const used: string[] = [];
    while (ti < tokens.length && acc.length < target.length) {
      acc += norm(tokens[ti]);
      used.push(tokens[ti]);
      ti++;
    }
    const display = used.length ? used.join(" ") : w.text;
    const key = display.split(/\s+/).some((t) => keys.has(norm(t)));
    return { ...w, display, key };
  });
};
