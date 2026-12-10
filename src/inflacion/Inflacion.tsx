import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Chart } from "./Chart";
import { FPS, LEAD, SEGMENTS, segFrames, segStart, totalFrames, cueAt } from "./segments";
import { BODY, C, Fonts, HEAD, Highlight, KenBurns, PaperGrain, PopIn, Source, Subtitles, useVertical } from "./ui";

const sfx = (name: string) => staticFile(`audio/${name}.mp3`);

const Sfx: React.FC<{ at: number; name: string; volume?: number }> = ({ at, name, volume = 0.4 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={FPS * 7} layout="none">
    <Audio src={sfx(name)} volume={volume} />
  </Sequence>
);

const Scene: React.FC<{ i: number; span?: number; children: React.ReactNode; whoosh?: boolean }> = ({
  i,
  span = 1,
  children,
  whoosh = true,
}) => {
  let frames = 0;
  for (let k = i; k < i + span; k++) frames += segFrames(k);
  return (
    <Sequence from={i === 0 ? 0 : segStart(i)} durationInFrames={i === 0 ? frames + segStart(0) : frames}>
      {children}
      {whoosh && i > 0 ? <Sfx at={0} name="whoosh" volume={0.35} /> : null}
    </Sequence>
  );
};

// Panel de texto: a la derecha en 16:9 (espacio libre de las ilustraciones),
// debajo de la imagen en 9:16.
const RightText: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 260 }) => {
  const vertical = useVertical();
  return (
    <div
      style={{
        position: "absolute",
        left: vertical ? 50 : 1010,
        top: vertical ? 1120 : top,
        width: vertical ? 980 : 880,
        display: "flex",
        flexDirection: "column",
        gap: vertical ? 14 : 18,
      }}
    >
      {children}
    </div>
  );
};

