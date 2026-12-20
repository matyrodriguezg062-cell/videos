import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { easeInOut, H, track, W } from "../lib/anim";

export type CamKey = {
  /** frame */
  f: number;
  /** focus point in scene coordinates (1080x1920 space) */
  x: number;
  y: number;
  /** zoom */
  z: number;
  /** rotation in degrees */
  r?: number;
};

/**
 * Virtual camera: moves/zooms over a 1080x1920 "world". Keyframes are eased
 * so every move starts and ends softly; `drift` adds a constant slow handheld
 * float so frames are never fully static.
 */
export const Camera: React.FC<{
  keys: CamKey[];
  children: React.ReactNode;
  drift?: number;
  offset?: { x: number; y: number; r: number };
  easing?: (t: number) => number;
}> = ({ keys, children, drift = 1, offset, easing = easeInOut }) => {
  const frame = useCurrentFrame();
  const k = (sel: (c: CamKey) => number) =>
    track(
      frame,
      keys.map((c) => [c.f, sel(c)] as [number, number]),
      easing,
    );
  const x = k((c) => c.x) + Math.sin(frame / 37) * 6 * drift;
  const y = k((c) => c.y) + Math.cos(frame / 43) * 6 * drift;
  const z = k((c) => c.z) * (1 + Math.sin(frame / 50) * 0.004 * drift);
  const r = k((c) => c.r ?? 0) + Math.sin(frame / 61) * 0.25 * drift;
  const o = offset ?? { x: 0, y: 0, r: 0 };

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: W,
          height: H,
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: `translate(${W / 2 + o.x}px, ${H / 2 + o.y}px) rotate(${r + o.r}deg) scale(${z}) translate(${-x}px, ${-y}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** Full-canvas SVG in world coordinates. */
export const Stage: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}
  >
    {children}
  </svg>
);
