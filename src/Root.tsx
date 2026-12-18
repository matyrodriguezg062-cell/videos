import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { MalvinasVideo, TOTAL_FRAMES, FPS } from "./malvinas/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="LeivaMalvinas"
        component={MalvinasVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
