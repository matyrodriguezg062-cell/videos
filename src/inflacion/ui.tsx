import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const C = {
  paper: "#F1E9DA",
  ink: "#1B1B1B",
  yellow: "#F5C542",
  coral: "#E4572E",
  teal: "#2A9D8F",
  mute: "#8A8172",
};

// true en la versión vertical (9:16)
export const useVertical = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

export const HEAD = "ArchivoBlack, sans-serif";
export const BODY = "Archivo, sans-serif";

export const Fonts: React.FC = () => (
  <style>{`
    @font-face { font-family: ArchivoBlack; src: url(${staticFile("fonts/ArchivoBlack.woff2")}) format('woff2'); }
    @font-face { font-family: Archivo; font-weight: 500; src: url(${staticFile("fonts/Archivo-500.woff2")}) format('woff2'); }
    @font-face { font-family: Archivo; font-weight: 700; src: url(${staticFile("fonts/Archivo-700.woff2")}) format('woff2'); }
  `}</style>
);

// Textura de papel + viñeta, encima de todo.
export const PaperGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3) % 5; // grano "vivo", como film
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.16, mixBlendMode: "multiply" }}>
        <filter id={`n${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#n${seed})`} />
      </svg>
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(60,40,10,0.28) 100%)" }}
      />
    </AbsoluteFill>
  );
};

// Imagen con movimiento lento (Ken Burns) y entrada con "pop".
export const KenBurns: React.FC<{
  src: string;
  dur: number;
  from?: number;
  to?: number;
  panX?: number;
  panY?: number;
  focusX?: number; // % horizontal del sujeto, para el encuadre vertical
}> = ({ src, dur, from = 1.04, to = 1.14, panX = -30, panY = 0, focusX = 25 }) => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const scale = interpolate(p, [0, 1], [from, to]) * interpolate(enter, [0, 1], [1.08, 1]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.paper, ...(vertical ? { height: 1080 } : {}) }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: vertical ? `${focusX}% 50%` : "50% 50%",
          transform: `scale(${scale}) translate(${panX * p}px, ${panY * p}px)`,
          opacity: interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" }),
        }}
      />
    </AbsoluteFill>
  );
};

// Texto con marcador amarillo que se "pinta" detrás (firma Vox).
export const Highlight: React.FC<{
  children: React.ReactNode;
  delay?: number;
  color?: string;
  size?: number;
  textColor?: string;
}> = ({ children, delay = 0, color = C.yellow, size = 84, textColor = C.ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: 14 });
  const op = interpolate(frame - delay, [0, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <span style={{ position: "relative", display: "inline-block", opacity: op, padding: "0 14px", whiteSpace: "nowrap" }}>
      <span
        style={{
          position: "absolute",
          left: 0,
          top: "12%",
          height: "80%",
          width: `${w * 100}%`,
          background: color,
          transform: "skewX(-6deg) rotate(-1deg)",
        }}
      />
      <span style={{ position: "relative", fontFamily: HEAD, fontSize: size, color: textColor, lineHeight: 1.12 }}>
        {children}
      </span>
    </span>
  );
};

// Entrada simple: sube y aparece.
export const PopIn: React.FC<{ delay?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  delay = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 12, mass: 0.5 } });
  return (
    <div
      style={{
        transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`,
        opacity: frame < delay ? 0 : Math.min(1, s * 1.5),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Subtítulos por bloques, sincronizados por proporción de caracteres.
export const Subtitles: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  const chunks: string[] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    const end = /[.?!…:]$/.test(w);
    if (cur.length >= (vertical ? 5 : 7) || (end && cur.length >= 2)) {
      chunks.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur.join(" "));
  const total = text.length;
  let acc = 0;
  const t = frame / fps;
  let active = chunks[chunks.length - 1];
  for (const ch of chunks) {
    const start = (acc / total) * dur;
    acc += ch.length + 1;
    const end = (acc / total) * dur;
    if (t >= start && t < end) {
      active = ch;
      break;
    }
  }
  if (t > dur + 0.15) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: vertical ? 290 : 56 }}>
      <div
        style={{
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: vertical ? 50 : 44,
          color: "#fff",
          background: "rgba(20,20,20,0.82)",
          padding: "10px 26px",
          borderRadius: 6,
          maxWidth: vertical ? 940 : 1500,
          textAlign: "center",
        }}
      >
        {active}
      </div>
    </AbsoluteFill>
  );
};

export const Source: React.FC<{ text: string; right?: boolean; top?: number }> = ({ text, right, top = 40 }) => (
  <div
    style={{
      position: "absolute",
      ...(right ? { right: 60 } : { left: 60 }),
      top,
      fontFamily: BODY,
      fontWeight: 500,
      fontSize: 24,
      color: C.mute,
      letterSpacing: 1,
      textTransform: "uppercase",
    }}
  >
    {text}
  </div>
);
