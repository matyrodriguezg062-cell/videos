import { Composition } from "remotion";
import { FiscalVideo, FPS, TOTAL_SECONDS } from "./FiscalVideo";

export const MyComposition = () => {
  return (
    <Composition
      id="NoHayPlataAlSuperavit"
      component={FiscalVideo}
      durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