// Barra de "poder de compra".
const Meter: React.FC<{ from: number; to: number; start: number; color: string; label?: string }> = ({
  from,
  to,
  start,
  color,
  label = "de lo que comprabas",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start, fps, config: { damping: 30 }, durationInFrames: 40 });
  const v = interpolate(s, [0, 1], [from, to]);
  return (
    <div>
      <div style={{ width: 720, height: 70, border: `5px solid ${C.ink}`, background: "#fff", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v}%`, background: color }} />
      </div>
      <div style={{ fontFamily: HEAD, fontSize: 64, color: C.ink, marginTop: 6 }}>
        {Math.round(v)}% <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34 }}>{label}</span>
      </div>
    </div>
  );
};

const S1Hook: React.FC = () => (
  <AbsoluteFill>
    <KenBurns src="img/01_sueldo.png" dur={segFrames(0) + segStart(0)} panX={-20} />
    <RightText top={300}>
      <PopIn delay={10}>
        <Highlight size={64}>LO QUE LA</Highlight>
      </PopIn>
      <PopIn delay={16}>
        <Highlight size={64}>INFLACIÓN LE HIZO</Highlight>
      </PopIn>
      <PopIn delay={22}>
        <Highlight size={64} color={C.coral} textColor="#fff">
          A TU SUELDO
        </Highlight>
      </PopIn>
    </RightText>
  </AbsoluteFill>
);

const S2Chart: React.FC = () => {
  const o = segFrames(1);
  return (
    <Chart
      title="¿Cuánto subieron los precios cada año?"
      reveal={{
        2017: cueAt(1, "y2017", 0.3),
        2018: cueAt(1, "y2018", 0.3),
        2019: cueAt(1, "y2019", 0.3),
        2020: o - 14,
        2021: o - 6,
        2022: cueAt(1, "y2022", 0.3),
        2023: cueAt(1, "y2023", 0),
      }}
    />
  );
};

const S4Maquinita: React.FC = () => (
  <AbsoluteFill>
    <KenBurns src="img/02_maquinita.png" dur={segFrames(3)} from={1.06} to={1.2} panX={-40} focusX={20} />
    <RightText top={380}>
      <PopIn delay={4}>
        <Highlight size={110} color={C.coral} textColor="#fff">
          BRRRRR
        </Highlight>
      </PopIn>
      <PopIn delay={14}>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: C.ink, paddingLeft: 14 }}>
          (sonido oficial de la maquinita)
        </div>
      </PopIn>
    </RightText>
  </AbsoluteFill>
);

const S5Sueldo: React.FC = () => {
  const vertical = useVertical();
  const shrink = cueAt(4, "comprando");
  const ens = cueAt(4, "ensalada");
  return (
    <AbsoluteFill>
      <KenBurns src="img/03_carrito.png" dur={segFrames(4)} panX={-25} />
      <RightText top={190}>
        <PopIn delay={6}>
          <Highlight size={56}>PODER DE COMPRA</Highlight>
        </PopIn>
        <PopIn delay={10}>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.ink, paddingLeft: 14 }}>
            Sueldo quieto durante 2023 (inflación 211%)
          </div>
        </PopIn>
        <PopIn delay={14} style={{ paddingLeft: 14, marginTop: vertical ? 0 : 10 }}>
          <Meter from={100} to={32} start={shrink} color={C.coral} />
        </PopIn>
        <PopIn delay={ens} style={{ paddingLeft: 14, marginTop: vertical ? 0 : 20 }}>
          <div style={{ fontFamily: HEAD, fontSize: 54, color: C.ink }}>
            ASADO <span style={{ color: C.coral }}>→</span> ENSALADA
            {vertical ? (
              <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.mute }}> (sin aceite)</span>
            ) : null}
          </div>
          {vertical ? null : (
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32, color: C.mute }}>(sin aceite)</div>
          )}
        </PopIn>
      </RightText>
      <Sfx at={shrink + 4} name="slide" volume={0.25} />
    </AbsoluteFill>
  );
};

const S6Mes: React.FC = () => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const n = interpolate(frame, [4, 34], [0, 25.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stamp = cueAt(5, "solomes");
  const st = spring({ frame: frame - stamp, fps: FPS, config: { damping: 9 } });
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
      <Source text="Inflación mensual · Diciembre 2023 · INDEC" top={vertical ? 200 : 40} />
      <div style={{ fontFamily: HEAD, fontSize: vertical ? 230 : 300, color: C.coral, lineHeight: 1, marginTop: vertical ? -200 : 0 }}>
        {n.toFixed(1).replace(".", ",")}%
      </div>
      <div
        style={{
          marginTop: 30,
          transform: `scale(${interpolate(st, [0, 1], [2.2, 1])}) rotate(-4deg)`,
          opacity: frame < stamp ? 0 : 1,
          border: `8px solid ${C.ink}`,
          padding: "10px 36px",
          fontFamily: HEAD,
          fontSize: vertical ? 70 : 80,
          color: C.ink,
        }}
      >
        EN UN SOLO MES
      </div>
      <Sfx at={stamp} name="pop" volume={0.6} />
    </AbsoluteFill>
  );
};

const S7Motosierra: React.FC = () => (
  <AbsoluteFill>
    <KenBurns src="img/04_motosierra.png" dur={segFrames(6)} from={1.08} to={1.16} panX={-20} />
    <RightText top={330}>
      <PopIn delay={cueAt(6, "deficit")}>
        <Highlight size={84}>DÉFICIT CERO</Highlight>
      </PopIn>
      <PopIn delay={cueAt(6, "chau")}>
        <Highlight size={84} color={C.teal} textColor="#fff">
          CHAU MAQUINITA
        </Highlight>
      </PopIn>
    </RightText>
    <Sfx at={0} name="chainsaw" volume={0.45} />
  </AbsoluteFill>
);

const S8Resultado: React.FC = () => {
  const m = cueAt(7, "mensual");
  const vertical = useVertical();
  return (
    <AbsoluteFill>
      <Chart
        title="Y después de la motosierra…"
        dimBefore={2023}
        reveal={{
          2017: -1,
          2018: -1,
          2019: -1,
          2020: -1,
          2021: -1,
          2022: -1,
          2023: -1,
          2024: cueAt(7, "y2024", 0.3),
          2025: cueAt(7, "y2025", 0.3),
        }}
      />
      <PopIn delay={m} style={{ position: "absolute", ...(vertical ? { left: 60, top: 400 } : { right: 90, top: 230 }) }}>
        <div style={{ background: "#fff", border: `5px solid ${C.ink}`, padding: "18px 28px", boxShadow: "8px 8px 0 rgba(0,0,0,0.2)" }}>
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.mute }}>INFLACIÓN MENSUAL</div>
          <div style={{ fontFamily: HEAD, fontSize: 56, color: C.ink }}>
            <span style={{ color: C.coral }}>25,5%</span> → <span style={{ color: C.teal }}>~2%</span>
          </div>
          <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 24, color: C.mute }}>dic. 2023 → 2025</div>
        </div>
      </PopIn>
    </AbsoluteFill>
  );
};

const Panel: React.FC<{
  side: "left" | "right";
  color: string;
  tag: string;
  infl: string;
  keep: number;
  delay: number;
  food: string;
}> = ({ side, color, tag, infl, keep, delay, food }) => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const s = spring({ frame: frame - delay, fps: FPS, config: { damping: 16 } });
  const first = side === "left";
  const box: React.CSSProperties = vertical
    ? {
        left: 0,
        right: 0,
        height: 960,
        top: first ? 0 : 960,
        transform: `translateX(${(1 - s) * (first ? -1200 : 1200)}px)`,
        justifyContent: first ? "center" : "flex-start",
        paddingTop: first ? 60 : 24,
      }
    : {
        top: 0,
        bottom: 0,
        width: 960,
        left: first ? 0 : 960,
        transform: `translateY(${(1 - s) * (first ? -1100 : 1100)}px)`,
        justifyContent: "center",
      };
  const k = vertical ? 0.82 : 1;
  return (
    <div
      style={{
        position: "absolute",
        background: color,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        color: "#fff",
        ...box,
      }}
    >
      <div style={{ fontFamily: HEAD, fontSize: 96 * k }}>{tag}</div>
      {vertical ? null : (
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, opacity: 0.9 }}>inflación anual</div>
      )}
      <div style={{ fontFamily: HEAD, fontSize: 150 * k, lineHeight: 1.05 }}>{infl}</div>
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, marginTop: 20 * k }}>
        {vertical ? "de inflación · con el sueldo quieto comprás" : "con el sueldo quieto, comprás"}
      </div>
      <div style={{ fontFamily: HEAD, fontSize: 110 * k }}>{keep}%</div>
      <div style={{ fontFamily: HEAD, fontSize: 48 * k, marginTop: 10, background: "rgba(0,0,0,0.18)", padding: "4px 22px" }}>
        {food}
      </div>
    </div>
  );
};

const S9AntesAhora: React.FC = () => {
  const ahora = cueAt(8, "ahora");
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Panel side="left" color={C.coral} tag="ANTES · 2023" infl="211%" keep={32} delay={2} food="ENSALADA" />
      <Panel side="right" color={C.teal} tag="AHORA · 2025" infl="31,5%" keep={76} delay={ahora} food="ASADO" />
      <div
        style={{
          position: "absolute",
          left: width / 2 - 70,
          top: height / 2 - 70,
          width: 140,
          height: 140,
          borderRadius: 70,
          background: C.yellow,
          border: `6px solid ${C.ink}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: HEAD,
          fontSize: 54,
          color: C.ink,
          opacity: useCurrentFrame() > ahora + 8 ? 1 : 0,
        }}
      >
        VS
      </div>
      <Sfx at={ahora} name="kaching" volume={0.4} />
    </AbsoluteFill>
  );
};

