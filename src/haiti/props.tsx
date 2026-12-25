import React from "react";
import { random } from "remotion";
import { Grad, INK, P, Txt, useUid, wob } from "./lib";

export const Coin: React.FC<{ x: number; y: number; r?: number; spin?: number }> = ({ x, y, r = 26, spin = 0 }) => {
  const k = Math.max(0.18, Math.abs(Math.cos(spin)));
  return (
    <g transform={`translate(${x} ${y}) scale(${k} 1)`}>
      <circle r={r} fill="#f7c33c" stroke={INK} strokeWidth={r * 0.27} />
      <circle r={r * 0.62} fill="none" stroke="#b97a17" strokeWidth={r * 0.13} />
      <path d={`M${-r * 0.5} ${-r * 0.5}Q0 ${-r * 0.95} ${r * 0.5} ${-r * 0.5}`} stroke="#fff3b0" strokeWidth={r * 0.17} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Chorro de monedas en arco entre dos puntos. */
export const CoinArc: React.FC<{
  t: number; a: number; b: number; from: [number, number]; to: [number, number]; n?: number; h?: number; dur?: number; r?: number;
}> = ({ t, a, b, from, to, n = 12, h = 200, dur = 0.55, r = 26 }) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      const s = a + ((b - a) * i) / n;
      const k = (t - s) / dur;
      if (k < 0 || k > 1) return null;
      const j = (random(`c${i}`) - 0.5) * 70;
      return (
        <Coin key={i} r={r} spin={t * 14 + i} x={from[0] + (to[0] - from[0]) * k + j * Math.sin(k * 3)}
          y={from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * (h + j)} />
      );
    })}
  </>
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#fff", o = 0.9 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-170 40Q-200 -10 -140 -30Q-130 -90 -60 -76Q-20 -130 46 -88Q110 -100 122 -40Q190 -30 168 40Z" fill={c} />
    <path d="M-170 40Q-184 14 -160 -6Q-60 30 150 8Q180 20 168 40Z" fill="#30204d" opacity={0.13} />
  </g>
);

export const Puff: React.FC<{ x: number; y: number; k: number; s?: number; c?: string; seed?: number }> = ({ x, y, k, s = 1, c = "#fff", seed = 0 }) =>
  k <= 0 || k >= 1 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k * k}>
      {new Array(9).fill(0).map((_, i) => {
        const a = (i / 9) * 6.283 + seed;
        const d = 30 + 130 * Math.sqrt(k) * (0.7 + random(`p${i}${seed}`) * 0.5);
        return [Math.cos(a) * d, Math.sin(a) * d * 0.8, 62 * (1 - k * 0.5)];
      }).concat([[0, 0, 110 * Math.sqrt(k) + 40]]).flatMap((q, i, all) => i ? [] : [
        ...all.map(([cx, cy, r], j) => <circle key={`o${j}`} cx={cx} cy={cy} r={r + 8} fill={INK} />),
        ...all.map(([cx, cy, r], j) => <circle key={`f${j}`} cx={cx} cy={cy} r={r} fill={c} />),
      ])}
    </g>
  );

export const Mountains: React.FC<{ y: number; c: string; seed?: number; h?: number; dx?: number }> = ({ y, c, seed = 1, h = 240, dx = 0 }) => {
  let d = `M-700 ${y + 1500}L-700 ${y}`;
  for (let i = 0; i <= 12; i++) {
    const px = -700 + i * 200, py = y - h * (i % 2 ? 0.55 + 0.45 * random(`m${seed}${i}`) : 0.1 + 0.25 * random(`v${seed}${i}`));
    d += `Q${px - 100 + 60} ${py + (i % 2 ? 40 : 10)} ${px} ${py}`;
  }
  return <path transform={`translate(${dx} 0)`} d={d + `L1800 ${y + 1500}Z`} fill={c} />;
};

