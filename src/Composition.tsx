import { Composition } from "remotion";
import { GtaVideo } from "./Video";
import timeline from "./timeline.json";

export const MyComposition = () => {
  return (
    <Composition
      id="GtaSudamerica"
      component={GtaVideo}
      durationInFrames={Math.round(timeline.total * timeline.fps)}
      fps={timeline.fps}
      width={1920}
      height={1080}
    />
  );
};
