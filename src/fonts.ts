import { continueRender, delayRender, staticFile } from "remotion";

// Self-hosted Nunito (SIL Open Font License, see public/fonts/OFL.txt).
export const fontFamily = "Nunito";

if (typeof document !== "undefined") {
  const handle = delayRender("Loading Nunito");
  const face = new FontFace(fontFamily, `url(${staticFile("fonts/Nunito.ttf")}) format("truetype")`, {
    weight: "200 1000",
  });
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}