export const Sea: React.FC<{ y: number; t: number; c: [string, string]; o?: number }> = ({ y, t, c }) => {
  const id = useUid();
  const wave = (yy: number, amp: number, len: number, sp: number) => {
    let d = `M-700 ${yy}`;
    for (let px = -700; px <= 1800; px += 30) d += `L${px} ${(yy + Math.sin(px / len + t * sp) * amp + Math.sin(px / (len * 0.43) - t * sp * 0.6) * amp * 0.4).toFixed(1)}`;
    return d + "L1800 3000L-700 3000Z";
  };
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={y} x2={0} y2={y + 700}>
        <stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} />
      </linearGradient>
      <path d={wave(y, 5, 90, 1.5)} fill={`url(#${id})`} />
      {[60, 150, 270, 420].map((o, i) => (
        <path key={i} d={wave(y + o, 8 + i * 5, 80 + i * 26, 1.8 - i * 0.2)} fill="none" stroke="#fff" strokeWidth={5 + i * 2} strokeDasharray={`${70 + i * 30} ${130 + i * 47}`} strokeDashoffset={t * (30 + i * 12)} strokeLinecap="round" opacity={0.28} />
      ))}
    </>
  );
};

export const Palm: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean; dark?: string }> = ({ x, y, s = 1, t, flip, dark }) => {
  const sw = wob(t, 0.35, 4, x);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${sw * 0.35})`}>
      <P d="M-26 0Q-6 -260 70 -500L104 -488Q46 -250 30 0Z" fill={dark ?? "#9a6238"} />
      {!dark && <path d="M-18 -90L30 -100M-6 -190L42 -204M12 -290L62 -306M34 -380L86 -396" stroke="#6b3e22" strokeWidth={8} />}
      <g transform="translate(88 -496)">
        {[-170, -140, -100, -62, -24, 14, 40].map((a, i) => (
          <g key={a} transform={`rotate(${a + sw * (1 + (i % 3) * 0.5)})`}>
            <P d="M0 0Q120 -70 270 14Q200 6 190 26Q160 2 146 26Q110 2 96 24Q60 4 0 14Z" fill={dark ?? (i % 2 ? "#3d9a50" : "#2a7a45")} />
          </g>
        ))}
        {!dark && [[-14, 20], [18, 26], [4, 2]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={19} fill="#7a4526" stroke={INK} strokeWidth={7} />)}
      </g>
    </g>
  );
};

export const Hut: React.FC<{ x: number; y: number; s?: number; c?: string; roof?: string }> = ({ x, y, s = 1, c = "#f0a35a", roof = "#8a4a35" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d="M-110 0V-130H110V0Z" fill={c} />
    <path d="M40 -126H106V-4H40Z" fill="#2b1233" opacity={0.2} />
    <P d="M-140 -122L-84 -222H84L140 -122Z" fill={roof} />
    <path d="M-70 -206L-100 -136M-20 -206L-26 -136M34 -206L48 -136" stroke="#000" opacity={0.25} strokeWidth={6} />
    <P d="M-30 0V-84Q0 -100 30 -84V0Z" fill="#4a2a2c" />
    <P d="M54 -90H90V-52H54Z" fill="#ffe08a" />
    <P d="M-90 -90H-54V-52H-90Z" fill="#ffe08a" />
  </g>
);

/** Emblema dorado de la monarquía francesa restaurada. */
export const Fleur: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#e0a62e" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <path d="M0 -46Q24 -16 10 14H-10Q-24 -16 0 -46Z" />
    <path d="M-12 14Q-20 -26 -40 -18Q-52 -4 -34 8Q-30 -4 -26 14ZM12 14Q20 -26 40 -18Q52 -4 34 8Q30 -4 26 14Z" />
    <rect x={-28} y={14} width={56} height={9} rx={4} />
    <path d="M-8 24H8L14 44Q0 36 -14 44Z" />
  </g>
);

export const Ship: React.FC<{ x: number; y: number; s?: number; t: number; tint?: number; seed?: number }> = ({ x, y, s = 1, t, tint = 0, seed = 0 }) => {
  const id = useUid();
  const sail = (cx: number, top: number, w: number, h: number, f?: boolean) => {
    const b = 26 + Math.sin(t * 1.6 + seed + cx) * 7;
    return (
      <g key={`${cx}${top}`}>
        <P d={`M${cx - w} ${top}Q${cx} ${top + 10} ${cx + w} ${top}Q${cx + w + b} ${top + h * 0.6} ${cx + w * 1.1} ${top + h}Q${cx} ${top + h - 24} ${cx - w * 1.1} ${top + h}Q${cx - w + b} ${top + h * 0.5} ${cx - w} ${top}Z`} fill={`url(#${id})`} />
        {f && <Fleur x={cx + 12} y={top + h * 0.45} s={h / 135} />}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y + wob(t, 0.32, 9, seed)}) scale(${s}) rotate(${wob(t, 0.25, 1.8, seed)})`} style={tint ? { filter: `brightness(${1 - tint * 0.75}) saturate(${1 - tint * 0.7})` } : undefined}>
      <Grad id={id} a="#fff8e6" b="#d9c3a2" />
      <P d="M260 -60L430 -150" strokeWidth={16} fill="none" />
      {[-170, 0, 165].map((m) => <P key={m} d={`M${m} -60V-560`} strokeWidth={20} fill="none" />)}
      <path d="M-170 -540L0 -560L165 -540L425 -150M-170 -540L-300 -90" stroke={INK} strokeWidth={4} fill="none" />
      {sail(-170, -500, 62, 150)}{sail(-170, -335, 78, 170)}
      {sail(0, -540, 70, 170)}{sail(0, -355, 90, 200, true)}
      {sail(165, -500, 62, 150)}{sail(165, -335, 78, 170)}
      <P d={`M0 -560L0 -640Q40 ${-655 + wob(t, 1.3, 8)} 92 -632Q50 -610 0 -600Z`} fill="#fffdf4" />
      <P d="M-330 -120Q-300 40 -230 90H240Q300 30 330 -84L270 -66H-250Z" fill="#7b4527" />
      <path d="M-306 -56Q0 -22 306 -44L292 -6Q0 16 -292 -14Z" fill="#e8b04a" stroke={INK} strokeWidth={6} />
      {[-220, -140, -60, 20, 100, 180].map((g) => (
        <g key={g}><rect x={g} y={-38} width={34} height={28} fill="#1d1016" stroke={INK} strokeWidth={5} /><rect x={g + 9} y={-30} width={16} height={36} rx={6} fill="#3b3a46" stroke={INK} strokeWidth={5} /></g>
      ))}
      <path d="M-270 40Q0 70 270 40" stroke="#4d2816" strokeWidth={7} fill="none" />
      <path d="M-270 92Q0 70 280 92Q0 122 -270 92Z" fill="#fff" opacity={0.7} />
    </g>
  );
};

export const Sack: React.FC<{ x: number; y: number; s?: number; label?: string; rot?: number }> = ({ x, y, s = 1, label = "$", rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <P d="M-36 -150Q-60 -186 -30 -190Q0 -174 30 -190Q60 -186 36 -150Z" fill="#c4924e" />
    <P d="M-34 -146Q-130 -90 -118 -14Q-110 10 0 10Q110 10 118 -14Q130 -90 34 -146Z" fill="#d9a860" />
    <path d="M50 -124Q104 -60 84 4Q112 0 116 -16Q124 -86 50 -124Z" fill="#7d4b1f" opacity={0.4} />
    <P d="M-42 -146H42" stroke="#b3202c" strokeWidth={16} />
    <Txt x={0} y={-32} size={62} fill="#5d3413">{label}</Txt>
  </g>
);

export const Boulder: React.FC<{ x: number; y: number; r: number; rot: number; label: string }> = ({ x, y, r, rot, label }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${rot}) scale(${r / 200})`}>
      <P d="M-60 -192L70 -188L160 -122L200 -10L172 108L84 184L-50 194L-150 132L-198 20L-166 -110Z" fill="#8c8494" />
      <path d="M-60 -192L70 -188L20 -120L-90 -100L-166 -110Z" fill="#b9b2c2" />
      <path d="M200 -10L172 108L84 184L60 90L130 20Z" fill="#544c60" opacity={0.7} />
      <path d="M-120 60L-70 90L-84 140M60 -60L110 -40" stroke="#4a4256" strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>
    <Txt x={0} y={r * 0.14} size={r * 0.42} sw={r * 0.09} fill="#ffd23f" rot={Math.sin(rot / 40) * 7}>{label}</Txt>
  </g>
);

