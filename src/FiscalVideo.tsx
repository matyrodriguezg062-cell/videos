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

/* ------------------------------------------------------------------ */
/*  Timing (seconds). Ajustado a la locución en public/audio/voz.wav   */
/* ------------------------------------------------------------------ */
export const FPS = 30;
export const T = {
  hook: 0, // heladera
  noHayPlata: 7.3, // "No hay plata"
  spoiler: 10.0, // "Y spoiler: no había"
  chart1: 11.45, // déficit financiero 2023 vs 2024
  chart2: 21.15, // resultado primario
  motosierra: 26.7, // "Motosierra con turbo"
  chart3: 28.45, // 13 años en rojo
  chart4: 34.1, // ¿suerte de principiante? 2024-2026
  chart5: 43.1, // letra chica FMI
  quienPago: 48.75, // jubilados, obra pública, provincias
  moraleja: 51.85, // imprenta
  end: 59.7,
};
export const TOTAL_SECONDS = 60;
export const f = (s: number) => Math.round(s * FPS);

/* ------------------------------------------------------------------ */
/*  Paleta y tipografía                                                */
/* ------------------------------------------------------------------ */
export const C = {
  paper: "#F2E9D8",
  ink: "#1B1B1B",
  red: "#E2412E",
  green: "#2E9E6B",
  blue: "#5FA8E0",
  yellow: "#FFD23F",
  grey: "#8A8174",
};
export const FONT = "Inter, 'Inter Display', 'DejaVu Sans', sans-serif";
export const MONO = "'JetBrains Mono', 'DejaVu Sans Mono', monospace";

/* ------------------------------------------------------------------ */
/*  Piezas reutilizables                                               */
/* ------------------------------------------------------------------ */
export const Paper: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>
    <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.35 }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" opacity="0.25" />
    </svg>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at center, rgba(255,255,255,0) 55%, rgba(80,60,30,0.18) 100%)",
      }}
    />
  </AbsoluteFill>
);

export const KenBurns: React.FC<{ src: string; dur: number; from?: number; to?: number; x?: number }> = ({
  src,
  dur,
  from = 1.02,
  to = 1.12,
  x = 0,
}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, dur], [from, to], { extrapolateRight: "clamp" });
  const tx = interpolate(frame, [0, dur], [0, x], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${s}) translateX(${tx}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Texto con el "resaltador amarillo" típico de Vox */
export const Highlight: React.FC<{
  children: React.ReactNode;
  delay?: number;
  color?: string;
  size?: number;
  textColor?: string;
}> = ({ children, delay = 0, color = C.yellow, size = 84, textColor = C.ink }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: 12 });
  const appear = interpolate(frame - delay, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.1,
        color: textColor,
        padding: "0 14px",
        opacity: appear,
        letterSpacing: -1,
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          top: "12%",
          height: "80%",
          width: `${p * 100}%`,
          background: color,
          zIndex: 0,
          transform: "skewX(-6deg)",
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

const Source: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [8, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        bottom: 42,
        right: 70,
        fontFamily: MONO,
        fontSize: 22,
        color: "#3c372f",
        opacity: o,
        borderTop: `2px solid ${C.ink}`,
        paddingTop: 12,
        letterSpacing: 0.2,
      }}
    >
      <b>FUENTE:</b> {text}
    </div>
  );
};

const ChartTitle: React.FC<{ kicker: string; title: React.ReactNode }> = ({ kicker, title }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 10], [20, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const o = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 70, top: 56, right: 70, transform: `translateY(${y}px)`, opacity: o }}>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 24,
          fontWeight: 700,
          color: C.red,
          letterSpacing: 3,
          textTransform: "uppercase",
        }}
      >
        {kicker}
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: C.ink, marginTop: 6, letterSpacing: -1 }}>
        {title}
      </div>
    </div>
  );
};

export const fmt = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1).replace(".", ",") + "%";

type Bar = { label: string; value: number; delay: number; note?: string };

