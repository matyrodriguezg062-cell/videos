import "./index.css";
import { Composition } from "remotion";
import { Cena } from "./Cena";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Cena"
      component={Cena}
      durationInFrames={timeline.frames}
      fps={timeline.fps}
      width={1080}
      height={1920}
    />
  );
};
