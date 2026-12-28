import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import { Subasta } from "./subasta/Subasta";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="Subasta"
        component={Subasta}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