/** Gráfico de barras vertical con línea de cero, positivo verde / negativo rojo */
export const BarChart: React.FC<{
  bars: Bar[];
  min: number;
  max: number;
  top?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
  ref0Label?: string;
}> = ({ bars, min, max, top = 230, height = 640, barWidth = 230, gap = 120 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const scale = height / (max - min);
  const zeroY = top + max * scale;
  const totalW = bars.length * barWidth + (bars.length - 1) * gap;
  const x0 = (width - totalW) / 2;
  const axisO = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      {/* línea de cero */}
      <div
        style={{
          position: "absolute",
          left: x0 - 60,
          width: totalW + 120,
          top: zeroY - 2,
          height: 4,
          background: C.ink,
          opacity: axisO,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x0 - 150,
          top: zeroY - 16,
          fontFamily: MONO,
          fontSize: 24,
          color: C.ink,
          opacity: axisO,
        }}
      >
        0%
      </div>
      {bars.map((b, i) => {
        const p = spring({ frame: frame - b.delay, fps, config: { damping: 14, mass: 0.8 } });
        const h = Math.abs(b.value) * scale * p;
        const pos = b.value >= 0;
        const x = x0 + i * (barWidth + gap);
        const color = pos ? C.green : C.red;
        const labelO = interpolate(frame - b.delay, [8, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const shown = b.value * Math.min(1, p);
        return (
          <React.Fragment key={b.label}>
            <div
              style={{
                position: "absolute",
                left: x,
                width: barWidth,
                top: pos ? zeroY - h : zeroY,
                height: h,
                background: color,
                boxShadow: "6px 6px 0 rgba(0,0,0,0.18)",
                border: `3px solid ${C.ink}`,
                borderTop: pos ? `3px solid ${C.ink}` : "none",
                borderBottom: pos ? "none" : `3px solid ${C.ink}`,
              }}
            />
            {/* valor */}
            <div
              style={{
                position: "absolute",
                left: x - 40,
                width: barWidth + 80,
                textAlign: "center",
                top: pos ? zeroY - h - 92 : zeroY + h + 10,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 72,
                color,
                opacity: labelO,
                letterSpacing: -1,
              }}
            >
              {fmt(shown)}
            </div>
            {/* etiqueta */}
            <div
              style={{
                position: "absolute",
                left: x - 40,
                width: barWidth + 80,
                textAlign: "center",
                top: pos ? zeroY + 14 : zeroY - 62,
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 40,
                color: C.ink,
                opacity: axisO,
              }}
            >
              {b.label}
              {b.note ? (
                <span style={{ fontSize: 22, fontWeight: 600, color: C.grey, display: "block" }}>{b.note}</span>
              ) : null}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/** Sello tipo "stamp" para remates */
export const Stamp: React.FC<{ text: string; delay: number; color?: string; x: number; y: number; rot?: number; size?: number }> = ({
  text,
  delay,
  color = C.red,
  x,
  y,
  rot = -8,
  size = 56,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 180 } });
  if (frame < delay) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [2.2, 1])})`,
        opacity: Math.min(1, p * 1.5),
        border: `6px solid ${color}`,
        color,
        padding: "8px 22px",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        textTransform: "uppercase",
        background: "rgba(242,233,216,0.92)",
        letterSpacing: 1,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Escenas                                                            */
/* ------------------------------------------------------------------ */
const Hook: React.FC = () => {
  const d = f(T.noHayPlata - T.hook);
  return (
    <AbsoluteFill>
      <KenBurns src="img/01_heladera.png" dur={d} from={1.0} to={1.08} />
      <div style={{ position: "absolute", left: 980, top: 300, width: 860 }}>
        <Highlight delay={4} size={76}>¿Viste cuando</Highlight>
        <br />
        <Highlight delay={f(0.8)} size={76}>abrís la heladera…</Highlight>
        <br />
        <div style={{ height: 30 }} />
        <Highlight delay={f(4.84)} size={64} color={C.blue}>…así estuvo el Estado</Highlight>
        <br />
        <Highlight delay={f(6.2)} size={64} color={C.blue}>durante más de una década</Highlight>
      </div>
    </AbsoluteFill>
  );
};

const NoHayPlata: React.FC = () => {
  const d = f(T.chart1 - T.noHayPlata);
  const spoilerAt = f(T.spoiler - T.noHayPlata);
  return (
    <AbsoluteFill>
      <KenBurns src="img/02_nohayplata.png" dur={d} from={1.15} to={1.0} />
      <div style={{ position: "absolute", left: 60, top: 40 }}>
        <Highlight size={44} delay={4}>DEL "NO HAY PLATA" AL SUPERÁVIT</Highlight>
        <br />
        <Highlight size={36} delay={10} color={C.blue}>en 60 segundos</Highlight>
      </div>
      <Stamp text="Dic. 2023" delay={8} x={1440} y={120} rot={6} color={C.ink} size={44} />
      <Stamp text="Spoiler: no había" delay={spoilerAt} x={180} y={860} rot={-5} />
    </AbsoluteFill>
  );
};

const Chart1: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <ChartTitle kicker="Gráfico 1 · Resultado financiero (con intereses)" title="Sector Público Nacional, % del PBI" />
    <BarChart
      min={-5.5}
      max={1.6}
      top={250}
      height={600}
      bars={[
        { label: "2023", value: -4.6, delay: f(0.4) },
        { label: "2024", value: 0.3, delay: f(4.75) },
      ]}
    />
    <Stamp text="verde lechuga, pero verde" delay={f(8.35)} x={1020} y={640} rot={-6} color={C.green} size={44} />
    <Source text="Ministerio de Economía – Secretaría de Hacienda, resultado fiscal SPN base caja (ene-2025). 2023 sin ingresos por licitación 5G." />
  </AbsoluteFill>
);

const Chart2: React.FC = () => {
  const frame = useCurrentFrame();
  const arrowP = interpolate(frame, [f(4.0), f(4.9)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Paper />
      <ChartTitle kicker="Gráfico 2 · Resultado primario (sin intereses)" title="Sector Público Nacional, % del PBI" />
      <BarChart
        min={-3.6}
        max={2.6}
        top={260}
        height={600}
        bars={[
          { label: "2023", value: -2.9, delay: f(2.3) },
          { label: "2024", value: 1.8, delay: f(3.15) },
        ]}
      />
      {/* flecha del volantazo */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path
          d="M 820 760 C 960 760, 960 420, 1100 420"
          stroke={C.ink}
          strokeWidth={8}
          fill="none"
          strokeDasharray="600"
          strokeDashoffset={600 * (1 - arrowP)}
          strokeLinecap="round"
        />
      </svg>
      <div style={{ position: "absolute", left: 1380, top: 640, opacity: arrowP }}>
        <Highlight size={62} delay={f(4.4)}>+4,7 puntos</Highlight>
        <div style={{ fontFamily: MONO, fontSize: 22, color: C.ink, marginTop: 10, width: 440 }}>
          el mayor ajuste desde 1994, según el Gobierno
        </div>
      </div>
      <Source text="Ministerio de Economía – Secretaría de Hacienda, resultado fiscal SPN base caja 2023 y 2024 (comunicado ene-2025)." />
    </AbsoluteFill>
  );
};

const Motosierra: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = Math.sin(frame * 2.3) * 8 * interpolate(frame, [0, 40], [1, 0.2], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake / 2}px)` }}>
      <KenBurns src="img/03_motosierra.png" dur={f(T.chart3 - T.motosierra)} from={1.1} to={1.22} />
      <Stamp text="Motosierra con turbo" delay={4} x={560} y={860} rot={-4} size={66} />
    </AbsoluteFill>
  );
};

