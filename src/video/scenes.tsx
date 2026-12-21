import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Coin, CoinPile, Fisco, Fortunato, Flag, Passport, Suitcase } from "./characters";
import { Aurora, Buildings, DriftClouds, IronTower, Mountains, Sky, Sparkles, Stars } from "./backgrounds";
import { C, Camera, Finish, H, Label, Stage, W, easeInOut, lerp, useSceneLength, usePop, useWordFrame } from "./lib";

const ink = { stroke: C.ink, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** Sello rojo que cae y golpea. */
const Stamp: React.FC<{ x: number; y: number; at: number; text: string; size?: number; rot?: number; color?: string }> = ({
  x,
  y,
  at,
  text,
  size = 300,
  rot = -10,
  color = C.red,
}) => {
  const f = useCurrentFrame();
  if (f < at - 6) return null;
  const t = lerp(f, [at - 6, at], [0, 1], (v) => v * v);
  const sc = 2.6 - 1.6 * t + (f > at ? Math.sin((f - at) * 0.9) * 0.06 * Math.exp(-(f - at) / 5) : 0);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={lerp(f, [at - 6, at - 2], [0, 1])}>
      <rect x={-size * 0.95} y={-size * 0.62} width={size * 1.9} height={size * 1.0} rx={30} fill="none" stroke={color} strokeWidth={22} />
      <Label x={0} y={size * 0.25} size={size * 0.78} fill={color} stroke="#fff" sw={size * 0.08}>
        {text}
      </Label>
    </g>
  );
};

