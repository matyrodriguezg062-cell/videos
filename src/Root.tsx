import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { VoxVideo } from "./vox/Video";
import timeline from "./vox/timeline.json";
import { FPS, H, W } from "./vox/theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="CuantoNecesitasCABA"
        component={VoxVideo}
        durationInFrames={Math.round(timeline.duration * FPS)}
        fps={FPS}
        width={W}
        height={H}
      />
    </>
  );
};
