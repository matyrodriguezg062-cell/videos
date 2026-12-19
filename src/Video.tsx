import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SCENES, SceneId, TRANSITION, TOTAL_FRAMES } from "./lib/timeline";
import { FontFace, Grade, Subtitles } from "./components/Frame";
import { Sfx } from "./components/Sfx";
import { S1Hook } from "./scenes/S1Hook";
import { S2Niehoff } from "./scenes/S2Niehoff";
import { S3Giro1 } from "./scenes/S3Giro1";
import { S4Bendels } from "./scenes/S4Bendels";
import { S5Giro2 } from "./scenes/S5Giro2";
import { S6Connolly } from "./scenes/S6Connolly";
import { S7Debate } from "./scenes/S7Debate";
import { S8Cierre } from "./scenes/S8Cierre";

const COMPONENTS: Record<SceneId, React.FC> = {
  hook: S1Hook, niehoff: S2Niehoff, giro1: S3Giro1, bendels: S4Bendels,
  giro2: S5Giro2, connolly: S6Connolly, debate: S7Debate, cierre: S8Cierre,
};

const TINTS: Partial<Record<SceneId, string>> = {
  hook: "rgba(255,150,90,0.25)", connolly: "rgba(60,90,200,0.25)", giro2: "rgba(255,220,140,0.25)",
};

/** Transición de entrada/salida: barrido con desenfoque (whip pan) alternando dirección. */
const SceneShell: React.FC<{ index: number; duration: number; children: React.ReactNode }> = ({ index, duration, children }) => {
  const f = useCurrentFrame();
  const dir = index % 2 === 0 ? 1 : -1;
  const isFirst = index === 0;
  const isLast = index === SCENES.length - 1;
  const inP = isFirst ? 1 : interpolate(f, [0, TRANSITION], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const outP = isLast ? 0 : interpolate(f, [duration - TRANSITION, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const x = (1 - easeIO(inP)) * 1080 * dir + easeIO(outP) * 1080 * dir;
  const blur = Math.sin(inP * Math.PI) * 18 + Math.sin(outP * Math.PI) * 18;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1 + blur * 0.004})`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#120f24" }}>
      <FontFace />
      {SCENES.map((s, i) => {
        const C = COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.duration} name={`escena:${s.id}`}>
            <SceneShell index={i} duration={s.duration}>
              <C />
              <Grade tint={TINTS[s.id]} />
            </SceneShell>
            <Subtitles id={s.id} />
            {i > 0 ? <Sfx at={0} name="whoosh" volume={0.3} /> : null}
          </Sequence>
        );
      })}
      {SCENES.map((s) => (
        <Sequence key={`vo-${s.id}`} from={s.voFrom} name={`voz:${s.id}`} layout="none">
          <Html5Audio src={staticFile(s.file)} volume={1} />
        </Sequence>
      ))}
      <Html5Audio
        src={staticFile("audio/music.wav")}
        volume={(f) => interpolate(f, [0, 20, TOTAL_FRAMES - 60, TOTAL_FRAMES], [0, 0.16, 0.16, 0], { extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};
