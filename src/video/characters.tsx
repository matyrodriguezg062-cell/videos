import React from "react";
import { useCurrentFrame } from "remotion";
import { C, OUT } from "./lib";

export type Expr = "happy" | "shock" | "worried" | "smug" | "neutral" | "sad";

const S = { stroke: C.ink, strokeWidth: OUT, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const useBlink = (offset = 0) => {
  const f = useCurrentFrame() + offset;
  const c = f % 97;
  return c < 2 || (c > 3 && c < 5) ? 0.12 : 1;
};

const Mouth: React.FC<{ expr: Expr; y: number; talk?: number; w?: number }> = ({ expr, y, talk = 0, w = 1 }) => {
  switch (expr) {
    case "shock":
      return (
        <g>
          <ellipse cx={0} cy={y + 12} rx={24 * w} ry={30 + talk * 4} fill="#6b1020" {...S} />
          <ellipse cx={0} cy={y + 30} rx={14 * w} ry={8} fill="#ff7a8a" />
        </g>
      );
    case "worried":
      return <path d={`M${-30 * w} ${y + 10} q ${15 * w} -14 ${30 * w} 0 q ${15 * w} 14 ${30 * w} 0`} fill="none" {...S} />;
    case "sad":
      return <path d={`M${-30 * w} ${y + 18} q ${30 * w} -26 ${60 * w} 0`} fill="none" {...S} />;
    case "smug":
      return <path d={`M${-28 * w} ${y + 4} q ${30 * w} 16 ${56 * w} -10`} fill="none" {...S} />;
    case "neutral":
      return <path d={`M${-22 * w} ${y + 6} h ${44 * w}`} fill="none" {...S} />;
    default:
      return (
        <path
          d={`M${-36 * w} ${y - 2} q ${36 * w} ${40 + talk * 6} ${72 * w} 0 z`}
          fill="#7a1a2a"
          {...S}
        />
      );
  }
};

const browTilt: Record<Expr, number> = { happy: 0, shock: -14, worried: 16, smug: -6, neutral: 0, sad: 18 };

/** Arm: grupo que rota desde el hombro. Ángulo 0 = colgando. */
const Arm: React.FC<{ x: number; y: number; angle: number; len: number; w: number; fill: string; hand: string; children?: React.ReactNode }> = ({
  x,
  y,
  angle,
  len,
  w,
  fill,
  hand,
  children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x={-w / 2} y={-10} width={w} height={len} rx={w / 2} fill={fill} {...S} />
    <g transform={`translate(0 ${len + 6})`}>
      {children}
      <circle r={w * 0.62} fill={hand} {...S} />
    </g>
  </g>
);

// =====================================================================
//  DON FORTUNATO — el millonario (personaje original)
// =====================================================================
export const Fortunato: React.FC<{
  x: number;
  y: number;
  s?: number;
  expr?: Expr;
  armL?: number;
  armR?: number;
  flip?: boolean;
  sunglasses?: boolean;
  look?: number; // -1..1 dirección de la mirada
  handR?: React.ReactNode;
  handL?: React.ReactNode;
  walk?: boolean;
  seed?: number;
}> = ({ x, y, s = 1, expr = "happy", armL = 18, armR = -18, flip, sunglasses, look = 0, handR, handL, walk, seed = 0 }) => {
  const f = useCurrentFrame() + seed;
  const blink = useBlink(seed);
  const breathe = 1 + Math.sin(f / 11) * 0.012;
  const bob = walk ? -Math.abs(Math.sin(f / 4)) * 14 : Math.sin(f / 13) * 3;
  const legA = walk ? Math.sin(f / 4) * 22 : 0;
  const tilt = Math.sin(f / 23) * 2.5;
  const br = browTilt[expr];
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={0} rx={150} ry={22} fill="url(#gShadow)" />
      {/* piernas */}
      <g transform={`translate(-45 -100) rotate(${legA})`}>
        <rect x={-18} y={0} width={36} height={88} rx={14} fill={C.navy} {...S} />
        <ellipse cx={4} cy={88} rx={38} ry={18} fill="#2a2030" {...S} />
      </g>
      <g transform={`translate(45 -100) rotate(${-legA})`}>
        <rect x={-18} y={0} width={36} height={88} rx={14} fill={C.navy} {...S} />
        <ellipse cx={4} cy={88} rx={38} ry={18} fill="#2a2030" {...S} />
      </g>
      <g transform={`translate(0 ${bob}) scale(1 ${breathe})`} style={{ transformOrigin: "0px -100px" }}>
        {/* brazo trasero */}
        <Arm x={-128} y={-300} angle={armL} len={150} w={48} fill={C.purple} hand="url(#gSkin)">
          {handL}
        </Arm>
        {/* cuerpo */}
        <ellipse cx={0} cy={-235} rx={152} ry={160} fill="url(#gPurple)" {...S} />
        <path d="M-52 -378 L0 -250 L52 -378 Z" fill="#fff" {...S} />
        <path d="M0 -360 l-30 -16 v34 z M0 -360 l30 -16 v34 z" fill={C.gold} {...S} />
        <circle cx={0} cy={-360} r={9} fill={C.goldDark} {...S} />
        <circle cx={0} cy={-215} r={8} fill={C.gold} {...S} />
        <circle cx={0} cy={-165} r={8} fill={C.gold} {...S} />
        {/* cadena de reloj */}
        <path d="M10 -190 q 50 30 95 -5" fill="none" stroke={C.gold} strokeWidth={6} />
        <ellipse cx={-60} cy={-170} rx={60} ry={70} fill="#fff" opacity={0.08} />
        {/* cabeza */}
        <g transform={`rotate(${tilt} 0 -380)`}>
          <circle cx={-102} cy={-448} r={24} fill="url(#gSkin)" {...S} />
          <circle cx={102} cy={-448} r={24} fill="url(#gSkin)" {...S} />
          <circle cx={0} cy={-448} r={108} fill="url(#gSkin)" {...S} />
          {/* pelo canoso a los lados */}
          <path d="M-104 -470 q -20 -40 14 -66 q 0 30 26 34 q -24 10 -40 32 z" fill="#d9dbe6" {...S} />
          <path d="M104 -470 q 20 -40 -14 -66 q 0 30 -26 34 q 24 10 40 32 z" fill="#d9dbe6" {...S} />
          <ellipse cx={-36} cy={-520} rx={30} ry={14} fill="#fff" opacity={0.6} transform="rotate(-20 -36 -520)" />
          {/* mejillas */}
          <circle cx={-66} cy={-410} r={18} fill="#ff8f8f" opacity={0.45} />
          <circle cx={66} cy={-410} r={18} fill="#ff8f8f" opacity={0.45} />
          {/* ojos */}
          {sunglasses ? (
            <g>
              <path d="M-80 -472 h 70 q 0 46 -36 46 q -34 0 -34 -46 z" fill="#18122a" {...S} />
              <path d="M10 -472 h 70 q 0 46 -36 46 q -34 0 -34 -46 z" fill="#18122a" {...S} />
              <path d="M-10 -466 h 20" {...S} />
              <path d="M-64 -462 l 18 0" stroke="#fff" strokeWidth={5} opacity={0.7} />
            </g>
          ) : (
            <g>
              {[-40, 40].map((ex) => (
                <g key={ex}>
                  <circle cx={ex} cy={-455} r={30} fill="#fff" {...S} stroke={C.goldDark} />
                  <g transform={`translate(${ex + look * 8} -455) scale(1 ${expr === "shock" ? 1.25 * blink : blink})`}>
                    <circle r={expr === "shock" ? 8 : 11} fill={C.ink} />
                    <circle cx={4} cy={-4} r={3.5} fill="#fff" />
                  </g>
                </g>
              ))}
              <path d="M-10 -458 h 20" stroke={C.goldDark} strokeWidth={6} />
            </g>
          )}
          {/* cejas */}
          <path d={`M-70 -500 l 50 0`} {...S} strokeWidth={11} transform={`rotate(${br} -45 -500)`} />
          <path d={`M20 -500 l 50 0`} {...S} strokeWidth={11} transform={`rotate(${-br} 45 -500)`} />
          {/* nariz y bigote */}
          <ellipse cx={0} cy={-418} rx={20} ry={16} fill={C.skinDark} {...S} />
          <path
            d="M0 -402 q -30 -10 -52 4 q -22 14 -34 -6 q 4 30 36 28 q 30 -2 50 -16 q 20 14 50 16 q 32 2 36 -28 q -12 20 -34 6 q -22 -14 -52 -4 z"
            fill="#d9dbe6"
            {...S}
          />
          <g transform="translate(0 -12)">
            <Mouth expr={expr} y={-358} />
          </g>
        </g>
        {/* brazo delantero */}
        <Arm x={128} y={-300} angle={armR} len={150} w={48} fill={C.purple} hand="url(#gSkin)">
          {handR}
        </Arm>
      </g>
    </g>
  );
};

// =====================================================================
//  FISCO — el recaudador (personaje original)
// =====================================================================
export const Fisco: React.FC<{
  x: number;
  y: number;
  s?: number;
  expr?: Expr;
  armL?: number;
  armR?: number;
  flip?: boolean;
  look?: number;
  handR?: React.ReactNode;
  handL?: React.ReactNode;
  scarf?: boolean;
  vest?: string;
  seed?: number;
}> = ({ x, y, s = 1, expr = "neutral", armL = 12, armR = -12, flip, look = 0, handR, handL, scarf, vest = "url(#gGreen)", seed = 40 }) => {
  const f = useCurrentFrame() + seed;
  const blink = useBlink(seed);
  const bob = Math.sin(f / 14) * 3;
  const tilt = Math.sin(f / 27) * 3;
  const br = browTilt[expr];
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={0} rx={110} ry={18} fill="url(#gShadow)" />
      {/* piernas */}
      <rect x={-40} y={-215} width={30} height={200} rx={12} fill="#6a4a3a" {...S} />
      <rect x={10} y={-215} width={30} height={200} rx={12} fill="#6a4a3a" {...S} />
      <ellipse cx={-30} cy={-14} rx={34} ry={15} fill="#2a2030" {...S} />
      <ellipse cx={30} cy={-14} rx={34} ry={15} fill="#2a2030" {...S} />
      <g transform={`translate(0 ${bob})`}>
        <Arm x={-74} y={-410} angle={armL} len={190} w={36} fill="#f3f1ea" hand="url(#gSkin2)">
          {handL}
        </Arm>
        {/* torso */}
        <rect x={-82} y={-440} width={164} height={250} rx={40} fill="#f3f1ea" {...S} />
        <path d="M-82 -400 q 0 -40 40 -40 l 30 0 l -10 230 l -60 0 q 0 0 0 -190 z" fill={vest} {...S} />
        <path d="M82 -400 q 0 -40 -40 -40 l -30 0 l 10 230 l 60 0 q 0 0 0 -190 z" fill={vest} {...S} />
        <path d="M0 -436 l -12 18 l 12 150 l 12 -150 z" fill={C.red} {...S} />
        {[-330, -290, -250].map((yy) => (
          <circle key={yy} cx={-30} cy={yy} r={6} fill={C.gold} {...S} strokeWidth={3} />
        ))}
        {scarf && <path d="M-60 -448 q 60 30 120 0 l 0 28 q -60 30 -120 0 z M30 -430 l 16 90 l 26 -6 l -10 -84 z" fill={C.red} {...S} />}
        {/* cuello y cabeza */}
        <rect x={-20} y={-470} width={40} height={40} fill="url(#gSkin2)" {...S} />
        <g transform={`rotate(${tilt} 0 -470)`}>
          <ellipse cx={-70} cy={-552} rx={16} ry={22} fill="url(#gSkin2)" {...S} />
          <ellipse cx={70} cy={-552} rx={16} ry={22} fill="url(#gSkin2)" {...S} />
          <ellipse cx={0} cy={-555} rx={74} ry={92} fill="url(#gSkin2)" {...S} />
          {/* pelo */}
          <path d="M-74 -580 q -4 -70 74 -72 q 78 2 74 72 q -30 -36 -74 -36 q -44 0 -74 36 z" fill="#1f1a2a" {...S} />
          {/* visera de contador */}
          <path d="M-80 -600 q 80 -28 160 0 l 0 16 q -80 -28 -160 0 z" fill={C.greenDark} {...S} />
          <path d="M-84 -588 q 84 -20 168 0 q 20 30 -10 40 q -74 -26 -148 0 q -30 -10 -10 -40 z" fill="#3fe0a0" opacity={0.75} {...S} />
          {/* lápiz en la oreja */}
          <g transform="translate(74 -560) rotate(-30)">
            <rect x={-6} y={-46} width={12} height={70} fill={C.gold} {...S} strokeWidth={4} />
            <path d="M-6 24 l 6 14 l 6 -14 z" fill="#f4d2a6" {...S} strokeWidth={4} />
          </g>
          {/* ojos */}
          {[-28, 28].map((ex) => (
            <g key={ex}>
              <ellipse cx={ex} cy={-560} rx={17} ry={22} fill="#fff" {...S} strokeWidth={5} />
              <g transform={`translate(${ex + look * 6} -558) scale(1 ${blink})`}>
                <circle r={expr === "shock" ? 6 : 9} fill={C.ink} />
                <circle cx={3} cy={-3} r={3} fill="#fff" />
              </g>
            </g>
          ))}
          <path d="M-48 -594 l 36 0" {...S} strokeWidth={9} transform={`rotate(${br} -30 -594)`} />
          <path d="M12 -594 l 36 0" {...S} strokeWidth={9} transform={`rotate(${-br} 30 -594)`} />
          {/* nariz larga */}
          <path d="M0 -548 q 22 20 6 36 q -10 6 -18 -2" fill={C.skin2Dark} {...S} strokeWidth={5} />
          <path d="M-30 -500 q 30 -12 60 0" fill="none" {...S} strokeWidth={6} />
          <Mouth expr={expr} y={-492} w={0.7} />
        </g>
        <Arm x={74} y={-410} angle={armR} len={190} w={36} fill="#f3f1ea" hand="url(#gSkin2)">
          {handR}
        </Arm>
      </g>
    </g>
  );
};

