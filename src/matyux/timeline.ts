// Todos los tiempos en segundos. Un solo lugar para ajustar el ritmo del video.
export const FPS = 24;

export type Shot = {
  id: string;
  from: number;
  dur: number;
  /** "video": public/matyux/<id>.mp4 · "still": public/matyux/<id>.jpg con cámara animada */
  kind: "video" | "still";
  /** Segundo del clip en el que empieza la toma */
  trim?: number;
  rate?: number;
};

export const SHOTS: Shot[] = [
  // 1. Mesa familiar
  { id: "s1a", from: 0, dur: 2.5, kind: "video" },
  { id: "s1b", from: 2.5, dur: 2.0, kind: "video" },
  // 2. Montaje: noche, mate, pantalla, amanecer
  { id: "s2a", from: 4.5, dur: 1.8, kind: "video" },
  { id: "s2b", from: 6.3, dur: 1.5, kind: "video" },
  { id: "s2c", from: 7.8, dur: 2.2, kind: "video" },
  // 3. Las llaves
  { id: "s3a", from: 10.0, dur: 2.5, kind: "video", rate: 0.9 },
  { id: "s3b", from: 12.5, dur: 2.9, kind: "video" },
  // 4. La oficina
  { id: "s4a", from: 15.4, dur: 3.8, kind: "still" },
  { id: "s4b", from: 19.2, dur: 2.5, kind: "video" },
  { id: "s4c", from: 21.7, dur: 2.5, kind: "video" },
  // Cierre
  { id: "s5", from: 24.2, dur: 8.6, kind: "video" },
];

export const PLACA = { from: 32.8, dur: 5.2 };
export const TOTAL = PLACA.from + PLACA.dur;

export type Line = {
  who: "PADRE" | "VOS";
  file: string;
  from: number;
  dur: number;
  text: string;
};

export const LINES: Line[] = [
  {
    who: "PADRE",
    file: "p1",
    from: 0.7,
    dur: 3.4,
    text: "¿Todo el día con la computadora y eso es trabajar?",
  },
  {
    who: "VOS",
    file: "v1",
    from: 6.2,
    dur: 2.5,
    text: "Nunca supe explicárselo.",
  },
  { who: "PADRE", file: "p2", from: 12.6, dur: 1.2, text: "¿Qué abre esto?" },
  { who: "VOS", file: "v2", from: 14.4, dur: 0.9, text: "Vení." },
  { who: "PADRE", file: "p3", from: 19.7, dur: 1.6, text: "Falta una silla." },
  { who: "VOS", file: "v3", from: 21.95, dur: 1.6, text: "Esa es la tuya." },
  {
    who: "VOS",
    file: "v4a",
    from: 24.7,
    dur: 3.8,
    text: "Yo hago webs e inteligencia artificial para negocios.",
  },
  {
    who: "VOS",
    file: "v4b",
    from: 28.7,
    dur: 3.8,
    text: "Si querés ver cómo funciona, escribime DEMO.",
  },
];
