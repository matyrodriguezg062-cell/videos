import React from "react";
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions, Word } from "./Captions";
import { Chip, Counter, Footnote, Headline, Paper, Receipt, SceneImage, Stamp } from "./components";
import { BARRIOS, BASICO, Barrio } from "./data";
import { C, FPS, fmt } from "./theme";
import timeline from "./timeline.json";

type Timeline = {
  duration: number;
  words: Word[];
  scenes: Record<string, [number, number]>;
  marks: Record<string, number>;
};
const T = timeline as unknown as Timeline;
const f = (sec: number) => Math.round(sec * FPS);
/** A mark, in frames relative to the start of a scene. */
const rel = (mark: string, scene: string) => f(T.marks[mark] - T.scenes[scene][0]);

const SOURCE = "Alquiler: mediana 2 amb., Mob (sept. 2026). *Expensas y gastos: estimados.";

const FontFaces: React.FC = () => (
  <style>{`
@font-face { font-family: 'Display'; src: url('${staticFile("fonts/InterDisplay-Black.otf")}'); font-weight: 900; }
@font-face { font-family: 'Display'; src: url('${staticFile("fonts/InterDisplay-ExtraBold.otf")}'); font-weight: 800; }
@font-face { font-family: 'Body'; src: url('${staticFile("fonts/Inter-SemiBold.otf")}'); font-weight: 600; }
@font-face { font-family: 'Mono'; src: url('${staticFile("fonts/JetBrainsMono-Bold.ttf")}'); font-weight: 700; }
`}</style>
);

const Top: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", top: 150, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 22 }}>
    {children}
  </div>
);

const Hook: React.FC<{ dur: number }> = ({ dur }) => (
  <AbsoluteFill>
    <SceneImage src="img/1_hook.jpg" durationInFrames={dur} from="bottom" zoom={[1.0, 1.12]} />
    <Top>
      <Chip text="CABA · 2026" delay={4} />
      <Headline text="¿Cuánto necesitás para *vivir* *solo* en Buenos Aires?" size={96} delay={2} highlightDelay={22} />
    </Top>
    <Stamp text={"Spoiler: más de\nla que tenés"} at={rel("spoiler", "hook")} size={64} style={{ top: 700, left: 360, whiteSpace: "pre" }} />
  </AbsoluteFill>
);

const Basicos: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = rel("seiscientos", "basicos");
  const s = spring({ frame: frame - at + 4, fps, config: { damping: 13, stiffness: 160 } });
  return (
    <AbsoluteFill>
      <SceneImage src="img/2_basicos.jpg" durationInFrames={dur} from="right" />
      <Top>
        <Chip text="Antes del alquiler" delay={4} />
        <Headline text="Lo *básico* para sobrevivir" size={104} delay={2} />
      </Top>
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${s}) rotate(-3deg)`,
        }}
      >
        <div style={{ background: C.ink, color: C.white, padding: "24px 44px", textAlign: "center" }}>
          <Counter value={BASICO} start={at - 4} style={{ fontFamily: "Display", fontWeight: 900, fontSize: 130, color: C.yellow }} />
          <div style={{ fontFamily: "Mono", fontSize: 34, letterSpacing: 2 }}>POR MES · SIN ALQUILER*</div>
        </div>
      </div>
      <Footnote text="*Súper, servicios, celular y SUBE. Estimación." />
    </AbsoluteFill>
  );
};

const BarrioScene: React.FC<{ b: Barrio; n: number; dur: number }> = ({ b, n, dur }) => {
  const frame = useCurrentFrame();
  const alq = rel(`${b.id}_alquiler`, b.id);
  const tot = rel(`${b.id}_total`, b.id);
  const exit = tot + 50;
  const out = interpolate(frame, [exit, exit + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const lines = [
    { label: "Alquiler 2 amb.", value: b.alquiler, at: alq },
    { label: "Expensas*", value: b.expensas, at: Math.min(alq + 8, tot - 6) },
    { label: "Lo básico*", value: BASICO, at: Math.min(alq + 14, tot - 3) },
  ];
  if (b.extra) lines.push({ label: b.extra.label, value: b.extra.value, at: rel(`${b.id}_extra`, b.id), hot: true } as never);
  return (
    <AbsoluteFill>
      <SceneImage src={b.img} durationInFrames={dur} from={n % 2 ? "left" : "right"} />
      <Top>
        <Chip text={`Barrio ${n} de 4`} delay={3} color={b.color} />
        <Headline text={`*${b.name}*`} size={150} delay={1} highlightDelay={6} />
      </Top>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${out * 1400}px)` }}>
        <Receipt title={`VIVIR EN ${b.name.toUpperCase()}`} lines={lines} total={b.total} totalAt={tot} appearAt={alq - 4} />
      </div>
      <Footnote text={SOURCE} />
    </AbsoluteFill>
  );
};

