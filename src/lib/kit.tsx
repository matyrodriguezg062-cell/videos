import React from "react";
import { clamp, H, INK, mix, pop, rnd, W, wob } from "./anim";

export type Cam = { x?: number; y?: number; z?: number; r?: number; sh?: readonly [number, number] };
/** Transformación de una capa con profundidad d (0 = infinito, 1 = plano de acción). */
export const layer = (c: Cam, d = 1) => {
  const z = 1 + ((c.z ?? 1) - 1) * d;
  const [sx, sy] = c.sh ?? [0, 0];
  return `translate(${540 + sx * d} ${960 + sy * d}) rotate(${(c.r ?? 0) * d}) scale(${z}) translate(${-540 - (c.x ?? 0) * d} ${-960 - (c.y ?? 0) * d})`;
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>{children}</svg>
);

export const Sky: React.FC<{ id: string; stops: string[] }> = ({ id, stops }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
      </linearGradient>
    </defs>
    <rect x={-900} y={-900} width={2900} height={3700} fill={`url(#${id})`} />
  </g>
);

export const Wash: React.FC<{ c: string; o?: number; m?: "multiply" | "screen" | "overlay" | "color-dodge" }> = ({ c, o = 1, m = "multiply" }) => (
  <rect x={-1200} y={-1200} width={3500} height={4400} fill={c} opacity={o} style={{ mixBlendMode: m }} />
);

export const Glow: React.FC<{ id: string; x: number; y: number; r: number; c: string; o?: number }> = ({ id, x, y, r, c, o = 0.8 }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c} stopOpacity={o} />
        <stop offset="0.4" stopColor={c} stopOpacity={o * 0.4} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

export const Beam: React.FC<{ id: string; x: number; y: number; a: number; len: number; spread: number; c: string; o?: number }> = ({ id, x, y, a, len, spread, c, o = 0.5 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`} style={{ mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={c} stopOpacity={o} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </linearGradient>
    </defs>
    <path d={`M-12 0H12L${spread} ${len}H${-spread}Z`} fill={`url(#${id})`} />
    <path d={`M-6 0H6L${spread * 0.55} ${len}H${-spread * 0.55}Z`} fill={`url(#${id})`} opacity={0.6} />
  </g>
);

export const Stars: React.FC<{ t: number; n?: number }> = ({ t, n = 60 }) => (
  <g fill="#fff">
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={rnd(i) * 1300 - 110} cy={rnd(i + 99) * 900 - 40} r={1.5 + rnd(i + 5) * 3} opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />
    ))}
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number; ink?: boolean }> = ({ x, y, s = 1, c = "#fff", o = 1, ink = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-150 40Q-190 -20 -120 -36Q-104 -100 -30 -84Q14 -136 78 -88Q150 -96 146 -34Q200 -10 160 40Z" fill={c} stroke={ink ? INK : "none"} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-150 40Q-170 6 -140 -8Q-60 26 20 0Q100 24 176 6Q186 24 160 40Z" fill="#3a2a66" opacity={0.18} />
  </g>
);

export const Volcano: React.FC<{ x: number; y: number; s?: number; c: string; snow?: string; seed?: number }> = ({ x, y, s = 1, c, snow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-620 0Q-300 -60 -130 -380Q-100 -410 -60 -392Q-10 -376 50 -396Q90 -410 120 -372Q300 -70 640 0Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M60 -396Q90 -410 120 -372Q300 -70 640 0H180Q190 -200 60 -396Z" fill="#1a0b33" opacity={0.25} />
    {snow ? <path d="M-130 -380Q-100 -410 -60 -392Q-10 -376 50 -396Q90 -410 120 -372L160 -300L110 -330L70 -270L20 -330L-40 -280L-90 -330L-170 -300Z" fill={snow} opacity={0.5} /> : null}
  </g>
);

export const Puff: React.FC<{ x: number; y: number; r: number; c: string; c2?: string }> = ({ x, y, r, c, c2 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={8} />
    <circle cx={x - r * 0.2} cy={y - r * 0.22} r={r * 0.62} fill={c2 ?? "#fff"} opacity={0.22} />
  </g>
);

export const Smoke: React.FC<{ x: number; y: number; t: number; c?: string; n?: number; s?: number; seed?: number }> = ({ x, y, t, c = "#4b4458", n = 7, s = 1, seed = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: n }, (_, i) => {
      const k = (t * 0.32 + i / n + seed) % 1;
      return <g key={i} opacity={clamp((1 - k) * 2)}><Puff x={Math.sin(i * 2.1 + k * 3) * 34 + k * 90} y={-k * 430} r={24 + k * 74} c={c} /></g>;
    })}
  </g>
);

export const Fire: React.FC<{ x: number; y: number; s?: number; t: number; seed?: number }> = ({ x, y, s = 1, t, seed = 0 }) => {
  const f = (k: number) => wob(t, 2.3 + k, seed + k * 3) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-70 0Q-96 -70 ${-52 + f(0)} -130Q-34 -90 -22 -110Q-20 -170 ${10 + f(1)} -210Q22 -150 40 -120Q52 -140 ${60 + f(2)} -160Q92 -70 66 0Z`} fill="#f2542d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M-40 0Q-56 -46 ${-24 + f(1)} -80Q-8 -60 ${6 + f(2)} -128Q30 -70 40 0Z`} fill="#ffb52e" />
      <path d={`M-18 0Q-26 -26 ${2 + f(0) * 0.5} -60Q22 -26 18 0Z`} fill="#fff1a8" />
    </g>
  );
};

