import React from "react";
import { INK, wave } from "../lib/anim";

const SW = 5;

/** Rayos de luz volumétricos. */
export const LightRays: React.FC<{ x: number; y: number; f: number; color?: string; spread?: number; len?: number; n?: number; opacity?: number; angle?: number }> = ({
  x, y, f, color = "#fff6d8", spread = 46, len = 1700, n = 5, opacity = 0.22, angle = 20,
}) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <linearGradient id={`ray${Math.round(x)}${Math.round(y)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={1} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </linearGradient>
    </defs>
    {Array.from({ length: n }).map((_, i) => {
      const a = angle + (i - (n - 1) / 2) * (spread / n);
      const w = 60 + (i % 3) * 40;
      const o = opacity * (0.6 + 0.4 * Math.sin(f / 40 + i * 1.7));
      return (
        <polygon key={i} points={`${-w / 6},0 ${w / 6},0 ${w},${len} ${-w},${len}`} fill={`url(#ray${Math.round(x)}${Math.round(y)})`}
          opacity={o} transform={`translate(${x} ${y}) rotate(${-a})`} />
      );
    })}
  </g>
);

/** Partículas de polvo flotando en la luz. */
export const Dust: React.FC<{ f: number; n?: number; color?: string; area?: [number, number, number, number] }> = ({
  f, n = 26, color = "#fff3c4", area = [0, 0, 1080, 1920],
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const sx = (i * 397) % 1000 / 1000;
      const sy = (i * 691) % 1000 / 1000;
      const x = area[0] + ((sx * area[2] + f * (0.3 + (i % 4) * 0.15) + wave(f, 90 + i * 7, 20, i)) % area[2]);
      const y = area[1] + ((sy * area[3] - f * (0.2 + (i % 3) * 0.1) + area[3] * 10) % area[3]);
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3) * 1.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f / 30 + i))} />;
    })}
  </g>
);

export const Rain: React.FC<{ f: number; n?: number; opacity?: number }> = ({ f, n = 70, opacity = 0.45 }) => (
  <g opacity={opacity}>
    {Array.from({ length: n }).map((_, i) => {
      const x = ((i * 137) % 1180) - 50 + ((f * 9 + i * 53) % 1920) * 0.18;
      const y = ((i * 263) % 1920 + f * (38 + (i % 5) * 4)) % 2100 - 100;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#bcd3ff" strokeWidth={3} strokeLinecap="round" />;
    })}
  </g>
);

const Cloud: React.FC<{ x: number; y: number; s: number; color?: string; opacity?: number }> = ({ x, y, s, color = "#ffd9c2", opacity = 0.9 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d="M -120 30 Q -130 -20 -70 -20 Q -60 -70 0 -60 Q 50 -90 90 -40 Q 150 -40 140 30 Z" fill={color} />
  </g>
);

const Bird: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const w = wave(f, 12, 10);
  return <path d={`M ${x - 22} ${y + w} Q ${x - 10} ${y - 8} ${x} ${y} Q ${x + 10} ${y - 8} ${x + 22} ${y + w}`} fill="none" stroke="#3b2f4a" strokeWidth={4} strokeLinecap="round" />;
};

