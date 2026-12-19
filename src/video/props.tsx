import React from "react";
import { INK, SW, wob, C } from "./lib";

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * k)));
  return `rgb(${r},${g},${b})`;
};

/** Fachada colonial habanera (original). faded = deterioro; lit = ventanas encendidas (noche). */
export const Building: React.FC<{
  x: number;
  base: number;
  w: number;
  h: number;
  color: string;
  faded?: boolean;
  night?: boolean;
  lit?: number[]; // índices de ventanas encendidas
  floors?: number;
  cols?: number;
  laundry?: boolean;
  f?: number;
  id: string;
}> = ({ x, base, w, h, color, faded, night, lit = [], floors = 3, cols = 3, laundry, f = 0, id }) => {
  const top = base - h;
  const fk = faded ? 0.78 : 1;
  const body = shade(color, fk);
  const tone = (k: number) => shade(color, k * fk);
  const fh = (h - 40) / (floors + 0.2);
  const cw = w / cols;
  const winFill = (i: number) => (night ? (lit.includes(i) ? "#ffd27a" : "#141a34") : "#3d5a80");
  let wi = 0;
  return (
    <g>
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={body} />
          <stop offset="0.75" stopColor={body} />
          <stop offset="1" stopColor={tone(0.82)} />
        </linearGradient>
      </defs>
      <rect x={x} y={top} width={w} height={h} fill={`url(#bg${id})`} stroke={INK} strokeWidth={SW} />
      {/* cornisa */}
      <rect x={x - 14} y={top - 6} width={w + 28} height={30} fill={tone(1.12)} stroke={INK} strokeWidth={SW} />
      <rect x={x - 6} y={top + 24} width={w + 12} height={12} fill={tone(0.85)} stroke={INK} strokeWidth={5} />
      {Array.from({ length: floors }).map((_, fl) => {
        const fy = top + 50 + fl * fh;
        const isGround = fl === floors - 1;
        return (
          <g key={fl}>
            {Array.from({ length: cols }).map((__, c) => {
              const cx = x + c * cw + cw / 2;
              const ww = cw * 0.46;
              const wh = fh * 0.62;
              const idx = wi++;
              if (isGround) {
                // arcada de soportales
                return (
                  <g key={c}>
                    <path
                      d={`M${cx - cw * 0.38},${base} L${cx - cw * 0.38},${fy + fh * 0.4} Q${cx},${fy - fh * 0.05} ${cx + cw * 0.38},${fy + fh * 0.4} L${cx + cw * 0.38},${base} Z`}
                      fill={night ? (lit.includes(idx) ? "#ffcf75" : "#0d1128") : tone(0.55)}
                      stroke={INK}
                      strokeWidth={SW}
                    />
                  </g>
                );
              }
              return (
                <g key={c}>
                  <rect x={cx - ww / 2} y={fy} width={ww} height={wh} rx={ww / 2} ry={ww / 2.4} fill={winFill(idx)} stroke={INK} strokeWidth={SW} />
                  {night && lit.includes(idx) && <rect x={cx - ww / 2} y={fy} width={ww} height={wh} rx={ww / 2} fill="#ffdf8a" opacity={0.5} filter="url(#glow)" />}
                  {/* persianas */}
                  {!night && (
                    <g>
                      <rect x={cx - ww / 2 - ww * 0.42} y={fy + 8} width={ww * 0.4} height={wh - 8} fill={faded ? "#7e9a8c" : "#2fa36b"} stroke={INK} strokeWidth={5} />
                      <rect x={cx + ww / 2 + ww * 0.02} y={fy + 8} width={ww * 0.4} height={wh - 8} fill={faded ? "#7e9a8c" : "#2fa36b"} stroke={INK} strokeWidth={5} />
                    </g>
                  )}
                  {/* balcón */}
                  <rect x={cx - ww * 0.75} y={fy + wh - 4} width={ww * 1.5} height={12} fill={tone(0.8)} stroke={INK} strokeWidth={5} />
                  <g stroke={INK} strokeWidth={4}>
                    {Array.from({ length: 6 }).map((___, k) => (
                      <line key={k} x1={cx - ww * 0.7 + (k * ww * 1.4) / 5} y1={fy + wh - 4} x2={cx - ww * 0.7 + (k * ww * 1.4) / 5} y2={fy + wh - 40} />
                    ))}
                    <line x1={cx - ww * 0.75} y1={fy + wh - 40} x2={cx + ww * 0.75} y2={fy + wh - 40} strokeWidth={5} />
                  </g>
                </g>
              );
            })}
          </g>
        );
      })}
      {faded && (
        <g>
          {/* desconchados y grietas */}
          <path d={`M${x + w * 0.1},${top + h * 0.18} q30,-10 50,8 q20,22 -10,34 q-40,6 -40,-42 Z`} fill="#d9cbb2" stroke={INK} strokeWidth={4} opacity={0.9} />
          <path d={`M${x + w * 0.7},${top + h * 0.5} q40,-6 52,20 q4,30 -30,26 q-30,-10 -22,-46 Z`} fill="#d9cbb2" stroke={INK} strokeWidth={4} opacity={0.9} />
          <path d={`M${x + w * 0.55},${top + 40} l-12,40 l16,30 l-20,50 l10,30`} fill="none" stroke={INK} strokeWidth={4} />
          <path d={`M${x + w * 0.2},${base - h * 0.35} l14,30 l-8,26 l18,34`} fill="none" stroke={INK} strokeWidth={4} />
          {/* manchas de humedad */}
          <rect x={x} y={top + 36} width={w} height={60} fill="#3a2f2a" opacity={0.12} />
          <ellipse cx={x + w * 0.35} cy={base - 40} rx={w * 0.3} ry={50} fill="#3a2f2a" opacity={0.15} />
        </g>
      )}
      {laundry && (
        <g>
          <path d={`M${x + 20},${top + 120} Q${x + w / 2},${top + 170} ${x + w - 20},${top + 120}`} fill="none" stroke={INK} strokeWidth={3} />
          {[0.22, 0.42, 0.62, 0.8].map((t, i) => {
            const lx = x + 20 + (w - 40) * t;
            const ly = top + 120 + Math.sin(Math.PI * t) * 46;
            const sw = wob(f, 50 + i * 7, 5, i);
            const cols = ["#f7f1e3", "#f2a65a", "#6fb3d2", "#e86a92"];
            return (
              <path
                key={i}
                d={`M${lx - 24},${ly} L${lx + 24},${ly} L${lx + 20 + sw},${ly + 62} L${lx - 20 + sw},${ly + 62} Z`}
                fill={cols[i]}
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

/** Auto clásico estilo años 50 (diseño original) */
export const Car: React.FC<{ x: number; y: number; scale?: number; color?: string; f: number }> = ({ x, y, scale = 1, color = "#e8443a", f }) => {
  const bounce = Math.abs(Math.sin(f * 0.5)) * 3;
  const rot = f * 14;
  const wheel = (cx: number) => (
    <g transform={`translate(${cx},0)`}>
      <circle r={46} fill="#1c1c24" stroke={INK} strokeWidth={SW} />
      <circle r={26} fill="#d9dde4" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${rot})`} stroke={INK} strokeWidth={4}>
        <line x1={-22} y1={0} x2={22} y2={0} />
        <line x1={0} y1={-22} x2={0} y2={22} />
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <ellipse cx={0} cy={8} rx={250} ry={22} fill="#1d1030" opacity={0.3} filter="url(#blur6)" />
      <g transform={`translate(0,${-bounce})`}>
        <path
          d="M-250,-40 Q-262,-90 -200,-100 L-120,-108 Q-80,-185 10,-188 Q100,-188 140,-112 L220,-100 Q268,-92 258,-40 Z"
          fill={color}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <path d="M-95,-112 Q-62,-168 8,-170 L8,-112 Z" fill="#bfe6ff" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M28,-112 L28,-170 Q92,-168 118,-112 Z" fill="#bfe6ff" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M-80,-160 l30,40" stroke="#fff" strokeWidth={6} opacity={0.7} />
        <rect x={-262} y={-58} width={530} height={22} rx={11} fill="#eef1f5" stroke={INK} strokeWidth={SW} />
        <path d="M-245,-80 L250,-80" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
        <circle cx={250} cy={-75} r={12} fill="#fff6b0" stroke={INK} strokeWidth={4} />
        <rect x={-260} y={-82} width={16} height={18} fill="#ff4d4d" stroke={INK} strokeWidth={4} />
        <path d="M-30,-104 L-30,-48 M60,-104 L60,-48" stroke={INK} strokeWidth={4} opacity={0.5} />
        {wheel(-150)}
        {wheel(160)}
      </g>
    </g>
  );
};

export const Palm: React.FC<{ x: number; y: number; scale?: number; f: number; dark?: boolean }> = ({ x, y, scale = 1, f, dark }) => {
  const sway = wob(f, 90, 4);
  const leaf = dark ? "#1f3b3a" : "#2fae5f";
  const leaf2 = dark ? "#172d2c" : "#21884a";
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <path d={`M-14,0 Q-30,-200 ${10 + sway},-420 L${34 + sway},-418 Q0,-200 18,0 Z`} fill={dark ? "#3a2d2a" : "#a0703f"} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {[-60, -110, -170, -230, -290, -350].map((yy, i) => (
        <path key={i} d={`M${-18 + i * 2},${yy} q22,-6 40,0`} stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
      ))}
      <g transform={`translate(${22 + sway},-420) rotate(${sway})`}>
        {[-160, -120, -75, -35, 10, 50].map((a, i) => (
          <path
            key={i}
            transform={`rotate(${a + wob(f, 60 + i * 9, 5, i)})`}
            d="M0,0 Q90,-60 210,10 Q150,-10 120,20 Q90,-10 60,20 Q40,0 0,0 Z"
            fill={i % 2 ? leaf : leaf2}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        ))}
        <circle cx={-6} cy={14} r={16} fill="#6b4a2a" stroke={INK} strokeWidth={5} />
        <circle cx={16} cy={18} r={16} fill="#6b4a2a" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number; color?: string }> = ({ x, y, s = 1, o = 1, color = "#fff" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M-120,30 Q-140,-20 -80,-30 Q-70,-80 -10,-75 Q30,-110 80,-70 Q140,-70 130,-10 Q170,20 120,40 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-100,28 Q0,40 110,30" fill="none" stroke="#c6dff0" strokeWidth={10} opacity={0.7} />
  </g>
);

export const Bird: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const flap = Math.sin(f * 0.5) * 14;
  return (
    <path
      transform={`translate(${x},${y}) scale(${s})`}
      d={`M-26,${-flap} Q-12,-4 0,4 Q12,-4 26,${-flap}`}
      fill="none"
      stroke={INK}
      strokeWidth={5}
      strokeLinecap="round"
    />
  );
};

/** Billete de pesos (diseño genérico, no reproduce billetes reales) */
export const Bill: React.FC<{ x: number; y: number; r?: number; s?: number; color?: string; label?: string }> = ({ x, y, r = 0, s = 1, color = "#8fc79a", label = "100" }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-120} y={-58} width={240} height={116} rx={10} fill={color} stroke={INK} strokeWidth={SW} />
    <rect x={-100} y={-40} width={200} height={80} rx={6} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
    <circle cx={0} cy={0} r={28} fill="#e6f5e0" stroke={INK} strokeWidth={4} />
    <text x={0} y={10} textAnchor="middle" fontFamily="Baloo 2" fontWeight={800} fontSize={28} fill={INK}>$</text>
    <text x={-72} y={-12} textAnchor="middle" fontFamily="Baloo 2" fontWeight={800} fontSize={26} fill={INK}>{label}</text>
    <text x={72} y={34} textAnchor="middle" fontFamily="Baloo 2" fontWeight={800} fontSize={26} fill={INK}>{label}</text>
  </g>
);

export const Coin: React.FC<{ x: number; y: number; s?: number; spin?: number }> = ({ x, y, s = 1, spin = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s * spin},${s})`}>
    <circle r={40} fill={C.gold} stroke={INK} strokeWidth={SW} />
    <circle r={28} fill="none" stroke="#c9962b" strokeWidth={5} />
    <text y={13} textAnchor="middle" fontFamily="Baloo 2" fontWeight={800} fontSize={38} fill="#8a5a12">$</text>
  </g>
);

export const Bolt: React.FC<{ x: number; y: number; s?: number; on: number }> = ({ x, y, s = 1, on }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {on > 0 && <circle r={46} fill="#ffe066" opacity={0.45 * on} filter="url(#glow)" />}
    <path
      d="M10,-50 L-28,6 L-2,6 L-12,50 L28,-8 L2,-8 Z"
      fill={on > 0.5 ? "#ffd93b" : "#3a3f58"}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
  </g>
);

/** Silueta estilizada de Cuba (aprox.) en caja ~1000x400 */
export const CUBA_PATH =
  "M0,190 Q40,160 95,150 Q150,135 190,112 Q215,100 250,108 Q330,128 400,150 Q470,168 540,175 Q610,182 680,198 Q760,215 830,250 Q900,282 960,300 Q1000,312 1004,334 Q990,362 940,362 Q880,356 820,346 Q760,340 720,336 Q690,318 660,300 Q630,270 600,262 Q560,250 520,246 Q470,240 430,238 Q395,236 360,240 Q330,250 300,236 Q270,222 240,220 Q200,214 160,206 Q110,206 70,210 Q30,214 0,190 Z";

export const CubaMap: React.FC<{ x: number; y: number; s?: number; fill?: string; children?: React.ReactNode }> = ({ x, y, s = 1, fill = "#3c6b4a", children }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d={CUBA_PATH} fill={fill} stroke={INK} strokeWidth={6 / s} strokeLinejoin="round" />
    <ellipse cx={262} cy={282} rx={30} ry={20} fill={fill} stroke={INK} strokeWidth={6 / s} />
    {children}
  </g>
);

export const Candle: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const fl = 1 + wob(f, 7, 0.08) + wob(f, 13, 0.05);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-70} r={120 * fl} fill="#ffb347" opacity={0.22} filter="url(#softblur)" />
      <rect x={-14} y={-50} width={28} height={60} rx={4} fill="#f4ecd8" stroke={INK} strokeWidth={5} />
      <path d={`M0,-52 Q${-12 * fl},-70 0,${-52 - 34 * fl} Q${12 * fl},-70 0,-52 Z`} fill="#ffcf4a" stroke={INK} strokeWidth={4} />
      <path d={`M0,-56 Q-5,-66 0,${-56 - 16 * fl} Q5,-66 0,-56 Z`} fill="#fff6cf" />
    </g>
  );
};

export const Fridge: React.FC<{ x: number; y: number; open: number; f: number }> = ({ x, y, open, f }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-150} y={-560} width={300} height={560} rx={26} fill="#dfe6ea" stroke={INK} strokeWidth={SW} />
    {/* interior oscuro: no hay luz */}
    <rect x={-130} y={-540} width={260} height={520} rx={14} fill="#2a2f3a" stroke={INK} strokeWidth={5} />
    <line x1={-130} y1={-380} x2={130} y2={-380} stroke={INK} strokeWidth={5} />
    <line x1={-130} y1={-220} x2={130} y2={-220} stroke={INK} strokeWidth={5} />
    {/* comida que se echa a perder */}
    <g>
      <ellipse cx={-50} cy={-410} rx={50} ry={26} fill="#8aa05a" stroke={INK} strokeWidth={5} />
      <circle cx={60} cy={-410} r={28} fill="#9b8a4a" stroke={INK} strokeWidth={5} />
      <rect x={-80} y={-300} width={70} height={78} rx={8} fill="#b9c7a0" stroke={INK} strokeWidth={5} />
      <circle cx={-56} cy={-416} r={8} fill="#4f6b2a" />
      <circle cx={-34} cy={-404} r={6} fill="#4f6b2a" />
      {[-60, 0, 60].map((sx, i) => (
        <path
          key={i}
          d={`M${sx},${-440 - ((f * 1.5 + i * 20) % 60)} q12,-14 0,-28 q-12,-14 0,-28`}
          fill="none"
          stroke="#9fd36a"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={open * (1 - ((f * 1.5 + i * 20) % 60) / 60)}
        />
      ))}
    </g>
    {/* puerta: se abre girando */}
    <g transform={`translate(150,-560) scale(${Math.cos(open * 1.35)},1)`}>
      <rect x={-300} y={0} width={300} height={560} rx={26} fill="#eef3f6" stroke={INK} strokeWidth={SW} />
      <rect x={-40} y={140} width={18} height={140} rx={9} fill="#9aa7b0" stroke={INK} strokeWidth={4} />
      <path d="M-270,30 l40,80" stroke="#fff" strokeWidth={10} opacity={0.7} strokeLinecap="round" />
    </g>
  </g>
);

export const Stove: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x},${y})`}>
    {/* fogón de carbón */}
    {[0, 1, 2].map((i) => {
      const t = ((f * 1.2 + i * 33) % 100) / 100;
      return (
        <circle key={i} cx={wob(f + i * 20, 40, 30)} cy={-180 - t * 380} r={40 + t * 70} fill="#8d8a94" opacity={0.35 * (1 - t)} filter="url(#blur6)" />
      );
    })}
    <ellipse cx={0} cy={-150} rx={150} ry={40} fill="#4b4b52" stroke={INK} strokeWidth={SW} />
    <path d="M-150,-150 L-110,0 L110,0 L150,-150" fill="#5d5d66" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[-70, -20, 30, 75].map((cx, i) => (
      <circle key={i} cx={cx} cy={-158} r={22} fill={i % 2 ? "#ff6a2b" : "#ff9a3c"} stroke={INK} strokeWidth={4} opacity={0.75 + 0.25 * Math.sin(f * 0.3 + i)} />
    ))}
    <ellipse cx={0} cy={-150} rx={150} ry={40} fill="#ff7b2e" opacity={0.25} filter="url(#glow)" />
    {/* olla */}
    <path d="M-100,-200 L100,-200 L88,-310 L-88,-310 Z" fill="#7b8794" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={-110} y={-325} width={220} height={22} rx={10} fill="#95a2ae" stroke={INK} strokeWidth={5} />
  </g>
);

export const Suitcase: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#d9772b" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-24,-110 L-24,-130 L24,-130 L24,-110" fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-112} width={120} height={112} rx={14} fill={color} stroke={INK} strokeWidth={SW} />
    <line x1={-30} y1={-112} x2={-30} y2={0} stroke={INK} strokeWidth={4} />
    <line x1={30} y1={-112} x2={30} y2={0} stroke={INK} strokeWidth={4} />
  </g>
);

export const PersonIcon: React.FC<{ x: number; y: number; s?: number; color: string; o?: number }> = ({ x, y, s = 1, color, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-62} r={20} fill={color} stroke={INK} strokeWidth={5} />
    <path d="M-30,0 Q-32,-38 0,-38 Q32,-38 30,0 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

export const Plane: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M-90,0 Q-80,-16 60,-14 Q100,-12 100,0 Q100,12 60,14 Q-80,16 -90,0 Z" fill="#f4f6fb" stroke={INK} strokeWidth={6} />
    <path d="M0,-10 L-30,-70 L-10,-70 L30,-10 Z M0,10 L-30,60 L-10,60 L30,10 Z" fill="#cfd8e6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-80,-4 L-100,-40 L-86,-40 L-60,-6 Z" fill="#cfd8e6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

export const Phone: React.FC<{ x: number; y: number; s?: number; r?: number; children?: React.ReactNode }> = ({ x, y, s = 1, r = 0, children }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#22222e" stroke={INK} strokeWidth={6} />
    <rect x={-50} y={-96} width={100} height={192} rx={10} fill="#9fd8ff" />
    {children}
  </g>
);

export const Mattress: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M-260,0 L-230,-60 L260,-60 L280,0 Z" fill="#d8d2e6" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={-262} y={-4} width={544} height={34} rx={10} fill="#b9b1cc" stroke={INK} strokeWidth={SW} />
    {[-160, -40, 80, 200].map((sx) => (
      <circle key={sx} cx={sx} cy={-30} r={5} fill={INK} opacity={0.4} />
    ))}
  </g>
);

export const Stars: React.FC<{ f: number; n?: number; h?: number }> = ({ f, n = 60, h = 900 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const sx = (i * 397) % 1080;
      const sy = (i * 211) % h;
      const tw = 0.5 + 0.5 * Math.sin(f * 0.12 + i * 1.7);
      return <circle key={i} cx={sx} cy={sy} r={i % 7 === 0 ? 4 : 2.4} fill="#fff8e1" opacity={0.35 + 0.6 * tw} />;
    })}
  </g>
);
