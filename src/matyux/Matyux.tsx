import "@fontsource/chakra-petch/600.css";
import "@fontsource/chakra-petch/700.css";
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
const FONT = "'Chakra Petch', sans-serif";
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
  const open = interpolate(frame, [6, 40], [0, -104], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const zoom = interpolate(frame, [20, f(3.8)], [1, 1.16], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const light = interpolate(frame, [6, 34], [0.55, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0a08" }}>
      <AbsoluteFill
        style={{ transform: `scale(${zoom})`, transformOrigin: "50% 42%" }}
      >
        <Img
          src={asset("s4a.jpg")}
          style={{ ...cover, filter: `brightness(${light})` }}
        />
        {/* Hueco de la puerta dentro del fotograma */}
        <div
          style={{
            position: "absolute",
            left: "8%",
            top: "6.6%",
            width: "83%",
            height: "87%",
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
  const fadeIn = shot.id === "s5" ? interpolate(frame, [0, 10], [0, 1], clamp) : 1;
  if (shot.kind === "still") return <OfficeReveal />;
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <OffthreadVideo
        muted
        src={asset(`${shot.id}.mp4`)}
        trimBefore={f(shot.trim ?? 0)}
        playbackRate={shot.rate ?? 1}
        style={{
          ...cover,
          transform: `scale(${interpolate(frame, [0, n], [1.02, 1.06])})`,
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
        bottom: 400,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 58,
        lineHeight: 1.2,
        color: "#fff",
        opacity,
        textWrap: "balance",
        WebkitTextStroke: "10px #000",
        paintOrder: "stroke fill",
      }}
    >
      <span style={{ color: line.who === "PADRE" ? "#ffb14a" : "#6fe06a" }}>
        {line.who}:{" "}
      </span>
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
  const blink = frame > 60 && Math.floor(frame / 12) % 2 === 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0908", fontFamily: FONT }}>
      <Img
        src={asset("s4a.jpg")}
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
            ...a(4),
            color: "#fff",
            fontWeight: 700,
            fontSize: 92,
            lineHeight: 1.12,
            textWrap: "balance",
          }}
        >
          Hay trabajos que se explican abriendo la puerta.
        </div>
        <div style={{ ...a(22), color: "#ffb14a", fontWeight: 600, fontSize: 60 }}>
          @matyux._
        </div>
        <div style={a(36)}>
          <div
            style={{
              background: blink ? "#6fe06a" : "#46c13f",
              border: "8px solid #000",
              outline: "3px solid #6fe06a",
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

/** Textura de tele de tubo, igual que la imagen de referencia. */
const Crt: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(0deg, rgba(0,0,0,.13) 0 2px, transparent 2px 6px)",
      }}
    />
    <AbsoluteFill style={{ boxShadow: "inset 0 0 190px rgba(0,0,0,.55)" }} />
  </AbsoluteFill>
);

const Sfx: React.FC<{ file: string; at: number; dur: number; volume: number }> = ({
  file,
  at,
  dur,
  volume,
}) => (
  <Sequence from={f(at)} durationInFrames={f(dur)} layout="none">
    <Audio src={asset(`${file}.wav`)} volume={volume} />
  </Sequence>
);

const musicVolume = (frame: number) => {
  const t = frame / FPS;
  const talking = LINES.some((l) => t > l.from - 0.15 && t < l.from + l.dur + 0.1);
  const base = talking ? 0.16 : 0.34;
  return (
    base * interpolate(t, [0, 0.6, TOTAL - 1.4, TOTAL], [0, 1, 1, 0], clamp)
  );
};

export const Matyux: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SHOTS.map((s) => (
      <Sequence key={s.id} name={s.id} from={f(s.from)} durationInFrames={f(s.dur)}>
        <ShotView shot={s} />
      </Sequence>
    ))}
    <Sequence name="placa" from={f(PLACA.from)} durationInFrames={f(PLACA.dur)}>
      <Placa />
    </Sequence>
    <Crt />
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
    <Sfx file="teclado" at={4.5} dur={3.3} volume={0.3} />
    <Sfx file="llaves" at={11} dur={1.3} volume={0.4} />
    <Sfx file="puerta" at={15.4} dur={2.2} volume={0.5} />
    <Sfx file="menu" at={PLACA.from + 1.5} dur={1.2} volume={0.35} />
  </AbsoluteFill>
);
