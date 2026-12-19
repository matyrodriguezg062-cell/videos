import React from "react";
import {
  AbsoluteFill,
  interpolateColors,
  random,
  useCurrentFrame,
} from "remotion";
import { C, H, INK, OUT, W, ip, wob } from "./theme";

/** Lienzo SVG 1080x1920 para una escena. */
export const Stage: React.FC<{ children: React.ReactNode; bg?: string }> = ({
  children,
  bg = "#000",
}) => (
  <AbsoluteFill style={{ backgroundColor: bg }}>
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W}
      height={H}
      style={{ position: "absolute" }}
    >
      {children}
    </svg>
  </AbsoluteFill>
);

type Key = [number, { s?: number; x?: number; y?: number; r?: number }];

/** Cámara virtual: zoom / paneo / rotación con keyframes y micro-movimiento “a mano”. */
export const Camera: React.FC<{
  keys: Key[];
  children: React.ReactNode;
  shake?: number;
}> = ({ keys, children, shake = 0 }) => {
  const f = useCurrentFrame();
  const frames = keys.map((k) => k[0]);
  const val = (p: "s" | "x" | "y" | "r", d: number) =>
    keys.length === 1
      ? (keys[0][1][p] ?? d)
      : ip(
          f,
          frames,
          keys.map((k) => k[1][p] ?? d),
        );
  const s = val("s", 1);
  const hand = wob(f, 0.23, 4) + shake * (random(`sx${f}`) - 0.5) * 30;
  const handY = wob(f, 0.17, 5, 1) + shake * (random(`sy${f}`) - 0.5) * 30;
  const x = val("x", 0) + hand;
  const y = val("y", 0) + handY;
  const r = val("r", 0) + wob(f, 0.11, 0.25);
  return (
    <g
      transform={`translate(${W / 2 + x} ${H / 2 + y}) rotate(${r}) scale(${s}) translate(${-W / 2} ${-H / 2})`}
    >
      {children}
    </g>
  );
};

/** Rayos de luz volumétrica. */
export const Rays: React.FC<{
  cx: number;
  cy: number;
  color: string;
  o?: number;
  n?: number;
  len?: number;
}> = ({ cx, cy, color, o = 0.25, n = 9, len = 1600 }) => {
  const f = useCurrentFrame();
  const id = `ray${cx}${cy}`;
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={o}>
      <defs>
        <radialGradient
          id={id}
          cx={cx}
          cy={cy}
          r={len}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={color} stopOpacity={0.9} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + f * 0.002;
        const w = 0.07 + 0.04 * Math.sin(i * 3.1 + f * 0.03);
        const p1 = [cx + Math.cos(a - w) * len, cy + Math.sin(a - w) * len];
        const p2 = [cx + Math.cos(a + w) * len, cy + Math.sin(a + w) * len];
        return (
          <path
            key={i}
            d={`M ${cx} ${cy} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`}
            fill={`url(#${id})`}
          />
        );
      })}
    </g>
  );
};

export const Glow: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  o?: number;
}> = ({ cx, cy, r, color, o = 0.6 }) => {
  const id = `glow${Math.round(cx)}_${Math.round(cy)}_${color.replace("#", "")}`;
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity={o} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </g>
  );
};

