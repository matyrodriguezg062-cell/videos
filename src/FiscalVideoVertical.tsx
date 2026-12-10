import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BarChart,
  C,
  FONT,
  MONO,
  Paper,
  Sound,
  Stamp,
  Highlight,
  T,
  TOTAL_SECONDS,
  f,
  fmt,
} from "./FiscalVideo";

/*
 * Versión vertical 9:16 (1080x1920) para Reels / TikTok / Shorts.
 * Misma locución, música, efectos y tiempos que la horizontal.
 * Zona segura: el contenido clave queda entre y≈150 y y≈1620.
 */

const W = 1080;
const IMG_TOP = 430;
const IMG_H = 1060;

/** Imagen 16:9 como "tarjeta" en el centro, con recorte elegido y Ken Burns */
const VImage: React.FC<{
  src: string;
  dur: number;
  pos?: [number, number]; // objectPosition X en % (inicio, fin)
  from?: number;
  to?: number;
  top?: number;
  height?: number;
  panFrames?: [number, number];
}> = ({ src, dur, pos = [50, 50], from = 1.0, to = 1.08, top = IMG_TOP, height = IMG_H, panFrames }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [from, to], { extrapolateRight: "clamp" });
  const pf = panFrames ?? [0, dur];
  const px = interpolate(frame, pf, pos, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: W,
        height,
        overflow: "hidden",
        borderTop: `6px solid ${C.ink}`,
        borderBottom: `6px solid ${C.ink}`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${px}% 50%`,
          transform: `scale(${s})`,
        }}
      />
    </div>
  );
};

const VTitle: React.FC<{ kicker: string; title: React.ReactNode }> = ({ kicker, title }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 10], [20, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 60, top: 170, right: 60, transform: `translateY(${y}px)`, opacity: o }}>
      <div style={{ fontFamily: MONO, fontSize: 28, fontWeight: 700, color: C.red, letterSpacing: 2, textTransform: "uppercase", lineHeight: 1.3 }}>
        {kicker}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.ink, marginTop: 10, letterSpacing: -1, lineHeight: 1.08 }}>
        {title}
      </div>
    </div>
  );
};

const VSource: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [8, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 1560,
        fontFamily: MONO,
        fontSize: 25,
        lineHeight: 1.35,
        color: "#3c372f",
        opacity: o,
        borderTop: `3px solid ${C.ink}`,
        paddingTop: 14,
      }}
    >
      <b>FUENTE:</b> {text}
    </div>
  );
};

/* ------------------------------ Escenas ------------------------------ */

const Hook: React.FC = () => {
  const d = f(T.noHayPlata - T.hook);
  return (
    <AbsoluteFill>
      <Paper />
      <VImage src="img/01_heladera.png" dur={d} pos={[8, 14]} from={1.0} to={1.08} />
      <div style={{ position: "absolute", left: 50, top: 170, right: 50 }}>
        <Highlight delay={4} size={80}>¿Viste cuando</Highlight>
        <br />
        <Highlight delay={f(0.8)} size={80}>abrís la heladera…</Highlight>
      </div>
      <div style={{ position: "absolute", left: 50, top: 1530, right: 50 }}>
        <Highlight delay={f(4.84)} size={64} color={C.blue}>…así estuvo el Estado</Highlight>
        <br />
        <Highlight delay={f(6.2)} size={64} color={C.blue}>más de una década</Highlight>
      </div>
    </AbsoluteFill>
  );
};

const NoHayPlata: React.FC = () => {
  const d = f(T.chart1 - T.noHayPlata);
  const spoilerAt = f(T.spoiler - T.noHayPlata);
  return (
    <AbsoluteFill>
      <Paper />
      <VImage src="img/02_nohayplata.png" dur={d} pos={[62, 55]} from={1.08} to={1.0} />
      <div style={{ position: "absolute", left: 50, top: 170, right: 50 }}>
        <Highlight size={62} delay={4}>DEL "NO HAY PLATA"</Highlight>
        <br />
        <Highlight size={62} delay={8}>AL SUPERÁVIT</Highlight>
        <br />
        <Highlight size={40} delay={12} color={C.blue}>en 60 segundos</Highlight>
      </div>
      <Stamp text="Dic. 2023" delay={8} x={720} y={480} rot={6} color={C.ink} size={44} />
      <Stamp text="Spoiler: no había" delay={spoilerAt} x={110} y={1560} rot={-5} size={64} />
    </AbsoluteFill>
  );
};

const Chart1: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <VTitle kicker="Gráfico 1 · Resultado financiero (con intereses)" title="Sector Público Nacional, % del PBI" />
    <BarChart
      min={-5.5}
      max={1.6}
      top={540}
      height={800}
      barWidth={260}
      gap={140}
      bars={[
        { label: "2023", value: -4.6, delay: f(0.4) },
        { label: "2024", value: 0.3, delay: f(4.75) },
      ]}
    />
    <Stamp text="verde lechuga," delay={f(8.35)} x={560} y={920} rot={-6} color={C.green} size={48} />
    <Stamp text="pero verde" delay={f(8.55)} x={600} y={1010} rot={-6} color={C.green} size={48} />
    <VSource text="Ministerio de Economía – Secretaría de Hacienda, resultado fiscal SPN base caja (ene-2025). 2023 sin ingresos por licitación 5G." />
  </AbsoluteFill>
);

const Chart2: React.FC = () => {
  const frame = useCurrentFrame();
  const arrowP = interpolate(frame, [f(4.0), f(4.9)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // geometría igual a la del BarChart de abajo
  const top = 560;
  const height = 800;
  const min = -3.6;
  const max = 2.6;
  const scale = height / (max - min);
  const zeroY = top + max * scale;
  const bw = 260;
  const gap = 140;
  const x0 = (W - (2 * bw + gap)) / 2;
  const redBottom = zeroY + 2.9 * scale;
  const greenTop = zeroY - 1.8 * scale;
  const p0 = `${x0 + bw / 2} ${redBottom - 30}`;
  const p1 = `${x0 + bw + gap + bw / 2} ${greenTop + 30}`;
  return (
    <AbsoluteFill>
      <Paper />
      <VTitle kicker="Gráfico 2 · Resultado primario (sin intereses)" title="Sector Público Nacional, % del PBI" />
      <BarChart
        min={min}
        max={max}
        top={top}
        height={height}
        barWidth={bw}
        gap={gap}
        bars={[
          { label: "2023", value: -2.9, delay: f(2.3) },
          { label: "2024", value: 1.8, delay: f(3.15) },
        ]}
      />
      <svg width={W} height={1920} style={{ position: "absolute" }}>
        <path
          d={`M ${p0} C ${x0 + bw + gap / 2} ${redBottom - 30}, ${x0 + bw + gap / 2} ${greenTop + 30}, ${p1}`}
          stroke={C.ink}
          strokeWidth={9}
          fill="none"
          strokeDasharray="900"
          strokeDashoffset={900 * (1 - arrowP)}
          strokeLinecap="round"
        />
      </svg>
      <div style={{ position: "absolute", left: 600, top: 1180, width: 440, opacity: arrowP }}>
        <Highlight size={60} delay={f(4.4)}>+4,7 puntos</Highlight>
        <div style={{ fontFamily: MONO, fontSize: 24, color: C.ink, marginTop: 10, paddingLeft: 14 }}>
          el mayor ajuste desde 1994, según el Gobierno
        </div>
      </div>
      <VSource text="Ministerio de Economía – Secretaría de Hacienda, resultado fiscal SPN base caja 2023 y 2024 (comunicado ene-2025)." />
    </AbsoluteFill>
  );
};

const Motosierra: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = Math.sin(frame * 2.3) * 8 * interpolate(frame, [0, 40], [1, 0.2], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shake}px, ${-shake / 2}px)` }}>
        <VImage src="img/03_motosierra.png" dur={f(T.chart3 - T.motosierra)} pos={[30, 40]} from={1.05} to={1.18} top={300} height={1250} />
      </div>
      <Stamp text="Motosierra" delay={4} x={170} y={1570} rot={-4} size={84} />
      <Stamp text="con turbo" delay={10} x={330} y={1690} rot={3} size={64} color={C.ink} />
    </AbsoluteFill>
  );
};

