import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { FPS, FRAMES, Lepanto } from "./lepanto/Lepanto";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="Lepanto" component={Lepanto} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} />
    </>
  );
};
