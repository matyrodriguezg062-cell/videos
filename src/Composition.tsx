import { Composition } from "remotion";
import { GtaVideo } from "./Video";
import timeline from "./timeline.json";

export const MyComposition = () => {
  const durationInFrames = Math.round(timeline.total * timeline.fps);
  return (
    <>
      <Composition
        id="GtaSudamerica"
        component={GtaVideo}
        durationInFrames={durationInFrames}
        fps={timeline.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="GtaSudamericaVertical"
        component={GtaVideo}
        durationInFrames={durationInFrames}
        fps={timeline.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};
