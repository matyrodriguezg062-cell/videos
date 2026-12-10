import { Composition } from "remotion";
import { FiscalVideo, FPS, TOTAL_SECONDS } from "./FiscalVideo";
import { FiscalVideoVertical } from "./FiscalVideoVertical";

export const MyComposition = () => {
  return (
    <>
      <Composition
        id="NoHayPlataAlSuperavit"
        component={FiscalVideo}
        durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
        fps={FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="NoHayPlataAlSuperavitVertical"
        component={FiscalVideoVertical}
        durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
