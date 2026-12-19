import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { SCENE_COMPONENTS } from "./scenes";
import { Subtitles } from "./Subtitles";
import { FPS, SCENES, TOTAL_FRAMES, sceneEnd, sceneStart, wf } from "./timing";
import { ip } from "./theme";

const TR = 10; // frames de transición entre escenas

type TrKind = "none" | "circle" | "slide" | "zoom" | "flash" | "wipe";
const TRANSITIONS: Record<string, TrKind> = {
  hook: "none",
  modelo: "circle",
  asilo: "slide",
  barrios: "wipe",
  cifras: "flash",
  matiz: "zoom",
  giro: "circle",
  resultado: "slide",
  final: "zoom",
};

const Transition: React.FC<{ kind: TrKind; children: React.ReactNode }> = ({
  kind,
  children,
}) => {
  const f = useCurrentFrame();
  const p = ip(f, [0, TR], [0, 1]);
  let style: React.CSSProperties = {};
  if (kind === "circle") style = { clipPath: `circle(${p * 120}% at 50% 45%)` };
  if (kind === "slide") style = { transform: `translateX(${(1 - p) * 100}%)` };
  if (kind === "wipe") style = { clipPath: `inset(0 0 ${(1 - p) * 100}% 0)` };
  if (kind === "zoom")
    style = {
      transform: `scale(${interpolate(p, [0, 1], [1.35, 1])})`,
      opacity: p,
    };
  if (kind === "flash") style = { opacity: p > 0.3 ? 1 : 0 };
  return (
    <AbsoluteFill style={style}>
      {children}
      {kind === "flash" ? (
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity: ip(f, [2, 4, TR + 2], [0, 1, 0]),
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

type Sfx = { at: number; file: string; vol: number };

/** Efectos de sonido anclados a palabras concretas de la narración. */
const sfxList = (): Sfx[] => {
  const S = (
    id: string,
    word: string,
    file: string,
    vol = 0.5,
    off = 0,
    nth = 0,
  ): Sfx => ({
    at: sceneStart(id) + wf(id, word, nth) + off,
    file,
    vol,
  });
  const list: Sfx[] = [
    S("hook", "copiar", "ding.wav", 0.35, -4),
    S("hook", "disparos", "distant.wav", 0.55, 0),
    S("hook", "disparos", "impact.wav", 0.6, 1),
    S("hook", "disparos", "siren.wav", 0.18, 6),
    S("modelo", "Escuelas", "pop.wav", 0.45, -2),
    S("modelo", "hospitales", "pop.wav", 0.45, -2),
    S("modelo", "calles", "pop.wav", 0.45, -2),
    S("modelo", "modelo", "stamp.wav", 0.6, -4),
    S("asilo", "2015", "pop.wav", 0.45, -2),
    S("asilo", "163", "riser.wav", 0.25, -10),
    S("asilo", "personas", "ding.wav", 0.3, 0),
    S("asilo", "cinco", "ding.wav", 0.35, 0),
    S("barrios", "segregados", "pop.wav", 0.4, -2),
    S("barrios", "falló", "stamp.wav", 0.55, 0),
    S("barrios", "bandas", "impact.wav", 0.35, -2),
    S("barrios", "celular", "notify.wav", 0.6, 0),
    S("cifras", "391", "impact.wav", 0.5, -2),
    S("cifras", "62", "impact.wav", 0.55, -2),
    S("cifras", "doble", "stamp.wav", 0.55, -2),
    S("matiz", "Ojo", "pop.wav", 0.45, 0),
    S("matiz", "no", "ding.wav", 0.4, -2),
    S("matiz", "exclusión", "impact.wav", 0.3, -2),
    S("giro", "giró", "riser.wav", 0.25, -24),
    S("giro", "giró", "stamp.wav", 0.6, -2),
    S("giro", "menos", "whoosh.wav", 0.5, -4),
    S("giro", "policías", "whoosh.wav", 0.5, -4),
    S("giro", "350", "whoosh.wav", 0.5, -6),
    S("giro", "coronas", "ding.wav", 0.35, 0),
    S("resultado", "mínimo", "pop.wav", 0.45, 2),
    S("resultado", "158", "ding.wav", 0.35, 0),
    S("resultado", "44", "stamp.wav", 0.5, 0),
    S("final", "bienestar", "pop.wav", 0.4, -2),
    S("final", "seguridad", "pop.wav", 0.4, -2),
    S("final", "Funcionará", "impact.wav", 0.45, -2),
  ];
  // whoosh en cada cambio de escena
  for (const s of SCENES.slice(1))
    list.push({ at: sceneStart(s.id) - 4, file: "whoosh.wav", vol: 0.35 });
  return list;
};

export const SueciaShort: React.FC = () => {
  const sfx = sfxList();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {SCENES.map((s) => {
        const Comp = SCENE_COMPONENTS[s.id];
        const from = sceneStart(s.id);
        const dur = sceneEnd(s.id) - from + TR;
        return (
          <Sequence
            key={s.id}
            from={from}
            durationInFrames={dur}
            name={`Escena · ${s.id}`}
          >
            <Transition kind={TRANSITIONS[s.id]}>
              <Comp />
            </Transition>
          </Sequence>
        );
      })}

      <Subtitles />

      {/* Narración */}
      {SCENES.map((s) => (
        <Sequence
          key={`v-${s.id}`}
          from={sceneStart(s.id)}
          name={`Voz · ${s.id}`}
        >
          <Audio src={staticFile(s.file)} volume={1} />
        </Sequence>
      ))}

      {/* Música instrumental (volumen moderado, baja levemente bajo la voz) */}
      <Audio
        src={staticFile("music.wav")}
        volume={(f) =>
          interpolate(
            f,
            [0, 15, TOTAL_FRAMES - 45, TOTAL_FRAMES],
            [0, 0.22, 0.22, 0],
            { extrapolateRight: "clamp" },
          )
        }
      />

      {sfx.map((x, i) => (
        <Sequence
          key={`sfx-${i}`}
          from={Math.max(0, x.at)}
          durationInFrames={FPS * 3}
          name={`SFX · ${x.file}`}
        >
          <Audio src={staticFile(`sfx/${x.file}`)} volume={() => x.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