/** Casa con entramado de madera (estilo bávaro). Origen: base centro. */
export const TimberHouse: React.FC<{ s?: number; wall?: string; roof?: string; lit?: number; door?: boolean }> = ({
  s = 1, wall = "#f3e6cf", roof = "#b5523b", lit = 0, door = true,
}) => (
  <g transform={`scale(${s})`}>
    <rect x={-260} y={-520} width={520} height={520} fill={wall} stroke={INK} strokeWidth={SW + 2} />
    <rect x={180} y={-520} width={80} height={520} fill="#000" opacity={0.08} />
    {/* entramado */}
    <g stroke="#6b4226" strokeWidth={18} strokeLinecap="square">
      <line x1={-260} y1={-260} x2={260} y2={-260} />
      <line x1={-90} y1={-520} x2={-90} y2={-260} />
      <line x1={90} y1={-520} x2={90} y2={-260} />
      <line x1={-260} y1={-520} x2={-90} y2={-260} />
      <line x1={260} y1={-520} x2={90} y2={-260} />
    </g>
    <path d="M -320 -500 L 0 -800 L 320 -500 Z" fill={roof} stroke={INK} strokeWidth={SW + 2} strokeLinejoin="round" />
    <path d="M -320 -500 L 0 -800 L 0 -760 L -280 -500 Z" fill="#fff" opacity={0.1} />
    {Array.from({ length: 6 }).map((_, i) => (
      <line key={i} x1={-300 + i * 18} y1={-520 - i * 18} x2={300 - i * 18} y2={-520 - i * 18} stroke="#8e3b2a" strokeWidth={4} opacity={0.5} />
    ))}
    <rect x={-36} y={-700} width={72} height={80} fill="#ffe7a1" opacity={0.3 + lit * 0.7} stroke={INK} strokeWidth={SW} />
    {[-175, 175].map((wx) => (
      <g key={wx}>
        <rect x={wx - 55} y={-450} width={110} height={130} fill={lit > 0 ? "#ffe08a" : "#9bc2e6"} opacity={1} stroke={INK} strokeWidth={SW} />
        <rect x={wx - 55} y={-450} width={110} height={130} fill="#fff8d0" opacity={lit * 0.6} />
        <line x1={wx} y1={-450} x2={wx} y2={-320} stroke={INK} strokeWidth={4} />
        <line x1={wx - 55} y1={-385} x2={wx + 55} y2={-385} stroke={INK} strokeWidth={4} />
        <rect x={wx - 66} y={-322} width={132} height={22} fill="#7a4a2a" stroke={INK} strokeWidth={4} />
        {[-40, -10, 22, 46].map((fx, k) => (
          <circle key={k} cx={wx + fx} cy={-330} r={12} fill={k % 2 ? "#e34b6a" : "#ff9f2e"} stroke={INK} strokeWidth={3} />
        ))}
      </g>
    ))}
    {door ? (
      <g>
        <rect x={-70} y={-240} width={140} height={240} rx={8} fill="#7a3f22" stroke={INK} strokeWidth={SW + 1} />
        <path d="M -70 -170 Q 0 -260 70 -170" fill="none" stroke="#4e2614" strokeWidth={6} />
        <circle cx={44} cy={-110} r={8} fill="#f4c542" stroke={INK} strokeWidth={3} />
        <rect x={-110} y={-6} width={220} height={18} fill="#9a9a9a" stroke={INK} strokeWidth={4} />
      </g>
    ) : null}
    {[-175, 175].map((wx) => (
      <g key={`b${wx}`}>
        <rect x={wx - 50} y={-210} width={100} height={110} fill={lit > 0 ? "#ffe08a" : "#9bc2e6"} stroke={INK} strokeWidth={SW} />
        <line x1={wx} y1={-210} x2={wx} y2={-100} stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
);

/** Amanecer en un pueblo de Baviera, con Alpes. */
export const DawnVillage: React.FC<{ f: number; sun?: number }> = ({ f, sun = 0 }) => (
  <g>
    <defs>
      <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c2350" />
        <stop offset="0.45" stopColor="#6a4b8c" />
        <stop offset="0.7" stopColor="#f08a6a" />
        <stop offset="0.85" stopColor="#ffc98a" />
      </linearGradient>
      <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff4c2" stopOpacity={1} />
        <stop offset="0.3" stopColor="#ffd27a" stopOpacity={0.6} />
        <stop offset="1" stopColor="#ff9a5a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#dawnSky)" />
    {Array.from({ length: 30 }).map((_, i) => (
      <circle key={i} cx={(i * 173) % 1080} cy={(i * 97) % 560} r={2 + (i % 3)} fill="#fff" opacity={(0.6 - sun * 0.4) * (0.5 + 0.5 * Math.sin(f / 10 + i))} />
    ))}
    <circle cx={760} cy={1010 - sun * 120} r={420} fill="url(#sunGlow)" />
    <circle cx={760} cy={1010 - sun * 120} r={90} fill="#fff1b8" />
    <Cloud x={200 + f * 0.6} y={420} s={1.3} color="#f7b3a0" />
    <Cloud x={820 - f * 0.4} y={300} s={0.9} color="#e79fb2" opacity={0.7} />
    <Cloud x={560 + f * 0.3} y={620} s={1.1} color="#ffc8a8" opacity={0.8} />
    {/* Alpes: tres capas de profundidad */}
    <path d="M 0 1040 L 140 820 L 240 920 L 380 700 L 520 900 L 640 760 L 800 960 L 930 780 L 1080 940 L 1080 1200 L 0 1200 Z" fill="#7d6fa8" />
    <path d="M 380 700 L 430 770 L 400 760 L 360 790 L 340 760 Z M 640 760 L 680 820 L 650 810 L 620 830 L 610 800 Z M 930 780 L 970 830 L 940 826 L 910 846 Z M 140 820 L 180 880 L 150 870 L 120 890 Z" fill="#f3e8ff" opacity={0.9} />
    <path d="M 0 1120 L 180 980 L 330 1080 L 520 960 L 700 1090 L 880 990 L 1080 1100 L 1080 1300 L 0 1300 Z" fill="#5b5a8f" />
    <path d="M 0 1220 Q 270 1140 540 1200 Q 810 1250 1080 1180 L 1080 1400 L 0 1400 Z" fill="#3f6b5a" />
    {/* pueblo lejano */}
    {[90, 210, 860, 980].map((hx, i) => (
      <g key={hx} transform={`translate(${hx} ${1240 + (i % 2) * 20}) scale(0.22)`}>
        <TimberHouse wall="#e8d6bd" roof={i % 2 ? "#a0473a" : "#8a3b30"} lit={0.6} door={false} />
      </g>
    ))}
    <g transform="translate(150 1180)">
      <rect x={-14} y={-150} width={28} height={150} fill="#e8d6bd" stroke={INK} strokeWidth={4} />
      <path d="M -24 -150 Q 0 -230 24 -150 Z" fill="#3f7a5a" stroke={INK} strokeWidth={4} />
    </g>
    <path d="M 0 1360 Q 540 1300 1080 1360 L 1080 1920 L 0 1920 Z" fill="#4d7f52" />
    <path d="M 340 1920 L 470 1420 L 610 1420 L 740 1920 Z" fill="#a89a8a" />
    <path d="M 470 1420 L 610 1420 L 620 1460 L 460 1460 Z" fill="#000" opacity={0.1} />
    {[0, 1, 2].map((i) => <Bird key={i} x={300 + i * 70 + f * 1.6} y={560 + i * 30 + wave(f, 50, 10, i)} f={f + i * 4} />)}
  </g>
);

/** Patrulla con luces azules intermitentes. Origen: base centro. */
export const PoliceCar: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => {
  const on = Math.floor(f / 5) % 2 === 0;
  return (
    <g transform={`scale(${s})`}>
      <circle cx={-40} cy={-200} r={160} fill="#3d7bff" opacity={on ? 0.35 : 0.08} style={{ mixBlendMode: "screen" }} />
      <circle cx={40} cy={-200} r={160} fill="#3d7bff" opacity={on ? 0.08 : 0.35} style={{ mixBlendMode: "screen" }} />
      <path d="M -260 -40 L -250 -110 Q -240 -130 -200 -134 L -140 -200 Q -120 -216 -80 -216 L 90 -216 Q 130 -216 150 -196 L 210 -134 Q 260 -130 268 -100 L 270 -40 Z" fill="#f4f6fb" stroke={INK} strokeWidth={SW + 2} strokeLinejoin="round" />
      <path d="M -255 -92 L 268 -92 L 268 -66 L -258 -66 Z" fill="#2c4f8c" />
      <path d="M -128 -190 L -80 -190 L -80 -138 L -180 -138 Z M -60 -190 L 80 -190 Q 110 -190 130 -170 L 160 -138 L -60 -138 Z" fill="#9fc6ee" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <text x={20} y={-100} fontSize={30} fontWeight={900} textAnchor="middle" fill="#2c4f8c" fontFamily="Nunito">POLIZEI</text>
      <rect x={-50} y={-246} width={100} height={30} rx={10} fill={on ? "#5aa0ff" : "#1f3f8a"} stroke={INK} strokeWidth={4} />
      <rect x={-50} y={-246} width={50} height={30} rx={10} fill={on ? "#1f3f8a" : "#5aa0ff"} stroke={INK} strokeWidth={4} />
      {[-160, 160].map((wx) => (
        <g key={wx}>
          <circle cx={wx} cy={-40} r={48} fill="#222" stroke={INK} strokeWidth={SW} />
          <circle cx={wx} cy={-40} r={20} fill="#999" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <ellipse cx={268} cy={-110} rx={10} ry={14} fill="#fff6b0" />
    </g>
  );
};

/** Pared exterior cerca de la puerta (plano medio). */
export const DoorStep: React.FC<{ f: number; open: number }> = ({ f, open }) => (
  <g>
    <defs>
      <linearGradient id="dsWall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#f6e7cc" />
        <stop offset="1" stopColor="#dcc7a6" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#dsWall)" />
    <g stroke="#6b4226" strokeWidth={34}>
      <line x1={0} y1={300} x2={1080} y2={300} />
      <line x1={160} y1={0} x2={160} y2={1500} />
      <line x1={920} y1={0} x2={920} y2={1500} />
      <line x1={160} y1={300} x2={0} y2={700} />
      <line x1={920} y1={300} x2={1080} y2={700} />
    </g>
    {/* marco + interior iluminado */}
    <rect x={300} y={420} width={480} height={1080} fill="#ffcf7a" stroke={INK} strokeWidth={10} />
    <rect x={300} y={420} width={480} height={1080} fill="#ffe9b0" opacity={0.5 + 0.1 * Math.sin(f / 12)} />
    <g transform={`translate(300 420) scale(${1 - open * 0.82} 1)`}>
      <rect x={0} y={0} width={480} height={1080} fill="#7a3f22" stroke={INK} strokeWidth={10} />
      <rect x={60} y={80} width={360} height={360} rx={14} fill="none" stroke="#4e2614" strokeWidth={10} />
      <rect x={60} y={560} width={360} height={420} rx={14} fill="none" stroke="#4e2614" strokeWidth={10} />
      <circle cx={410} cy={560} r={20} fill="#f4c542" stroke={INK} strokeWidth={5} />
    </g>
    {/* lámpara de pared */}
    <g transform="translate(860 560)">
      <circle cx={0} cy={0} r={160} fill="#fff1b0" opacity={0.25 + 0.05 * Math.sin(f / 7)} />
      <rect x={-30} y={-50} width={60} height={90} rx={14} fill="#ffe9a0" stroke={INK} strokeWidth={6} />
      <rect x={-40} y={-60} width={80} height={18} rx={6} fill="#333" stroke={INK} strokeWidth={5} />
    </g>
    <rect x={0} y={1500} width={1080} height={420} fill="#9b8f80" />
    <rect x={240} y={1500} width={600} height={50} fill="#b9ad9d" stroke={INK} strokeWidth={6} />
    <rect x={330} y={1560} width={420} height={70} rx={10} fill="#7f5a3a" stroke={INK} strokeWidth={5} />
    <text x={540} y={1610} fontSize={40} fontWeight={900} textAnchor="middle" fill="#e9d6b5" fontFamily="Nunito">WILLKOMMEN</text>
    <rect x={0} y={0} width={1080} height={1920} fill="#3d7bff" opacity={Math.floor(f / 5) % 2 === 0 ? 0.08 : 0} style={{ mixBlendMode: "screen" }} />
  </g>
);

/** Sala de estar cálida. */
export const LivingRoom: React.FC<{ f: number; mess?: number }> = ({ f, mess = 0 }) => (
  <g>
    <defs>
      <linearGradient id="lrWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5d7a6b" />
        <stop offset="1" stopColor="#3f574b" />
      </linearGradient>
      <pattern id="wallp" width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M 40 10 Q 50 30 40 50 Q 30 30 40 10 Z" fill="#ffffff" opacity={0.07} />
      </pattern>
    </defs>
    <rect width={1080} height={1920} fill="url(#lrWall)" />
    <rect width={1080} height={1350} fill="url(#wallp)" />
    {/* ventana con luz del amanecer */}
    <rect x={620} y={300} width={360} height={520} fill="#ffb98a" stroke={INK} strokeWidth={10} />
    <rect x={620} y={300} width={360} height={260} fill="#f08a6a" />
    <path d="M 620 700 L 700 600 L 780 660 L 880 560 L 980 640 L 980 820 L 620 820 Z" fill="#7d6fa8" />
    <line x1={800} y1={300} x2={800} y2={820} stroke={INK} strokeWidth={8} />
    <line x1={620} y1={560} x2={980} y2={560} stroke={INK} strokeWidth={8} />
    <path d="M 590 280 Q 640 560 600 860 L 560 860 L 560 280 Z" fill="#b0413e" stroke={INK} strokeWidth={6} />
    <path d="M 1010 280 Q 960 560 1000 860 L 1040 860 L 1040 280 Z" fill="#b0413e" stroke={INK} strokeWidth={6} />
    <LightRays x={800} y={560} f={f} angle={-35} spread={30} n={4} len={1500} opacity={0.16} color="#ffd8a8" />
    {/* estantería */}
    <g transform="translate(60 360)">
      <rect x={0} y={0} width={300} height={700} fill="#6b4226" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <rect x={14} y={20 + r * 170} width={272} height={150} fill="#4a2c18" />
          {Array.from({ length: 7 }).map((_, b) => (
            <rect key={b} x={22 + b * 38 + (mess > 0 && b % 3 === 0 ? 10 : 0)} y={50 + r * 170 + (b % 2) * 10} width={30} height={120 - (b % 2) * 10}
              fill={["#d9534f", "#5bc0de", "#f0ad4e", "#5cb85c", "#9b59b6", "#e8e2c8", "#34495e"][(b + r) % 7]}
              stroke={INK} strokeWidth={3} transform={mess > 0 && b % 3 === 0 ? `rotate(${12 * mess} ${22 + b * 38} ${170 + r * 170})` : undefined} />
          ))}
        </g>
      ))}
    </g>
    {/* cuadro */}
    <g transform="translate(470 420)">
      <rect x={-70} y={-90} width={140} height={180} fill="#c9a24a" stroke={INK} strokeWidth={6} />
      <rect x={-54} y={-74} width={108} height={148} fill="#9cc7e0" />
      <path d="M -54 74 L -20 10 L 10 40 L 30 0 L 54 74 Z" fill="#5b8f5a" />
    </g>
    {/* suelo + alfombra */}
    <rect x={0} y={1350} width={1080} height={570} fill="#8a5a3a" />
    {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={0} y1={1350 + i * 72} x2={1080} y2={1350 + i * 72} stroke="#6e4529" strokeWidth={4} />)}
    <ellipse cx={540} cy={1640} rx={460} ry={130} fill="#b8433e" stroke={INK} strokeWidth={6} />
    <ellipse cx={540} cy={1640} rx={380} ry={96} fill="none" stroke="#f0c06a" strokeWidth={8} />
    {/* lámpara de pie */}
    <g transform="translate(980 1360)">
      <circle cx={0} cy={-700} r={220} fill="#ffe7a1" opacity={0.18 + 0.03 * Math.sin(f / 9)} />
      <rect x={-8} y={-640} width={16} height={640} fill="#333" />
      <path d="M -70 -640 L 70 -640 L 40 -760 L -40 -760 Z" fill="#ffe1a0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
    {/* planta */}
    <g transform={`translate(520 1360)`}>
      <path d="M -40 0 L 40 0 L 30 -80 L -30 -80 Z" fill="#c0643a" stroke={INK} strokeWidth={6} />
      {[-40, -15, 15, 40].map((a, i) => (
        <path key={i} d="M 0 -80 Q 20 -160 0 -240 Q -20 -160 0 -80 Z" fill="#4f9a5a" stroke={INK} strokeWidth={4}
          transform={`rotate(${a + wave(f, 80, 3, i)} 0 -80)`} />
      ))}
    </g>
  </g>
);

/** Oficina de expedientes (fiscalía). */
export const Office: React.FC<{ f: number; tint?: string }> = ({ f, tint = "#33405a" }) => (
  <g>
    <defs>
      <linearGradient id="offWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={tint} />
        <stop offset="1" stopColor="#1f2638" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#offWall)" />
    {/* persianas */}
    <g transform="translate(560 200)">
      <rect x={0} y={0} width={440} height={560} fill="#cfe0ff" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={0} y={i * 40} width={440} height={22} fill="#8ea4c8" />)}
    </g>
    <LightRays x={780} y={480} f={f} angle={-40} spread={20} n={6} len={1500} opacity={0.12} color="#dbe8ff" />
    {/* archivadores */}
    {[60, 300].map((cx) => (
      <g key={cx} transform={`translate(${cx} 760)`}>
        <rect x={0} y={0} width={220} height={620} fill="#8b93a6" stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((d) => (
          <g key={d}>
            <rect x={16} y={18 + d * 150} width={188} height={130} fill="#a3abbd" stroke={INK} strokeWidth={5} />
            <rect x={80} y={66 + d * 150} width={60} height={16} rx={8} fill="#555" />
            <rect x={70} y={40 + d * 150} width={80} height={20} fill="#fff" stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
    ))}
    <rect x={0} y={1380} width={1080} height={540} fill="#2b2f3d" />
    <rect x={0} y={1380} width={1080} height={20} fill="#000" opacity={0.25} />
    <Dust f={f} n={18} color="#dbe8ff" area={[480, 300, 600, 1200]} />
  </g>
);

/** Redacción nocturna. */
export const Newsroom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="nrSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#141a3a" />
        <stop offset="1" stopColor="#3a2f6a" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="#2a2440" />
    <rect x={60} y={180} width={960} height={760} fill="url(#nrSky)" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => {
      const bx = 70 + i * 82; const bh = 200 + ((i * 137) % 300);
      return (
        <g key={i}>
          <rect x={bx} y={940 - bh} width={74} height={bh} fill={i % 2 ? "#1c1f3f" : "#25284d"} />
          {Array.from({ length: Math.floor(bh / 40) }).map((__, w) => (
            <rect key={w} x={bx + 12 + (w % 2) * 30} y={950 - bh + w * 36} width={16} height={18} fill="#ffd66b"
              opacity={((i * 7 + w * 3 + Math.floor(f / 20)) % 5 === 0) ? 0.2 : 0.85} />
          ))}
        </g>
      );
    })}
    <line x1={540} y1={180} x2={540} y2={940} stroke={INK} strokeWidth={10} />
    <circle cx={880} cy={300} r={50} fill="#f3f0d8" />
    {/* póster */}
    <g transform="translate(160 1080) rotate(-4)">
      <rect x={-90} y={-110} width={180} height={220} fill="#e0453a" stroke={INK} strokeWidth={6} />
      <text x={0} y={-30} fontSize={40} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Nunito">NEWS</text>
      <rect x={-60} y={10} width={120} height={10} fill="#fff" opacity={0.7} />
      <rect x={-60} y={34} width={90} height={10} fill="#fff" opacity={0.7} />
    </g>
    <rect x={0} y={1360} width={1080} height={560} fill="#1d1930" />
    {/* escritorio */}
    <rect x={40} y={1300} width={1000} height={60} rx={10} fill="#7a5236" stroke={INK} strokeWidth={8} />
    <rect x={80} y={1360} width={40} height={300} fill="#5e3e28" stroke={INK} strokeWidth={6} />
    <rect x={960} y={1360} width={40} height={300} fill="#5e3e28" stroke={INK} strokeWidth={6} />
    {/* taza humeante */}
    <g transform="translate(890 1300)">
      <rect x={-34} y={-70} width={68} height={70} rx={10} fill="#f0f0f5" stroke={INK} strokeWidth={6} />
      <path d="M 34 -54 Q 64 -40 34 -16" fill="none" stroke={INK} strokeWidth={6} />
      {[0, 1].map((k) => (
        <path key={k} d={`M ${-10 + k * 20} -84 q 12 -24 0 -48 q -12 -24 0 -48`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round"
          opacity={0.4 + 0.3 * Math.sin(f / 8 + k)} transform={`translate(${wave(f, 40, 4, k)} 0)`} />
      ))}
    </g>
    {/* pila de diarios */}
    <g transform="translate(200 1300)">
      {[0, 1, 2].map((k) => <rect key={k} x={-80 + k * 4} y={-20 - k * 18} width={160} height={18} fill="#ecebe4" stroke={INK} strokeWidth={4} />)}
    </g>
  </g>
);

