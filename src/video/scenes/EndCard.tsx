import React from "react";
import { useCurrentFrame } from "remotion";
import { pop, prog } from "../anim";
import { Beam, Motes, Stage } from "../common";
import { Txt, VenusIcon } from "../props";
import { C } from "../theme";

export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage bg="#140c26">
      <rect width={1080} height={1920} fill="#1d1238" opacity={prog(f, 0, 6)} />
      <circle cx={540} cy={860} r={520} fill={C.purple} opacity={0.35} filter="url(#soft)" />
      <Beam x={540} y={-100} len={1800} w={900} o={0.3} />
      <g transform={`translate(540,640) scale(${pop(f, 0)})`}>
        <VenusIcon x={0} y={0} r={120} w={22} color={C.purpleLight} />
      </g>
      <g transform={`translate(540,960) scale(${pop(f, 4)})`}>
        <Txt x={0} y={0} size={96} fill="#fff">
          ¿COHERENCIA
        </Txt>
        <Txt x={0} y={115} size={96} fill={C.gold}>
          O CONVENIENCIA?
        </Txt>
      </g>
      <g opacity={prog(f, 12, 20)}>
        <Txt x={540} y={1240} size={52} fill="#e9dcff">
          Te leo en los comentarios
        </Txt>
      </g>
      <Motes n={30} seed={61} />
    </Stage>
  );
};
