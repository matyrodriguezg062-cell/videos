import "./index.css";
import { Composition } from "remotion";
import { Main } from "./video/Main";
import { TOTAL_FRAMES, FPS } from "./video/timing";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Main" component={Main} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    </>
  );
};
