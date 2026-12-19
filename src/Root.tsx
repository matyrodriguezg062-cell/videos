import "./index.css";
import { Composition } from "remotion";
import { CubaVideo } from "./video/Main";
import { ArtPreview } from "./video/Preview";
import timeline from "./data/timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CubaLoQueNoVenLosTuristas"
        component={CubaVideo}
        durationInFrames={timeline.totalFrames}
        fps={timeline.fps}
        width={1080}
        height={1920}
      />
      <Composition id="ArtPreview" component={ArtPreview} durationInFrames={120} fps={30} width={1080} height={1920} defaultProps={{ which: "postal" }} />
    </>
  );
};
