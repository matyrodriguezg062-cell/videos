import "./index.css";
import { Composition } from "remotion";
import { Hiperinflacion } from "./hiper/Video";
import { DURATION, FPS } from "./hiper/util";

export const RemotionRoot: React.FC = () => (
  <Composition id="Hiperinflacion1989" component={Hiperinflacion} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1080} height={1920} defaultProps={{ audio: true }} />
);
