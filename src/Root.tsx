import "./index.css";
import { Composition } from "remotion";
import { CastSheet } from "./CastSheet";
import { FRAMES, Video } from "./Video";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ElSalvador" component={Video} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PersonajesRef" component={CastSheet} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);
