import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PostalArt, StreetArt } from "./arts";
import { Grain } from "./lib";

export const ArtPreview: React.FC<{ which: string }> = ({ which }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {which === "postal" && <PostalArt f={f} touristRaise={0.6} />}
      {which === "street" && <StreetArt f={f} rey reyPose={{ mouth: "smile", armR: [-150, -20] }} />}
      {which === "night" && <StreetArt f={f} night rey candle />}
      <Grain seed={3} />
    </AbsoluteFill>
  );
};
