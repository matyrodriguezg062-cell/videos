import {
  Easing,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
} from "remotion";

// Fuente local (Nunito, SIL OFL): sans serif gruesa y redondeada, sin depender de la red al renderizar.
export const FONT = "NunitoLocal";
if (typeof document !== "undefined") {
  const handle = delayRender("Cargando fuente Nunito");
  const face = new FontFace(
    FONT,
    `url(${staticFile("fonts/Nunito-Variable.ttf")}) format("truetype")`,
    { weight: "200 1000" },
  );
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((err) => cancelRender(err));
}

export const W = 1080;
export const H = 1920;
export const INK = "#141019"; // contorno
export const OUT = 7; // grosor de contorno

export const C = {
  swedenBlue: "#1D5FAE",
  swedenYellow: "#FFC72C",
  falu: "#B8332A",
  cream: "#FFF4DD",
  skin1: "#F4C9A3",
  skin2: "#D99A6C",
  skin3: "#A8693F",
  skin4: "#6E4428",
  police: "#1F2D55",
  danger: "#E5383B",
  ok: "#3FB37F",
  hi: "#FFD43B",
};

const clampOpts = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** interpolate con clamp y easing suave por defecto. */
export const ip = (
  f: number,
  input: number[],
  output: number[],
  easing: (t: number) => number = Easing.bezier(0.45, 0, 0.25, 1),
) => interpolate(f, input, output, { ...clampOpts, easing });

export const pop = (f: number, at: number, dur = 12) =>
  ip(f, [at, at + dur * 0.6, at + dur], [0, 1.15, 1], Easing.out(Easing.cubic));

export const appear = (f: number, at: number, dur = 10) =>
  ip(f, [at, at + dur], [0, 1]);

/** Oscilación de idle. */
export const wob = (f: number, speed = 1, amp = 1, phase = 0) =>
  Math.sin((f / 30) * Math.PI * 2 * speed * 0.5 + phase) * amp;

export const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