// =====================================================================
//  PROPS
// =====================================================================
export const Coin: React.FC<{ x: number; y: number; r?: number; spin?: number; sym?: string }> = ({ x, y, r = 40, spin = 0, sym = "€" }) => {
  const sx = Math.max(0.15, Math.abs(Math.cos(spin)));
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
      <circle r={r} fill="url(#gGold)" stroke={C.ink} strokeWidth={OUT * 0.8} />
      <circle r={r * 0.72} fill="none" stroke={C.goldDark} strokeWidth={r * 0.09} />
      {sx > 0.5 && (
        <text y={r * 0.34} fontSize={r} fontFamily="Fredoka" fontWeight={700} textAnchor="middle" fill={C.goldDark}>
          {sym}
        </text>
      )}
    </g>
  );
};

export const CoinPile: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const coins = [];
  let k = 0;
  for (let row = 0; row < 7; row++) {
    const ry = y - row * (h / 7);
    const rw = w * (1 - row / 8);
    for (let i = -3; i <= 3; i++) {
      k++;
      const cx = x + (i / 3.5) * rw + ((k * 37) % 23) - 11;
      coins.push(
        <ellipse key={k} cx={cx} cy={ry + ((k * 13) % 17)} rx={44} ry={20} fill="url(#gGold)" stroke={C.ink} strokeWidth={5} />,
      );
    }
  }
  return <g>{coins}</g>;
};

