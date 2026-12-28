import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Matyux } from "./matyux/Matyux";
import { FPS, TOTAL } from "./matyux/timeline";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Matyux"
        component={Matyux}
        durationInFrames={Math.round(TOTAL * FPS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <MyComposition />
    </>
  );
};