/** Partículas que salen disparadas con gravedad. */
const Burst: React.FC<{ x: number; y: number; at: number; n?: number; kind?: "coin" | "star"; power?: number }> = ({ x, y, at, n = 12, kind = "coin", power = 1 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 60) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + ((i / (n - 1)) - 0.5) * 2.4;
        const v = (16 + (i % 4) * 5) * power;
        const px = x + Math.cos(a) * v * f;
        const py = y + Math.sin(a) * v * f + 0.9 * f * f;
        return kind === "coin" ? (
          <Coin key={i} x={px} y={py} r={30} spin={f / 3 + i} />
        ) : (
          <path key={i} d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5 Z" fill={C.yellow} transform={`translate(${px} ${py})`} />
        );
      })}
    </g>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; s?: number; fill?: string; children?: React.ReactNode; rot?: number }> = ({
  x,
  y,
  w,
  h,
  s = 1,
  fill = "#fffaf0",
  children,
  rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={34} fill="#000" opacity={0.25} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={fill} {...ink} />
    {children}
  </g>
);

// =====================================================================
// 1. HOOK — bóveda de oro y el sello del 75%
// =====================================================================
export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const t75 = w(11);
  const shocked = f >= t75;
  const toss = Math.abs(Math.sin(f / 9));
  return (
    <Stage>
      <defs>
        <radialGradient id="hkBg" cx="0.5" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#5a3a8a" />
          <stop offset="1" stopColor="#1d1233" />
        </radialGradient>
      </defs>
      <Camera
        keys={[
          { f: 0, z: 1.0, x: 540, y: 1000 },
          { f: t75 - 3, z: 1.18, x: 540, y: 900 },
          { f: t75 + 30, z: 1.08, x: 540, y: 960 },
        ]}
        shakeAt={[t75]}
      >
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#hkBg)" />
        {/* puerta de bóveda */}
        <g transform={`translate(540 640) rotate(${f * 0.6})`}>
          <circle r={360} fill="#3e2b63" {...ink} />
          <circle r={290} fill="#4b3577" {...ink} />
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={Math.cos((i * Math.PI) / 6) * 325} cy={Math.sin((i * Math.PI) / 6) * 325} r={14} fill="#8d78c0" {...ink} strokeWidth={4} />
          ))}
          {[0, 60, 120].map((a) => (
            <rect key={a} x={-200} y={-16} width={400} height={32} rx={16} fill="#8d78c0" {...ink} transform={`rotate(${a})`} />
          ))}
          <circle r={60} fill="url(#gGold)" {...ink} />
        </g>
        {/* lingotes en estantes */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${540 + side * 430} 900)`}>
            {[0, 1, 2].map((r) =>
              [0, 1].map((c) => (
                <path key={`${r}${c}`} d="M-50 0 l 14 -40 h 72 l 14 40 z" fill="url(#gGold)" {...ink} strokeWidth={5} transform={`translate(${c * 70 - 35} ${-r * 48})`} />
              )),
            )}
          </g>
        ))}
        <rect x={-300} y={1330} width={W + 600} height={800} fill="#2a1a45" />
        <CoinPile x={540} y={1390} w={520} h={170} />
        <Sparkles x={540} y={1200} r={360} n={12} />
        <Fortunato
          x={540}
          y={1260}
          s={1.05}
          expr={shocked ? "shock" : "smug"}
          armR={shocked ? -150 : -40 - toss * 20}
          armL={shocked ? 150 : 25}
          handR={!shocked ? <Coin x={0} y={-60 - toss * 120} r={30} spin={f / 4} /> : undefined}
        />
        <Burst x={540} y={1300} at={t75} n={14} power={1.1} />
      </Camera>
      <Stamp x={540} y={400} at={t75} text="75%" size={240} />
      <Finish rayX={540} />
    </Stage>
  );
};

// =====================================================================
// 2. FRANCIA 2012 — el súper impuesto
// =====================================================================
export const SceneFrancia: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const enter = lerp(f, [0, 22], [1400, 740]);
  const sign = pop(w(11));
  const yr = pop(w(4));
  return (
    <Stage>
      <Camera
        keys={[
          { f: 0, z: 1.15, x: 420, y: 1000 },
          { f: w(5), z: 1.0, x: 540, y: 960 },
          { f: w(11) + 10, z: 1.12, x: 600, y: 940 },
        ]}
      >
        <Sky id="frSky" top="#59b8ff" bottom="#ffe2b8" />
        <circle cx={860} cy={320} r={110} fill="#fff4c4" />
        <circle cx={860} cy={320} r={170} fill="#fff4c4" opacity={0.25} />
        <DriftClouds y={160} count={4} speed={0.7} />
        <IronTower x={790} y={1090} s={0.95} />
        <Buildings y={1220} x0={-220} n={8} />
        <rect x={-400} y={1210} width={W + 800} height={900} fill="#c9b79a" />
        <rect x={-400} y={1210} width={W + 800} height={24} fill="#9b8b72" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-300 + i * 180 - (f % 36) * 0} y={1330} width={100} height={14} rx={7} fill="#fff" opacity={0.5} />
        ))}
        <g transform={`translate(150 1240) scale(${pop(w(0))})`}>
          <Flag x={0} y={0} kind="fr" s={1.1} pole={460} />
        </g>
        <Fortunato x={330} y={1330} s={0.62} expr={f > w(11) ? "worried" : "neutral"} look={f > w(11) ? 1 : 0} armR={-10} armL={12} />
        <Fisco
          x={enter}
          y={1340}
          s={0.78}
          expr="smug"
          armL={sign > 0.1 ? 160 : 10}
          armR={sign > 0.1 ? -160 : -10}
        />
        {/* cartel */}
        <g transform={`translate(${enter} ${980 - sign * 40}) scale(${sign})`}>
          <rect x={-8} y={40} width={16} height={200} fill="#8a5a33" {...ink} />
          <Panel x={0} y={0} w={460} h={230} fill="#fff7e0">
            <Label x={0} y={-30} size={54} fill={C.ink} stroke="#fff7e0" sw={2}>
              +1 MILLÓN €/año
            </Label>
            <Label x={0} y={70} size={96} fill={C.red}>
              75%
            </Label>
          </Panel>
        </g>
      </Camera>
      <g transform={`translate(540 230) scale(${yr})`}>
        <Panel x={0} y={0} w={360} h={150} fill={C.yellow}>
          <Label x={0} y={36} size={100} fill={C.ink} stroke={C.yellow} sw={2}>
            2012
          </Label>
        </Panel>
      </g>
      <Finish rayX={860} />
    </Stage>
  );
};

// =====================================================================
// 3. RECAUDACIÓN — esperaban lluvia de dinero; llegaron 420 M
// =====================================================================
export const SceneRecaudacion: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const tReal = w(5);
  const tCount = w(7);
  const tX = w(13);
  const bubble = f < tReal ? pop(2) : Math.max(0, 1 - (f - tReal) / 6);
  const count = Math.round(lerp(f, [tCount, tCount + 22], [0, 420]));
  const expr = f >= tX ? "sad" : f >= tReal ? "worried" : "happy";
  return (
    <Stage>
      <defs>
        <clipPath id="rcBubble">
          <circle cx={540} cy={560} r={330} />
        </clipPath>
      </defs>
      <Camera
        keys={[
          { f: 0, z: 1.0, x: 540, y: 900 },
          { f: tReal, z: 1.0, x: 540, y: 900 },
          { f: tReal + 18, z: 1.15, x: 540, y: 1000 },
          { f: tX + 20, z: 1.05, x: 540, y: 950 },
        ]}
        shakeAt={[tX]}
      >
        <Sky id="rcSky" top={f < tReal ? "#7cc6ff" : "#8a9bb5"} bottom={f < tReal ? "#fde3c0" : "#d6cfc4"} />
        <DriftClouds y={120} count={3} speed={0.5} />
        <Buildings y={1250} x0={-260} n={8} tone={2} />
        <rect x={-400} y={1240} width={W + 800} height={900} fill="#bba98d" />
        {/* cartel del 75% en la pared */}
        <g transform="translate(830 860) rotate(6)">
          <Panel x={0} y={0} w={300} h={180} fill="#fff7e0">
            <Label x={0} y={40} size={110} fill={C.red}>
              75%
            </Label>
          </Panel>
          {f >= tX && (
            <g opacity={lerp(f, [tX, tX + 3], [0, 1])} transform={`scale(${lerp(f, [tX, tX + 6], [1.6, 1])})`}>
              <path d="M-140 -90 L140 90 M140 -90 L-140 90" stroke={C.ink} strokeWidth={56} strokeLinecap="round" />
              <path d="M-140 -90 L140 90 M140 -90 L-140 90" stroke={C.red} strokeWidth={36} strokeLinecap="round" />
            </g>
          )}
        </g>
        {/* monedas reales: pocas */}
        {f >= tReal &&
          [0, 1, 2].map((i) => {
            const st = tReal + 6 + i * 9;
            const p = lerp(f, [st, st + 16], [0, 1], (v) => v * v);
            return p > 0 && p < 1 ? <Coin key={i} x={390 + i * 30} y={300 + p * 900} r={30} spin={f / 3 + i} /> : null;
          })}
        <Fisco
          x={720}
          y={1400}
          s={0.85}
          expr={expr}
          armL={f >= tX ? 20 : 150}
          armR={f >= tX ? -20 : -150}
          look={-1}
        />
        {/* balde */}
        <g transform="translate(420 1260)">
          <path d="M-130 -60 L130 -60 L100 120 L-100 120 Z" fill="#9fb4c8" {...ink} />
          <ellipse cx={0} cy={-60} rx={130} ry={30} fill="#5d6f82" {...ink} />
          {f >= tReal + 20 && <ellipse cx={0} cy={-56} rx={40} ry={9} fill="url(#gGold)" stroke={C.ink} strokeWidth={4} />}
          <path d="M-125 -60 q 125 -160 250 0" fill="none" {...ink} strokeWidth={8} />
        </g>
      </Camera>
      {/* burbuja de expectativa con lluvia de dinero */}
      {bubble > 0.01 && (
        <g transform={`translate(540 560) scale(${bubble}) translate(-540 -560)`}>
          <circle cx={540} cy={560} r={340} fill="#fff" {...ink} />
          <g clipPath="url(#rcBubble)">
            <rect x={200} y={220} width={680} height={680} fill="#e8f6ff" />
            {Array.from({ length: 22 }, (_, i) => (
              <Coin key={i} x={260 + ((i * 131) % 560)} y={((i * 97 + f * 14) % 760) + 200} r={34} spin={f / 4 + i} />
            ))}
          </g>
          <circle cx={540} cy={560} r={340} fill="none" {...ink} strokeWidth={10} />
          <circle cx={700} cy={950} r={40} fill="#fff" {...ink} />
          <circle cx={650} cy={1030} r={22} fill="#fff" {...ink} />
          <Label x={540} y={500} size={64} fill={C.green}>
            ¡MILES DE
          </Label>
          <Label x={540} y={580} size={64} fill={C.green}>
            MILLONES!
          </Label>
        </g>
      )}
      {f >= tCount && (
        <g transform={`translate(540 380) scale(${pop(tCount)})`}>
          <Panel x={0} y={0} w={640} h={230} fill={C.ink}>
            <Label x={0} y={-30} size={50} fill="#cfd6ff" stroke={C.ink}>
              RECAUDADO EN 2 AÑOS
            </Label>
            <Label x={0} y={75} size={110} fill={C.yellow}>
              {`${count} M€`}
            </Label>
          </Panel>
        </g>
      )}
      <Finish rays={f < tReal} />
    </Stage>
  );
};

// =====================================================================
// 4. FUGA — mapa con maletas que caminan
// =====================================================================
const MAP = {
  fr: { x: 520, y: 1080 },
  be: { x: 640, y: 720, label: "BÉLGICA" },
  ch: { x: 880, y: 1150, label: "SUIZA" },
  uk: { x: 300, y: 520, label: "LONDRES" },
};

export const SceneFuga: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const tStart = w(6);
  const dests = [
    { ...MAP.be, at: w(15) },
    { ...MAP.ch, at: w(16) },
    { ...MAP.uk, at: w(18) },
  ];
  const many = f >= w(9);
  return (
    <Stage>
      <defs>
        <pattern id="fgWaves" width="120" height="60" patternUnits="userSpaceOnUse">
          <path d="M0 30 q 30 -16 60 0 q 30 16 60 0" fill="none" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="5" />
        </pattern>
      </defs>
      <Camera
        keys={[
          { f: 0, z: 1.9, x: 520, y: 1060 },
          { f: w(7), z: 1.5, x: 540, y: 1000 },
          { f: w(14), z: 1.0, x: 560, y: 900 },
        ]}
      >
        <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#3d8fd6" />
        <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="url(#fgWaves)" transform={`translate(${(f * 1.2) % 120} 0)`} />
        {/* Reino Unido (isla estilizada) */}
        <path d="M250 300 q 60 -40 90 30 q 30 60 -10 110 q 50 40 30 110 q -30 60 -120 50 q -60 -10 -40 -80 q -40 -60 0 -110 q -10 -70 50 -110 z" fill="#9fd16f" {...ink} />
        {/* continente */}
        <path d="M380 840 q 80 -120 200 -150 q 120 -40 250 -20 q 200 20 300 80 l 0 1300 l -1300 0 l 0 -700 q 200 -60 250 -150 q -40 -170 100 -360 z" fill="#a8d878" {...ink} />
        {/* Francia */}
        <path d="M360 880 q 120 -120 260 -70 q 110 10 170 110 q 40 120 -10 230 q -40 120 -150 170 q -120 30 -230 -40 q -100 -80 -80 -220 q 0 -110 40 -180 z" fill="#f4d28a" {...ink} />
        <path d="M600 760 q 40 -40 110 -40 q 50 20 40 70 q -60 20 -150 -30 z" fill="#ffe7a8" {...ink} />
        <path d="M790 1080 q 70 -20 150 0 q 40 40 0 90 q -80 30 -150 0 q -20 -50 0 -90 z" fill="#ffe7a8" {...ink} />
        <Label x={520} y={1100} size={70} fill="#fff">
          FRANCIA
        </Label>
        {/* rutas y maletas */}
        {dests.map((d, k) => {
          const visible = f >= tStart + k * 4;
          if (!visible) return null;
          const draw = lerp(f, [tStart + k * 4, tStart + k * 4 + 20], [0, 1]);
          const n = many ? 4 : 1;
          return (
            <g key={k}>
              <path
                d={`M${MAP.fr.x} ${MAP.fr.y} Q ${(MAP.fr.x + d.x) / 2 + 60} ${(MAP.fr.y + d.y) / 2 - 120} ${d.x} ${d.y}`}
                fill="none"
                stroke="#fff"
                strokeWidth={10}
                strokeDasharray="26 22"
                strokeDashoffset={-f * 3}
                opacity={0.9}
                pathLength={1000}
                style={{ strokeDasharray: `${draw * 1000} 1000` }}
              />
              {Array.from({ length: n }, (_, i) => {
                const p = ((f - tStart - k * 4) / 70 + i / n) % 1;
                const t = Math.max(0, p);
                const cx = (MAP.fr.x + d.x) / 2 + 60;
                const cy = (MAP.fr.y + d.y) / 2 - 120;
                const x = (1 - t) ** 2 * MAP.fr.x + 2 * (1 - t) * t * cx + t * t * d.x;
                const y = (1 - t) ** 2 * MAP.fr.y + 2 * (1 - t) * t * cy + t * t * d.y;
                return <Suitcase key={i} x={x} y={y} s={0.42} seed={i * 7 + k * 3} />;
              })}
            </g>
          );
        })}
        {dests.map((d, k) => {
          const s = pop(d.at);
          return (
            <g key={`p${k}`} transform={`translate(${d.x} ${d.y}) scale(${s})`}>
              <path d="M0 0 q -50 -60 -50 -100 a 50 50 0 0 1 100 0 q 0 40 -50 100 z" fill={C.red} {...ink} />
              <circle cx={0} cy={-100} r={20} fill="#fff" {...ink} strokeWidth={5} />
              <Label x={0} y={-170} size={56} fill={C.yellow}>
                {d.label}
              </Label>
            </g>
          );
        })}
        <Fortunato x={lerp(f, [w(10), w(17)], [560, 800], easeInOut)} y={lerp(f, [w(10), w(17)], [1220, 1180], easeInOut)} s={0.3} walk={f > w(10) && f < w(17)} expr="smug" handR={<Suitcase x={0} y={110} s={0.7} walk={false} legs={0} />} armR={-5} />
      </Camera>
      {many && (
        <g transform={`translate(540 260) scale(${pop(w(9))})`}>
          <Panel x={0} y={0} w={640} h={160} fill={C.yellow}>
            <Label x={0} y={22} size={64} fill={C.ink} stroke={C.yellow} sw={2}>
              CIENTOS CADA AÑO
            </Label>
          </Panel>
        </g>
      )}
      <Finish rays={false} />
    </Stage>
  );
};

// =====================================================================
// 5. REEMPLAZO 2018 — de fortuna a solo inmuebles
// =====================================================================
const Icon: React.FC<{ kind: "house" | "chart" | "gold" | "boat" }> = ({ kind }) => {
  switch (kind) {
    case "house":
      return (
        <g>
          <rect x={-70} y={-40} width={140} height={110} fill="#ffe3b0" {...ink} />
          <path d="M-95 -30 L0 -110 L95 -30 Z" fill={C.red} {...ink} />
          <rect x={-20} y={10} width={40} height={60} fill="#8a5a33" {...ink} strokeWidth={5} />
        </g>
      );
    case "chart":
      return (
        <g>
          <rect x={-85} y={-80} width={170} height={150} rx={14} fill="#fff" {...ink} />
          <path d="M-60 40 L-20 0 L10 20 L60 -50" fill="none" stroke={C.green} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M60 -50 l -30 4 M60 -50 l -4 30" stroke={C.green} strokeWidth={14} strokeLinecap="round" />
        </g>
      );
    case "gold":
      return (
        <g>
          {[
            [-45, 30],
            [45, 30],
            [0, -20],
          ].map(([x, y], i) => (
            <path key={i} d="M-50 0 l 14 -40 h 72 l 14 40 z" fill="url(#gGold)" {...ink} strokeWidth={5} transform={`translate(${x} ${y})`} />
          ))}
        </g>
      );
    default:
      return (
        <g>
          <path d="M-90 20 h 180 l -30 50 h -120 z" fill="#fff" {...ink} />
          <path d="M0 10 v -110 l 70 90 z" fill="#5ac8fa" {...ink} />
          <path d="M-8 10 v -90 l -55 80 z" fill="#ffd23f" {...ink} />
        </g>
      );
  }
};

export const SceneReemplazo: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const tCut = w(3);
  const tHouse = w(10);
  const icons: { kind: "house" | "chart" | "gold" | "boat"; x: number; y: number }[] = [
    { kind: "chart", x: 340, y: 720 },
    { kind: "gold", x: 740, y: 720 },
    { kind: "boat", x: 340, y: 1000 },
    { kind: "house", x: 740, y: 1000 },
  ];
  return (
    <Stage>
      <defs>
        <radialGradient id="rpBg" cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#fff4dc" />
          <stop offset="1" stopColor="#f0b46a" />
        </radialGradient>
      </defs>
      <Camera keys={[{ f: 0, z: 1.05, x: 540, y: 960 }, { f: tHouse + 15, z: 1.12, x: 600, y: 900 }]}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#rpBg)" />
        {/* pared con papel tapiz */}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={-200 + i * 140} y={-400} width={60} height={1700} fill="#fff" opacity={0.18} />
        ))}
        <rect x={-400} y={1300} width={W + 800} height={900} fill="#a5683a" />
        <rect x={-400} y={1300} width={W + 800} height={22} fill="#7a4524" />
        <Panel x={540} y={860} w={820} h={760} fill="#fffaf0" s={pop(0)}>
          <Label x={0} y={-290} size={52} fill={C.ink} stroke="#fffaf0" sw={2}>
            IMPUESTO A LA
          </Label>
          <Label x={0} y={-220} size={72} fill={f >= tHouse ? "#b0a89a" : C.purple} stroke="#fffaf0" sw={2}>
            FORTUNA
          </Label>
          {f >= tHouse && (
            <g>
              <path d={`M-170 -245 L ${-170 + 340 * lerp(f, [tHouse, tHouse + 6], [0, 1])} -245`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
              <g transform={`translate(0 -150) scale(${pop(tHouse + 2)})`}>
                <Label x={0} y={0} size={68} fill={C.red}>
                  SOLO INMUEBLES
                </Label>
              </g>
            </g>
          )}
        </Panel>
        {icons.map((ic, i) => {
          const isHouse = ic.kind === "house";
          const fly = isHouse ? 0 : lerp(f, [tCut + i * 3, tCut + i * 3 + 14], [0, 1], (v) => v * v);
          const hx = isHouse ? lerp(f, [tHouse - 8, tHouse + 4], [ic.x, 540]) : ic.x;
          const hy = isHouse ? lerp(f, [tHouse - 8, tHouse + 4], [ic.y, 920]) : ic.y;
          const hs = isHouse ? 1 + lerp(f, [tHouse - 8, tHouse + 4], [0, 0.7]) : 1;
          return (
            <g
              key={ic.kind}
              transform={`translate(${hx + (i % 2 ? 1 : -1) * fly * 900} ${hy - fly * 500}) rotate(${fly * (i % 2 ? 50 : -50)}) scale(${pop(4 + i * 3) * hs})`}
              opacity={1 - fly}
            >
              <Icon kind={ic.kind} />
            </g>
          );
        })}
        {f >= tHouse && <Sparkles x={540} y={900} r={260} n={10} />}
        <Fisco x={170} y={1500} s={0.75} expr={f >= tCut ? "smug" : "neutral"} armR={-110} look={1} seed={10} />
      </Camera>
      <g transform={`translate(880 230) scale(${pop(w(1))}) rotate(6)`}>
        <rect x={-130} y={-110} width={260} height={230} rx={22} fill="#fff" {...ink} />
        <rect x={-130} y={-110} width={260} height={70} rx={22} fill={C.red} {...ink} />
        <Label x={0} y={70} size={96} fill={C.ink} stroke="#fff" sw={2}>
          2018
        </Label>
      </g>
      <Finish rayX={300} />
    </Stage>
  );
};

// =====================================================================
// 6. NORUEGA 2022 — subió el impuesto, se fueron a Suiza
// =====================================================================
export const SceneNoruega: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const tUp = w(1);
  const tGo = w(8);
  const t30 = w(12);
  const tBars = w(21);
  const level = lerp(f, [tUp, tUp + 24], [0.35, 0.85]);
  const count = Math.round(lerp(f, [t30, t30 + 20], [0, 30]));
  const bars = pop(tBars, 14);
  return (
    <Stage bg="#0c1530">
      <Camera
        keys={[
          { f: 0, z: 1.1, x: 540, y: 1000 },
          { f: tGo - 6, z: 1.0, x: 540, y: 960 },
          { f: tGo + 18, z: 1.0, x: 1620, y: 960 },
          { f: tBars, z: 1.08, x: 1620, y: 920 },
        ]}
      >
        <Sky id="noSky" top="#0b1236" bottom="#2a4f7a" w={2160} />
        <Stars n={60} h={900} w={2160} />
        <Aurora y={320} w={2160} />
        <Mountains y={1200} color="#6e86b5" seed={1} w={2160} height={620} />
        <Mountains y={1260} color="#4e6596" seed={2} w={2160} height={420} />
        {/* fiordo */}
        <rect x={-400} y={1250} width={2960} height={900} fill="#183a63" />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={-200 + i * 190 + Math.sin(f / 12 + i) * 20} y={1290 + (i % 4) * 40} width={110} height={8} rx={4} fill="#9fd4ff" opacity={0.35} />
        ))}
        {/* orilla nevada */}
        <path d="M-400 1320 q 500 -60 1000 0 q 600 60 1300 -20 q 400 -30 700 10 l 0 900 l -3000 0 z" fill="#eef4ff" {...ink} />
        {/* cabañas */}
        {[120, 900].map((x) => (
          <g key={x} transform={`translate(${x} 1330)`}>
            <rect x={-60} y={-90} width={120} height={90} fill="#c0392b" {...ink} />
            <path d="M-80 -80 L0 -150 L80 -80 Z" fill="#fff" {...ink} />
            <rect x={-18} y={-60} width={36} height={36} fill="#ffd97a" {...ink} strokeWidth={4} />
          </g>
        ))}
        <g transform={`translate(260 1360) scale(${pop(w(0))})`}>
          <Flag x={0} y={0} kind="no" s={1} pole={420} />
        </g>
        {/* termómetro del impuesto */}
        <g transform={`translate(540 760) scale(${pop(4)})`}>
          <rect x={-55} y={-330} width={110} height={520} rx={55} fill="#fff" {...ink} />
          <rect x={-30} y={-300 + (1 - level) * 440} width={60} height={level * 440 + 20} rx={30} fill="url(#gRed)" />
          <circle cx={0} cy={220} r={85} fill="url(#gRed)" {...ink} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M55 ${-260 + i * 100} h 30`} {...ink} strokeWidth={6} />
          ))}
          <Label x={0} y={-370} size={54} fill={C.yellow}>
            PATRIMONIO
          </Label>
          {f >= tUp && (
            <g transform={`translate(170 ${-160 - lerp(f, [tUp, tUp + 24], [0, 120])})`}>
              <path d="M0 -60 l 50 60 h -28 v 60 h -44 v -60 h -28 z" fill={C.green} {...ink} />
            </g>
          )}
        </g>
        <Fisco x={820} y={1460} s={0.7} expr={f >= tUp ? "smug" : "neutral"} scarf armL={20} armR={f >= tUp ? -150 : -10} look={-1} />
        {/* lado derecho: la mudanza */}
        <g transform="translate(1080 0)">
          <path d="M-200 1380 L 1300 1380" stroke="#c4d3ea" strokeWidth={60} />
          {Array.from({ length: 6 }, (_, i) => {
            const p = ((f - tGo) / 90 + i / 6) % 1;
            const x = -100 + p * 1000;
            return f >= tGo - 10 ? (
              i % 2 === 0 ? (
                <Fortunato key={i} x={x} y={1400} s={0.32} walk seed={i * 11} expr="smug" armR={-5} handR={<Suitcase x={0} y={110} s={0.7} walk={false} legs={0} />} />
              ) : (
                <Suitcase key={i} x={x} y={1400} s={0.5} seed={i * 5} />
              )
            ) : null;
          })}
          {/* señal a Suiza */}
          <g transform="translate(900 1380)">
            <rect x={-12} y={-380} width={24} height={380} fill="#8a5a33" {...ink} />
            <path d="M-170 -380 h 300 l 60 60 l -60 60 h -300 z" fill={C.red} {...ink} />
            <rect x={-150} y={-350} width={60} height={60} fill={C.red} stroke="#fff" strokeWidth={0} />
            <path d="M-120 -340 v 40 M-140 -320 h 40" stroke="#fff" strokeWidth={14} />
            <Label x={40} y={-300} size={56} fill="#fff">
              SUIZA
            </Label>
          </g>
        </g>
      </Camera>
      {f >= t30 && f < tBars + 4 && (
        <g transform={`translate(540 330) scale(${pop(t30)})`}>
          <Panel x={0} y={0} w={700} h={250} fill={C.yellow}>
            <Label x={0} y={-30} size={120} fill={C.red}>
              {`+${count}`}
            </Label>
            <Label x={0} y={80} size={46} fill={C.ink} stroke={C.yellow} sw={2}>
              GRANDES FORTUNAS EN 2022
            </Label>
          </Panel>
        </g>
      )}
      {f >= tBars && (
        <g opacity={bars}>
          <rect width={W} height={H} fill="#000" opacity={0.45} />
          <g transform={`translate(540 760) scale(${bars})`}>
            <Panel x={0} y={0} w={860} h={900} fill="#fffaf0">
              <Label x={0} y={-350} size={52} fill={C.ink} stroke="#fffaf0" sw={2}>
                RICOS QUE SE MUDARON
              </Label>
              <path d="M-340 300 H 340" {...ink} strokeWidth={8} />
              <rect x={-280} y={300 - 380 * lerp(f, [tBars + 4, tBars + 20], [0, 1])} width={220} height={380 * lerp(f, [tBars + 4, tBars + 20], [0, 1])} fill="#8fa3c4" {...ink} />
              <rect x={60} y={300 - 480 * lerp(f, [tBars + 10, tBars + 28], [0, 1])} width={220} height={480 * lerp(f, [tBars + 10, tBars + 28], [0, 1])} fill="url(#gRed)" {...ink} />
              <Label x={-170} y={370} size={44} fill={C.ink} stroke="#fffaf0" sw={2}>
                13 AÑOS
              </Label>
              <Label x={-170} y={420} size={36} fill="#55607a" stroke="#fffaf0" sw={2}>
                (2009–2021)
              </Label>
              <Label x={170} y={370} size={44} fill={C.red} stroke="#fffaf0" sw={2}>
                SOLO 2022
              </Label>
              <Label x={170} y={-200} size={48} fill={C.red} stroke="#fffaf0" sw={2}>
                {f > tBars + 28 ? "+30" : ""}
              </Label>
            </Panel>
          </g>
        </g>
      )}
      <Finish rays={false} />
    </Stage>
  );
};