export const Boom: React.FC<{ x: number; y: number; t: number; at: number; s?: number }> = ({ x, y, t, at, s = 1 }) => {
  const k = (t - at) / 0.75;
  if (k < 0 || k > 1) return null;
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.3 + e)})`} opacity={clamp((1 - k) * 2.4)}>
      {Array.from({ length: 9 }, (_, i) => <Puff key={i} x={Math.cos(i * 0.7) * 95 * e} y={Math.sin(i * 0.7) * 80 * e - 30 * k} r={62 - k * 22} c={k < 0.3 ? "#ff9d2e" : "#5b4a56"} c2="#ffd28a" />)}
      {k < 0.45 ? <path d={Array.from({ length: 20 }, (_, i) => { const r = i % 2 ? 70 : 165; const a = (i / 20) * 6.283; return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join("") + "Z"} fill="#ffe27a" stroke={INK} strokeWidth={8} strokeLinejoin="round" /> : null}
    </g>
  );
};

export const House: React.FC<{ x: number; y: number; w: number; h: number; c: string; roof?: string; lit?: number; seed?: number; tint?: number }> = ({ x, y, w, h, c, roof = "#a4553f", lit = 0, seed = 0, tint = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-h} width={w} height={h} fill={c} stroke={INK} strokeWidth={8} />
    <rect x={w * 0.72} y={-h} width={w * 0.28} height={h} fill="#1c0b30" opacity={0.2} />
    <path d={`M8 ${-h * 0.3}q${w * 0.3} 14 ${w - 16} 0V-4H8Z`} fill="#1c0b30" opacity={0.14} />
    <path d={`M-18 ${-h}L${w * 0.1} ${-h - 46}H${w * 0.94}L${w + 18} ${-h}Z`} fill={roof} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {Array.from({ length: Math.floor(w / 34) }, (_, i) => <path key={i} d={`M${14 + i * 34} ${-h - 4}l5 -38`} stroke={INK} strokeWidth={4} opacity={0.4} />)}
    {h > 120 ? (
      <g>
        <rect x={w * 0.14} y={-h * 0.76} width={w * 0.27} height={h * 0.27} fill={lit > rnd(seed) ? "#ffd873" : "#3a4468"} stroke={INK} strokeWidth={7} />
        <path d={`M${w * 0.275} ${-h * 0.76}v${h * 0.27}M${w * 0.14} ${-h * 0.625}h${w * 0.27}`} stroke={INK} strokeWidth={5} />
        <rect x={w * 0.56} y={-h * 0.62} width={w * 0.26} height={h * 0.62} fill="#6b4332" stroke={INK} strokeWidth={7} />
        <circle cx={w * 0.76} cy={-h * 0.3} r={5} fill="#ffd873" />
      </g>
    ) : <rect x={w * 0.3} y={-h * 0.7} width={w * 0.36} height={h * 0.4} fill={lit > rnd(seed) ? "#ffd873" : "#3a4468"} stroke={INK} strokeWidth={6} />}
    {tint ? <path d={`M0 0V${-h}L${w * 0.1} ${-h - 46}H${w * 0.94}L${w} ${-h}V0Z`} fill="#d4142f" opacity={0.72 * tint} /> : null}
  </g>
);

export const Palm: React.FC<{ x: number; y: number; s?: number; t: number; seed?: number; c?: string }> = ({ x, y, s = 1, t, seed = 0, c = "#3f9a5c" }) => {
  const w = wob(t, 0.4, seed) * 10;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-14 0Q-6 -260 ${w} -470L${w + 20} -468Q22 -250 18 0Z`} fill="#9a6b48" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-6 ${-i * 78}q12 10 22 0`} stroke={INK} strokeWidth={5} fill="none" opacity={0.6} />)}
      <g transform={`translate(${w + 10} -474)`}>
        {[-160, -125, -82, -42, -6, 28].map((a, i) => <path key={i} transform={`rotate(${a + 8 + wob(t, 0.6, seed + i) * 6})`} d="M0 0Q90 -54 190 26Q150 14 136 30Q112 8 94 22Q70 0 0 0Z" fill={i % 2 ? c : "#2f7d4d"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
        <circle cx={-8} cy={12} r={13} fill="#7a4a2a" stroke={INK} strokeWidth={6} /><circle cx={14} cy={14} r={13} fill="#7a4a2a" stroke={INK} strokeWidth={6} />
      </g>
    </g>
  );
};

export const Cross: React.FC<{ x: number; y: number; s: number; k?: number; c?: string }> = ({ x, y, s, k = 1, c = "#f3ead8" }) => (
  <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`}>
    <ellipse cx={0} cy={2} rx={46} ry={12} fill="#1d1026" opacity={0.5} />
    <path d="M-13 0V-92H-46V-118H-13V-160H13V-118H46V-92H13V0Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M13 0V-92H46V-102H4V0Z" fill="#1c0b30" opacity={0.25} />
  </g>
);

