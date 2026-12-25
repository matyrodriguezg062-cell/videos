import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { DURATION, HaitiVideo } from "./haiti/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Haiti"
        component={HaitiVideo}
        durationInFrames={Math.round(DURATION * 30)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ audio: true }}
      />
    </>
  );
};
