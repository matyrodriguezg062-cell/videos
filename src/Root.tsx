import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { SueciaShort } from "./video/SueciaShort";
import { FPS, TOTAL_FRAMES } from "./video/timing";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SueciaShort"
      component={SueciaShort}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