const S10Cierre: React.FC = () => (
  <AbsoluteFill>
    <KenBurns src="img/05_asado.png" dur={segFrames(9)} from={1.03} to={1.12} panX={-25} />
    <RightText top={280}>
      <PopIn delay={cueAt(9, "pero")}>
        <Highlight size={70}>TU SUELDO YA</Highlight>
      </PopIn>
      <PopIn delay={cueAt(9, "pero", 0.4)}>
        <Highlight size={70} color={C.teal} textColor="#fff">
          NO SE DERRITE
        </Highlight>
      </PopIn>
      <PopIn delay={cueAt(9, "parrilla")}>
        <div style={{ fontFamily: HEAD, fontSize: 46, color: C.ink, paddingLeft: 14, marginTop: 20 }}>
          ¿Prendemos la parrilla?
        </div>
      </PopIn>
    </RightText>
    <CierreSource />
  </AbsoluteFill>
);

const CierreSource: React.FC = () => {
  const vertical = useVertical();
  return <Source right={!vertical} top={vertical ? 1090 : 40} text="Fuente: INDEC · IPC, variación dic. a dic." />;
};

// Música: tensa/curiosa para el "antes", alegre para el "ahora". Siempre por debajo de la voz.
const Music: React.FC = () => {
  const cut = segStart(6);
  const end = totalFrames();
  // niveles medidos: antes -28.7 LUFS, ahora -25.5 LUFS -> ambas a ~-33 LUFS (voz en -16)
  const MV_ANTES = 0.6;
  const MV_AHORA = 0.42;
  return (
    <>
      <Sequence from={0} durationInFrames={cut + 15} layout="none">
        <Audio
          src={sfx("music_antes")}
          loop
          volume={(f) =>
            MV_ANTES * interpolate(f, [0, 20, cut - 5, cut + 15], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      </Sequence>
      <Sequence from={cut} durationInFrames={end - cut} layout="none">
        <Audio
          src={sfx("music_ahora")}
          loop
          volume={(f) =>
            MV_AHORA * interpolate(f, [0, 15, end - cut - 40, end - cut], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }
        />
      </Sequence>
    </>
  );
};

export const Inflacion: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Fonts />
      <Scene i={0} whoosh={false}>
        <S1Hook />
        <Sfx at={segStart(0) + cueAt(0, "cobrabas")} name="kaching" volume={0.3} />
      </Scene>
      <Scene i={1} span={2}>
        <S2Chart />
      </Scene>
      <Scene i={3}>
        <S4Maquinita />
      </Scene>
      <Scene i={4}>
        <S5Sueldo />
      </Scene>
      <Scene i={5}>
        <S6Mes />
      </Scene>
      <Scene i={6} whoosh={false}>
        <S7Motosierra />
      </Scene>
      <Scene i={7}>
        <S8Resultado />
      </Scene>
      <Scene i={8}>
        <S9AntesAhora />
      </Scene>
      <Scene i={9}>
        <S10Cierre />
      </Scene>

      {/* Subtítulos */}
      {SEGMENTS.map((s, i) => (
        <Sequence key={s.id} from={segStart(i)} durationInFrames={segFrames(i)} layout="none">
          <Subtitles text={s.text} dur={s.dur} />
        </Sequence>
      ))}

      <PaperGrain />

      {/* Audio */}
      <Sequence from={Math.round(LEAD * FPS)} layout="none">
        <Audio src={staticFile("voice/narracion.wav")} volume={1} />
      </Sequence>
      <Music />
      {/* "pop" en cada barra del gráfico */}
      {[
        segStart(1) + cueAt(1, "y2017", 0.3),
        segStart(1) + cueAt(1, "y2018", 0.3),
        segStart(1) + cueAt(1, "y2019", 0.3),
        segStart(2) + cueAt(2, "y2022", 0.3),
        segStart(7) + cueAt(7, "y2024", 0.3),
        segStart(7) + cueAt(7, "y2025", 0.3),
      ].map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.5} />
      ))}
      <Sfx at={segStart(2) + cueAt(2, "y2023")} name="kaching" volume={0.35} />
    </AbsoluteFill>
  );
};