/** Pergamino que se desenrolla: k 0..1 */
export const Scroll: React.FC<{ x: number; y: number; w: number; h: number; k: number; children?: React.ReactNode }> = ({ x, y, w, h, k, children }) => {
  const id = useUid();
  const hh = Math.max(4, h * k);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Grad id={`${id}g`} a="#fff1cc" b="#e6c88f" />
      <clipPath id={id}><rect x={-w / 2} y={0} width={w} height={hh} /></clipPath>
      <rect x={-w / 2} y={0} width={w} height={hh} fill={`url(#${id}g)`} stroke={INK} strokeWidth={10} />
      <g clipPath={`url(#${id})`}>
        <rect x={w / 2 - 44} y={0} width={44} height={h} fill="#8a5a22" opacity={0.17} />
        {children}
      </g>
      {[0, hh].map((q, i) => (
        <g key={i}>
          <rect x={-w / 2 - 26} y={q - 25} width={w + 52} height={50} rx={25} fill="#d9b271" stroke={INK} strokeWidth={10} />
          <rect x={-w / 2} y={q - 14} width={w * 0.8} height={10} rx={5} fill="#fff1cc" opacity={0.8} />
          {[-1, 1].map((s) => <circle key={s} cx={s * (w / 2 + 30)} cy={q} r={19} fill="#a2552c" stroke={INK} strokeWidth={9} />)}
        </g>
      ))}
    </g>
  );
};

