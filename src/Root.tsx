import "./index.css";
import { Composition } from "remotion";
import { Main } from "./Main";
import { TOTAL_FRAMES } from "./lib/narration";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="CapitalismoDesdeUnIphone"
    component={Main}
    durationInFrames={TOTAL_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