export const Txt: React.FC<{ x: number; y: number; size: number; c?: string; children: React.ReactNode; k?: number; r?: number; sw?: number; anchor?: "middle" | "start" | "end"; o?: number }> = ({ x, y, size, c = "#fff", children, k = 1, r = 0, sw, anchor = "middle", o = 1 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} opacity={o} style={{ fontFamily: "'Baloo 2'", fontWeight: 800 }}>
    <text textAnchor={anchor} fontSize={size} y={size * 0.33 + size * 0.05} fill={INK} stroke={INK} strokeWidth={sw ?? size * 0.17} strokeLinejoin="round">{children}</text>
    <text textAnchor={anchor} fontSize={size} y={size * 0.33} fill={c} stroke={INK} strokeWidth={sw ?? size * 0.15} strokeLinejoin="round" style={{ paintOrder: "stroke" }}>{children}</text>
  </g>
);

export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; lines: string[]; size?: number; r?: number; c?: string; bg?: string }> = ({ x, y, t, at, lines, size = 84, r = -7, c = "#d4142f", bg = "#fff6e4" }) => {
  if (t < at) return null;
  const k = 1 + 1.6 * Math.exp(-(t - at) * 17);
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.63 + 76;
  const h = lines.length * size * 1.02 + 44;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} opacity={clamp((t - at) * 14)} style={{ fontFamily: "'Baloo 2'", fontWeight: 800 }}>
      <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} rx={18} fill={INK} opacity={0.5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={bg} stroke={INK} strokeWidth={10} />
      <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={10} fill="none" stroke={c} strokeWidth={7} />
      {lines.map((l, i) => <text key={i} textAnchor="middle" fontSize={size} fill={c} y={-h / 2 + 22 + size * (0.84 + i * 1.02)}>{l}</text>)}
    </g>
  );
};

export const Source: React.FC<{ t: number; at: number; children: string; y?: number }> = ({ t, at, children, y = 1352 }) => {
  const k = clamp((t - at) * 6);
  const w = children.length * 16.2 + 50;
  return k ? (
    <g transform={`translate(${540} ${y})`} opacity={k * 0.95} style={{ fontFamily: "'Baloo 2'", fontWeight: 700 }}>
      <rect x={-w / 2} y={-27} width={w} height={54} rx={27} fill={INK} opacity={0.78} />
      <text textAnchor="middle" fontSize={32} y={11} fill="#e9e2f5">{children}</text>
    </g>
  ) : null;
};