// =====================================================================
// 7. OCDE — 12 países en 1990, hoy muy pocos
// =====================================================================
const PENNANTS = ["#ef3b4f", "#2f7de1", "#2fb37a", "#ffc93c", "#9b59b6", "#ff8a3d", "#16a3a3", "#e84393", "#6c7ae0", "#c0392b", "#27ae60", "#f39c12"];
const SURVIVORS = new Set([2, 7, 10]);

export const SceneOcde: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const t12 = w(2);
  const tHoy = w(9);
  const isHoy = f >= tHoy;
  let fallIdx = 0;
  return (
    <Stage>
      <defs>
        <radialGradient id="ocBoard" cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#2f6b4f" />
          <stop offset="1" stopColor="#173a2a" />
        </radialGradient>
      </defs>
      <Camera keys={[{ f: 0, z: 1.0, x: 540, y: 900 }, { f: tHoy, z: 1.05, x: 540, y: 880 }, { f: tHoy + 50, z: 1.15, x: 540, y: 860 }]}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#e9d8bd" />
        <rect x={-400} y={1250} width={W + 800} height={900} fill="#9b6a45" />
        {/* pizarra */}
        <rect x={60} y={200} width={960} height={1000} rx={20} fill="#8a5a33" {...ink} />
        <rect x={90} y={230} width={900} height={940} rx={10} fill="url(#ocBoard)" {...ink} strokeWidth={5} />
        <path d="M130 1150 q 200 -20 400 0" stroke="#fff" strokeOpacity={0.08} strokeWidth={40} />
        <Label x={540} y={360} size={92} fill="#f3f3e8" stroke="#173a2a" sw={4} family="Nunito">
          {isHoy ? "OCDE · HOY" : f >= w(1) ? "OCDE · 1990" : "OCDE"}
        </Label>
        {PENNANTS.map((c, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const x = 230 + col * 205;
          const y = 560 + row * 200;
          const s = pop(t12 + i * 2, 10);
          let drop = 0;
          if (isHoy && !SURVIVORS.has(i)) {
            const st = tHoy + 3 + fallIdx * 3;
            fallIdx++;
            drop = lerp(f, [st, st + 18], [0, 1], (v) => v * v);
          }
          const glow = isHoy && SURVIVORS.has(i) && f > tHoy + 30;
          return (
            <g key={i} transform={`translate(${x} ${y + drop * 900}) rotate(${drop * (i % 2 ? 80 : -80)}) scale(${s})`} opacity={1 - drop * 0.6}>
              {glow && <circle cx={20} cy={-40} r={90} fill="url(#gGlow)" opacity={0.6} />}
              <rect x={-6} y={-110} width={12} height={130} fill="#ddd" {...ink} strokeWidth={4} />
              <path d={`M6 -110 L ${96 + Math.sin(f / 5 + i) * 6} -80 L6 -50 Z`} fill={c} {...ink} strokeWidth={5} />
              <ellipse cx={0} cy={22} rx={30} ry={10} fill="#fff" opacity={0.4} />
            </g>
          );
        })}
        <Fisco x={180} y={1560} s={0.7} expr={isHoy ? "worried" : "neutral"} armR={-130} look={1} handR={<rect x={-4} y={0} width={8} height={160} fill="#8a5a33" transform="rotate(180)" />} seed={22} />
      </Camera>
      {f >= w(12) && (
        <g transform={`translate(640 1240) scale(${pop(w(12))}) rotate(-4)`}>
          <Panel x={0} y={0} w={520} h={140} fill={C.yellow}>
            <Label x={0} y={22} size={64} fill={C.ink} stroke={C.yellow} sw={2}>
              MUY POCOS
            </Label>
          </Panel>
        </g>
      )}
      <Finish rayX={800} />
    </Stage>
  );
};