const Chart3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const years = Array.from({ length: 16 }, (_, i) => 2010 + i);
  const surplus = (y: number) => y === 2010 || y >= 2024;
  const cell = 92;
  const gap = 12;
  const x0 = (1920 - (years.length * cell + (years.length - 1) * gap)) / 2;
  return (
    <AbsoluteFill>
      <Paper />
      <ChartTitle kicker="Gráfico 3 · ¿Superávit o déficit financiero?" title="Cada cuadrado es un año" />
      {years.map((y, i) => {
        const d = 10 + i * 4;
        const p = spring({ frame: frame - d, fps, config: { damping: 12 } });
        const c = surplus(y) ? C.green : C.red;
        return (
          <div key={y} style={{ position: "absolute", left: x0 + i * (cell + gap), top: 470 }}>
            <div
              style={{
                width: cell,
                height: cell,
                background: c,
                border: `3px solid ${C.ink}`,
                transform: `scale(${p})`,
                boxShadow: "4px 4px 0 rgba(0,0,0,0.18)",
              }}
            />
            <div
              style={{
                fontFamily: MONO,
                fontSize: 22,
                textAlign: "center",
                marginTop: 12,
                color: C.ink,
                opacity: p,
                transform: "rotate(-45deg) translate(-10px, 14px)",
              }}
            >
              {y}
            </div>
          </div>
        );
      })}
      {/* llave de los 13 años */}
      {(() => {
        const o = interpolate(frame, [f(3.4), f(3.9)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const left = x0 + 1 * (cell + gap);
        const w = 13 * cell + 12 * gap;
        return (
          <div style={{ position: "absolute", left, top: 400, width: w, opacity: o }}>
            <div style={{ borderTop: `5px solid ${C.red}`, borderLeft: `5px solid ${C.red}`, borderRight: `5px solid ${C.red}`, height: 30 }} />
            <div style={{ position: "absolute", top: -96, width: "100%", textAlign: "center" }}>
              <Highlight size={56} delay={f(3.45)} color={C.red} textColor="#fff">
                13 años seguidos en rojo
              </Highlight>
            </div>
          </div>
        );
      })()}
      <Stamp text="más que tu ex" delay={f(4.9)} x={1180} y={760} rot={7} size={48} color={C.ink} />
      <Source text="Ministerio de Economía (ene-2025): 2024, primer superávit financiero anual desde 2010. SPN base caja." />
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
  const top = 300;
  const h = 520;
  const max = 2.2;
  const scale = h / max;
  const zeroY = top + h;
  const groupW = 360;
  const gap = 140;
  const x0 = (1920 - (data.length * groupW + (data.length - 1) * gap)) / 2;
  const bw = 150;
  return (
    <AbsoluteFill>
      <Paper />
      <ChartTitle kicker="Gráfico 4 · ¿Suerte de principiante?" title="Superávit, % del PBI" />
      {/* leyenda */}
      <div style={{ position: "absolute", right: 90, top: 80, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: C.ink }}>
        <div><span style={{ display: "inline-block", width: 26, height: 26, background: C.green, border: `3px solid ${C.ink}`, marginRight: 12, verticalAlign: "middle" }} />Primario</div>
        <div style={{ marginTop: 8 }}><span style={{ display: "inline-block", width: 26, height: 26, background: C.blue, border: `3px solid ${C.ink}`, marginRight: 12, verticalAlign: "middle" }} />Financiero</div>
      </div>
      <div style={{ position: "absolute", left: x0 - 60, width: data.length * groupW + (data.length - 1) * gap + 120, top: zeroY - 2, height: 4, background: C.ink }} />
      {data.map((d, i) => {
        const delay = f([0.3, 1.9, 5.8][i]);
        const sp = spring({ frame: frame - delay, fps, config: { damping: 14 } });
        const gx = x0 + i * (groupW + gap);
        const bars = [
          { v: d.p, c: C.green, x: gx },
          { v: d.fi, c: C.blue, x: gx + bw + 40 },
        ];
        return (
          <React.Fragment key={d.y}>
            {bars.map((b, j) => {
              const bh = b.v * scale * sp;
              return (
                <React.Fragment key={j}>
                  <div style={{ position: "absolute", left: b.x, top: zeroY - bh, width: bw, height: bh, background: b.c, border: `3px solid ${C.ink}`, borderBottom: "none", boxShadow: "5px 5px 0 rgba(0,0,0,0.18)" }} />
                  <div style={{ position: "absolute", left: b.x - 30, width: bw + 60, textAlign: "center", top: zeroY - bh - 64, fontFamily: FONT, fontWeight: 900, fontSize: 48, color: C.ink, opacity: sp }}>
                    {fmt(b.v)}
                  </div>
                </React.Fragment>
              );
            })}
            <div style={{ position: "absolute", left: gx, width: groupW - 20, textAlign: "center", top: zeroY + 14, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.ink }}>
              {d.y}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 70, bottom: 110, fontFamily: MONO, fontSize: 22, color: C.ink }}>
        * 2026: acumulado enero–octubre.
      </div>
      <Source text="Ministerio de Economía – Secretaría de Hacienda, resultado fiscal SPN base caja: dic-2024, dic-2025 y oct-2026." />
    </AbsoluteFill>
  );
};

const Chart5: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <ChartTitle kicker="Gráfico 5 · La letra chica" title="Superávit primario 2025: meta vs. realidad (% PBI)" />
    <BarChart
      min={-0.4}
      max={2.1}
      top={260}
      height={600}
      barWidth={260}
      gap={200}
      bars={[
        { label: "Meta FMI", value: 1.6, delay: f(1.6) },
        { label: "Resultado", value: 1.4, delay: f(2.3) },
      ]}
    />
    <Stamp text="por debajo de la meta" delay={f(4.8)} x={1230} y={190} rot={-6} size={40} />
    <Source text="FMI – acuerdo de Facilidades Extendidas (abr-2025), meta 2025; Ministerio de Economía, resultado fiscal SPN 2025." />
  </AbsoluteFill>
);

const QuienPago: React.FC = () => {
  const d = f(T.moraleja - T.quienPago);
  return (
    <AbsoluteFill>
      <KenBurns src="img/04_letrachica.png" dur={d} from={1.0} to={1.1} />
      <div style={{ position: "absolute", left: 70, top: 50 }}>
        <Highlight size={64} delay={2}>¿Y quién lo pagó?</Highlight>
      </div>
      <Stamp text="Jubilados" delay={f(0.9)} x={140} y={860} rot={-4} size={46} />
      <Stamp text="Obra pública" delay={f(1.6)} x={720} y={880} rot={3} size={46} />
      <Stamp text="Provincias" delay={f(2.3)} x={1380} y={860} rot={-3} size={46} />
    </AbsoluteFill>
  );
};

const Moraleja: React.FC = () => {
  const frame = useCurrentFrame();
  const d = f(T.end - T.moraleja);
  const endO = interpolate(frame, [d - 20, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <KenBurns src="img/05_imprenta.png" dur={d} from={1.12} to={1.0} />
      <div style={{ position: "absolute", left: 70, top: 50 }}>
        <Highlight size={60} delay={2}>Moraleja:</Highlight>
        <br />
        <Highlight size={46} delay={f(0.8)} color={C.blue}>la plata no aparece por magia</Highlight>
      </div>
      <div style={{ position: "absolute", left: 70, bottom: 70, display: "flex", gap: 24 }}>
        <Stamp text="Gastar menos" delay={f(2.3)} x={0} y={-80} rot={-3} size={40} color={C.green} />
        <Stamp text="Recaudar más" delay={f(3.1)} x={420} y={-80} rot={2} size={40} color={C.green} />
        <Stamp text="…o imprimir" delay={f(4.15)} x={850} y={-80} rot={-4} size={40} color={C.red} />
      </div>
      <AbsoluteFill style={{ backgroundColor: C.ink, opacity: endO }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/*  Sonido                                                             */
/* ------------------------------------------------------------------ */
const Sfx: React.FC<{ at: number; src: string; volume?: number; dur?: number }> = ({ at, src, volume = 0.5, dur = 3 }) => (
  <Sequence from={f(at)} durationInFrames={f(dur)} layout="none">
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
);

export const Sound: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <>
      <Audio src={staticFile("audio/voz.wav")} volume={1} />
      {/* Música: baja bajo la voz, sube un poco al cierre */}
      <Audio
        src={staticFile("audio/music.mp3")}
        volume={(fr) =>
          interpolate(
            fr,
            [0, 15, f(58.0), f(58.4), durationInFrames - 4],
            [0, 0.4, 0.4, 0.75, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )
        }
      />
      <Sfx at={0.15} src="audio/fridge.mp3" volume={0.8} dur={3.5} />
      <Sfx at={T.spoiler} src="audio/scratch.mp3" volume={0.75} dur={1.1} />
      <Sfx at={T.chart1 + 0.4} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.chart1 + 4.75} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.chart1 + 5.65} src="audio/kaching.mp3" volume={0.8} dur={2.3} />
      <Sfx at={T.chart2 + 2.3} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.chart2 + 3.15} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.motosierra} src="audio/chainsaw.mp3" volume={0.9} dur={1.8} />
      <Sfx at={T.chart3 + 5.25} src="audio/scratch.mp3" volume={0.65} dur={1.1} />
      <Sfx at={T.chart4 + 0.3} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.chart4 + 1.9} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.chart4 + 5.8} src="audio/pop.mp3" volume={0.3} dur={1} />
      <Sfx at={T.chart5 + 4.8} src="audio/scratch.mp3" volume={0.65} dur={1.1} />
      <Sfx at={T.moraleja + 4.15} src="audio/kaching.mp3" volume={0.7} dur={2.3} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/*  Composición                                                        */
/* ------------------------------------------------------------------ */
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

export const FiscalVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      {scenes.map((s, i) => (
        <Sequence key={i} from={f(s.start)} durationInFrames={f(s.end) - f(s.start)}>
          {s.el}
        </Sequence>
      ))}
      <Sound />
    </AbsoluteFill>
  );
};
