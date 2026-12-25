import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { AfjpVideo } from "./afjp/Video";
import { DUR, FPS } from "./afjp/base";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition id="AFJP" component={AfjpVideo} durationInFrames={DUR * FPS} fps={FPS} width={1080} height={1920} />
    </>
  );
};
