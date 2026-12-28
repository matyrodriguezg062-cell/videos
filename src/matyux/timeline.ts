// Todos los tiempos en segundos. Un solo lugar para ajustar el ritmo del video.
export const FPS = 60;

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
  { id: "a1", from: 0, dur: 1.7, kind: "video" },
  { id: "a2", from: 1.7, dur: 1.5, kind: "video" },
  { id: "a3", from: 3.2, dur: 0.95, kind: "video" },
  // 2. Montaje: noche, mate, pantalla, amanecer
  { id: "b1", from: 4.15, dur: 0.95, kind: "video" },
  { id: "b2", from: 5.1, dur: 0.85, kind: "video" },
  { id: "b3", from: 5.95, dur: 1.2, kind: "video" },
  // 3. Las llaves
  { id: "c1", from: 7.15, dur: 1.1, kind: "video" },
  { id: "c2", from: 8.25, dur: 1.3, kind: "video" },
  { id: "c3", from: 9.55, dur: 1.05, kind: "video" },
  // 4. La oficina
  { id: "d1", from: 10.6, dur: 2.1, kind: "still" },
  { id: "d2", from: 12.7, dur: 1.35, kind: "video" },
  { id: "d3", from: 14.05, dur: 1.75, kind: "video" },
  { id: "d4", from: 15.8, dur: 1.1, kind: "video" },
  // Cierre
  { id: "e1", from: 16.9, dur: 3.75, kind: "video" },
  { id: "e2", from: 20.65, dur: 3.4, kind: "video" },
];

export const PLACA = { from: 24.05, dur: 3.2 };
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
    from: 0.2,
    dur: 2.85,
    text: "¿Todo el día con la computadora y eso es trabajar?",
  },
  {
    who: "VOS",
    file: "v1",
    from: 4.75,
    dur: 2.15,
    text: "Nunca supe explicárselo.",
  },
  { who: "PADRE", file: "p2", from: 8.45, dur: 0.9, text: "¿Qué abre esto?" },
  { who: "VOS", file: "v2", from: 9.75, dur: 0.6, text: "Vení." },
  {
    who: "PADRE",
    file: "p3",
    from: 12.85,
    dur: 1.05,
    text: "Falta una silla.",
  },
  { who: "VOS", file: "v3", from: 14.15, dur: 1.5, text: "Esa es la tuya." },
  {
    who: "VOS",
    file: "v4a",
    from: 17.02,
    dur: 3.5,
    text: "Yo hago webs e inteligencia artificial para negocios.",
  },
  {
    who: "VOS",
    file: "v4b",
    from: 20.75,
    dur: 3.1,
    text: "Si querés ver cómo funciona, escribime DEMO.",
  },
];