const Chart3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const years = Array.from({ length: 16 }, (_, i) => 2010 + i);
  const surplus = (y: number) => y === 2010 || y >= 2024;
  const cell = 180;
  const gap = 26;
  const cols = 4;
  const x0 = (W - (cols * cell + (cols - 1) * gap)) / 2;
  const y0 = 600;
  const hlO = interpolate(frame, [f(3.4), f(3.9)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Paper />
      <VTitle kicker="Gráfico 3 · ¿Superávit o déficit financiero?" title="Cada cuadrado es un año" />
      {years.map((y, i) => {
        const d = 10 + i * 4;
        const p = spring({ frame: frame - d, fps, config: { damping: 12 } });
        const c = surplus(y) ? C.green : C.red;
        const col = i % cols;
        const row = Math.floor(i / cols);
        return (
          <div
            key={y}
            style={{
              position: "absolute",
              left: x0 + col * (cell + gap),
              top: y0 + row * (cell + gap),
              width: cell,
              height: cell,
              background: c,
              border: `4px solid ${C.ink}`,
              transform: `scale(${p})`,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 44,
              color: "#fff",
            }}
          >
            {y}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 455, textAlign: "center", opacity: hlO }}>
        <Highlight size={62} delay={f(3.45)} color={C.red} textColor="#fff">
          13 años seguidos en rojo
        </Highlight>
      </div>
      <Stamp text="más que tu ex" delay={f(4.9)} x={560} y={1430} rot={7} size={50} color={C.ink} />
      <VSource text="Ministerio de Economía (ene-2025): 2024, primer superávit financiero anual desde 2010. SPN base caja." />
    </AbsoluteFill>
  );
};

const Chart4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const data = [
    { y: "2024", p: 1.8, fi: 0.3 },
    { y: "2025", p: 1.4, fi: 0.2 },
    { y: "2026*", p: 1.4, fi: 0.4 },
  ];
  const top = 640;
  const h = 680;
  const max = 2.2;
  const scale = h / max;
  const zeroY = top + h;
  const bw = 118;
  const inner = 16;
  const groupW = bw * 2 + inner;
  const gap = 64;
  const x0 = (W - (data.length * groupW + (data.length - 1) * gap)) / 2;
  return (
    <AbsoluteFill>
      <Paper />
      <VTitle kicker="Gráfico 4 · ¿Suerte de principiante?" title="Superávit, % del PBI" />
      <div style={{ position: "absolute", left: 60, top: 400, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.ink, display: "flex", gap: 40 }}>
        <div><span style={{ display: "inline-block", width: 30, height: 30, background: C.green, border: `3px solid ${C.ink}`, marginRight: 12, verticalAlign: "middle" }} />Primario</div>
        <div><span style={{ display: "inline-block", width: 30, height: 30, background: C.blue, border: `3px solid ${C.ink}`, marginRight: 12, verticalAlign: "middle" }} />Financiero</div>
      </div>
      <div style={{ position: "absolute", left: x0 - 30, width: data.length * groupW + (data.length - 1) * gap + 60, top: zeroY - 2, height: 5, background: C.ink }} />
      {data.map((d, i) => {
        const delay = f([0.3, 1.9, 5.8][i]);
        const sp = spring({ frame: frame - delay, fps, config: { damping: 14 } });
        const gx = x0 + i * (groupW + gap);
        const bars = [
          { v: d.p, c: C.green, x: gx },
          { v: d.fi, c: C.blue, x: gx + bw + inner },
        ];
        return (
          <React.Fragment key={d.y}>
            {bars.map((b, j) => {
              const bh = b.v * scale * sp;
              return (
                <React.Fragment key={j}>
                  <div style={{ position: "absolute", left: b.x, top: zeroY - bh, width: bw, height: bh, background: b.c, border: `3px solid ${C.ink}`, borderBottom: "none", boxShadow: "5px 5px 0 rgba(0,0,0,0.18)" }} />
                  <div style={{ position: "absolute", left: b.x - 40, width: bw + 80, textAlign: "center", top: zeroY - bh - 56, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.ink, opacity: sp }}>
                    {fmt(b.v)}
                  </div>
                </React.Fragment>
              );
            })}
            <div style={{ position: "absolute", left: gx, width: groupW, textAlign: "center", top: zeroY + 16, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: C.ink }}>
              {d.y}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 60, top: 1470, fontFamily: MONO, fontSize: 26, color: C.ink }}>
        * 2026: acumulado enero–octubre.
      </div>
      <VSource text="Ministerio de Economía – Secretaría de Hacienda, resultado fiscal SPN base caja: dic-2024, dic-2025 y oct-2026." />
    </AbsoluteFill>
  );
};

const Chart5: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <VTitle kicker="Gráfico 5 · La letra chica" title="Superávit primario 2025: meta vs. realidad (% PBI)" />
    <BarChart
      min={-0.4}
      max={2.1}
      top={600}
      height={820}
      barWidth={260}
      gap={140}
      bars={[
        { label: "Meta FMI", value: 1.6, delay: f(1.6) },
        { label: "Resultado", value: 1.4, delay: f(2.3) },
      ]}
    />
    <Stamp text="por debajo de la meta" delay={f(4.8)} x={150} y={1420} rot={-4} size={50} />
    <VSource text="FMI – acuerdo de Facilidades Extendidas (abr-2025), meta 2025; Ministerio de Economía, resultado fiscal SPN 2025." />
  </AbsoluteFill>
);

const QuienPago: React.FC = () => {
  const d = f(T.moraleja - T.quienPago);
  return (
    <AbsoluteFill>
      <Paper />
      {/* paneo izquierda→derecha: jubilados → obra pública → provincias */}
      <VImage src="img/04_letrachica.png" dur={d} pos={[0, 100]} panFrames={[f(0.6), f(2.6)]} from={1.0} to={1.04} />
      <div style={{ position: "absolute", left: 50, top: 200, right: 50 }}>
        <Highlight size={78} delay={2}>¿Y quién lo pagó?</Highlight>
      </div>
      <Stamp text="Jubilados" delay={f(0.9)} x={70} y={1540} rot={-4} size={52} />
      <Stamp text="Obra pública" delay={f(1.6)} x={420} y={1640} rot={3} size={52} />
      <Stamp text="Provincias" delay={f(2.3)} x={120} y={1740} rot={-3} size={52} />
    </AbsoluteFill>
  );
};

const Moraleja: React.FC = () => {
  const frame = useCurrentFrame();
  const d = f(T.end - T.moraleja);
  const endO = interpolate(frame, [d - 20, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Paper />
      <VImage src="img/05_imprenta.png" dur={d} pos={[30, 60]} from={1.08} to={1.0} />
      <div style={{ position: "absolute", left: 50, top: 170, right: 50 }}>
        <Highlight size={74} delay={2}>Moraleja:</Highlight>
        <br />
        <Highlight size={50} delay={f(0.8)} color={C.blue}>la plata no aparece</Highlight>
        <br />
        <Highlight size={50} delay={f(1.0)} color={C.blue}>por magia</Highlight>
      </div>
      <Stamp text="Gastar menos" delay={f(2.3)} x={70} y={1540} rot={-3} size={50} color={C.green} />
      <Stamp text="Recaudar más" delay={f(3.1)} x={460} y={1640} rot={2} size={50} color={C.green} />
      <Stamp text="…o imprimir" delay={f(4.15)} x={150} y={1745} rot={-4} size={58} color={C.red} />
      <AbsoluteFill style={{ backgroundColor: C.ink, opacity: endO }} />
    </AbsoluteFill>
  );
};

const scenes: { start: number; end: number; el: React.ReactNode }[] = [
  { start: T.hook, end: T.noHayPlata, el: <Hook /> },
  { start: T.noHayPlata, end: T.chart1, el: <NoHayPlata /> },
  { start: T.chart1, end: T.chart2, el: <Chart1 /> },
  { start: T.chart2, end: T.motosierra, el: <Chart2 /> },
  { start: T.motosierra, end: T.chart3, el: <Motosierra /> },
  { start: T.chart3, end: T.chart4, el: <Chart3 /> },
  { start: T.chart4, end: T.chart5, el: <Chart4 /> },
  { start: T.chart5, end: T.quienPago, el: <Chart5 /> },
  { start: T.quienPago, end: T.moraleja, el: <QuienPago /> },
  { start: T.moraleja, end: TOTAL_SECONDS, el: <Moraleja /> },
];

export const FiscalVideoVertical: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>
    {scenes.map((s, i) => (
      <Sequence key={i} from={f(s.start)} durationInFrames={f(s.end) - f(s.start)}>
        {s.el}
      </Sequence>
    ))}
    <Sound />
  </AbsoluteFill>
);
