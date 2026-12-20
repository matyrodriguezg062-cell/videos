import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeIn, easeOut, lerp } from "../lib/anim";

/**
 * Wraps every scene with a quick zoom-blur entrance and a short push-out exit
 * so cuts feel like camera whips instead of hard slide changes.
 */
export const SceneShell: React.FC<{
  children: React.ReactNode;
  dur: number;
  enter?: boolean;
  exit?: boolean;
}> = ({ children, dur: durationInFrames, enter = true, exit = true }) => {
  const frame = useCurrentFrame();
  const inT = enter ? lerp(frame, 0, 8, 1, 0, easeOut) : 0;
  const outT = exit ? lerp(frame, durationInFrames - 5, durationInFrames, 0, 1, easeIn) : 0;
  const scale = 1 + inT * 0.18 + outT * 0.12;
  const blur = inT * 14 + outT * 10;
  const bright = 1 + inT * 0.35 + outT * 0.25;
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        filter: blur > 0.2 ? `blur(${blur}px) brightness(${bright})` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