export const Rifle: React.FC<{ r?: number }> = ({ r = -60 }) => (
  <g transform={`rotate(${r})`}>
    <path d="M-74 -8H-24L-14 -14H74V-6H128V6H60L54 12H20L12 44H-8L-2 12H-24L-74 26Z" fill="#33303c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);

export const Heli: React.FC<{ x: number; y: number; s?: number; t: number; c?: string; flip?: boolean }> = ({ x, y, s = 1, t, c = "#4d5f43", flip }) => (
  <g transform={`translate(${x} ${y + wob(t, 0.7) * 12}) scale(${flip ? -s : s} ${s}) rotate(${6 + wob(t, 0.5) * 2})`}>
    <path d="M-90 -30L-330 -62L-344 -110L-314 -112L-296 -74L-80 -84Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-110 -10Q-120 -100 -10 -104Q110 -104 140 -20Q140 30 60 34H-60Q-104 32 -110 -10Z" fill={c} stroke={INK} strokeWidth={9} />
    <path d="M50 -94Q118 -80 134 -22H56Z" fill="#9fd4ea" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-110 -10Q-104 32 -60 34H60Q140 30 140 -14Q20 14 -110 -10Z" fill="#1c0b30" opacity={0.28} />
    <rect x={-66} y={-74} width={76} height={70} rx={8} fill="#2a2a33" stroke={INK} strokeWidth={7} />
    <path d="M-80 66H110M-50 34v32M60 34v32" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <rect x={-10} y={-134} width={20} height={32} fill="#333" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-138} rx={250 * Math.abs(Math.cos(t * 41)) + 40} ry={9} fill="#cfd4e6" opacity={0.75} stroke={INK} strokeWidth={5} />
    <ellipse cx={-330} cy={-104} rx={8} ry={46 * Math.abs(Math.cos(t * 47)) + 8} fill="#cfd4e6" stroke={INK} strokeWidth={4} />
  </g>
);

