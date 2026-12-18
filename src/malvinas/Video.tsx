import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import timeline from "./timeline.json";

const TITLE = "AntonLocal";
const BODY = "InterLocal";
loadFont({ family: TITLE, url: staticFile("malvinas/fonts/anton.woff2") });
loadFont({ family: BODY, url: staticFile("malvinas/fonts/inter900.woff2"), weight: "900" });

const CELESTE = "#74ACDF";
const YELLOW = "#FFD84D";
const INK = "#1B1B1B";
const RED = "#D7342A";
const PAPER = "#EFE6D2";

type Word = { w: string; s: number; e: number };
type Seg = { id: string; start: number; dur: number; end: number; words: Word[] };
type Sfx = { name: string; t: number; vol: number };

const T = timeline as {
  fps: number;
  totalFrames: number;
  segs: Seg[];
  sfx: Sfx[];
  scenes: { id: string; img: string; from: number; to: number }[];
  marks: Record<string, number>;
};

const f = (sec: number) => Math.round(sec * T.fps);
const seg = (id: string) => T.segs.find((s) => s.id === id)!;

/* ---------- primitives ---------- */

const PaperBg: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3) % 6;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.55, mixBlendMode: "multiply" }}>
        <filter id={`n${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={seed} />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.55 0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#n${seed})`} />
      </svg>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(60,40,10,0.35) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = frame % 8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.35 }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={seed * 13} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** A photo cut-out with white border, slow Ken Burns zoom and spring entrance. */
