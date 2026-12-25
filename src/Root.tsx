import "./index.css";
import { Composition } from "remotion";
import { B } from "./ypf/lib";
import { Video } from "./ypf/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="YPF" component={Video} durationInFrames={Math.round(B.fin * 30)} fps={30} width={1080} height={1920} />
);
