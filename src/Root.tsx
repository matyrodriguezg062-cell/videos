import "./index.css";
import React from "react";
import { Composition, continueRender, delayRender, staticFile } from "remotion";
import { Video } from "./Video";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./lib/timeline";

const fontHandle = typeof window !== "undefined" ? delayRender("Loading Fredoka") : null;
if (typeof window !== "undefined") {
  Promise.all(
    [600, 700].map((w) =>
      new FontFace("Fredoka", `url(${staticFile(`fonts/fredoka-latin-${w}-normal.woff2`)}) format("woff2")`, { weight: String(w) })
        .load()
        .then((ff) => document.fonts.add(ff)),
    ),
  )
    .then(() => fontHandle !== null && continueRender(fontHandle))
    .catch((e) => {
      console.error(e);
      if (fontHandle !== null) continueRender(fontHandle);
    });
}

export const RemotionRoot: React.FC = () => (
  <Composition id="ElSalvadorVsHaiti" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
