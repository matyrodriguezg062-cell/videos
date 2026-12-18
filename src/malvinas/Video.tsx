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
import timing from "./timing.json";
import { ANTON, INTER, SERIF } from "./fonts";

export const FPS = 30;
const LEAD = 0.6; // seconds of hook before the narration
const GAP = 0.35;
const OUTRO = 2.0;

type Word = [number, number, string];
type Seg = { id: string; start: number; dur: number; words: Word[] };

const IDS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"] as const;
const T = timing as unknown as Record<string, { dur: number; words: Word[] }>;

export const SEGS: Seg[] = (() => {
  let t = LEAD;
  return IDS.map((id) => {
    const s = { id, start: t, dur: T[id].dur, words: T[id].words };
    t += T[id].dur + GAP;
    return s;
  });
})();
const last = SEGS[SEGS.length - 1];
export const TOTAL_SEC = last.start + last.dur + OUTRO;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS);

const seg = (id: string) => SEGS.find((s) => s.id === id)!;
// frame (relative to the segment) where a word starts
const wf = (id: string, word: string, nth = 0) => {
  const ws = seg(id).words.filter((w) => w[2].toLowerCase() === word.toLowerCase());
  return Math.round(ws[nth][0] * FPS);
};
const f = (s: number) => Math.round(s * FPS);

const YELLOW = "#FFD23F";
const RED = "#D7263D";
const INK = "#1B1B1E";
const PAPER = "#EFE6D2";
const CELESTE = "#74ACDF";

/* ---------------------------------- helpers --------------------------------- */

const useIn = (at: number, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, mass: 0.6 } });
};

const KenBurns: React.FC<{
  src: string;
  from?: number;
  to?: number;
  dx?: number;
  dy?: number;
  len: number;
  filter?: string;
}> = ({ src, from = 1.05, to = 1.18, dx = 0, dy = -30, len, filter }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, len], [0, 1], { extrapolateRight: "clamp" });
  const s = from + (to - from) * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(`img/${src}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${s}) translate(${dx * p}px, ${dy * p}px)`,
          filter,
        }}
      />
    </AbsoluteFill>
  );
};

// jagged torn-paper polygon
const torn = (seed: number, n = 28, amp = 1.6) => {
  const r = (i: number) => {
    const x = Math.sin(seed * 999 + i * 12.9898) * 43758.5453;
    return (x - Math.floor(x)) * amp;
  };
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${r(i)}%`);
  for (let i = 0; i <= n; i++) pts.push(`${100 - r(i + 50)}% ${(i / n) * 100}%`);
  for (let i = 0; i <= n; i++) pts.push(`${100 - (i / n) * 100}% ${100 - r(i + 100)}%`);
  for (let i = 0; i <= n; i++) pts.push(`${r(i + 150)}% ${100 - (i / n) * 100}%`);
  return `polygon(${pts.join(",")})`;
};

const PaperCard: React.FC<{
  src: string;
  at: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  seed?: number;
  label?: string;
  labelColor?: string;
}> = ({ src, at, x, y, w, h, rot = -3, seed = 1, label, labelColor = RED }) => {
  const frame = useCurrentFrame();
  const p = useIn(at, 13);
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translateY(${(1 - p) * 500}px) rotate(${rot * p}deg) scale(${0.8 + 0.2 * p})`,
        filter: "drop-shadow(0 18px 22px rgba(0,0,0,.45))",
      }}
    >
      <div style={{ width: "100%", height: "100%", background: "#f7f1e3", clipPath: torn(seed), padding: 14 }}>
        <Img
          src={staticFile(`img/${src}.jpg`)}
          style={{ width: "100%", height: "100%", objectFit: "cover", clipPath: torn(seed + 3, 22, 1.2) }}
        />
      </div>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: -10,
            bottom: -34,
            background: labelColor,
            color: "white",
            fontFamily: ANTON,
            fontSize: 58,
            padding: "4px 22px",
            transform: "rotate(-2deg)",
            letterSpacing: 1,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

