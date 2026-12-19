import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { TOTAL_FRAMES } from "./lib/timeline";
import { FPS, W, H } from "./lib/anim";

export const RemotionRoot: React.FC = () => (
  <Composition id="LibertadExpresionEuropa" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
);
