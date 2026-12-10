// Narración (una sola toma: public/voice/narracion.mp3) dividida en segmentos.
// Los tiempos (inicio/fin de cada frase y palabras clave) están en timing.ts,
// generado por scripts/timing.py.

import { CUES, SEG_TIMES } from "./timing";

type SegmentText = { id: string; text: string };
export type Segment = SegmentText & { start: number; dur: number };

const TEXTS: SegmentText[] = [
  {
    id: "s01",
    text: "Che, ¿te acordás cuando cobrabas y salías corriendo al súper, como si fuera la final del Mundial? No era deporte: era inflación.",
  },
  {
    id: "s02",
    text: "Números del INDEC: en 2017, los precios subieron 25 por ciento. En 2018, 48. En 2019, 54.",
  },
  {
    id: "s03",
    text: "En 2022, casi 95. Y en 2023… agarrate: ¡211 por ciento!",
  },
  {
    id: "s04",
    text: "La maquinita imprimía más billetes que memes.",
  },
  {
    id: "s05",
    text: "¿Y tu sueldo? Si cobrabas lo mismo todo el año, terminabas comprando menos de un tercio. Arrancabas con un asado… y terminabas con una ensalada. Sin aceite.",
  },
  {
    id: "s06",
    text: "Y en diciembre de 2023, los precios subieron 25 por ciento en un solo mes. ¡Un mes, hermano!",
  },
  {
    id: "s07",
    text: "Entonces llegó la motosierra: déficit cero, y chau maquinita.",
  },
  {
    id: "s08",
    text: "¿Resultado? 2024 cerró en 118… y 2025, en 31,5 por ciento. La inflación mensual pasó de 25 a cerca de 2.",
  },
  {
    id: "s09",
    text: "Antes versus ahora: ese mismo sueldo quieto hoy conserva tres cuartos de lo que compra. Del asado a la ensalada… y de vuelta al asado.",
  },
  {
    id: "s10",
    text: "¿Falta? Obvio. Pero tu sueldo ya no se derrite. Mirá el gráfico… y decime si no dan ganas de prender la parrilla.",
  },
];

export const SEGMENTS: Segment[] = TEXTS.map((s, i) => ({
  ...s,
  start: SEG_TIMES[i][0],
  dur: SEG_TIMES[i][1] - SEG_TIMES[i][0],
}));

export const FPS = 30;
export const LEAD = 0.5; // segundos antes de que arranque la voz
export const TAIL = 1.8; // cierre después de la última frase

export const segStart = (i: number) => Math.round((LEAD + SEGMENTS[i].start) * FPS);
// Cada escena dura hasta que arranca la siguiente.
export const segFrames = (i: number) =>
  i < SEGMENTS.length - 1
    ? segStart(i + 1) - segStart(i)
    : Math.round((SEGMENTS[i].dur + TAIL) * FPS);
export const totalFrames = () => segStart(SEGMENTS.length - 1) + segFrames(SEGMENTS.length - 1);

// Frame (relativo al inicio del segmento i) en el que se dice la palabra clave.
export const cueAt = (i: number, cue: keyof typeof CUES | string, offset = 0) => {
  if (!(cue in CUES)) throw new Error(`cue desconocido: ${cue}`);
  return Math.max(0, Math.round((CUES[cue] + LEAD + offset) * FPS) - segStart(i));
};