/** Sala de tribunal. `grand` = tribunal superior (columnas, luz cálida). */
export const Courtroom: React.FC<{ f: number; grand?: boolean }> = ({ f, grand }) => (
  <g>
    <defs>
      <linearGradient id={grand ? "crWallG" : "crWall"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={grand ? "#e9dcc0" : "#7d5a3c"} />
        <stop offset="1" stopColor={grand ? "#b9a682" : "#4f3523"} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill={`url(#${grand ? "crWallG" : "crWall"})`} />
    {grand ? (
      <g>
        {[60, 320, 760, 1020].map((cx) => (
          <g key={cx}>
            <rect x={cx - 50} y={160} width={100} height={1100} fill="#f4ecd8" stroke={INK} strokeWidth={7} />
            {[-30, -10, 10, 30].map((k) => <line key={k} x1={cx + k} y1={180} x2={cx + k} y2={1240} stroke="#c9b892" strokeWidth={6} />)}
            <rect x={cx - 66} y={130} width={132} height={40} fill="#e3d6b8" stroke={INK} strokeWidth={6} />
            <rect x={cx - 66} y={1250} width={132} height={40} fill="#e3d6b8" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        <rect x={400} y={160} width={280} height={420} rx={140} fill="#bfe0ff" stroke={INK} strokeWidth={8} />
        <line x1={540} y1={160} x2={540} y2={580} stroke={INK} strokeWidth={6} />
        <LightRays x={540} y={380} f={f} angle={0} spread={36} n={6} len={1500} opacity={0.22} color="#fff3cf" />
      </g>
    ) : (
      <g>
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={20 + i * 180} y={140} width={150} height={1100} fill="#000" opacity={0.08} stroke="#3c2716" strokeWidth={5} />
        ))}
        <rect x={120} y={200} width={240} height={420} fill="#a9c9e6" stroke={INK} strokeWidth={8} />
        <rect x={720} y={200} width={240} height={420} fill="#a9c9e6" stroke={INK} strokeWidth={8} />
        <LightRays x={240} y={420} f={f} angle={-25} spread={20} n={4} len={1400} opacity={0.18} />
        <LightRays x={840} y={420} f={f} angle={-25} spread={20} n={4} len={1400} opacity={0.18} />
      </g>
    )}
    {/* emblema: balanza */}
    {grand ? null : <g transform="translate(540 430) scale(0.8)">
      <circle cx={0} cy={0} r={110} fill="#d9b44a" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={0} r={90} fill="none" stroke="#9a7a2a" strokeWidth={5} />
      <line x1={0} y1={-60} x2={0} y2={60} stroke={INK} strokeWidth={8} />
      <line x1={-60} y1={-40} x2={60} y2={-40} stroke={INK} strokeWidth={8} />
      <path d="M -80 10 Q -60 40 -40 10 Z M 40 10 Q 60 40 80 10 Z" fill={INK} />
      <line x1={-60} y1={-40} x2={-80} y2={10} stroke={INK} strokeWidth={4} />
      <line x1={-60} y1={-40} x2={-40} y2={10} stroke={INK} strokeWidth={4} />
      <line x1={60} y1={-40} x2={40} y2={10} stroke={INK} strokeWidth={4} />
      <line x1={60} y1={-40} x2={80} y2={10} stroke={INK} strokeWidth={4} />
    </g>}
    <rect x={0} y={1420} width={1080} height={500} fill={grand ? "#8a6a48" : "#5a3a24"} />
    {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={0} y1={1420 + i * 90} x2={1080} y2={1420 + i * 90} stroke="#000" strokeWidth={4} opacity={0.15} />)}
    <Dust f={f} n={22} color="#fff3cf" area={[0, 200, 1080, 1300]} />
  </g>
);

