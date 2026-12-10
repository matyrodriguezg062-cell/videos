import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, fmt } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Beige paper with grain, the base of every scene. */
export const Paper: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>
    <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.35 }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);

/** Full-bleed collage image with a slow Ken Burns push and a paper-slap entrance. */
export const SceneImage: React.FC<{
  src: string;
  durationInFrames: number;
  from?: "right" | "left" | "bottom";
  zoom?: [number, number];
  pan?: [number, number];
}> = ({ src, durationInFrames, from = "right", zoom = [1.04, 1.16], pan = [0, -40] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 140, mass: 0.7 } });
  const scale = interpolate(frame, [0, durationInFrames], zoom, clamp);
  const y = interpolate(frame, [0, durationInFrames], pan, clamp);
  const off = (1 - enter) * 1150;
  const tx = from === "right" ? off : from === "left" ? -off : 0;
  const ty = from === "bottom" ? off : 0;
  const rot = (1 - enter) * (from === "left" ? -6 : 6);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`,
        boxShadow: "0 30px 60px rgba(0,0,0,0.35)",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateY(${y}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Small black label chip (Vox "kicker"). */
export const Chip: React.FC<{ text: string; delay?: number; color?: string; style?: React.CSSProperties }> = ({
  text,
  delay = 0,
  color = C.ink,
  style,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - delay, [0, 6], [0, 1], clamp);
  const x = interpolate(frame - delay, [0, 8], [-30, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        display: "inline-block",
        background: color,
        color: C.white,
        fontFamily: "Mono",
        fontSize: 34,
        letterSpacing: 3,
        padding: "10px 20px",
        textTransform: "uppercase",
        opacity: o,
        transform: `translateX(${x}px)`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/**
 * Headline with the signature yellow highlighter sweep on chosen words.
 * Words wrapped in *asterisks* get highlighted.
 */
export const Headline: React.FC<{
  text: string;
  delay?: number;
  size?: number;
  highlightDelay?: number;
  color?: string;
  align?: "left" | "center";
}> = ({ text, delay = 0, size = 104, highlightDelay = 10, color = C.ink, align = "left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = text.split(" ");
  let hi = 0;
  return (
    <div
      style={{
        fontFamily: "Display",
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.05,
        color,
        letterSpacing: -2,
        textAlign: align,
      }}
    >
      {tokens.map((tok, i) => {
        const isHi = tok.startsWith("*");
        const word = tok.replace(/\*/g, "");
        const s = spring({ frame: frame - delay - i * 2, fps, config: { damping: 14, stiffness: 180 } });
        let sweep = 0;
        if (isHi) {
          const start = delay + highlightDelay + hi * 4;
          hi++;
          sweep = interpolate(frame, [start, start + 9], [0, 100], { ...clamp, easing: Easing.out(Easing.quad) });
        }
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              position: "relative",
              marginRight: size * 0.25,
              opacity: s,
              transform: `translateY(${(1 - s) * 40}px)`,
            }}
          >
            {isHi && (
              <span
                style={{
                  position: "absolute",
                  left: -8,
                  right: -8,
                  top: "18%",
                  bottom: "4%",
                  background: C.yellow,
                  transformOrigin: "left",
                  transform: `scaleX(${sweep / 100}) skewX(-6deg)`,
                  zIndex: -1,
                }}
              />
            )}
            <span style={{ position: "relative" }}>{word}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Counter that rolls a number up. */
export const Counter: React.FC<{ value: number; start: number; dur?: number; style?: React.CSSProperties }> = ({
  value,
  start,
  dur = 18,
  style,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + dur], [0, value], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <span style={style}>{fmt(Math.round(v / 1000) * 1000)}</span>;
};

export type ReceiptLine = { label: string; value: number; at: number; hot?: boolean };

/** Paper receipt with typed lines and a stamped total. Times are frames relative to the scene. */
export const Receipt: React.FC<{
  title: string;
  lines: ReceiptLine[];
  total: number;
  totalAt: number;
  appearAt: number;
}> = ({ title, lines, total, totalAt, appearAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - appearAt, fps, config: { damping: 15, stiffness: 120 } });
  const stamp = spring({ frame: frame - totalAt, fps, config: { damping: 9, stiffness: 200 } });
  const zig = Array.from({ length: 31 }, (_, i) => `${100 - (i / 30) * 100}% ${i % 2 === 0 ? 100 : 97}%`).join(",");
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        top: 560,
        transform: `translateY(${(1 - enter) * 900}px) rotate(${-2.5 + (1 - enter) * 8}deg)`,
        opacity: enter > 0.01 ? 1 : 0,
        filter: "drop-shadow(0 24px 30px rgba(0,0,0,0.35))",
      }}
    >
      <div
        style={{
          background: C.white,
          padding: "40px 48px 70px",
          fontFamily: "Mono",
          color: C.ink,
          clipPath: `polygon(0 0, 100% 0, ${zig})`,
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 4, textAlign: "center", opacity: 0.7 }}>{title}</div>
        <div style={{ borderTop: "4px dashed #999", margin: "22px 0" }} />
        {lines.map((l, i) => {
          const o = interpolate(frame - l.at, [0, 5], [0, 1], clamp);
          const x = interpolate(frame - l.at, [0, 6], [40, 0], clamp);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 40,
                margin: "14px 0",
                opacity: o,
                transform: `translateX(${x}px)`,
                background: l.hot ? C.yellow : "transparent",
                padding: l.hot ? "4px 10px" : 0,
                marginLeft: l.hot ? -10 : 0,
                marginRight: l.hot ? -10 : 0,
              }}
            >
              <span>{l.label}</span>
              <span>{fmt(l.value)}</span>
            </div>
          );
        })}
        <div style={{ borderTop: "4px dashed #999", margin: "22px 0" }} />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            opacity: frame >= totalAt ? 1 : 0,
            transform: `scale(${interpolate(stamp, [0, 1], [1.6, 1])})`,
            transformOrigin: "right center",
          }}
        >
          <span style={{ fontSize: 46 }}>TOTAL/MES</span>
          <span style={{ fontFamily: "Display", fontWeight: 900, fontSize: 84, background: C.yellow, padding: "0 12px" }}>
            <Counter value={total} start={totalAt} dur={14} />
          </span>
        </div>
      </div>
    </div>
  );
};

/** Rubber stamp text that slams in. */
export const Stamp: React.FC<{ text: string; at: number; style?: React.CSSProperties; color?: string; size?: number }> = ({
  text,
  at,
  style,
  color = C.red,
  size = 80,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 10, stiffness: 260 } });
  return (
    <div
      style={{
        position: "absolute",
        fontFamily: "Display",
        fontWeight: 900,
        fontSize: size,
        color,
        border: `10px solid ${color}`,
        padding: "8px 28px",
        textTransform: "uppercase",
        lineHeight: 1.05,
        background: "rgba(255,253,247,0.85)",
        transform: `rotate(-8deg) scale(${interpolate(s, [0, 1], [2.4, 1])})`,
        opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Little footnote at the bottom. */
export const Footnote: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      bottom: 52,
      left: 60,
      right: 60,
      fontFamily: "Body",
      fontSize: 24,
      color: "rgba(255,255,255,0.92)",
      textShadow: "0 2px 6px rgba(0,0,0,0.8)",
      textAlign: "center",
    }}
  >
    {text}
  </div>
);