export const Suitcase: React.FC<{ x: number; y: number; s?: number; walk?: boolean; seed?: number; legs?: number; color?: string }> = ({
  x,
  y,
  s = 1,
  walk = true,
  seed = 0,
  legs = 1,
  color = "url(#gLeather)",
}) => {
  const f = useCurrentFrame() + seed;
  const a = walk ? Math.sin(f / 3.2) * 28 : 0;
  const bob = walk ? -Math.abs(Math.sin(f / 3.2)) * 10 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy={0} rx={70} ry={12} fill="url(#gShadow)" />
      {legs > 0 && (
        <g opacity={legs}>
          <path d={`M-28 -60 l ${Math.sin((a * Math.PI) / 180) * 50} 58`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          <path d={`M28 -60 l ${-Math.sin((a * Math.PI) / 180) * 50} 58`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          <ellipse cx={-28 + Math.sin((a * Math.PI) / 180) * 50 + 8} cy={-2} rx={16} ry={8} fill={C.ink} />
          <ellipse cx={28 - Math.sin((a * Math.PI) / 180) * 50 + 8} cy={-2} rx={16} ry={8} fill={C.ink} />
        </g>
      )}
      <g transform={`translate(0 ${bob - 60 * legs})`}>
        <path d="M-26 -118 v -26 q 0 -14 14 -14 h 24 q 14 0 14 14 v 26" fill="none" stroke={C.ink} strokeWidth={10} />
        <rect x={-80} y={-120} width={160} height={118} rx={18} fill={color} stroke={C.ink} strokeWidth={OUT} />
        <rect x={-80} y={-70} width={160} height={12} fill="#5a3416" opacity={0.6} />
        <rect x={-62} y={-120} width={14} height={118} fill={C.gold} stroke={C.ink} strokeWidth={4} />
        <rect x={48} y={-120} width={14} height={118} fill={C.gold} stroke={C.ink} strokeWidth={4} />
        <circle cx={0} cy={-62} r={20} fill={C.gold} stroke={C.ink} strokeWidth={4} />
        <text y={-53} fontSize={26} fontFamily="Fredoka" fontWeight={700} textAnchor="middle" fill={C.goldDark}>
          €
        </text>
      </g>
    </g>
  );
};

export const Flag: React.FC<{ x: number; y: number; kind: "fr" | "no" | "ch"; s?: number; pole?: number }> = ({ x, y, kind, s = 1, pole = 320 }) => {
  const f = useCurrentFrame();
  const w = 220;
  const h = 150;
  const wave = (t: number) => Math.sin(f / 6 - t * 3) * 10 * t;
  const path = (x0: number, x1: number) => {
    const t0 = x0 / w;
    const t1 = x1 / w;
    return `M${x0} ${wave(t0)} L${x1} ${wave(t1)} L${x1} ${h + wave(t1)} L${x0} ${h + wave(t0)} Z`;
  };
  const strips: React.ReactNode[] = [];
  if (kind === "fr") {
    ["#1f4fbf", "#fff", C.red].forEach((c, i) => strips.push(<path key={i} d={path((i * w) / 3, ((i + 1) * w) / 3)} fill={c} />));
  } else {
    const base = kind === "no" ? "#d7283c" : "#e4202f";
    for (let i = 0; i < 10; i++) strips.push(<path key={i} d={path((i * w) / 10, ((i + 1) * w) / 10)} fill={base} />);
  }
  const cy = (t: number) => wave(t);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-10} y={-pole} width={14} height={pole} rx={6} fill="#cfd3e0" stroke={C.ink} strokeWidth={5} />
      <circle cx={-3} cy={-pole - 6} r={12} fill={C.gold} stroke={C.ink} strokeWidth={5} />
      <g transform={`translate(4 ${-pole})`}>
        {strips}
        {kind === "no" && (
          <g>
            <path d={`M0 ${55 + cy(0)} L${w} ${55 + cy(1)} L${w} ${95 + cy(1)} L0 ${95 + cy(0)} Z`} fill="#fff" />
            <rect x={60} y={-10 + cy(0.3)} width={40} height={h + 20} fill="#fff" />
            <path d={`M0 ${65 + cy(0)} L${w} ${65 + cy(1)} L${w} ${85 + cy(1)} L0 ${85 + cy(0)} Z`} fill="#1d3a8a" />
            <rect x={70} y={-10 + cy(0.33)} width={20} height={h + 20} fill="#1d3a8a" />
          </g>
        )}
        {kind === "ch" && (
          <g transform={`translate(${w / 2} ${h / 2 + cy(0.5)})`}>
            <rect x={-14} y={-48} width={28} height={96} fill="#fff" />
            <rect x={-48} y={-14} width={96} height={28} fill="#fff" />
          </g>
        )}
        <path d={`M0 ${cy(0)} ${Array.from({ length: 11 }, (_, i) => `L${(i * w) / 10} ${cy(i / 10)}`).join(" ")} L${w} ${h + cy(1)} ${Array.from({ length: 11 }, (_, i) => `L${w - (i * w) / 10} ${h + cy(1 - i / 10)}`).join(" ")} Z`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      </g>
    </g>
  );
};