/** Estrado del juez (primer plano, se dibuja encima del personaje). */
export const Bench: React.FC<{ grand?: boolean }> = ({ grand }) => (
  <g>
    <rect x={120} y={1120} width={840} height={360} fill={grand ? "#8b5a2b" : "#6b3f1f"} stroke={INK} strokeWidth={10} />
    <rect x={100} y={1100} width={880} height={50} rx={10} fill={grand ? "#a8692f" : "#8b5230"} stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((i) => <rect key={i} x={170 + i * 270} y={1190} width={200} height={240} rx={14} fill="none" stroke="#000" strokeWidth={6} opacity={0.25} />)}
    <rect x={120} y={1440} width={840} height={40} fill="#000" opacity={0.2} />
  </g>
);

/** Calle británica nocturna con lluvia. */
export const UKStreet: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <defs>
      <linearGradient id="ukSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#10142c" />
        <stop offset="1" stopColor="#3a3f66" />
      </linearGradient>
      <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd88a" stopOpacity={0.7} />
        <stop offset="1" stopColor="#ffd88a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#ukSky)" />
    {/* casas adosadas de ladrillo */}
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 360} 500)`}>
        <rect x={0} y={0} width={360} height={900} fill={i % 2 ? "#8c3b2e" : "#9e4636"} stroke={INK} strokeWidth={7} />
        {Array.from({ length: 22 }).map((_, r) => <line key={r} x1={0} y1={r * 40} x2={360} y2={r * 40} stroke="#6e2a20" strokeWidth={3} opacity={0.5} />)}
        <path d="M -10 0 L 180 -160 L 370 0 Z" fill="#3a3346" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={60} y={120} width={100} height={150} fill={(i + Math.floor(f / 45)) % 3 === 0 ? "#2a3050" : "#ffd27a"} stroke={INK} strokeWidth={6} />
        <rect x={200} y={120} width={100} height={150} fill="#ffd27a" stroke={INK} strokeWidth={6} />
        <rect x={60} y={420} width={100} height={150} fill="#2a3050" stroke={INK} strokeWidth={6} />
        <rect x={210} y={600} width={100} height={300} fill={["#1f4f8c", "#2f6b3a", "#1d1d28"][i]} stroke={INK} strokeWidth={6} />
        <circle cx={260} cy={570} r={20} fill="#ffd27a" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {/* farola */}
    <g transform="translate(860 1400)">
      <circle cx={0} cy={-760} r={260} fill="url(#lampGlow)" />
      <rect x={-12} y={-740} width={24} height={740} fill="#222" stroke={INK} strokeWidth={4} />
      <path d="M -40 -780 L 40 -780 L 28 -730 L -28 -730 Z" fill="#ffe39a" stroke={INK} strokeWidth={5} />
      <polygon points="-30,-730 30,-730 160,0 -160,0" fill="#ffd88a" opacity={0.12} />
    </g>
    {/* cabina roja */}
    <g transform="translate(170 1400)">
      <rect x={-70} y={-330} width={140} height={330} rx={10} fill="#d32a2a" stroke={INK} strokeWidth={7} />
      <path d="M -76 -330 Q 0 -380 76 -330 Z" fill="#d32a2a" stroke={INK} strokeWidth={7} />
      <rect x={-50} y={-290} width={100} height={190} fill="#ffe7a0" opacity={0.85} stroke={INK} strokeWidth={5} />
      {[-17, 17].map((x) => <line key={x} x1={x} y1={-290} x2={x} y2={-100} stroke={INK} strokeWidth={4} />)}
    </g>
    <rect x={0} y={1400} width={1080} height={520} fill="#2a2d40" />
    {Array.from({ length: 5 }).map((_, i) => (
      <ellipse key={i} cx={150 + i * 200} cy={1560 + (i % 2) * 120} rx={90} ry={14} fill="#ffd88a" opacity={0.15 + 0.08 * Math.sin(f / 10 + i)} />
    ))}
    <Rain f={f} />
  </g>
);

/** Cocina por la noche (interior del Reino Unido). */
export const Kitchen: React.FC<{ f: number; glow?: number }> = ({ f, glow = 0 }) => (
  <g>
    <rect width={1080} height={1920} fill="#3d3a5c" />
    <pattern id="tiles" width="90" height="90" patternUnits="userSpaceOnUse">
      <rect width="90" height="90" fill="#d9d4c7" />
      <rect width="88" height="88" fill="#ece7da" />
    </pattern>
    <rect x={0} y={900} width={1080} height={380} fill="url(#tiles)" />
    <rect x={0} y={0} width={1080} height={900} fill="#5a5680" />
    {/* ventana con lluvia */}
    <rect x={120} y={220} width={420} height={520} fill="#1c2244" stroke={INK} strokeWidth={10} />
    <line x1={330} y1={220} x2={330} y2={740} stroke={INK} strokeWidth={8} />
    <g>
      <svg x={120} y={220} width={420} height={520} viewBox="0 0 1080 1920" preserveAspectRatio="none">
        <Rain f={f} n={50} opacity={0.6} />
      </svg>
    </g>
    {/* alacenas */}
    <rect x={620} y={160} width={420} height={360} fill="#c9a77a" stroke={INK} strokeWidth={8} />
    <line x1={830} y1={160} x2={830} y2={520} stroke={INK} strokeWidth={6} />
    {/* lámpara colgante */}
    <g transform="translate(540 0)">
      <line x1={0} y1={0} x2={0} y2={300} stroke="#222" strokeWidth={6} />
      <path d="M -90 380 L 90 380 L 50 300 L -50 300 Z" fill="#e0453a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <polygon points="-90,380 90,380 360,1500 -360,1500" fill="#ffe2a0" opacity={0.12 + 0.02 * Math.sin(f / 6)} style={{ mixBlendMode: "screen" }} />
    </g>
    <rect x={0} y={1280} width={1080} height={640} fill="#4b3a2e" />
    {/* resplandor del teléfono en la cara */}
    {glow > 0 ? <circle cx={540} cy={1000} r={500} fill="#9fd8ff" opacity={0.12 * glow} style={{ mixBlendMode: "screen" }} /> : null}
  </g>
);

/** Escenario abstracto para el debate final. */
export const Stage: React.FC<{ f: number; hue?: string }> = ({ f, hue = "#2a2350" }) => (
  <g>
    <defs>
      <radialGradient id="stageSpot" cx="0.5" cy="0.42" r="0.7">
        <stop offset="0" stopColor="#6a5bc2" />
        <stop offset="0.6" stopColor={hue} />
        <stop offset="1" stopColor="#120f24" />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#stageSpot)" />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={-200} y={-30} width={1480} height={30} fill="#fff" opacity={0.025}
        transform={`rotate(${i * 13 + f * 0.15} 540 820)`} />
    ))}
    <ellipse cx={540} cy={1520} rx={620} ry={140} fill="#000" opacity={0.3} />
    <LightRays x={540} y={-50} f={f} angle={0} spread={18} n={3} len={1700} opacity={0.18} color="#cbbcff" />
    <Dust f={f} n={30} color="#d8ccff" />
  </g>
);