const Cutout: React.FC<{
  src: string;
  rotate?: number;
  top?: number;
  height?: number;
  dir?: 1 | -1;
  dur: number;
}> = ({ src, rotate = -2, top = 250, height = 1050, dir = 1, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const x = interpolate(enter, [0, 1], [dir * 1200, 0]);
  const zoom = interpolate(frame, [0, dur], [1.05, 1.18]);
  const pan = interpolate(frame, [0, dur], [0, -40 * dir]);
  const width = 880;
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - width) / 2,
        top,
        width,
        height,
        transform: `translateX(${x}px) rotate(${rotate}deg)`,
        background: "#fbf8f0",
        padding: 18,
        boxShadow: "0 30px 60px rgba(40,25,0,0.35), 0 4px 10px rgba(0,0,0,0.25)",
      }}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative" }}>
        <Img
          src={staticFile(`malvinas/img/${src}`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${zoom}) translateX(${pan}px)`,
            filter: "sepia(0.35) contrast(1.15) saturate(0.85)",
          }}
        />
        {/* halftone dots */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(0,0,0,0.22) 1.2px, transparent 1.6px)",
            backgroundSize: "7px 7px",
            mixBlendMode: "multiply",
          }}
        />
      </div>
      {/* tape */}
      <div
        style={{
          position: "absolute",
          top: -26,
          left: width / 2 - 90,
          width: 180,
          height: 52,
          background: "rgba(255,240,180,0.75)",
          transform: "rotate(3deg)",
          boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
        }}
      />
    </div>
  );
};

/** Highlighter-marker text: yellow bar sweeps behind words. */
const Marker: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  color?: string;
  bg?: string;
  top: number;
  rotate?: number;
  font?: string;
}> = ({ children, delay = 0, size = 110, color = INK, bg = YELLOW, top, rotate = -2, font = TITLE }) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 160 } });
  const sweep = interpolate(frame, [3, 14], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (frame < 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${pop}) rotate(${rotate}deg)`,
      }}
    >
      <div style={{ position: "relative", padding: "6px 26px" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "18%",
            bottom: "8%",
            width: `${sweep}%`,
            background: bg,
            borderRadius: 6,
            transform: "skewX(-6deg)",
          }}
        />
        <div
          style={{
            position: "relative",
            fontFamily: font,
            fontSize: size,
            color,
            lineHeight: 1.05,
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: 1,
            whiteSpace: "pre-line",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

/** Rubber-stamp effect. */
const Stamp: React.FC<{ text: string; delay?: number; top: number; color?: string; size?: number; rotate?: number }> = ({
  text,
  delay = 0,
  top,
  color = RED,
  size = 120,
  rotate = -12,
}) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  if (frame < 0) return null;
  const s = spring({ frame, fps, config: { damping: 9, stiffness: 220 } });
  const scale = interpolate(s, [0, 1], [2.6, 1]);
  const op = interpolate(frame, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: op,
        transform: `scale(${scale}) rotate(${rotate}deg)`,
      }}
    >
      <div
        style={{
          border: `12px solid ${color}`,
          borderRadius: 18,
          padding: "8px 34px",
          color,
          fontFamily: TITLE,
          fontSize: size,
          textTransform: "uppercase",
          background: "rgba(255,255,255,0.08)",
          maskImage: "radial-gradient(circle at 30% 40%, black 60%, rgba(0,0,0,0.75) 100%)",
          textAlign: "center",
          lineHeight: 1,
          whiteSpace: "pre-line",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Chip: React.FC<{ text: string; delay: number; x: number; y: number; bg?: string; color?: string; size?: number; rotate?: number }> = ({
  text,
  delay,
  x,
  y,
  bg = INK,
  color = "white",
  size = 56,
  rotate = 0,
}) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  if (frame < 0) return null;
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${s}) rotate(${rotate}deg)`,
        background: bg,
        color,
        fontFamily: BODY,
        fontWeight: 900,
        fontSize: size,
        padding: "14px 30px",
        borderRadius: 14,
        boxShadow: "0 10px 24px rgba(0,0,0,0.3)",
        whiteSpace: "nowrap",
        textTransform: "uppercase",
      }}
    >
      {text}
    </div>
  );
};

const CheckItem: React.FC<{ text: string; delay: number; y: number; size?: number }> = ({ text, delay, y, size = 92 }) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  if (frame < 0) return null;
  const s = spring({ frame, fps, config: { damping: 14 } });
  const tick = interpolate(frame, [4, 12], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: y,
        display: "flex",
        alignItems: "center",
        gap: 26,
        transform: `translateX(${(1 - s) * -400}px)`,
        opacity: s,
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          background: "white",
          border: `6px solid ${INK}`,
          borderRadius: 10,
          position: "relative",
        }}
      >
        <svg viewBox="0 0 40 40" style={{ position: "absolute", inset: -6, width: 84, height: 84 }}>
          <path
            d="M8 21 L17 30 L34 9"
            stroke={RED}
            strokeWidth={6}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={40}
            strokeDashoffset={tick}
          />
        </svg>
      </div>
      <div
        style={{
          fontFamily: TITLE,
          fontSize: size,
          lineHeight: 1.05,
          whiteSpace: "pre-line",
          color: INK,
          background: "rgba(251,248,240,0.92)",
          padding: "0 18px",
          textTransform: "uppercase",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ---------- overlays always on top ---------- */

const Header: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = frame / T.totalFrames;
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 16, background: "rgba(0,0,0,0.12)" }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, background: CELESTE }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 60,
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontFamily: BODY,
          fontWeight: 900,
          fontSize: 38,
          color: INK,
          letterSpacing: 2,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 54, height: 36, border: `3px solid ${INK}` }}>
          <div style={{ flex: 1, background: CELESTE }} />
          <div style={{ flex: 1, background: "white", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ width: 9, height: 9, borderRadius: 9, background: "#F6B40E" }} />
          </div>
          <div style={{ flex: 1, background: CELESTE }} />
        </div>
        LEY MALVINAS · EN 60 SEGUNDOS
      </div>
    </>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / T.fps;
  const s = T.segs.find((x) => t >= x.start - 0.05 && t <= x.end + 0.25);
  if (!s) return null;
  // group words into chunks of ~5
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  s.words.forEach((w) => {
    cur.push(w);
    const endPunct = /[.,?:!…]$/.test(w.w);
    if (cur.length >= 5 || (endPunct && cur.length >= 2)) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c) => t < c[c.length - 1].e + 0.05) ?? chunks[chunks.length - 1];
  return (
    <div
      style={{
        position: "absolute",
        bottom: 250,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "6px 16px",
      }}
    >
      {chunk.map((w, i) => {
        const active = t >= w.s && t < w.e + 0.02;
        const past = t >= w.e;
        return (
          <span
            key={i}
            style={{
              fontFamily: BODY,
              fontWeight: 900,
              fontSize: 68,
              color: active ? INK : "white",
              background: active ? YELLOW : "transparent",
              borderRadius: 10,
              padding: "0 10px",
              WebkitTextStroke: active ? "0px" : "3px #111",
              paintOrder: "stroke fill",
              textShadow: active ? "none" : "0 5px 0 rgba(0,0,0,0.6)",
              opacity: past || active ? 1 : 0.92,
              transform: `scale(${active ? 1.08 : 1})`,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- scenes ---------- */

const SceneWrap: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={f(from)} durationInFrames={Math.max(1, f(to) - f(from))}>
    {children}
  </Sequence>
);

const rel = (id: string, sec: number, scenesFrom: number) => f(seg(id).start + sec - scenesFrom);

const Scenes: React.FC = () => {
  const sc = (id: string) => T.scenes.find((s) => s.id === id)!;
  const d = (id: string) => f(sc(id).to - sc(id).from);
  const at = (id: string, sec: number) => rel(id, sec, sc(id).from);

  return (
    <>
      {/* 1 — media sancion */}
      <SceneWrap from={sc("s01").from} to={sc("s01").to}>
        <Cutout src={sc("s01").img} dur={d("s01")} rotate={-3} />
        <Marker top={1160} size={150} delay={at("s01", 1.2)} bg={CELESTE}>
          {"Ley Malvinas"}
        </Marker>
        <Chip text="Media sanción en Diputados" delay={at("s01", 2.0)} x={540} y={1390} bg={INK} size={50} rotate={-2} />
      </SceneWrap>

      {/* 2 — buffet libre */}
      <SceneWrap from={sc("s02").from} to={sc("s02").to}>
        <Cutout src={sc("s02").img} dur={d("s02")} rotate={2} dir={-1} />
        <Stamp text={"Buffet\ncerrado"} top={560} size={160} delay={at("s02", 2.2)} />
      </SceneWrap>

      {/* 3 — votacion */}
      <SceneWrap from={sc("s03").from} to={sc("s03").to}>
        <Cutout src={sc("s03").img} dur={d("s03")} rotate={-1.5} />
        <Marker top={340} size={72} delay={at("s03", 0.5)}>
          {"Defensa de la\nSoberanía Nacional"}
        </Marker>
        <Scoreboard delay={at("s03", 2.6)} />
      </SceneWrap>

      {/* 4 — que castiga */}
      <SceneWrap from={sc("s04").from} to={sc("s04").to}>
        <Cutout src={sc("s04").img} dur={d("s04")} rotate={2} dir={-1} />
        <Marker top={1150} size={84} delay={at("s04", 2.4)}>
          {"sin autorización\nargentina"}
        </Marker>
        <Chip text="Pesca" delay={at("s04", 4.3)} x={540} y={420} bg={INK} size={72} rotate={-3} />
        <Chip text="Petróleo" delay={at("s04", 4.8)} x={540} y={560} bg={CELESTE} color={INK} size={72} rotate={2} />
        <Chip text="Minería" delay={at("s04", 5.3)} x={540} y={700} bg={RED} size={72} rotate={-2} />
      </SceneWrap>

      {/* 5 — penas */}
      <SceneWrap from={sc("s05").from} to={sc("s05").to}>
        <div style={{ opacity: 0.55 }}>
          <Cutout src={sc("s05").img} dur={d("s05")} rotate={-1} />
        </div>
        <CheckItem text={"Hasta 20 años\nde prisión"} y={380} size={78} delay={at("s05", 0.9)} />
        <CheckItem text={"Multas en barriles\nde petróleo"} y={640} size={78} delay={at("s05", 2.4)} />
        <CheckItem text={"Inhabilitación\nhasta 20 años"} y={900} size={78} delay={at("s05", 4.1)} />
      </SceneWrap>

      {/* 6 — asado */}
      <SceneWrap from={sc("s06").from} to={sc("s06").to}>
        <Cutout src={sc("s06").img} dur={d("s06")} rotate={1.5} dir={-1} />
        <Chip text="Calamar trucho" delay={at("s06", 0.7)} x={540} y={380} bg={INK} size={64} rotate={-4} />
        <Marker top={1150} size={96} delay={at("s06", 1.8)}>
          {"más caro que\nun asado"}
        </Marker>
        <Chip text="en Puerto Madero" delay={at("s06", 2.8)} x={540} y={1400} bg={RED} size={56} rotate={3} />
      </SceneWrap>

      {/* 7 — juicio en ausencia */}
      <SceneWrap from={sc("s07").from} to={sc("s07").to}>
        <Cutout src={sc("s07").img} dur={d("s07")} rotate={-2} />
        <Stamp text={"Juicio en\nausencia"} top={520} size={140} delay={at("s07", 1.6)} />
        <Chip text="¿Hacerse el distraído? No va más" delay={at("s07", 2.8)} x={540} y={1300} bg={INK} size={44} rotate={-2} />
      </SceneWrap>

      {/* 8 — consejo */}
      <SceneWrap from={sc("s08").from} to={sc("s08").to}>
        <Cutout src={sc("s08").img} dur={d("s08")} rotate={2} dir={-1} />
        <Marker top={320} size={88} delay={at("s08", 0.9)}>
          {"Consejo de\nAsuntos Estratégicos"}
        </Marker>
        <Chip text="Lo preside el Presidente" delay={at("s08", 3.0)} x={540} y={1180} bg={INK} size={52} rotate={-2} />
        <Chip text="Control del Congreso" delay={at("s08", 4.1)} x={540} y={1300} bg={CELESTE} color={INK} size={52} rotate={2} />
      </SceneWrap>

      {/* 9 — con hechos */}
      <SceneWrap from={sc("s09").from} to={sc("s09").to}>
        <Cutout src={sc("s09").img} dur={d("s09")} rotate={-1.5} />
        <Marker top={330} size={96} delay={at("s09", 2.2)} bg="#FBF8F0">
          {"no se declama"}
        </Marker>
        <Marker top={1150} size={110} delay={at("s09", 3.2)} bg={CELESTE}>
          {"se defiende\ncon hechos"}
        </Marker>
      </SceneWrap>

      {/* 10 — cierre */}
      <SceneWrap from={sc("s10").from} to={sc("s10").to}>
        <Cutout src={sc("s10").img} dur={d("s10")} rotate={1} dir={-1} />
        <Chip text="Próxima parada: Senado" delay={at("s10", 0.4)} x={540} y={350} bg={INK} size={60} rotate={-3} />
        <Sticker delay={at("s10", 2.2)} />
        <Chip text="Compartilo ↗" delay={at("s10", 3.6)} x={540} y={1300} bg={RED} size={72} rotate={-3} />
      </SceneWrap>
    </>
  );
};

const Scoreboard: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  if (frame < 0) return null;
  const s = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const count = (n: number) => Math.round(interpolate(frame, [4, 30], [0, n], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const box = (label: string, n: number, bg: string, color: string) => (
    <div style={{ background: bg, color, padding: "18px 34px", borderRadius: 16, textAlign: "center", boxShadow: "0 12px 26px rgba(0,0,0,0.35)" }}>
      <div style={{ fontFamily: TITLE, fontSize: 150, lineHeight: 1 }}>{count(n)}</div>
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 40, textTransform: "uppercase" }}>{label}</div>
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        top: 1020,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 30,
        transform: `scale(${s}) rotate(-2deg)`,
      }}
    >
      {box("a favor", 138, CELESTE, INK)}
      <div style={{ fontFamily: TITLE, fontSize: 80, color: INK }}>VS</div>
      {box("en contra", 110, INK, "white")}
    </div>
  );
};

const Sticker: React.FC<{ delay: number }> = ({ delay }) => {
  const frame = useCurrentFrame() - delay;
  const { fps } = useVideoConfig();
  if (frame < 0) return null;
  const s = spring({ frame, fps, config: { damping: 8, stiffness: 200 } });
  return (
    <div
      style={{
        position: "absolute",
        top: 640,
        left: 540,
        width: 520,
        height: 520,
        marginLeft: -260,
        borderRadius: "50%",
        background: CELESTE,
        border: "14px solid white",
        boxShadow: "0 16px 30px rgba(0,0,0,0.4)",
        transform: `scale(${s}) rotate(-10deg)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: TITLE,
        color: "white",
        textAlign: "center",
        textShadow: "0 3px 0 rgba(0,0,0,0.25)",
      }}
    >
      <div style={{ fontSize: 62, lineHeight: 1 }}>LAS MALVINAS</div>
      <div style={{ width: 380, height: 70, background: "white", margin: "16px 0", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 46, height: 46, borderRadius: 46, background: "#F6B40E" }} />
      </div>
      <div style={{ fontSize: 62, lineHeight: 1 }}>SON ARGENTINAS</div>
    </div>
  );
};

