import { Composition } from "remotion";
import { Main, TOTAL_FRAMES } from "./video/Main";
import { FPS, H, W } from "./video/lib";

export const MyComposition = () => {
  return (
    <Composition
      id="ImpuestosRicos"
      component={Main}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
  );
};
