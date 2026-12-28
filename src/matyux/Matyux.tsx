import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { FPS, Line, LINES, PLACA, Shot, SHOTS, TOTAL } from "./timeline";

const f = (s: number) => Math.round(s * FPS);
const asset = (name: string) => staticFile(`matyux/${name}`);
const FONT = "'Poppins', sans-serif";
const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

const cover: React.CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

/** Oficina: la puerta se abre y la cámara entra. */
const OfficeReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const open = interpolate(frame, [3, 24], [0, -104], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const zoom = interpolate(frame, [10, f(2.1)], [1, 1.16], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const light = interpolate(frame, [3, 20], [0.55, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0a08" }}>
      <AbsoluteFill
        style={{ transform: `scale(${zoom})`, transformOrigin: "50% 42%" }}
      >
        <Img
          src={asset("d1.jpg")}
          style={{ ...cover, filter: `brightness(${light})` }}
        />
        {/* Hueco de la puerta dentro del fotograma */}
        <div
          style={{
            position: "absolute",
            left: "11.4%",
            top: "6.8%",
            width: "76.2%",
            height: "91.8%",
            perspective: 2200,
          }}
        >
          <Img
            src={asset("puerta.jpg")}
            style={{
              ...cover,
              objectFit: "fill",
              transformOrigin: "0% 50%",
              transform: `rotateY(${open}deg)`,
              backfaceVisibility: "hidden",
              opacity: interpolate(open, [-90, -80], [0, 1], clamp),
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const n = f(shot.dur);
  if (shot.kind === "still") return <OfficeReveal />;
  return (
    <AbsoluteFill>
      <OffthreadVideo
        muted
        src={asset(`${shot.id}.mp4`)}
        trimBefore={f(shot.trim ?? 0)}
        playbackRate={shot.rate ?? 1}
        style={{
          ...cover,
          transform: `scale(${interpolate(frame, [0, n], [1, 1.025])})`,
        }}
      />
    </AbsoluteFill>
  );
};

const Subtitle: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 3], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        bottom: 440,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: 56,
        lineHeight: 1.2,
        color: "#fff",
        opacity,
        textWrap: "balance",
        textShadow: "0 3px 6px rgba(0,0,0,.85), 0 0 22px rgba(0,0,0,.55)",
      }}
    >
      {line.text}
    </div>
  );
};

const Placa: React.FC = () => {
  const frame = useCurrentFrame();
  const a = (from: number) => ({
    opacity: interpolate(frame, [from, from + 9], [0, 1], clamp),
    transform: `translateY(${interpolate(frame, [from, from + 12], [26, 0], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    })}px)`,
  });
  const blink = frame > 36 && Math.floor(frame / 12) % 2 === 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0908", fontFamily: FONT }}>
      <Img
        src={asset("d1.jpg")}
        style={{
          ...cover,
          filter: "brightness(.26) blur(9px)",
          transform: `scale(${interpolate(frame, [0, f(PLACA.dur)], [1.1, 1.18])})`,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 100px",
          textAlign: "center",
          gap: 64,
        }}
      >
        <div
          style={{
            ...a(2),
            color: "#fff",
            fontWeight: 700,
            fontSize: 92,
            lineHeight: 1.12,
            textWrap: "balance",
          }}
        >
          Hay trabajos que se explican abriendo la puerta.
        </div>
        <div
          style={{ ...a(12), color: "#ffb14a", fontWeight: 600, fontSize: 60 }}
        >
          @matyux._
        </div>
        <div style={a(19)}>
          <div
            style={{
              background: blink ? "#6fe06a" : "#46c13f",
              borderRadius: 24,
              color: "#071006",
              fontWeight: 700,
              fontSize: 54,
              padding: "30px 48px",
            }}
          >
            Escribime DEMO por DM
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{
  file: string;
  at: number;
  dur: number;
  volume: number;
}> = ({ file, at, dur, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(dur)} layout="none">
    <Audio src={asset(`${file}.wav`)} volume={volume} />
  </Sequence>
);

const musicVolume = (frame: number) => {
  const t = frame / FPS;
  const talking = LINES.some(
    (l) => t > l.from - 0.15 && t < l.from + l.dur + 0.1,
  );
  const base = talking ? 0.16 : 0.34;
  return (
    base * interpolate(t, [0, 0.6, TOTAL - 1.4, TOTAL], [0, 1, 1, 0], clamp)
  );
};

export const Matyux: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SHOTS.map((s) => (
      <Sequence
        key={s.id}
        name={s.id}
        from={f(s.from)}
        durationInFrames={f(s.dur)}
      >
        <ShotView shot={s} />
      </Sequence>
    ))}
    <Sequence name="placa" from={f(PLACA.from)} durationInFrames={f(PLACA.dur)}>
      <Placa />
    </Sequence>
    {LINES.map((l) => (
      <Sequence
        key={l.file}
        name={`${l.who}: ${l.file}`}
        from={f(l.from)}
        durationInFrames={f(l.dur + 0.25)}
      >
        <Subtitle line={l} />
        <Audio src={asset(`${l.file}.wav`)} />
      </Sequence>
    ))}
    <Audio src={asset("musica.wav")} volume={musicVolume} />
    <Sfx file="teclado" at={4.1} dur={2.4} volume={0.3} />
    <Sfx file="llaves" at={7.4} dur={1.3} volume={0.4} />
    <Sfx file="puerta" at={10.6} dur={1.8} volume={0.5} />
    <Sfx file="menu" at={PLACA.from + 0.8} dur={1.2} volume={0.35} />
  </AbsoluteFill>
);