// Vox-style highlighted headline: the yellow marker sweeps in behind the words
const Highlight: React.FC<{
  at: number;
  lines: string[];
  top: number;
  size?: number;
  color?: string;
  ink?: string;
  font?: string;
  align?: "center" | "left";
  rot?: number;
}> = ({ at, lines, top, size = 86, color = YELLOW, ink = INK, font = ANTON, align = "center", rot = -1.5 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 60,
        right: 60,
        display: "flex",
        flexDirection: "column",
        alignItems: align === "center" ? "center" : "flex-start",
        gap: 10,
        transform: `rotate(${rot}deg)`,
      }}
    >
      {lines.map((l, i) => {
        const st = at + i * 6;
        const sweep = interpolate(frame, [st, st + 9], [0, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const op = interpolate(frame, [st + 2, st + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ position: "relative", padding: "2px 18px" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: color,
                width: `${sweep}%`,
                boxShadow: "0 8px 0 rgba(0,0,0,.25)",
              }}
            />
            <div
              style={{
                position: "relative",
                fontFamily: font,
                fontSize: size,
                lineHeight: 1.12,
                color: ink,
                opacity: op,
                textTransform: font === ANTON ? "uppercase" : undefined,
                textAlign: "center",
              }}
            >
              {l}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Stamp: React.FC<{ at: number; text: string; x: number; y: number; size?: number; rot?: number; color?: string }> = ({
  at,
  text,
  x,
  y,
  size = 120,
  rot = -12,
  color = RED,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const s = interpolate(frame, [at, at + 5], [2.4, 1], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const o = interpolate(frame, [at, at + 3], [0, 0.92], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
        border: `12px solid ${color}`,
        borderRadius: 18,
        color,
        fontFamily: ANTON,
        fontSize: size,
        padding: "6px 34px",
        opacity: o,
        whiteSpace: "nowrap",
        background: "rgba(250,246,236,.9)",
        boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        letterSpacing: 2,
      }}
    >
      {text}
    </div>
  );
};

const Tag: React.FC<{ at: number; text: string; top: number; bg?: string; color?: string; size?: number }> = ({
  at,
  text,
  top,
  bg = INK,
  color = "white",
  size = 40,
}) => {
  const p = useIn(at);
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: bg,
          color,
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: size,
          padding: "10px 26px",
          letterSpacing: 3,
          transform: `scaleX(${p})`,
          textTransform: "uppercase",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Shake: React.FC<{ at: number; children: React.ReactNode; dur?: number; amp?: number }> = ({
  at,
  children,
  dur = 10,
  amp = 22,
}) => {
  const frame = useCurrentFrame();
  const k = frame >= at && frame < at + dur ? (1 - (frame - at) / dur) * amp : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(frame * 2.7) * k}px, ${Math.cos(frame * 3.3) * k}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ at: number; color?: string }> = ({ at, color = "white" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 2, at + 9], [0, 0.8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

// darken top & bottom so text always reads
const Shade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(10,12,20,.55) 0%, rgba(10,12,20,0) 30%, rgba(10,12,20,0) 55%, rgba(10,12,20,.7) 100%)",
    }}
  />
);

/* ---------------------------------- scenes ---------------------------------- */

const S1: React.FC<{ len: number }> = ({ len }) => {
  const swap = f(LEAD) + wf("s1", "El");
  const rip = f(LEAD) + wf("s1", "rompe");
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Shake at={rip}>
        {frame < swap ? (
          <KenBurns src="congress" len={swap} from={1.0} to={1.12} />
        ) : (
          <Sequence from={swap} layout="none">
            <KenBurns src="flag_torn" len={len - swap} from={1.25} to={1.05} dy={20} />
          </Sequence>
        )}
        <Shade />
      </Shake>
      <Flash at={rip} color={RED} />
      <Tag at={2} text="Miércoles 16/12 · Congreso" top={150} />
      {frame < swap ? (
        <Highlight at={6} top={420} size={92} lines={["Rompió la bandera", "británica…"]} />
      ) : null}
      {frame < swap ? (
        <Highlight at={24} top={700} size={92} color={RED} ink="white" lines={["…y votó contra", "la Ley Malvinas"]} rot={1.5} />
      ) : null}
      {frame >= swap ? <Tag at={swap + 4} text="Dip. Aldo Leiva · Unión por la Patria" top={240} bg={YELLOW} color={INK} size={38} /> : null}
      <Stamp at={rip} text="¡RIIIP!" x={540} y={760} size={130} rot={-8} />
    </AbsoluteFill>
  );
};

const S2: React.FC<{ len: number }> = ({ len }) => (
  <AbsoluteFill>
    <KenBurns src="congress" len={len} from={1.2} to={1.32} dy={-60} />
    <Shade />
    <Highlight at={0} top={300} size={84} lines={["Aplausos"]} rot={-4} />
    <Highlight at={wf("s2", "épica")} top={440} size={84} lines={["Épica"]} rot={3} color={CELESTE} />
    <Highlight at={wf("s2", "Malvinas")} top={580} size={84} lines={["Malvinas argentinas"]} rot={-2} color="white" />
    <Stamp at={wf("s2", "diez")} text="10/10" x={560} y={900} size={190} rot={-14} />
  </AbsoluteFill>
);

const S3: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const no = wf("s3", "En");
  return (
    <AbsoluteFill>
      <Shake at={no} amp={16}>
        <KenBurns src="chamber" len={len} from={1.1} to={1.3} dy={40} filter={frame >= no ? "grayscale(.6) contrast(1.1)" : undefined} />
        <Shade />
      </Shake>
      <Tag at={0} text="Pero esperá…" top={200} bg={RED} size={52} />
      <Highlight at={wf("s3", "Ley")} top={400} size={88} lines={["Votación:", "Ley Malvinas"]} />
      {frame >= no ? (
        <div style={{ position: "absolute", top: 760, left: 90, right: 90, transform: `scale(${useInLocal(frame, no)})` }}>
          <div style={{ background: "white", border: `8px solid ${INK}`, padding: "24px 30px", boxShadow: "14px 14px 0 rgba(0,0,0,.5)" }}>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "#555", letterSpacing: 2 }}>VOTO NOMINAL · O.D. 514</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
              <div style={{ fontFamily: ANTON, fontSize: 84, color: INK }}>LEIVA, ALDO</div>
              <div style={{ fontFamily: ANTON, fontSize: 84, color: "white", background: RED, padding: "0 22px" }}>NO</div>
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const useInLocal = (frame: number, at: number) => {
  const t = Math.max(0, frame - at);
  return Math.min(1, 0.6 + t * 0.08) + (t < 6 ? Math.sin(t) * 0.04 : 0);
};

const S4: React.FC<{ len: number }> = ({ len }) => {
  const a = wf("s4", "Rompió");
  const b = wf("s4", "votó");
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Highlight at={0} top={110} size={80} lines={["Sí, leíste bien"]} />
      <PaperCard src="flag_torn" at={a - 4} x={90} y={250} w={900} h={540} rot={-2.5} seed={3} label="ROMPE LA BANDERA ✔" labelColor="#2E7D32" />
      <PaperCard src="vote_no" at={b - 4} x={90} y={880} w={900} h={540} rot={2} seed={7} label="VOTA CONTRA LA LEY ✘" />
      <Stamp at={wf("s4", "usurpador", 1)} text="¿¿¡¡ ?!!" x={820} y={860} size={110} rot={10} color={INK} />
      {/* keep len used for lint */}
      <div style={{ display: "none" }}>{len}</div>
    </AbsoluteFill>
  );
};

const S5: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 5) * 0.08;
  const ring = interpolate(frame, [8, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <KenBurns src="map" len={len} from={1.0} to={1.15} dy={-20} />
      <AbsoluteFill style={{ background: "rgba(10,20,40,.25)" }} />
      <Highlight at={0} top={120} size={70} lines={["Ley Malvinas:", "más penas al saqueo", "en el Atlántico Sur"]} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle
          cx={760}
          cy={960}
          r={170 * pulse}
          fill="none"
          stroke={RED}
          strokeWidth={12}
          strokeDasharray={1100}
          strokeDashoffset={1100 * (1 - ring)}
        />
      </svg>
      <Tag at={10} text="Islas Malvinas" top={1150} bg={RED} size={44} />
      <PaperCard src="trawler" at={wf("s5", "pesca")} x={40} y={860} w={540} h={580} rot={-5} seed={11} label="PESCA ILEGAL" />
      <PaperCard src="oil" at={wf("s5", "petróleo")} x={500} y={960} w={540} h={580} rot={4} seed={13} label="PETRÓLEO" labelColor={INK} />
    </AbsoluteFill>
  );
};

const S6: React.FC<{ len: number }> = ({ len }) => {
  const g = wf("s6", "gol");
  const frame = useCurrentFrame();
  const big = spring({ frame: frame - g, fps: FPS, config: { damping: 8 } });
  return (
    <AbsoluteFill>
      <Shake at={wf("s6", "anule")}>
        <KenBurns src="var" len={len} from={1.1} to={1.25} />
        <Shade />
      </Shake>
      {frame >= g ? (
        <div
          style={{
            position: "absolute",
            top: 300,
            width: "100%",
            textAlign: "center",
            fontFamily: ANTON,
            fontSize: 260,
            color: YELLOW,
            WebkitTextStroke: `10px ${INK}`,
            transform: `scale(${big}) rotate(-6deg)`,
            textShadow: "12px 12px 0 rgba(0,0,0,.5)",
          }}
        >
          ¡GOOOL!
        </div>
      ) : null}
      <Tag at={wf("s6", "VAR")} text="Revisión VAR…" top={700} bg={INK} size={50} />
      <Stamp at={wf("s6", "anule")} text="ANULADO" x={540} y={950} size={170} rot={-10} />
    </AbsoluteFill>
  );
};

const S7: React.FC<{ len: number }> = ({ len }) => (
  <AbsoluteFill>
    <KenBurns src="helmet" len={len} from={1.15} to={1.02} dy={10} filter="saturate(.75)" />
    <Shade />
    <Tag at={wf("s7", "excombatiente") - 2} text="Excombatiente de Malvinas" top={240} bg="white" color={INK} size={46} />
    <Highlight at={wf("s7", "respeto")} top={360} size={96} lines={["Respeto."]} color="white" />
    <Highlight at={wf("s7", "contradicción")} top={560} size={84} lines={["Por eso la contradicción", "duele el doble"]} color={YELLOW} rot={1} />
  </AbsoluteFill>
);

const S8: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const tr = wf("s8", "Traducción");
  return (
    <AbsoluteFill>
      <KenBurns src="theater" len={len} from={1.05} to={1.2} />
      <Shade />
      {frame < tr + 4 ? (
        <div style={{ position: "absolute", top: 360, left: 90, right: 90, opacity: interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" }) }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 92, color: "white", lineHeight: 1.1, textShadow: "0 6px 20px rgba(0,0,0,.7)" }}>
            “El problema son los <span style={{ background: YELLOW, color: INK, padding: "0 10px" }}>alcances</span> de la ley”
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "#ddd", marginTop: 22 }}>— la oposición</div>
        </div>
      ) : null}
      <Tag at={tr} text="Traducción:" top={200} bg={RED} size={56} />
      <Highlight at={wf("s8", "Malvinas")} top={330} size={88} lines={["Malvinas sí…"]} />
      <Highlight at={wf("s8", "pero")} top={470} size={88} lines={["…pero desde la tribuna"]} color={CELESTE} rot={1.5} />
      <PaperCard src="popcorn" at={wf("s8", "tribuna") - 6} x={250} y={680} w={580} h={620} rot={-4} seed={19} />
    </AbsoluteFill>
  );
};

