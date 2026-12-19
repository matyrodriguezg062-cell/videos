import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const W = 1080;
export const H = 1920;
export const INK = "#1d1424";
export const SW = 7; // grosor de contorno estándar

export const C = {
  sky1: "#5fc4f0",
  sky2: "#bfeaff",
  sun: "#ffd25e",
  pink: "#f59fb4",
  turquoise: "#3fc6b8",
  yellow: "#ffcf4d",
  coral: "#ff7a5c",
  lilac: "#b49cf0",
  cream: "#fff3dc",
  skin: "#a8673f",
  skinShade: "#86502f",
  touristSkin: "#f6b89a",
  night1: "#0c1230",
  night2: "#24305e",
  dusk1: "#ff9a62",
  dusk2: "#6b4fa0",
  gold: "#ffd23f",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** interpolate con clamp y easing suave por defecto */
export const tw = (
  f: number,
  input: number[],
  output: number[],
  ease: (t: number) => number = Easing.bezier(0.45, 0, 0.2, 1),
) => interpolate(f, input, output, { ...clamp, easing: ease });

export const useSpr = (delay = 0, damping = 12, stiffness = 120) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness, mass: 0.8 } });
};

/** oscilación suave (respiración, balanceo) */
export const wob = (f: number, period: number, amp: number, phase = 0) =>
  Math.sin(((f / period) * Math.PI * 2) + phase) * amp;

/** parpadeo cada ~periodo frames: devuelve escalaY de ojos */
export const blink = (f: number, period = 95, offset = 0) => {
  const p = (f + offset) % period;
  return p < 3 ? 0.12 : p < 5 ? 0.5 : 1;
};

/** Cámara: zoom y paneo sobre la escena (coordenadas de 1080x1920).
 *  Centra el punto (x, y) y limita el encuadre para no mostrar bordes vacíos. */
export const Camera: React.FC<{
  zoom: number;
  x?: number;
  y?: number;
  rotate?: number;
  children: React.ReactNode;
  free?: boolean; // sin límite horizontal (escenas más anchas que el cuadro)
}> = ({ zoom, x = W / 2, y = H / 2, rotate = 0, children, free }) => {
  let tx = W / 2 - zoom * x;
  let ty = H / 2 - zoom * y;
  if (!free) tx = Math.min(0, Math.max(W - zoom * W, tx));
  ty = Math.min(0, Math.max(H - zoom * H, ty));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "0 0",
        transform: `translate(${tx}px, ${ty}px) scale(${zoom}) rotate(${rotate}deg)`,
      }}
    >
      {children}
    </div>
  );
};

/** Lienzo SVG a pantalla completa */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** Textura de grano + viñeta cinematográfica sobre todo el cuadro */
export const Grain: React.FC<{ seed: number; vignette?: number }> = ({ seed, vignette = 0.45 }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs>
      <filter id={`grain${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} />
        <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.55 0" />
      </filter>
      <radialGradient id="vig" cx="50%" cy="48%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#0a0612" stopOpacity={vignette} />
      </radialGradient>
    </defs>
    <rect width={W} height={H} filter={`url(#grain${seed})`} opacity={0.18} style={{ mixBlendMode: "overlay" }} />
    <rect width={W} height={H} fill="url(#vig)" />
  </svg>
);

/** Rayos de luz volumétrica */
export const LightRays: React.FC<{ x: number; y: number; color?: string; opacity?: number; f: number; spread?: number; len?: number }> = ({
  x, y, color = "#fff6c8", opacity = 0.25, f, spread = 70, len = 2200,
}) => {
  const rays = [-34, -20, -8, 4, 15, 27, 40];
  return (
    <g style={{ mixBlendMode: "screen" }}>
      {rays.map((a, i) => {
        const ang = ((a + 90 + wob(f, 140 + i * 13, 2.5, i)) * Math.PI) / 180;
        const w = (spread / 2) * (0.6 + (i % 3) * 0.3);
        const ex = x + Math.cos(ang) * len;
        const ey = y + Math.sin(ang) * len;
        const px = -Math.sin(ang) * w * 4;
        const py = Math.cos(ang) * w * 4;
        return (
          <polygon
            key={i}
            points={`${x},${y} ${ex + px},${ey + py} ${ex - px},${ey - py}`}
            fill={color}
            opacity={opacity * (0.5 + 0.5 * Math.abs(Math.sin(f / 50 + i)))}
            filter="url(#softblur)"
          />
        );
      })}
    </g>
  );
};

/** Filtros compartidos: desenfoque suave, sombra de contacto */
export const SharedDefs: React.FC = () => (
  <defs>
    <filter id="softblur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="18" />
    </filter>
    <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="14" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

export const Shadow: React.FC<{ cx: number; cy: number; rx: number; ry?: number; o?: number }> = ({ cx, cy, rx, ry, o = 0.28 }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry ?? rx * 0.18} fill="#1d1030" opacity={o} filter="url(#blur6)" />
);
