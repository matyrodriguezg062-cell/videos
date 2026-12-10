// Narración (una sola toma: public/voice/narracion.mp3) dividida en segmentos.
// `start`/`dur` (segundos dentro del audio) salen de scripts/align.py, que
// corta el audio en los silencios más cercanos a cada cambio de frase.

export type Segment = {
  id: string;
  text: string;
  start: number;
  dur: number;
};

export const SEGMENTS: Segment[] = [
  {
    id: "s01",
    text: "Che, ¿te acordás cuando cobrabas y salías corriendo al súper, como si fuera la final del Mundial? No era deporte: era inflación.",
    start: 0.00,
    dur: 6.77,
  },
  {
    id: "s02",
    text: "Números del INDEC: en 2017, los precios subieron 25 por ciento. En 2018, 48. En 2019, 54.",
    start: 7.40,
    dur: 4.71,
  },
  {
    id: "s03",
    text: "En 2022, casi 95. Y en 2023… agarrate: ¡211 por ciento!",
    start: 12.74,
    dur: 2.91,
  },
  {
    id: "s04",
    text: "La maquinita imprimía más billetes que memes.",
    start: 16.28,
    dur: 2.38,
  },
  {
    id: "s05",
    text: "¿Y tu sueldo? Si cobrabas lo mismo todo el año, terminabas comprando menos de un tercio. Arrancabas con un asado… y terminabas con una ensalada. Sin aceite.",
    start: 19.30,
    dur: 8.25,
  },
  {
    id: "s06",
    text: "Y en diciembre de 2023, los precios subieron 25 por ciento en un solo mes. ¡Un mes, hermano!",
    start: 28.18,
    dur: 4.86,
  },
  {
    id: "s07",
    text: "Entonces llegó la motosierra: déficit cero, y chau maquinita.",
    start: 33.68,
    dur: 3.23,
  },
  {
    id: "s08",
    text: "¿Resultado? 2024 cerró en 118… y 2025, en 31,5 por ciento. La inflación mensual pasó de 25 a cerca de 2.",
    start: 37.54,
    dur: 5.50,
  },
  {
    id: "s09",
    text: "Antes versus ahora: ese mismo sueldo quieto hoy conserva tres cuartos de lo que compra. Del asado a la ensalada… y de vuelta al asado.",
    start: 43.67,
    dur: 7.08,
  },
  {
    id: "s10",
    text: "¿Falta? Obvio. Pero tu sueldo ya no se derrite. Mirá el gráfico… y decime si no dan ganas de prender la parrilla.",
    start: 51.39,
    dur: 5.97,
  },
];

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

// Frame (relativo al segmento) en el que se dice `word`, estimado por la
// proporción de caracteres. Sirve para sincronizar gráficos con la voz.
export const wordAt = (i: number, word: string, offset = 0) => {
  const s = SEGMENTS[i];
  const idx = s.text.indexOf(word);
  const p = idx < 0 ? 0 : idx / s.text.length;
  return Math.max(0, Math.round((p * s.dur + offset) * FPS));
};
