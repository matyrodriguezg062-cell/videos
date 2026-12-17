import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { MalvinasVideo, MALVINAS_FPS, MALVINAS_TOTAL } from "./malvinas/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="LeyMalvinas60"
        component={MalvinasVideo}
        durationInFrames={MALVINAS_TOTAL}
        fps={MALVINAS_FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
