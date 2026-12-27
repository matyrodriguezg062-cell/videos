import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/caveat/500.css";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import timeline from "./timeline.json";

const FPS = 24;
const asset = (name: string) => staticFile(`matyux/${name}`);
const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/* ---------- Boceto del logo en la pantalla de la notebook ---------- */

// Trazos del boceto. Para usar el logo real: reemplazar <LogoSketch/> por
// <Img src={asset("logo-boceto.png")} />.
const LETTERS = [
  "M40 210 L40 150 Q42 128 60 130 Q76 132 76 152 L76 210 M76 154 Q80 128 97 130 Q113 132 113 154 L113 210",
  "M178 148 Q160 124 143 142 Q128 160 134 188 Q142 214 164 204 Q178 196 179 176 M180 132 L180 196 Q181 210 192 208",
  "M216 96 L215 188 Q216 212 236 206 M200 134 L236 132",
  "M252 134 L275 194 M301 131 L268 232 Q262 250 246 246",
  "M322 134 L321 184 Q323 210 343 208 Q362 204 364 180 M365 133 L365 209",
];
const X_STROKES = ["M392 96 L478 214", "M480 92 L390 218"];

const LogoSketch: React.FC<{ progress: number }> = ({ progress }) => {
  const total = LETTERS.length + X_STROKES.length;
  const draw = (index: number) => {
    const p = interpolate(progress * total, [index, index + 1.15], [0, 1], clamp);
    return { strokeDasharray: 1, strokeDashoffset: 1 - p, pathLength: 1 };
  };
  return (
    <svg viewBox="0 0 520 320" style={{ width: "100%", height: "100%" }}>
      <defs>
        <filter id="pencil">
          <feTurbulence baseFrequency="0.035" numOctaves="3" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="4.5" />
        </filter>
      </defs>
      <rect width="520" height="320" fill="#efe9dc" />
      <g stroke="#9db4cf" strokeWidth="0.8" opacity="0.55">
        {Array.from({ length: 13 }, (_, i) => (
          <path key={`v${i}`} d={`M${i * 40 + 20} 0V320`} />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${i * 40 + 20}H520`} />
        ))}
      </g>
      <g filter="url(#pencil)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#7d7a76" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.8">
          <path d="M18 129H504M18 209H504" />
          <circle cx="435" cy="155" r="76" />
        </g>
        <g stroke="#2c2b30" strokeWidth="9">
          {LETTERS.map((d, i) => (
            <path key={d} d={d} {...draw(i)} />
          ))}
        </g>
        <g stroke="#e0662a" strokeWidth="13">
          {X_STROKES.map((d, i) => (
            <path key={d} d={d} {...draw(LETTERS.length + i)} />
          ))}
        </g>
        <g opacity={interpolate(progress, [0.9, 1], [0, 1], clamp)}>
          <path d="M60 248 Q210 262 372 244" stroke="#2c2b30" strokeWidth="3" />
        </g>
      </g>
      <g fontFamily="Caveat" fontWeight={500} fill="#5c5a58">
        <text x="20" y="38" fontSize="26">
          logo · boceto 1
        </text>
        <text x="370" y="292" fontSize="23" fill="#c2551f" opacity={interpolate(progress, [0.9, 1], [0, 1], clamp)}>
          la X, más fuerte
        </text>
      </g>
    </svg>
  );
};

// La foto del plano tiene la pantalla recortada: el boceto va por detrás.
const SCREEN = timeline.screen;

const LaptopScreen: React.FC<{ duration: number }> = ({ duration }) => {
  const frame = useCurrentFrame();
  const on = interpolate(frame, [4, 11], [0, 1], clamp);
  const zoom = interpolate(frame, [0, duration], [1.02, 1.5], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const cx = ((SCREEN.x + SCREEN.w / 2) / SCREEN.imgW) * 100;
  const cy = ((SCREEN.y + SCREEN.h / 2) / SCREEN.imgH) * 100;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070d", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${cx}% ${cy}%` }}>
        <div
          style={{
            position: "absolute",
            left: `${(SCREEN.x / SCREEN.imgW) * 100}%`,
            top: `${(SCREEN.y / SCREEN.imgH) * 100}%`,
            width: `${(SCREEN.w / SCREEN.imgW) * 100}%`,
            height: `${(SCREEN.h / SCREEN.imgH) * 100}%`,
            backgroundColor: "#efe9dc",
            opacity: on,
          }}
        >
          <LogoSketch progress={interpolate(frame, [12, duration * 0.72], [0, 1], clamp)} />
        </div>
        <Img
          src={asset("pov.png")}
          style={{
            width: "100%",
            height: "100%",
            filter: `brightness(${interpolate(on, [0, 1], [0.6, 1.12])})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            mixBlendMode: "screen",
            opacity: on * 0.5,
            background: `radial-gradient(circle at ${cx}% ${cy}%, rgba(255,226,180,.55), rgba(255,190,120,.12) 32%, transparent 55%)`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Placa final ---------- */

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = (delay: number) => {
    const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 120 } });
    return { opacity: p, transform: `translateY(${(1 - p) * 36}px)` };
  };
  const pulse = 1 + Math.sin(Math.max(0, frame - 24) / 5) * 0.018;
  return (
    <AbsoluteFill style={{ fontFamily: "Poppins", color: "#fff", overflow: "hidden", backgroundColor: "#120c18" }}>
      <Img
        src={asset("dawn.png")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(16px) brightness(.42)",
          transform: `scale(${1.12 + frame * 0.0006})`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 90px", paddingBottom: 120 }}>
        <div style={{ ...rise(2), fontSize: 86, fontWeight: 600, lineHeight: 1.16, textAlign: "center" }}>
          Todo esto empezó
          <br />
          un domingo
          <br />a la noche.
        </div>
        <div style={{ ...rise(14), marginTop: 76, fontSize: 46, fontWeight: 500, color: "#ffc48f" }}>@matyux._</div>
        <div style={{ ...rise(22), marginTop: 48 }}>
          <div
            style={{
              transform: `scale(${pulse})`,
              backgroundColor: "#ff8a3c",
              color: "#1b0f08",
              fontSize: 46,
              fontWeight: 700,
              padding: "30px 58px",
              // Botón facetado, como el pelo y la ropa low-poly.
              clipPath: "polygon(22px 0, calc(100% - 22px) 0, 100% 22px, 100% calc(100% - 22px), calc(100% - 22px) 100%, 22px 100%, 0 calc(100% - 22px), 0 22px)",
            }}
          >
            Escribime DEMO por DM
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Subtítulos, mismo estilo que la referencia ---------- */

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const current = timeline.subs.find((s) => frame >= s.from && frame < s.to);
  if (!current) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        bottom: 430,
        textAlign: "center",
        whiteSpace: "pre-line",
        fontFamily: "Poppins",
        fontWeight: 600,
        fontSize: 58,
        lineHeight: 1.32,
        color: "#fff",
        textShadow: "0 3px 5px rgba(0,0,0,.9), 0 0 16px rgba(0,0,0,.75), 0 0 34px rgba(0,0,0,.5)",
      }}
    >
      {current.text}
    </div>
  );
};

const Domingo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {timeline.shots.map((shot) => (
        <Sequence key={shot.name} from={shot.from} durationInFrames={shot.dur}>
          {shot.name === "pov" ? (
            <LaptopScreen duration={shot.dur} />
          ) : shot.name === "placa" ? (
            <EndCard />
          ) : (
            <OffthreadVideo src={asset(`${shot.name}.mp4`)} muted />
          )}
        </Sequence>
      ))}
      <Subtitles />
      <Audio src={asset("mezcla.wav")} />
    </AbsoluteFill>
  );
};

export const MyComposition = () => (
  <Composition
    id="DomingoALaNoche"
    component={Domingo}
    durationInFrames={timeline.total}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