const Bar: React.FC<{ at: number; label: string; value: number; max: number; color: string; top: number }> = ({
  at,
  label,
  value,
  max,
  color,
  top,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  if (frame < at) return null;
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90 }}>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, color: INK, letterSpacing: 2 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 8 }}>
        <div style={{ height: 110, width: `${(value / max) * 72 * p}%`, background: color, border: `6px solid ${INK}` }} />
        <div style={{ fontFamily: ANTON, fontSize: 120, color: INK }}>{Math.round(value * p)}</div>
      </div>
    </div>
  );
};

const S9: React.FC<{ len: number }> = ({ len }) => (
  <AbsoluteFill>
    <KenBurns src="ballots" len={len} filter="blur(10px) brightness(.9)" />
    <AbsoluteFill style={{ background: "rgba(239,230,210,.82)" }} />
    <Tag at={0} text="Resultado · Diputados" top={170} size={46} />
    <Highlight at={wf("s9", "oficialismo")} top={280} size={84} lines={["El oficialismo", "la sacó igual"]} />
    <Bar at={wf("s9", "ciento")} label="A FAVOR" value={138} max={138} color={CELESTE} top={620} />
    <Bar at={wf("s9", "ciento", 1)} label="EN CONTRA" value={110} max={138} color={RED} top={880} />
    <Stamp at={wf("s9", "diez") + 6} text="MEDIA SANCIÓN" x={540} y={1210} size={110} rot={-7} color="#1F4E9E" />
    <Tag at={wf("s9", "Senado") - 4} text="Próxima parada: el Senado →" top={1380} bg={INK} size={46} />
  </AbsoluteFill>
);