/* ---------- audio ---------- */

const voiceActive = (frame: number) => {
  const t = frame / T.fps;
  return T.segs.some((s) => t >= s.start - 0.15 && t <= s.end + 0.15);
};

const AudioLayer: React.FC = () => {
  return (
    <>
      {T.segs.map((s) => (
        <Sequence key={s.id} from={f(s.start)} durationInFrames={f(s.dur) + 6}>
          <Audio src={staticFile(`malvinas/vo/${s.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Audio
        src={staticFile("malvinas/music.wav")}
        volume={(fr) => {
          // duck under the voice, rise in the gaps, fade in/out
          const fadeIn = interpolate(fr, [0, 15], [0, 1], { extrapolateRight: "clamp" });
          const fadeOut = interpolate(fr, [T.totalFrames - 45, T.totalFrames], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          let base = voiceActive(fr) ? 0.11 : 0.26;
          // smooth the duck over a few frames
          let acc = 0;
          for (let k = -4; k <= 4; k++) acc += voiceActive(fr + k) ? 0.11 : 0.26;
          base = acc / 9;
          return base * fadeIn * fadeOut;
        }}
      />
      {T.sfx.map((s, i) => (
        <Sequence key={i} from={f(s.t)} durationInFrames={f(1.6)}>
          <Audio src={staticFile(`malvinas/sfx/${s.name}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </>
  );
};

export const MalvinasVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <PaperBg />
      <Scenes />
      <Captions />
      <Header />
      <Grain />
      <AudioLayer />
    </AbsoluteFill>
  );
};

export const MALVINAS_TOTAL = T.totalFrames;
export const MALVINAS_FPS = T.fps;
