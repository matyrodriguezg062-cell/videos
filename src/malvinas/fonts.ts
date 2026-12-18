import { continueRender, delayRender, staticFile } from "remotion";

const FILES: [string, string, string, string][] = [
  ["Anton", "400", "normal", "Anton-400-normal"],
  ["Inter", "600", "normal", "Inter-600-normal"],
  ["Inter", "800", "normal", "Inter-800-normal"],
  ["Inter", "900", "normal", "Inter-900-normal"],
  ["Playfair Display", "700", "italic", "PlayfairDisplay-700-italic"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    FILES.flatMap(([family, weight, style, base]) =>
      ["latin", "latin-ext"].map((sub) => {
        const ff = new FontFace(family, `url(${staticFile(`fonts/${base}-${sub}.woff2`)}) format('woff2')`, {
          weight,
          style,
        });
        return ff.load().then((l) => document.fonts.add(l));
      }),
    ),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}

export const ANTON = "Anton";
export const INTER = "Inter";
export const SERIF = "Playfair Display";
