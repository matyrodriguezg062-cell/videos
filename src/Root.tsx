import "./index.css";
import { Composition } from "remotion";
import { Inflacion } from "./inflacion/Inflacion";
import { FPS, totalFrames } from "./inflacion/segments";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Inflacion"
        component={Inflacion}
        durationInFrames={totalFrames()}
        fps={FPS}
        width={1920}
        height={1080}
      />
      {/* Versión vertical 9:16 (TikTok, Reels, Shorts) */}
      <Composition
        id="InflacionVertical"
        component={Inflacion}
        durationInFrames={totalFrames()}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