export const Passport: React.FC<{ x: number; y: number; s?: number; rot?: number; wings?: boolean }> = ({ x, y, s = 1, rot = 0, wings }) => {
  const f = useCurrentFrame();
  const flap = Math.sin(f / 2.5) * 25;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {wings && (
        <g>
          <path d={`M-60 -20 q -90 ${-60 - flap} -150 ${-10 - flap} q 60 10 150 50 z`} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <path d={`M60 -20 q 90 ${-60 - flap} 150 ${-10 - flap} q -60 10 -150 50 z`} fill="#fff" stroke={C.ink} strokeWidth={6} />
        </g>
      )}
      <rect x={-70} y={-95} width={140} height={190} rx={14} fill="#1e3f8f" stroke={C.ink} strokeWidth={OUT} />
      <circle cx={0} cy={-15} r={36} fill="none" stroke={C.gold} strokeWidth={6} />
      <path d="M-36 -15 h 72 M0 -51 v 72" stroke={C.gold} strokeWidth={4} />
      <text y={60} fontSize={24} fontFamily="Fredoka" fontWeight={700} textAnchor="middle" fill={C.gold}>
        PASAPORTE
      </text>
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number; fill?: string; opacity?: number }> = ({ x, y, s = 1, fill = "#fff", opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path
      d="M-120 30 q -50 0 -50 -40 q 0 -40 50 -40 q 10 -50 70 -50 q 50 0 70 40 q 20 -20 50 -10 q 40 10 40 50 q 40 0 40 30 q 0 20 -30 20 z"
      fill={fill}
      stroke={C.ink}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M-110 10 q 60 14 200 0" stroke="#000" strokeOpacity={0.08} strokeWidth={18} fill="none" />
  </g>
);