const Ranking: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sorted = [...BARRIOS].sort((a, b) => a.total - b.total);
  const max = 1_800_000;
  const winAt = rel("rank_almagro", "ranking");
  const styleAt = rel("rank_palermo", "ranking");
  return (
    <AbsoluteFill>
      <Paper />
      <Top>
        <Chip text="Ranking final" delay={2} />
        <Headline text="¿Cuánto necesitás *por* *mes*?" size={100} delay={0} />
      </Top>
      <div style={{ position: "absolute", top: 640, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 46 }}>
        {sorted.map((b, i) => {
          const g = spring({ frame: frame - 8 - i * 6, fps, config: { damping: 18, stiffness: 90 } });
          const flag = b.id === "almagro" ? winAt : b.id === "palermo" ? styleAt : null;
          const note = b.id === "almagro" ? "gana en el bolsillo" : b.id === "palermo" ? "te cobra el estilo" : "";
          const ns = flag === null ? 0 : spring({ frame: frame - flag, fps, config: { damping: 10, stiffness: 200 } });
          return (
            <div key={b.id}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Display", fontWeight: 800, fontSize: 50, color: C.ink }}>
                <span>{b.name}</span>
                <span style={{ fontFamily: "Mono", fontSize: 46 }}>{fmt(Math.round((b.total * Math.min(g, 1)) / 1000) * 1000)}</span>
              </div>
              <div style={{ position: "relative", height: 72, marginTop: 10, background: "rgba(0,0,0,0.08)" }}>
                <div style={{ width: `${(b.total / max) * 100 * g}%`, height: "100%", background: b.color }} />
                {note && (
                  <div
                    style={{
                      position: "absolute",
                      right: 12,
                      top: -4,
                      background: C.yellow,
                      fontFamily: "Display",
                      fontWeight: 900,
                      fontSize: 42,
                      padding: "6px 16px",
                      transform: `rotate(-4deg) scale(${ns})`,
                      boxShadow: "0 8px 16px rgba(0,0,0,0.25)",
                    }}
                  >
                    {note}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Footnote text={SOURCE} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cta = rel("vivirias", "cierre");
  const c = spring({ frame: frame - cta, fps, config: { damping: 12, stiffness: 160 } });
  return (
    <AbsoluteFill>
      <SceneImage src="img/7_cierre.jpg" durationInFrames={dur} from="bottom" zoom={[1.02, 1.1]} />
      <Top>
        <Chip text="Conclusión" delay={2} />
        <Headline text="El barrio *te* *elige* a vos" size={110} delay={rel("el_barrio_te", "cierre")} />
      </Top>
      <Stamp text="según tu sueldo" at={rel("recibo", "cierre")} size={58} style={{ top: 640, left: 300 }} />
      <div
        style={{
          position: "absolute",
          top: 860,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${c})`,
        }}
      >
        <div style={{ background: C.ink, color: C.yellow, fontFamily: "Display", fontWeight: 900, fontSize: 64, padding: "16px 36px" }}>
          ¿Vos dónde vivirías? ↓
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Quick yellow wipe between scenes, Vox-style. */
const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 8], [-110, 110], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: C.yellow, transform: `translateX(${x}%) skewX(-12deg)` }} />;
};

export const VoxVideo: React.FC = () => {
  const scene = (id: string) => {
    const [s, e] = T.scenes[id];
    return { from: f(s), durationInFrames: f(e) - f(s) };
  };
  const order = ["hook", "basicos", "almagro", "caballito", "palermo", "belgrano", "ranking", "cierre"];
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <FontFaces />
      <Paper />
      <Sequence {...scene("hook")}>
        <Hook dur={scene("hook").durationInFrames} />
      </Sequence>
      <Sequence {...scene("basicos")}>
        <Basicos dur={scene("basicos").durationInFrames} />
      </Sequence>
      {BARRIOS.map((b, i) => (
        <Sequence key={b.id} {...scene(b.id)}>
          <BarrioScene b={b} n={i + 1} dur={scene(b.id).durationInFrames} />
        </Sequence>
      ))}
      <Sequence {...scene("ranking")}>
        <Ranking />
      </Sequence>
      <Sequence {...scene("cierre")}>
        <Cierre dur={scene("cierre").durationInFrames} />
      </Sequence>
      {order.slice(1).map((id) => (
        <Sequence key={`w-${id}`} from={scene(id).from - 4} durationInFrames={9}>
          <Wipe />
        </Sequence>
      ))}
      <Captions words={T.words} />
      <Html5Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