// =====================================================================
// 8. GIRO — Suiza también cobra impuesto a la riqueza
// =====================================================================
const Chalet: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-220} y={-260} width={440} height={260} fill="#c98a4b" {...ink} />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M-220 ${-230 + i * 42} h 440`} stroke="#8a5a33" strokeWidth={5} />
    ))}
    <path d="M-280 -240 L0 -430 L280 -240 Z" fill="#7b3f1e" {...ink} />
    <path d="M-250 -250 L0 -410 L250 -250" fill="none" stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
    {[-120, 120].map((wx) => (
      <g key={wx}>
        <rect x={wx - 45} y={-200} width={90} height={80} fill="#bfe6ff" {...ink} strokeWidth={5} />
        <rect x={wx - 55} y={-115} width={110} height={26} fill="#e74c3c" {...ink} strokeWidth={4} />
        {[-30, 0, 30].map((fx) => (
          <circle key={fx} cx={wx + fx} cy={-120} r={10} fill={fx === 0 ? "#fff" : "#ff6b81"} />
        ))}
      </g>
    ))}
    <rect x={-45} y={-140} width={90} height={140} rx={10} fill="#6b3a1e" {...ink} />
  </g>
);

export const SceneGiro: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const tCur = w(1);
  const tTam = w(8);
  const up = pop(tTam, 9, 200);
  const shocked = f >= tTam + 2;
  return (
    <Stage>
      <Camera
        keys={[
          { f: 0, z: 1.0, x: 540, y: 960 },
          { f: tCur, z: 1.0, x: 540, y: 960 },
          { f: tCur + 10, z: 1.3, x: 440, y: 1000 },
          { f: tTam - 2, z: 1.3, x: 460, y: 1000 },
          { f: tTam + 8, z: 1.05, x: 560, y: 960 },
        ]}
        shakeAt={[tTam]}
      >
        <Sky id="chSky" top="#4fb3ff" bottom="#d7f1ff" />
        <circle cx={850} cy={300} r={120} fill="#fff6c4" />
        <DriftClouds y={200} count={3} speed={0.5} />
        <Mountains y={1050} color="#8fa9d6" seed={3} height={700} />
        <Mountains y={1150} color="#6f8fc7" seed={4} height={480} />
        <path d="M-400 1150 q 400 -80 900 -20 q 500 60 1000 -10 l 0 1200 l -1900 0 z" fill="#7fd36a" {...ink} />
        <path d="M-400 1300 q 600 -60 1900 20 l 0 900 l -1900 0 z" fill="#5fc251" />
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} cx={(i * 157) % 1080} cy={1240 + ((i * 89) % 200)} r={8} fill={i % 2 ? "#fff" : "#ffd23f"} />
        ))}
        <Chalet x={790} y={1220} />
        <g transform="translate(600 1215)">
          <Flag x={0} y={0} kind="ch" s={0.8} pole={420} />
        </g>
        {/* Fisco suizo asoma tras el chalet */}
        <g transform={`translate(0 ${(1 - up) * 500})`}>
          <Fisco
            x={880}
            y={1200}
            s={0.8}
            vest="url(#gRed)"
            expr="smug"
            armR={-150}
            armL={10}
            flip
            seed={5}
            handR={
              <g transform="rotate(150) translate(0 -40) scale(-1 1)">
                <rect x={-90} y={-120} width={180} height={230} rx={12} fill="#fff" {...ink} />
                <rect x={-40} y={-135} width={80} height={30} rx={8} fill="#999" {...ink} strokeWidth={4} />
                <Label x={0} y={-50} size={30} fill={C.ink} stroke="#fff" sw={2}>
                  IMPUESTO
                </Label>
                <Label x={0} y={-10} size={30} fill={C.ink} stroke="#fff" sw={2}>
                  A LA
                </Label>
                <Label x={0} y={30} size={30} fill={C.ink} stroke="#fff" sw={2}>
                  RIQUEZA
                </Label>
                <path d="M-30 70 l 20 20 l 40 -40" fill="none" stroke={C.green} strokeWidth={12} strokeLinecap="round" />
              </g>
            }
          />
        </g>
        {/* tumbona + Fortunato relajado */}
        <path d="M150 1400 l 60 -150 h 220 l 40 150" fill="none" stroke="#8a5a33" strokeWidth={14} strokeLinecap="round" />
        <Fortunato x={330} y={1400} s={0.85} expr={shocked ? "shock" : "happy"} sunglasses={!shocked} armL={shocked ? 160 : 150} armR={shocked ? -160 : -150} look={1} />
        {shocked && f < tTam + 30 && <Sparkles x={330} y={980} r={120} n={6} color={C.yellow} />}
        <Suitcase x={520} y={1420} s={0.6} walk={false} legs={0} />
      </Camera>
      {shocked && (
        <g transform={`translate(330 560) scale(${pop(tTam + 2)})`}>
          <Label x={0} y={0} size={180} fill={C.yellow}>
            ¡¿?!
          </Label>
        </g>
      )}
      <Finish rayX={850} />
    </Stage>
  );
};

// =====================================================================
// 9. DIFERENCIA — tasas bajas, base amplia, ganancias de capital
// =====================================================================
const Card: React.FC<{ y: number; at: number; title: string; sub: string; icon: React.ReactNode; color: string }> = ({ y, at, title, sub, icon, color }) => {
  const pop = usePop();
  const f = useCurrentFrame();
  const s = pop(at, 12);
  if (f < at) return null;
  return (
    <g transform={`translate(${540 + (1 - s) * 600} ${y}) rotate(${(1 - s) * 8})`}>
      <Panel x={0} y={0} w={900} h={230} fill="#fffaf0">
        <rect x={-450} y={-115} width={220} height={230} rx={34} fill={color} {...ink} />
        <g transform="translate(-340 0)">{icon}</g>
        <Label x={-190} y={-12} size={62} fill={C.ink} stroke="#fffaf0" sw={2} anchor="start">
          {title}
        </Label>
        <Label x={-190} y={58} size={38} fill="#55607a" stroke="#fffaf0" sw={2} anchor="start">
          {sub}
        </Label>
        <g transform={`translate(390 -70) scale(${pop(at + 8)})`}>
          <circle r={40} fill={C.green} {...ink} />
          <path d="M-18 0 l 12 14 l 24 -26" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        </g>
      </Panel>
    </g>
  );
};

export const SceneDiferencia: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const shake = f >= w(11) + 6;
  return (
    <Stage>
      <defs>
        <radialGradient id="dfBg" cx="0.5" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#9fd8ff" />
        </radialGradient>
      </defs>
      <Camera keys={[{ f: 0, z: 1.08, x: 540, y: 900 }, { f: w(11) + 20, z: 1.0, x: 540, y: 960 }]}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#dfBg)" />
        <Mountains y={1300} color="#bcd3f0" seed={5} height={380} snow />
        <rect x={-400} y={1290} width={W + 800} height={900} fill="#8ed17a" />
        <Card
          y={400}
          at={w(3)}
          color={C.yellow}
          title="TASAS BAJAS"
          sub="un porcentaje pequeño"
          icon={
            <g>
              <path d="M-70 20 a 70 70 0 0 1 140 0" fill="#fff" {...ink} />
              <path d={`M0 20 L ${-50} ${-10}`} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
              <circle cx={0} cy={20} r={10} fill={C.ink} />
            </g>
          }
        />
        <Card
          y={680}
          at={w(5)}
          color="#5ac8fa"
          title="BASE AMPLIA"
          sub="pagan muchos, sin trucos"
          icon={
            <g>
              <path d="M-80 0 a 80 70 0 0 1 160 0 q -20 -14 -40 0 q -20 -14 -40 0 q -20 -14 -40 0 q -20 -14 -40 0 z" fill={C.red} {...ink} />
              <path d="M0 0 v 60 q 0 16 -16 16" fill="none" {...ink} strokeWidth={8} />
            </g>
          }
        />
        <Card
          y={960}
          at={w(11)}
          color={C.green}
          title="GANANCIAS"
          sub="de capital: casi sin gravar"
          icon={
            <g>
              <rect x={-60} y={-60} width={120} height={120} rx={12} fill="#fff" {...ink} />
              <path d="M-40 30 L-10 0 L10 15 L40 -30" fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          }
        />
        <Fortunato x={380} y={1480} s={0.5} expr="happy" armR={shake ? -70 + Math.sin(f / 2) * 8 : -10} seed={3} />
        <Fisco x={720} y={1480} s={0.52} expr="happy" flip armR={shake ? -70 + Math.sin(f / 2) * 8 : -10} seed={9} />
      </Camera>
      <Finish rayX={540} />
    </Stage>
  );
};

// =====================================================================
// 10. LECCIÓN — el dinero tiene pies y el talento, pasaporte
// =====================================================================
export const SceneLeccion: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const tPay = w(8);
  const tPies = w(13);
  const tPass = w(17);
  const legs = lerp(f, [tPies - 4, tPies + 4], [0, 1]);
  const walkX = lerp(f, [tPies + 4, tPies + 60], [420, 1250], (v) => v);
  const coinP = lerp(f, [w(5), tPay], [0, 1], easeInOut);
  const passP = lerp(f, [tPass - 4, tPass + 40], [0, 1], (v) => v);
  return (
    <Stage>
      <defs>
        <linearGradient id="lcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a6e" />
          <stop offset="0.6" stopColor="#ff8a65" />
          <stop offset="1" stopColor="#ffd59e" />
        </linearGradient>
      </defs>
      <Camera
        keys={[
          { f: 0, z: 1.15, x: 540, y: 1000 },
          { f: tPies, z: 1.05, x: 560, y: 980 },
          { f: tPass + 30, z: 0.92, x: 600, y: 940 },
        ]}
      >
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#lcSky)" />
        <circle cx={540} cy={980} r={200} fill="#ffe6a0" opacity={0.9} />
        <circle cx={540} cy={980} r={300} fill="#ffe6a0" opacity={0.25} />
        {/* planeta */}
        <ellipse cx={540} cy={2350} rx={1500} ry={1100} fill="#3d8fd6" {...ink} />
        <path d="M-300 1330 q 200 -60 380 -10 q 120 40 80 120 l -460 40 z M620 1280 q 180 -60 360 0 q 140 50 300 20 l 0 200 l -660 0 z" fill="#7fd36a" {...ink} />
        <Fortunato x={330} y={1430} s={0.75} expr={f >= tPies ? "worried" : "smug"} armR={f < tPay + 6 ? -60 : -15} look={f >= tPies ? 1 : 0} seed={2} />
        <Fisco
          x={780}
          y={1440}
          s={0.75}
          expr={f >= tPay ? "happy" : "neutral"}
          flip
          armR={-50}
          handR={
            <g transform="rotate(-50)">
              <path d="M-40 -20 h 80 l -8 80 h -64 z" fill="#bfe6ff" opacity={0.85} {...ink} strokeWidth={5} />
              {f >= tPay && <ellipse cx={0} cy={40} rx={24} ry={10} fill="url(#gGold)" stroke={C.ink} strokeWidth={4} />}
            </g>
          }
        />
        {coinP > 0 && coinP < 1 && <Coin x={440 + coinP * 330} y={1100 - Math.sin(coinP * Math.PI) * 220} r={34} spin={f / 3} />}
        {/* la maleta se levanta y se va */}
        <Suitcase x={f < tPies + 4 ? 420 : walkX} y={1450} s={0.75} walk={f >= tPies + 2} legs={legs} />
        {f >= tPies + 4 && <Label x={Math.min(walkX, 900)} y={1150} size={60} fill={C.yellow}>¡PIES!</Label>}
        {passP > 0 && (
          <Passport x={330 + passP * 900} y={1050 - passP * 700 + Math.sin(f / 4) * 20} s={0.8} rot={-10 + Math.sin(f / 6) * 8} wings />
        )}
      </Camera>
      <Finish rayX={540} rayColor="#ffd9a8" />
    </Stage>
  );
};

// =====================================================================
// 11. CIERRE — pregunta al espectador
// =====================================================================
export const SceneCierre: React.FC = () => {
  const f = useCurrentFrame();
  const w = useWordFrame();
  const pop = usePop();
  const len = useSceneLength();
  const words = ["¿Tú", "cómo lo", "diseñarías?"];
  const ats = [w(0), w(1), w(3)];
  return (
    <Stage>
      <defs>
        <radialGradient id="ciBg" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#5b3aa8" />
          <stop offset="1" stopColor="#150c2c" />
        </radialGradient>
      </defs>
      <Camera keys={[{ f: 0, z: 1.1, x: 540, y: 980 }, { f: len, z: 1.0, x: 540, y: 960 }]}>
        <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#ciBg)" />
        <ellipse cx={540} cy={1420} rx={520} ry={90} fill="#fff" opacity={0.12} />
        <polygon points="440,-100 640,-100 1000,1460 80,1460" fill="#fff" opacity={0.07} />
        <Fortunato x={330} y={1420} s={0.78} expr="worried" armR={-130} armL={20} look={0.5} seed={4} />
        <Fisco x={760} y={1430} s={0.78} expr="smug" flip armR={-130} look={0.5} seed={12} />
        <Coin x={540} y={1180 + Math.sin(f / 8) * 20} r={60} spin={f / 6} />
      </Camera>
      {words.map((t, i) => (
        <g key={i} transform={`translate(540 ${330 + i * 150}) scale(${pop(ats[i])})`}>
          <Label x={0} y={0} size={i === 2 ? 130 : 110} fill={i === 2 ? C.yellow : "#fff"}>
            {t}
          </Label>
        </g>
      ))}
      <g transform={`translate(540 ${860 + Math.sin(f / 5) * 12}) scale(${pop(w(3) + 10)})`}>
        <Panel x={0} y={0} w={620} h={120} fill={C.red}>
          <Label x={0} y={20} size={54} fill="#fff">
            ¡Te leo en comentarios!
          </Label>
        </Panel>
        <path d="M0 80 l -30 0 l 30 40 l 30 -40 z" fill={C.red} stroke={C.ink} strokeWidth={6} />
      </g>
      <Finish rayX={540} />
    </Stage>
  );
};

/** Swoosh de transición entre escenas (cubre el corte). */
export const Wipe: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame(); // 0..14
  const x = interpolate(f, [0, 14], [-1700, 1700], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${x} 0) skewX(-14)`}>
        <rect x={150} y={-200} width={1100} height={H + 400} fill={color} />
        <rect x={60} y={-200} width={60} height={H + 400} fill="#fff" opacity={0.85} />
        <rect x={1280} y={-200} width={40} height={H + 400} fill={C.yellow} />
      </g>
    </svg>
  );
};

