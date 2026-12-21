import React, { createContext, useContext } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import timeline from "../timeline.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  ink: "#1b1726",
  white: "#ffffff",
  gold: "#ffc93c",
  goldDark: "#e09a16",
  red: "#ef3b4f",
  redDark: "#b51f33",
  green: "#2fb37a",
  greenDark: "#1d7d54",
  purple: "#7b4bd6",
  purpleDark: "#4e2a9a",
  navy: "#2b2d6e",
  skin: "#f6c9a0",
  skinDark: "#e0a274",
  skin2: "#c98a5b",
  skin2Dark: "#a06a40",
  sky: "#7fd3ff",
  yellow: "#ffd23f",
};

export const OUT = 7; // grosor de contorno

export type Word = { text: string; start: number; end: number };
export type SceneData = {
  id: string;
  text: string;
  keywords: string[];
  start: number;
  duration: number;
  words: Word[];
};
export const TL = timeline as { total: number; scenes: SceneData[] };

export const sceneById = (id: string) => TL.scenes.find((s) => s.id === id)!;

// ---------- contexto de escena: tiempos de palabras en frames locales ----------
const SceneCtx = createContext<SceneData | null>(null);
export const SceneProvider: React.FC<{ scene: SceneData; children: React.ReactNode }> = ({
  scene,
  children,
}) => <SceneCtx.Provider value={scene}>{children}</SceneCtx.Provider>;

/** Frame local (dentro de la escena) en el que empieza la palabra i. */
export const useWordFrame = () => {
  const s = useContext(SceneCtx)!;
  return (i: number) => Math.round((s.words[Math.min(i, s.words.length - 1)].start - s.start) * FPS);
};
export const useSceneLength = () => {
  const s = useContext(SceneCtx)!;
  return Math.round(s.duration * FPS);
};

// ---------- animación ----------
export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const lerp = (
  f: number,
  inR: [number, number],
  outR: [number, number],
  easing: (t: number) => number = easeOut,
) =>
  interpolate(f, inR, outR, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const usePop = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (at: number, damping = 11, stiffness = 170) =>
    spring({ frame: frame - at, fps, config: { damping, stiffness, mass: 0.7 } });
};

/** Cámara 2D por keyframes: z = zoom, (x,y) = punto que queda en el centro. */
export type CamKey = { f: number; z: number; x: number; y: number };
export const Camera: React.FC<{
  keys: CamKey[];
  shakeAt?: number[];
  children: React.ReactNode;
}> = ({ keys, shakeAt = [], children }) => {
  const f = useCurrentFrame();
  const fr = keys.map((k) => k.f);
  const ip = (p: "z" | "x" | "y") =>
    keys.length === 1
      ? keys[0][p]
      : interpolate(f, fr, keys.map((k) => k[p]), {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: easeInOut,
        });
  let sx = 0;
  let sy = 0;
  for (const s of shakeAt) {
    const d = f - s;
    if (d >= 0 && d < 14) {
      const a = 22 * Math.exp(-d / 4);
      sx += Math.sin(d * 2.7) * a;
      sy += Math.cos(d * 3.3) * a;
    }
  }
  // deriva sutil continua para que nunca quede estático
  const dx = Math.sin(f / 47) * 6;
  const dy = Math.cos(f / 59) * 5;
  const z = ip("z");
  return (
    <g
      transform={`translate(${W / 2 + sx + dx} ${H / 2 + sy + dy}) scale(${z}) translate(${-ip(
        "x",
      )} ${-ip("y")})`}
    >
      {children}
    </g>
  );
};

/** SVG a pantalla completa 1080x1920 con defs compartidos. */
export const Stage: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg }) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute", inset: 0, background: bg ?? C.ink }}
  >
    <Defs />
    {children}
  </svg>
);

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gPurple" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#9a71ee" />
      <stop offset="0.6" stopColor={C.purple} />
      <stop offset="1" stopColor={C.purpleDark} />
    </radialGradient>
    <radialGradient id="gSkin" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#ffe0c2" />
      <stop offset="0.65" stopColor={C.skin} />
      <stop offset="1" stopColor={C.skinDark} />
    </radialGradient>
    <radialGradient id="gSkin2" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#e3a87a" />
      <stop offset="0.65" stopColor={C.skin2} />
      <stop offset="1" stopColor={C.skin2Dark} />
    </radialGradient>
    <radialGradient id="gGold" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#fff1a8" />
      <stop offset="0.55" stopColor={C.gold} />
      <stop offset="1" stopColor={C.goldDark} />
    </radialGradient>
    <linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#47d39a" />
      <stop offset="1" stopColor={C.greenDark} />
    </linearGradient>
    <linearGradient id="gRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ff6b7a" />
      <stop offset="1" stopColor={C.redDark} />
    </linearGradient>
    <linearGradient id="gLeather" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b9773f" />
      <stop offset="1" stopColor="#7c4a22" />
    </linearGradient>
    <linearGradient id="gRay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="gVignette" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.55" />
    </radialGradient>
    <radialGradient id="gGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
      <stop offset="1" stopColor="#fff" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="gShadow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#000" stopOpacity="0.35" />
      <stop offset="1" stopColor="#000" stopOpacity="0" />
    </radialGradient>
    <filter id="fGrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
      <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0" />
    </filter>
    <filter id="fSoft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="fBlur6" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
  </defs>
);

/** Viñeta + grano + rayos de luz: el "acabado cinematográfico". */
export const Finish: React.FC<{ rays?: boolean; rayColor?: string; rayX?: number }> = ({
  rays = true,
  rayColor = "#fff6d0",
  rayX = 760,
}) => {
  const f = useCurrentFrame();
  return (
    <g pointerEvents="none">
      {rays && (
        <g opacity={0.35 + 0.1 * Math.sin(f / 20)} style={{ mixBlendMode: "screen" }}>
          {[-26, -12, 2, 16].map((a, i) => (
            <polygon
              key={i}
              points={`${rayX - 30},-60 ${rayX + 30},-60 ${rayX + 260},1500 ${rayX - 60},1500`}
              fill={rayColor}
              opacity={0.16 + 0.06 * Math.sin(f / 15 + i * 1.7)}
              transform={`rotate(${a + Math.sin(f / 40 + i) * 2} ${rayX} -60)`}
              filter="url(#fBlur6)"
            />
          ))}
        </g>
      )}
      <rect width={W} height={H} fill="url(#gVignette)" />
      <rect width={W} height={H} filter="url(#fGrain)" opacity={0.6} />
    </g>
  );
};

/** Texto con contorno negro grueso (estilo cartoon). */
export const Label: React.FC<{
  x: number;
  y: number;
  size: number;
  children: React.ReactNode;
  fill?: string;
  stroke?: string;
  sw?: number;
  anchor?: "start" | "middle" | "end";
  rotate?: number;
  family?: string;
}> = ({ x, y, size, children, fill = C.white, stroke = C.ink, sw, anchor = "middle", rotate = 0, family }) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fontFamily={family ?? "Fredoka"}
    fontWeight={700}
    textAnchor={anchor}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw ?? size * 0.16}
    strokeLinejoin="round"
    paintOrder="stroke"
    transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
  >
    {children}
  </text>
);

/** Sombra de contacto en el suelo. */
export const GroundShadow: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill="url(#gShadow)" />
);