const S10: React.FC<{ len: number }> = ({ len }) => {
  const frame = useCurrentFrame();
  const outro = f(seg("s10").dur + 0.25);
  const flagP = interpolate(frame, [outro, outro + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <KenBurns src="islands" len={len} from={1.2} to={1.02} dy={30} />
      <Shade />
      {frame < outro ? (
        <>
          <Tag at={0} text="Moraleja" top={170} bg={YELLOW} color={INK} size={52} />
          <Highlight at={wf("s10", "soberanía")} top={300} size={74} lines={["La soberanía no se defiende", "rompiendo banderas para la foto"]} color="white" />
          <Highlight at={wf("s10", "votando") - 4} top={560} size={110} lines={["Se defiende votando"]} rot={-2} />
          <Stamp at={wf("s10", "registrados")} text="VOTO REGISTRADO" x={540} y={950} size={100} rot={-9} />
        </>
      ) : null}
      {frame >= outro ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", opacity: 0.92 * flagP }}>
            <div style={{ flex: 1, background: CELESTE }} />
            <div style={{ flex: 1, background: "white" }} />
            <div style={{ flex: 1, background: CELESTE }} />
          </div>
          <div style={{ transform: `scale(${0.7 + 0.3 * flagP})`, textAlign: "center", opacity: flagP }}>
            <div style={{ fontFamily: ANTON, fontSize: 150, color: INK, lineHeight: 1 }}>LAS MALVINAS</div>
            <div style={{ fontFamily: ANTON, fontSize: 150, color: INK, lineHeight: 1 }}>SON ARGENTINAS</div>
          </div>
          <div style={{ position: "absolute", bottom: 120, left: 60, right: 60, textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 26, color: INK, opacity: flagP }}>
            Fuentes: Infobae, La Nación, Parlamentario.com · Sesión 16-17/12/2026
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<{ len: number }>> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8, s9: S9, s10: S10 };

/* --------------------------------- captions --------------------------------- */

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = SEGS.find((x) => t >= x.start && t < x.start + x.dur + 0.2);
  if (!s) return null;
  const lt = t - s.start;
  // chunk words into groups of 3
  const groups: Word[][] = [];
  s.words.forEach((w, i) => {
    if (i % 3 === 0) groups.push([]);
    groups[groups.length - 1].push(w);
  });
  const g = groups.find((gr, i) => lt < (groups[i + 1]?.[0][0] ?? 99)) ?? groups[groups.length - 1];
  const gStart = g[0][0];
  const pop = spring({ frame: Math.round((lt - gStart) * FPS), fps: FPS, config: { damping: 12, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", top: 1500, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 14, transform: `scale(${0.85 + 0.15 * pop})` }}>
      {g.map((w, i) => {
        const active = lt >= w[0] && lt < (g[i + 1]?.[0] ?? w[1] + 0.3);
        return (
          <span
            key={i}
            style={{
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 68,
              color: active ? INK : "white",
              background: active ? YELLOW : "transparent",
              padding: "0 12px",
              textTransform: "uppercase",
              WebkitTextStroke: active ? undefined : `3px ${INK}`,
              paintOrder: "stroke fill",
              textShadow: active ? undefined : "0 6px 0 rgba(0,0,0,.6)",
              transform: active ? "rotate(-2deg) scale(1.06)" : undefined,
            }}
          >
            {w[2]}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------------------------- audio ----------------------------------- */

type Sfx = { file: string; at: number; vol: number };
const abs = (id: string, word: string, nth = 0) => f(seg(id).start) + wf(id, word, nth);
const segAt = (id: string) => f(seg(id).start);

const SFX: Sfx[] = [
  { file: "whoosh", at: 0, vol: 0.45 },
  { file: "rip", at: abs("s1", "rompe") - 3, vol: 0.9 },
  { file: "stamp", at: abs("s2", "diez"), vol: 0.9 },
  { file: "scratch", at: segAt("s3") - 4, vol: 0.55 },
  { file: "buzzer", at: abs("s3", "En"), vol: 0.45 },
  { file: "whoosh", at: segAt("s4") - 6, vol: 0.4 },
  { file: "whoosh", at: segAt("s5") - 6, vol: 0.4 },
  { file: "whoosh", at: abs("s5", "pesca") - 4, vol: 0.3 },
  { file: "whoosh", at: abs("s5", "petróleo") - 4, vol: 0.3 },
  { file: "whoosh", at: segAt("s6") - 6, vol: 0.4 },
  { file: "buzzer", at: abs("s6", "anule"), vol: 0.4 },
  { file: "scratch", at: abs("s8", "Traducción") - 4, vol: 0.45 },
  { file: "stamp", at: abs("s9", "diez") + 6, vol: 0.9 },
  { file: "whoosh", at: segAt("s10") - 6, vol: 0.4 },
  { file: "stamp", at: abs("s10", "registrados"), vol: 0.9 },
  { file: "whoosh", at: segAt("s10") + f(seg("s10").dur + 0.15), vol: 0.5 },
];

const musicVolume = (frame: number) => {
  const t = frame / FPS;
  const s7 = seg("s7");
  const end = TOTAL_SEC;
  let v = 0.34; // under the voice (~-17 dB below narration)
  if (t < LEAD) v = 0.8;
  if (t >= s7.start - 0.3 && t < s7.start + s7.dur) v = 0.18; // solemn moment
  if (t > last.start + last.dur) v = interpolate(t, [last.start + last.dur, last.start + last.dur + 0.4, end - 0.6, end], [0.34, 0.85, 0.85, 0], { extrapolateRight: "clamp" });
  return v;
};

/* ---------------------------------- root ------------------------------------ */

export const MalvinasVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const paperGrain = (frame % 3) * 7;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {SEGS.map((s, i) => {
        const from = i === 0 ? 0 : f(s.start);
        const next = SEGS[i + 1];
        const to = next ? f(next.start) : TOTAL_FRAMES;
        const C = SCENES[s.id];
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from}>
            <C len={to - from} />
          </Sequence>
        );
      })}

      {/* paper grain + vignette for the Vox collage feel */}
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: 0.35 }}>
        <svg width="1080" height="1920">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={paperGrain} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="1080" height="1920" filter="url(#grain)" opacity="0.5" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", boxShadow: "inset 0 0 220px rgba(0,0,0,.55)" }} />

      <Captions />

      {/* small persistent title strip */}
      <div style={{ position: "absolute", top: 40, left: 40, fontFamily: INTER, fontWeight: 900, fontSize: 28, color: "white", letterSpacing: 3, opacity: 0.85, textShadow: "0 2px 6px rgba(0,0,0,.8)" }}>
        ¿CÓMO ES POSIBLE?
      </div>

      {/* audio */}
      {SEGS.map((s) => (
        <Sequence key={"vo" + s.id} from={f(s.start)}>
          <Audio src={staticFile(`vo/c_${s.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/music.mp3")} loop volume={(fr) => musicVolume(fr)} />
      {SFX.map((s, i) => (
        <Sequence key={"sfx" + i} from={Math.max(0, s.at)}>
          <Audio src={staticFile(`audio/${s.file}.mp3`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