export const HaitiFlag: React.FC<{ x: number; y: number; w: number; h: number; t: number }> = ({ x, y, w, h, t }) => {
  const e = (yy: number, rev = false) => {
    const pts = new Array(13).fill(0).map((_, i) => {
      const k = i / 12;
      return `${(k * w).toFixed(1)} ${(yy + Math.sin(k * 7 - t * 7) * 24 * k).toFixed(1)}`;
    });
    return (rev ? pts.reverse() : pts).join("L");
  };
  return (
    <g transform={`translate(${x} ${y})`}>
      <P d={`M${e(0)}L${e(h, true)}Z`} fill="#d6283a" />
      <path d={`M${e(3)}L${e(h / 2, true)}Z`} fill="#2747b8" />
      {[0.2, 0.52, 0.84].map((k) => (
        <path key={k} d={`M${w * k} ${Math.sin(k * 7 - t * 7) * 24 * k + 6}Q${w * k + 26} ${h / 2} ${w * k} ${h + Math.sin(k * 7 - t * 7) * 24 * k - 6}L${w * (k + 0.1)} ${h + Math.sin((k + 0.1) * 7 - t * 7) * 24 * (k + 0.1) - 6}Q${w * (k + 0.1) + 26} ${h / 2} ${w * (k + 0.1)} ${Math.sin((k + 0.1) * 7 - t * 7) * 24 * (k + 0.1) + 6}Z`} fill="#000" opacity={0.14} />
      ))}
    </g>
  );
};

export const Flame: React.FC<{ x: number; y: number; s?: number; t: number; seed?: number }> = ({ x, y, s = 1, t, seed = 0 }) => {
  const a = Math.sin(t * 11 + seed) * 10, b = Math.cos(t * 8 + seed * 2) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-46 0Q-66 -60 -26 -96Q-22 -70 -8 -72Q${-10 + a} -140 ${20 + b} -178Q18 -130 44 -96Q68 -50 46 0Z`} fill="#f2542d" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M-28 0Q-38 -40 -12 -60Q${a * 0.5} -90 ${12 + b * 0.6} -118Q14 -80 28 -56Q40 -26 28 0Z`} fill="#ffb01f" />
      <path d="M-14 0Q-18 -24 0 -46Q18 -24 14 0Z" fill="#fff0a0" />
    </g>
  );
};
export const Torch = (t: number) => (
  <g transform="rotate(8)">
    <rect x={-11} y={-120} width={22} height={170} rx={8} fill="#7a4a26" stroke={INK} strokeWidth={7} />
    <Flame x={0} y={-110} s={0.8} t={t} />
  </g>
);