/** Viñeta + grano sutil, para textura cinematográfica. */
export const Grade: React.FC<{
  vignette?: number;
  tint?: string;
  tintO?: number;
}> = ({ vignette = 0.55, tint, tintO = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {tint ? (
        <AbsoluteFill
          style={{ background: tint, opacity: tintO, mixBlendMode: "multiply" }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      <svg
        width={W}
        height={H}
        style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}
      >
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={f % 12}
          />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Nube estilizada. */
const Cloud: React.FC<{ x: number; y: number; s: number; color: string }> = ({
  x,
  y,
  s,
  color,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M -160 40 Q -170 -10 -110 -14 Q -100 -70 -30 -60 Q 10 -110 80 -70 Q 150 -80 150 -10 Q 200 0 180 40 Z"
      fill={color}
      opacity={0.95}
    />
  </g>
);

/** Abedul que se mece. */
const Birch: React.FC<{
  x: number;
  y: number;
  s?: number;
  night: number;
  seed?: number;
}> = ({ x, y, s = 1, night, seed = 0 }) => {
  const f = useCurrentFrame();
  const sway = wob(f, 0.4, 3, seed);
  const leaf = interpolateColors(night, [0, 1], ["#8CC152", "#22402E"]);
  const leaf2 = interpolateColors(night, [0, 1], ["#6DA544", "#183024"]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M -14 0 L -10 -300 L 10 -300 L 14 0 Z"
        fill="#F4F1EA"
        stroke={INK}
        strokeWidth={5}
      />
      {[-60, -130, -200, -250].map((yy, i) => (
        <rect
          key={i}
          x={-10 + (i % 2) * 6}
          y={yy}
          width={12}
          height={6}
          fill={INK}
        />
      ))}
      <g transform={`rotate(${sway} 0 -300)`}>
        <ellipse
          cx={-40}
          cy={-330}
          rx={80}
          ry={70}
          fill={leaf2}
          stroke={INK}
          strokeWidth={5}
        />
        <ellipse
          cx={40}
          cy={-350}
          rx={80}
          ry={74}
          fill={leaf}
          stroke={INK}
          strokeWidth={5}
        />
        <ellipse
          cx={0}
          cy={-410}
          rx={70}
          ry={64}
          fill={leaf}
          stroke={INK}
          strokeWidth={5}
        />
      </g>
    </g>
  );
};

/** Casa sueca roja (falu) con marcos blancos; ventanas se encienden de noche. */
export const FaluHouse: React.FC<{
  x: number;
  y: number;
  s?: number;
  night: number;
  color?: string;
  seed?: number;
}> = ({ x, y, s = 1, night, color = C.falu, seed = 0 }) => {
  const wall = interpolateColors(night, [0, 1], [color, "#5A1F28"]);
  const roof = interpolateColors(night, [0, 1], ["#3B3B46", "#15151E"]);
  const win = interpolateColors(night, [0, 1], ["#BFE6FF", "#FFD27A"]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M -150 0 L -150 -170 L 150 -170 L 150 0 Z"
        fill={wall}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path
        d="M -180 -160 L 0 -290 L 180 -160 Z"
        fill={roof}
        stroke={INK}
        strokeWidth={OUT}
      />
      <rect
        x={60}
        y={-330}
        width={34}
        height={70}
        fill={wall}
        stroke={INK}
        strokeWidth={5}
      />
      {[-100, 40].map((wx, i) => (
        <g key={i}>
          <rect
            x={wx}
            y={-130}
            width={60}
            height={64}
            fill={win}
            stroke="#fff"
            strokeWidth={8}
          />
          <line
            x1={wx + 30}
            y1={-130}
            x2={wx + 30}
            y2={-66}
            stroke="#fff"
            strokeWidth={5}
          />
          {night > 0.5 ? (
            <rect
              x={wx - 30}
              y={-160}
              width={120}
              height={124}
              fill="#FFD27A"
              opacity={0.12 * night + 0.03 * Math.sin(seed + i)}
            />
          ) : null}
        </g>
      ))}
      <rect
        x={-22}
        y={-110}
        width={44}
        height={110}
        fill="#fff"
        stroke={INK}
        strokeWidth={5}
      />
      <rect
        x={-14}
        y={-100}
        width={28}
        height={100}
        fill={interpolateColors(night, [0, 1], ["#2D6A8E", "#13283A"])}
      />
      <path d="M -150 -170 L 150 -170" stroke="#fff" strokeWidth={8} />
    </g>
  );
};

/** Pueblo sueco junto a un lago. night: 0 (atardecer dorado) → 1 (noche). */
export const SwedenTown: React.FC<{ night: number; aurora?: number }> = ({
  night,
  aurora = 0,
}) => {
  const f = useCurrentFrame();
  const skyTop = interpolateColors(night, [0, 1], ["#5BA7E6", "#0B1430"]);
  const skyMid = interpolateColors(night, [0, 1], ["#F7C59F", "#1C2650"]);
  const skyLow = interpolateColors(night, [0, 1], ["#FFB36B", "#3A2E5C"]);
  const hill1 = interpolateColors(night, [0, 1], ["#5E9C6A", "#142A27"]);
  const hill2 = interpolateColors(night, [0, 1], ["#3F7D55", "#0F201E"]);
  const water = interpolateColors(night, [0, 1], ["#4F9BD1", "#101C3C"]);
  const ground = interpolateColors(night, [0, 1], ["#7DBA5C", "#1A3326"]);
  const cloud = interpolateColors(night, [0, 1], ["#FFF3E6", "#2A3260"]);
  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="0.55" stopColor={skyMid} />
          <stop offset="1" stopColor={skyLow} />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyLow} stopOpacity={0.7} />
          <stop offset="1" stopColor={water} />
        </linearGradient>
        <linearGradient id="aur" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#36F1A8" stopOpacity={0} />
          <stop offset="0.5" stopColor="#36F1A8" stopOpacity={0.7} />
          <stop offset="1" stopColor="#9B6BFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect
        x={-600}
        y={-600}
        width={W + 1200}
        height={H + 1200}
        fill="url(#sky)"
      />
      {/* estrellas */}
      {night > 0.3
        ? Array.from({ length: 50 }).map((_, i) => (
            <circle
              key={i}
              cx={random(`st${i}`) * W}
              cy={random(`sty${i}`) * 800}
              r={1.5 + random(`sr${i}`) * 2.5}
              fill="#fff"
              opacity={(night - 0.3) * (0.5 + 0.5 * Math.sin(f * 0.15 + i))}
            />
          ))
        : null}
      {/* aurora boreal */}
      {aurora > 0
        ? [0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M -100 ${360 + i * 70} C 200 ${200 + wob(f, 0.2, 60, i)} 600 ${480 + wob(f, 0.15, 80, i)} 1200 ${260 + i * 60}`}
              stroke="url(#aur)"
              strokeWidth={70 - i * 15}
              fill="none"
              opacity={aurora * (0.55 - i * 0.12)}
              style={{ filter: "blur(10px)" }}
            />
          ))
        : null}
      {/* sol / luna */}
      <Glow
        cx={760}
        cy={760 + night * 300}
        r={420}
        color={night > 0.5 ? "#9FB4FF" : "#FFE2A8"}
        o={0.7 - night * 0.4}
      />
      <circle
        cx={760}
        cy={760 + night * 300}
        r={90}
        fill={interpolateColors(night, [0, 1], ["#FFF1C1", "#E8EEFF"])}
        opacity={1 - night * 0.5}
      />
      <Rays cx={760} cy={760} color="#FFE7B0" o={0.22 * (1 - night)} />
      {/* nubes */}
      <Cloud x={((f * 0.6) % 1500) - 250} y={320} s={1.2} color={cloud} />
      <Cloud
        x={((f * 0.35 + 700) % 1500) - 250}
        y={520}
        s={0.8}
        color={cloud}
      />
      {/* colinas */}
      <path
        d={`M -600 1000 L 0 1000 Q 260 840 520 960 Q 780 860 1080 940 L 1680 960 L 1680 1200 L -600 1200 Z`}
        fill={hill2}
        stroke={INK}
        strokeWidth={5}
      />
      <path
        d={`M -600 1070 L 0 1060 Q 300 960 640 1040 Q 880 990 1080 1050 L 1680 1060 L 1680 1200 L -600 1200 Z`}
        fill={hill1}
        stroke={INK}
        strokeWidth={5}
      />
      {/* lago con brillo */}
      <rect
        x={-600}
        y={1080}
        width={W + 1200}
        height={220}
        fill="url(#water)"
      />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect
          key={i}
          x={620 + ((i * 47 + f * 1.2) % 300) - 150}
          y={1110 + i * 20}
          width={60 + (i % 3) * 30}
          height={5}
          rx={3}
          fill="#fff"
          opacity={0.35 * (1 - night * 0.6)}
        />
      ))}
      {/* orilla y casas */}
      <path
        d="M -600 1300 L 0 1290 Q 540 1250 1080 1290 L 1680 1300 L 1680 2600 L -600 2600 Z"
        fill={ground}
        stroke={INK}
        strokeWidth={OUT}
      />
      <FaluHouse x={210} y={1330} s={0.9} night={night} seed={1} />
      <FaluHouse
        x={850}
        y={1320}
        s={0.8}
        night={night}
        color="#C7A13A"
        seed={2}
      />
      <FaluHouse x={560} y={1300} s={0.6} night={night} seed={3} />
      <Birch x={420} y={1350} s={0.9} night={night} seed={1} />
      <Birch x={1000} y={1380} s={1.1} night={night} seed={2} />
      <Birch x={60} y={1400} s={1.2} night={night} seed={3} />
      {/* bandera */}
      <g transform="translate(700 1310)">
        <line x1={0} y1={0} x2={0} y2={-260} stroke="#eee" strokeWidth={8} />
        <g transform={`translate(0 -260) skewY(${wob(f, 1, 4)})`}>
          <rect
            width={130}
            height={82}
            fill={C.swedenBlue}
            stroke={INK}
            strokeWidth={4}
          />
          <rect x={36} width={20} height={82} fill={C.swedenYellow} />
          <rect y={31} width={130} height={20} fill={C.swedenYellow} />
        </g>
      </g>
    </g>
  );
};

/** Barrio de bloques de viviendas, al anochecer. */
export const Suburb: React.FC<{ dark?: number }> = ({ dark = 0.6 }) => {
  const f = useCurrentFrame();
  const sky1 = interpolateColors(dark, [0, 1], ["#7C8DB5", "#141A30"]);
  const sky2 = interpolateColors(dark, [0, 1], ["#E7A97A", "#3B2B48"]);
  const block = (x: number, w: number, h: number, c: string, seed: number) => (
    <g key={seed}>
      <rect
        x={x}
        y={1300 - h}
        width={w}
        height={h}
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      {Array.from({ length: Math.floor(h / 70) - 1 }).map((_, r) =>
        Array.from({ length: Math.floor(w / 60) }).map((__, k) => {
          const on =
            random(`w${seed}-${r}-${k}`) >
            0.55 + 0.1 * Math.sin(f * 0.02 + r + k);
          return (
            <rect
              key={`${r}-${k}`}
              x={x + 16 + k * 60}
              y={1300 - h + 30 + r * 70}
              width={32}
              height={40}
              fill={on ? "#FFD27A" : "#2A2F45"}
              stroke={INK}
              strokeWidth={3}
            />
          );
        }),
      )}
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id="subsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky1} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE3A0" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFE3A0" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect
        x={-600}
        y={-600}
        width={W + 1200}
        height={H + 1200}
        fill="url(#subsky)"
      />
      {block(-40, 330, 900, "#8C8F9E", 1)}
      {block(300, 280, 700, "#A3A1A8", 2)}
      {block(600, 360, 1000, "#7D8193", 3)}
      {block(930, 260, 760, "#9497A6", 4)}
      <rect
        x={-600}
        y={1290}
        width={W + 1200}
        height={1300}
        fill="#3D4150"
        stroke={INK}
        strokeWidth={OUT}
      />
      <rect x={-600} y={1290} width={W + 1200} height={60} fill="#555A6B" />
      {/* farola con cono de luz */}
      <path
        d="M 860 1300 L 860 860 Q 860 820 820 820 L 760 820"
        stroke={INK}
        strokeWidth={22}
        fill="none"
      />
      <path
        d="M 860 1300 L 860 860 Q 860 820 820 820 L 760 820"
        stroke="#555"
        strokeWidth={12}
        fill="none"
      />
      <path
        d="M 720 830 L 800 830 L 790 856 L 730 856 Z"
        fill="#FFE3A0"
        stroke={INK}
        strokeWidth={5}
      />
      <path
        d={`M 730 856 L 790 856 L 1000 1700 L 480 1700 Z`}
        fill="url(#cone)"
        opacity={0.75 + 0.1 * Math.sin(f * 0.5)}
      />
      {/* grafitis abstractos */}
      <path
        d="M 340 1220 q 30 -40 60 0 t 60 0 t 60 0"
        stroke="#E5383B"
        strokeWidth={12}
        fill="none"
        opacity={0.7}
      />
      <path
        d="M 640 1240 q 20 -30 40 0 t 40 0"
        stroke="#3FB37F"
        strokeWidth={10}
        fill="none"
        opacity={0.7}
      />
    </g>
  );
};

/** Sala de datos oscura con cuadrícula animada. */
export const DataRoom: React.FC<{ hue?: string }> = ({ hue = "#1B2A57" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <radialGradient id="dr" cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor={hue} />
          <stop offset="1" stopColor="#070A18" />
        </radialGradient>
      </defs>
      <rect
        x={-600}
        y={-600}
        width={W + 1200}
        height={H + 1200}
        fill="url(#dr)"
      />
      <g opacity={0.12} stroke="#9FB7FF" strokeWidth={2}>
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={`v${i}`}
            x1={i * 80 + ((f * 0.5) % 80)}
            y1={0}
            x2={i * 80 + ((f * 0.5) % 80)}
            y2={H}
          />
        ))}
        {Array.from({ length: 26 }).map((_, i) => (
          <line
            key={`h${i}`}
            x1={0}
            y1={i * 80 + ((f * 0.8) % 80)}
            x2={W}
            y2={i * 80 + ((f * 0.8) % 80)}
          />
        ))}
      </g>
      {Array.from({ length: 24 }).map((_, i) => (
        <circle
          key={i}
          cx={random(`p${i}`) * W}
          cy={
            (random(`py${i}`) * H - f * (1 + random(`ps${i}`) * 2) + H * 4) % H
          }
          r={2 + random(`pr${i}`) * 4}
          fill="#9FB7FF"
          opacity={0.3}
        />
      ))}
    </g>
  );
};

/** Edificio institucional genérico (parlamento) con banderines azul y amarillo. */
export const Parliament: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F6DB5" />
          <stop offset="1" stopColor="#BFD9F2" />
        </linearGradient>
      </defs>
      <rect
        x={-600}
        y={-600}
        width={W + 1200}
        height={H + 1200}
        fill="url(#psky)"
      />
      <Rays cx={540} cy={300} color="#ffffff" o={0.18} n={12} />
      <path
        d="M 120 620 L 540 400 L 960 620 Z"
        fill="#E9E2D0"
        stroke={INK}
        strokeWidth={OUT}
      />
      <rect
        x={120}
        y={620}
        width={840}
        height={60}
        fill="#DCD3BE"
        stroke={INK}
        strokeWidth={OUT}
      />
      {Array.from({ length: 7 }).map((_, i) => (
        <g key={i}>
          <rect
            x={160 + i * 112}
            y={680}
            width={60}
            height={520}
            fill="#F2ECDD"
            stroke={INK}
            strokeWidth={OUT}
          />
          <rect
            x={160 + i * 112}
            y={680}
            width={18}
            height={520}
            fill="#D7CDB6"
          />
        </g>
      ))}
      <rect
        x={90}
        y={1200}
        width={900}
        height={60}
        fill="#DCD3BE"
        stroke={INK}
        strokeWidth={OUT}
      />
      <rect
        x={50}
        y={1260}
        width={980}
        height={60}
        fill="#CFC5AE"
        stroke={INK}
        strokeWidth={OUT}
      />
      <rect
        x={-600}
        y={1320}
        width={W + 1200}
        height={1300}
        fill="#8A93A6"
        stroke={INK}
        strokeWidth={OUT}
      />
      {[220, 860].map((x, i) => (
        <g key={i} transform={`translate(${x} 1320)`}>
          <line x1={0} y1={0} x2={0} y2={-520} stroke="#eee" strokeWidth={10} />
          <g transform={`translate(0 -520) skewY(${wob(f, 1, 5, i)})`}>
            <rect
              width={110}
              height={70}
              fill={C.swedenBlue}
              stroke={INK}
              strokeWidth={4}
            />
            <rect x={30} width={18} height={70} fill={C.swedenYellow} />
            <rect y={26} width={110} height={18} fill={C.swedenYellow} />
          </g>
        </g>
      ))}
    </g>
  );
};

/** Contorno simplificado de Suecia (proyección aproximada lon/lat). */
const SWE: [number, number][] = [
  [13.0, 55.4],
  [14.3, 55.5],
  [14.6, 56.1],
  [16.0, 56.2],
  [16.5, 57.0],
  [16.7, 57.9],
  [16.6, 58.6],
  [17.6, 58.9],
  [18.6, 59.4],
  [18.4, 60.2],
  [17.3, 60.6],
  [17.3, 61.7],
  [17.5, 62.5],
  [18.6, 63.2],
  [20.0, 63.7],
  [21.0, 64.3],
  [21.5, 65.0],
  [22.3, 65.6],
  [24.1, 65.8],
  [23.6, 66.4],
  [24.0, 67.2],
  [23.4, 67.9],
  [23.0, 68.4],
  [21.0, 69.0],
  [20.0, 68.5],
  [18.1, 68.5],
  [17.9, 67.9],
  [16.4, 67.1],
  [15.4, 66.3],
  [14.6, 65.6],
  [13.8, 64.9],
  [14.1, 64.4],
  [12.7, 64.0],
  [12.1, 63.5],
  [12.3, 62.3],
  [12.8, 61.3],
  [12.3, 61.0],
  [12.6, 60.4],
  [11.8, 59.8],
  [11.4, 59.0],
  [11.2, 58.4],
  [11.9, 57.6],
  [12.4, 56.9],
  [12.6, 56.2],
  [12.9, 55.8],
];
export const swedenPath = (ox: number, oy: number, k: number) =>
  SWE.map(
    ([lon, lat], i) =>
      `${i ? "L" : "M"} ${ox + (lon - 11) * k * 0.47} ${oy + (69.2 - lat) * k}`,
  ).join(" ") + " Z";
