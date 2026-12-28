import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CAPTIONS } from "./captions";

const FONT = "Montserrat, sans-serif";
const END_CARD_AT = 27.05;

const outline = (px: number): React.CSSProperties => ({
  color: "#fff",
  WebkitTextStroke: `${px}px #000`,
  paintOrder: "stroke fill",
  textShadow: "0 4px 14px rgba(0,0,0,.55)",
});

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const index = CAPTIONS.findIndex((group, i) => {
    const next = CAPTIONS[i + 1]?.[0].start ?? Infinity;
    const end = Math.min(group[group.length - 1].end + 0.35, next);
    return t >= group[0].start - 0.03 && t < end - 0.03;
  });
  if (index === -1) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 1370,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 20,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 76,
        lineHeight: 1.14,
        ...outline(9),
      }}
    >
      {CAPTIONS[index].map((word, i) => {
        const p = interpolate(
          t,
          [word.start - 0.03, word.start + 0.07],
          [0, 1],
          {
            ...clamp,
            easing: Easing.out(Easing.quad),
          },
        );
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${(1 - p) * 14}px) scale(${0.9 + 0.1 * p})`,
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};

const HOOK = [
  { text: "REMATARON", at: 0.0 },
  { text: "MIS 20s", at: 0.55 },
];

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame / fps >= 2.4) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: 215,
        width: "100%",
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 900,
        lineHeight: 1,
        ...outline(12),
      }}
    >
      {HOOK.map((line, i) => {
        // The first line is already readable on frame 0 (it is the thumbnail).
        const s =
          i === 0
            ? 1
            : spring({
                frame: frame - line.at * fps,
                fps,
                config: { damping: 14, stiffness: 220 },
              });
        return (
          <div
            key={line.text}
            style={{
              fontSize: i === 0 ? 132 : 190,
              opacity: Math.min(1, s * 2),
              transform: `scale(${1.5 - 0.5 * s})`,
            }}
          >
            {line.text}
          </div>
        );
      })}
    </div>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - END_CARD_AT * fps;
  if (f < 0) return null;
  const pop = (delay: number) =>
    spring({ frame: f - delay, fps, config: { damping: 15, stiffness: 170 } });
  const title = pop(1);
  const button = pop(9);
  const handle = pop(18);
  const pulse = 1 + 0.025 * Math.sin((f / fps) * 7);
  return (
    <AbsoluteFill
      style={{
        fontFamily: FONT,
        textAlign: "center",
        background:
          "linear-gradient(rgba(20,6,0,.6), rgba(20,6,0,.1) 45%, rgba(20,6,0,.1) 60%, rgba(20,6,0,.6))",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 270,
          width: "100%",
          fontWeight: 900,
          fontSize: 134,
          lineHeight: 1.02,
          opacity: title,
          transform: `scale(${0.8 + 0.2 * title})`,
          ...outline(12),
        }}
      >
        Apostá
        <br />
        por lo tuyo.
      </div>
      <div
        style={{
          position: "absolute",
          top: 1330,
          width: "100%",
          opacity: button,
          transform: `translateY(${(1 - button) * 60}px) scale(${pulse})`,
        }}
      >
        <span
          style={{
            display: "inline-block",
            padding: "34px 54px",
            borderRadius: 22,
            background: "#fff",
            color: "#160a04",
            fontWeight: 900,
            fontSize: 56,
            boxShadow: "0 12px 36px rgba(0,0,0,.45)",
          }}
        >
          Escribime DEMO por DM
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1510,
          width: "100%",
          fontWeight: 800,
          fontSize: 58,
          opacity: handle,
          ...outline(8),
        }}
      >
        @matyux._
      </div>
    </AbsoluteFill>
  );
};

export const Subasta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <OffthreadVideo src={staticFile("subasta/clean.mp4")} muted />
    <Audio src={staticFile("subasta/mix.wav")} />
    <Hook />
    <Captions />
    <EndCard />
  </AbsoluteFill>
);