/** Calle principal: el mismo escenario se ve antes y después. */
export const Street: React.FC<{
  id: string; cam: Cam; t: number; mode: "night" | "day" | "dusk"; shutter?: number; tint?: number;
  sky?: React.ReactNode; children?: React.ReactNode; front?: React.ReactNode; inside?: React.ReactNode; over?: React.ReactNode; lamp?: number;
}> = ({ id, cam, t, mode, shutter = 0, tint = 0, sky, children, front, inside, over, lamp = 1 }) => {
  const night = mode === "night";
  const day = mode === "day";
  return (
    <g>
      <g transform={layer(cam, 0.1)}>
        <Sky id={`${id}s`} stops={night ? ["#0d1033", "#262a66", "#6a3f7d", "#b5546a"] : day ? ["#2f9be0", "#7cc9f0", "#ffe9b8", "#ffd58a"] : ["#38305f", "#8a4a78", "#e8735c", "#ffbe6b"]} />
        {night ? <Stars t={t} /> : null}
        {sky}
      </g>
      <g transform={layer(cam, 0.25)}>
        {[0, 1, 2].map((i) => <Cloud key={i} x={((i * 480 + t * 26) % 1500) - 200} y={620 + i * 90} s={0.8 + i * 0.15} c={night ? "#4a4685" : day ? "#ffffff" : "#e79a8c"} o={night ? 0.7 : 0.95} />)}
      </g>
      <g transform={layer(cam, 0.4)}>
        <Volcano x={330} y={1250} s={1.1} c={night ? "#3a3a78" : day ? "#4f9a7a" : "#6b4a86"} />
      </g>
      <g transform={layer(cam, 0.7)}>
        {Array.from({ length: 11 }, (_, i) => (
          <House key={i} seed={i} x={-160 + i * 128} y={1270 - (i % 3) * 58} w={118} h={110 + (i % 2) * 40} c={["#e8a25c", "#5fb0b8", "#d9707a", "#e6cf7a", "#8c7fc4"][i % 5]} roof={["#a4553f", "#7a8494", "#8f4a3a"][i % 3]} lit={night ? 0.6 : 0} tint={tint * clamp(tint * 11 - i)} />
        ))}
      </g>
      <g transform={layer(cam, 1)}>
        <rect x={-700} y={1330} width={2500} height={1200} fill={day ? "#8b8699" : "#6f6a86"} />
        <path d="M-700 1330H1800V1420H-700Z" fill={day ? "#d8c8b0" : "#a89ab0"} stroke={INK} strokeWidth={8} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-600 + i * 150} 1334l-26 82`} stroke={INK} strokeWidth={4} opacity={0.3} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-400 + i * 340} y={1660} width={190} height={24} rx={8} fill="#f0dfa0" opacity={0.65} />)}
        <House x={-240} y={1334} w={400} h={400} c="#d9707a" roof="#8f4a3a" lit={night ? 1 : 0} tint={tint} />
        {/* pupusería */}
        <g transform="translate(560 1334)">
          <rect x={0} y={-520} width={470} height={520} fill="#f2b84b" stroke={INK} strokeWidth={10} />
          <rect x={0} y={-150} width={470} height={150} fill="#2a8f96" stroke={INK} strokeWidth={8} />
          <rect x={392} y={-520} width={78} height={520} fill="#1c0b30" opacity={0.18} />
          <rect x={52} y={-352} width={320} height={352} fill="#3b2436" />
          <clipPath id={`${id}sh`}><rect x={52} y={-352} width={320} height={352} /></clipPath>
          <g clipPath={`url(#${id}sh)`}>{inside}</g>
          <g clipPath={`url(#${id}sh)`}>
            <g transform={`translate(0 ${-shutter * 330})`}>
              <rect x={52} y={-352} width={320} height={352} fill="#9aa3b8" />
              {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M52 ${-326 + i * 32}h320`} stroke={INK} strokeWidth={6} opacity={0.6} />)}
              <path d="M52 -352H372V-352L300 0H52Z" fill="#fff" opacity={0.1} />
              <rect x={184} y={-28} width={56} height={16} rx={6} fill={INK} />
            </g>
          </g>
          <rect x={52} y={-352} width={320} height={352} fill="none" stroke={INK} strokeWidth={10} />
          <path d="M20 -360H404L444 -286H-20Z" fill="#e2483d" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {[0, 1, 2].map((i) => <path key={i} d={`M${84 + i * 128} -360h64l${6 + i * 4} 74h-70z`} fill="#fff3dc" />)}
          <path d="M20 -360H404L444 -286H-20Z" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <rect x={16} y={-492} width={398} height={108} rx={16} fill="#fff3dc" stroke={INK} strokeWidth={9} />
          <text x={215} y={-418} textAnchor="middle" fontSize={62} fill="#c23a34" style={{ fontFamily: "'Baloo 2'", fontWeight: 800 }}>PUPUSERÍA</text>
          <path d="M-26 -520H496V-560H-26Z" fill="#8f4a3a" stroke={INK} strokeWidth={9} />
          {tint ? <rect x={0} y={-520} width={470} height={520} fill="#d4142f" opacity={0.4 * tint} /> : null}
        </g>
        <path d={`M-300 700Q200 ${800 + wob(t, 0.3) * 6} 560 770M-300 740Q300 ${860 + wob(t, 0.3, 2) * 6} 1300 720`} fill="none" stroke={INK} strokeWidth={6} />
        {/* farol */}
        <path d="M300 1360V800Q300 740 360 740H420" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M300 1360V800Q300 740 360 740H420" fill="none" stroke="#566079" strokeWidth={14} strokeLinecap="round" />
        <path d="M384 744H470L450 716H404Z" fill="#566079" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {children}
      </g>
      {night ? <Wash c="#a9aee6" /> : mode === "dusk" ? <Wash c="#e8b0b8" /> : null}
      <g transform={layer(cam, 1)}>
        {!day && lamp > 0 ? (
          <g opacity={lamp}>
            <Beam id={`${id}b`} x={427} y={748} a={0} len={640} spread={250} c="#ffd983" o={0.75} />
            <Glow id={`${id}g`} x={427} y={752} r={190} c="#ffe7a8" o={0.95} />
            <ellipse cx={427} cy={1378} rx={250} ry={46} fill="#ffd983" opacity={0.28} style={{ mixBlendMode: "screen" }} />
          </g>
        ) : null}
        {over}
      </g>
      {day ? <g transform={layer(cam, 0.3)}><Beam id={`${id}r`} x={1000} y={-60} a={38} len={1900} spread={340} c="#fff2b8" o={0.5} /><Beam id={`${id}r2`} x={1060} y={-60} a={22} len={1900} spread={190} c="#fff2b8" o={0.35} /></g> : null}
      <g transform={layer(cam, 1.35)}>{front}</g>
    </g>
  );
};

export const useK = (t: number, at: number) => pop(t, at);
export { mix };
