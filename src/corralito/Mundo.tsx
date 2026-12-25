import React from "react";
import { random } from "remotion";
import { Beam, Cel, G, Glow, INK, Layer, P, Txt, clamp, dark, ell, light, mix, poly, rr, useSafeId, wob } from "./kit";

/* ---------------- EL BANCO (villano) ---------------- */
export const Banco: React.FC<{ x: number; y: number; s?: number; t: number; open?: number; look?: [number, number]; brow?: number; lid?: number; chew?: number; grin?: number; sq?: number; c?: string; children?: React.ReactNode; tongue?: number }> = ({ x, y, s = 1, t, open = 1, look = [0, 0], brow = 0.6, lid = 0, chew = 0, sq = 0, c = P.stone, children, tongue = 1 }) => {
  const id = useSafeId();
  const squash = sq + chew * 0.05 * Math.sin(t * 26);
  const jaw = -470 + (1 - clamp(open)) * 300 + chew * 26 * Math.sin(t * 26);
  const blink = Math.sin(t * 1.3 + 2) > 0.99 ? 1 : 0;
  const L = Math.max(lid, blink);
  const teeth = (n: number, w: number, y0: number, h: number) => Array.from({ length: n }, (_, i) => `L${-w / 2 + (w / n) * (i + 0.5)} ${y0 + h}L${-w / 2 + (w / n) * (i + 1)} ${y0}`).join("");
  return (
    <G x={x} y={y} s={s} sx={1 + squash * 0.6} sy={1 - squash}>
      <Cel d={rr(-440, -56, 880, 60, 10)} c={dark(c, 0.12)} />
      <Cel d={rr(-405, -112, 810, 60, 10)} c={c} />
      <Cel d={rr(-350, -740, 700, 632, 14)} c={c} dx={-30}>
        {Array.from({ length: 16 }, (_, i) => <path key={i} d={rr(-340 + random("b" + i) * 600, -720 + random("by" + i) * 560, 60 + random("w" + i) * 40, 26, 5)} fill={dark(c, 0.13)} opacity={0.6} />)}
      </Cel>
      {/* boca */}
      <clipPath id={id}><path d={rr(-200, -480, 400, 372, 40)} /></clipPath>
      <radialGradient id={id + "g"} cx="0.5" cy="0.75"><stop offset="0" stopColor="#b3203a" /><stop offset="1" stopColor="#2b0a24" /></radialGradient>
      <path d={rr(-200, -480, 400, 372, 40)} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id})`}><path d={ell(0, -90, 150, 70)} fill="#ff5d6c" /></g>
      {tongue > 0 && <Cel d={`M-95 -118Q0 -140 95 -118L${100 + 26 * tongue} ${-110 + 130 * tongue}Q0 ${-90 + 150 * tongue} ${-100 - 26 * tongue} ${-110 + 130 * tongue}Z`} c="#ff4d5e" dx={-14} dy={-4}><path d={`M0 -130L0 ${40 * tongue}`} stroke="#b3203a" strokeWidth={9} /></Cel>}
      {children}
      <g clipPath={`url(#${id})`}>
        <path d={`M-200 -108${teeth(6, 400, -108, -52)}V-60H-200Z`} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <g transform={`translate(0 ${jaw})`}>
          <path d={`M-200 0${teeth(6, 400, 0, 62)}V-420H-200Z`} fill="#f4f1fb" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={-200} y={-420} width={400} height={412} fill="#8c92b8" />
          {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x={-200} y={-420 + i * 34} width={400} height={11} fill="#c7cce6" /><rect x={-200} y={-394 + i * 34} width={400} height={6} fill="#545a80" /></g>)}
          <path d="M-200 -8H200" stroke={INK} strokeWidth={9} />
        </g>
      </g>
      <path d={rr(-200, -480, 400, 372, 40)} fill="none" stroke={INK} strokeWidth={13} />
      <path d={rr(-218, -498, 436, 392, 50)} fill="none" stroke={dark(c, 0.25)} strokeWidth={13} />
      {/* columnas */}
      {[-300, 300].map((q) => <g key={q}>
        <Cel d={rr(q - 42, -700, 84, 590, 8)} c={light(c, 0.4)} dx={-20} dy={0}><path d={`M${q - 14} -690V-120M${q + 14} -690V-120`} stroke={dark(c, 0.22)} strokeWidth={7} /></Cel>
        <Cel d={rr(q - 58, -150, 116, 42, 8)} c={c} /><Cel d={rr(q - 58, -742, 116, 46, 8)} c={c} />
      </g>)}
      {/* ojos-ventana */}
      {[-1, 1].map((q) => <g key={q} transform={`translate(${q * 112} -600)`}>
        <clipPath id={id + (q + 1)}><path d={ell(0, 0, 84, 80)} /></clipPath>
        <path d={ell(0, 0, 98, 94)} fill={dark(c, 0.3)} stroke={INK} strokeWidth={9} />
        <path d={ell(0, 0, 84, 80)} fill="#fff6c9" />
        <g clipPath={`url(#${id}${q + 1})`}>
          <circle cx={look[0] * 42} cy={look[1] * 40} r={36} fill={P.red} stroke={INK} strokeWidth={7} />
          <circle cx={look[0] * 46} cy={look[1] * 44} r={18} fill={INK} /><circle cx={look[0] * 42 - 12} cy={look[1] * 40 - 14} r={8} fill="#fff" />
          <path d={`M-110 -110H110V${-80 + L * 140 + 20 * brow * q * -1}L-110 ${-80 + L * 140 + 20 * brow * q}Z`} fill={dark(c, 0.18)} stroke={INK} strokeWidth={8} />
        </g>
        <path d={ell(0, 0, 84, 80)} fill="none" stroke={INK} strokeWidth={9} />
        <path d={`M${-q * 92} ${-72 + brow * 40}L${q * 96} ${-92 - brow * 26}`} stroke={INK} strokeWidth={48} strokeLinecap="round" />
        <path d={`M${-q * 92} ${-74 + brow * 40}L${q * 96} ${-94 - brow * 26}`} stroke={dark(c, 0.55)} strokeWidth={30} strokeLinecap="round" />
      </g>)}
      {/* friso y frontón */}
      <Cel d={rr(-410, -838, 820, 104, 12)} c={mix(c, "#c98a5a", 0.35)} dx={-20}>{null}</Cel>
      <Txt x={0} y={-758} s={86} c={P.gold} ls={16}>BANCO</Txt>
      <Cel d={poly([[-430, -838], [0, -1010], [430, -838]])} c={c} dx={-10} dy={-24} />
      <Cel d={ell(0, -894, 44)} c={P.gold} w={8} dx={-7} dy={-7} /><Txt x={0} y={-873} s={60} c="#fff3c0" o={8}>$</Txt>
    </G>
  );
};

/* ---------------- CIUDAD ---------------- */
type Sky = { top: string; mid: string; low: string; b1: string; b2: string; b3: string; win: string; ground: string; sun: string };
export const SKY: Record<string, Sky> = {
  dusk: { top: "#3a1c71", mid: "#d1495b", low: "#ffb35c", b1: "#a83f6c", b2: "#75306f", b3: "#4c2360", win: "#ffd97a", ground: "#6d4a7e", sun: "#fff0b0" },
  day: { top: "#1b8fc4", mid: "#58c6d8", low: "#ffe9b8", b1: "#7fc3cf", b2: "#4f94b5", b3: "#38608f", win: "#fff4c0", ground: "#c9a883", sun: "#fffbe0" },
  storm: { top: "#141a3c", mid: "#2f4a72", low: "#7fa6a0", b1: "#41648a", b2: "#2d4470", b3: "#1f2c54", win: "#ffe08a", ground: "#4a4f78", sun: "#c9f0e0" },
  riot: { top: "#160b2e", mid: "#6b1a3c", low: "#ff6a2c", b1: "#7d2444", b2: "#4a173e", b3: "#2a1033", win: "#ffb04a", ground: "#47284e", sun: "#ff9a4a" },
};
const Row: React.FC<{ seed: string; n: number; base: number; hMin: number; hMax: number; c: string; win: string; off?: number; t: number }> = ({ seed, n, base, hMin, hMax, c, win, off = 0, t }) => {
  const w = 2200 / n;
  return <g>{Array.from({ length: n }, (_, i) => {
    const h = hMin + random(seed + i) * (hMax - hMin), x = -560 + i * w + off, kind = Math.floor(random(seed + "k" + i) * 4);
    const cols = Math.max(2, Math.floor(w / 46)), rows = Math.floor(h / 74);
    return <g key={i}>
      <path d={kind === 1 ? poly([[x, base], [x, base - h], [x + w * 0.5, base - h - 70], [x + w, base - h], [x + w, base]]) : kind === 2 ? `M${x} ${base}V${base - h}Q${x + w / 2} ${base - h - 110} ${x + w} ${base - h}V${base}Z` : `M${x} ${base}V${base - h}H${x + w}V${base}Z`} fill={c} stroke={INK} strokeWidth={6} />
      <path d={`M${x + w * 0.72} ${base}V${base - h}H${x + w - 3}V${base}Z`} fill={INK} opacity={0.18} />
      {kind === 3 && <path d={`M${x + w * 0.3} ${base - h}v-70M${x + w * 0.3 - 20} ${base - h - 50}h40`} stroke={INK} strokeWidth={7} />}
      {Array.from({ length: rows * cols }, (_, j) => { const on = random(seed + i + "w" + j) > 0.5; const fl = random(seed + j + "f" + i) > 0.94 ? Math.sin(t * 3 + j) > 0 : true; return <rect key={j} x={x + 14 + (j % cols) * ((w - 22) / cols)} y={base - h + 26 + Math.floor(j / cols) * 74} width={20} height={32} rx={3} fill={on && fl ? win : INK} opacity={on && fl ? 0.85 : 0.28} />; })}
    </g>;
  })}</g>;
};
export const Ciudad: React.FC<{ t: number; sky?: keyof typeof SKY | string; ground?: number; scroll?: number; sun?: [number, number]; lamps?: boolean; obelisk?: boolean }> = ({ t, sky = "dusk", ground = 1230, scroll = 0, sun = [250, 470], lamps = true, obelisk = true }) => {
  const S = SKY[sky]; const id = useSafeId();
  const m = (v: number, p: number) => ((v % p) + p) % p;
  return (
    <>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={S.top} /><stop offset="0.62" stopColor={S.mid} /><stop offset="1" stopColor={S.low} /></linearGradient>
      <Layer d={0.1}><rect x={-600} y={-600} width={2300} height={2100} fill={`url(#${id})`} />
        <Glow x={sun[0]} y={sun[1]} r={520} c={S.low} o={0.9} /><circle cx={sun[0]} cy={sun[1]} r={92} fill={S.sun} />
      </Layer>
      <Layer d={0.2}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${m(i * 430 + t * (12 + i * 5) - scroll * 0.05, 1700) - 320} ${230 + (i % 3) * 170}) scale(${0.8 + (i % 2) * 0.5})`} opacity={0.5}><path d="M-120 30Q-130 -20 -70 -20Q-50 -70 10 -50Q60 -80 90 -30Q150 -30 140 30Z" fill={mix(S.low, "#ffffff", 0.35)} /></g>)}</Layer>
      <Layer d={0.35}><Row t={t} seed="a" n={13} base={ground + 10} hMin={360} hMax={620} c={S.b1} win={S.win} off={-m(scroll * 0.12, 169)} />
        {obelisk && <g transform={`translate(${840 - scroll * 0.12} ${ground})`}><path d="M-38 0L-24 -760L0 -820L24 -760L38 0Z" fill={light(S.b1, 0.3)} stroke={INK} strokeWidth={7} /><path d="M6 0L6 -812L24 -760L38 0Z" fill={INK} opacity={0.2} /></g>}
      </Layer>
      <Layer d={0.55}><Row t={t} seed="b" n={10} base={ground + 10} hMin={220} hMax={430} c={S.b2} win={S.win} off={-m(scroll * 0.35, 220)} /></Layer>
      <Layer d={0.75}><Row t={t} seed="c" n={9} base={ground + 10} hMin={90} hMax={230} c={S.b3} win={S.win} off={-m(scroll * 0.6, 244)} /></Layer>
      <Layer>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={light(S.ground, 0.18)} /><stop offset="1" stopColor={dark(S.ground, 0.6)} /></linearGradient>
        <rect x={-700} y={ground} width={2500} height={1200} fill={`url(#${id}g)`} />
        <path d={`M-700 ${ground}H1800`} stroke={INK} strokeWidth={9} />
        <rect x={-700} y={ground + 4} width={2500} height={34} fill={light(S.ground, 0.4)} opacity={0.6} />
        {Array.from({ length: 70 }, (_, i) => { const r = Math.floor(i / 10), y = ground + 74 + r * r * 13 + r * 44; const p = 250; return <path key={i} d={`M${-600 + (i % 10) * p + (r % 2) * 120 - m(scroll, p)} ${y}q50 -16 100 0`} stroke={INK} opacity={0.24} strokeWidth={5 + r} fill="none" strokeLinecap="round" />; })}
        {lamps && [-1, 0, 1, 2].map((i) => { const x = 60 + i * 960 - m(scroll, 960); return <g key={i} transform={`translate(${x} ${ground + 20})`}>
          <path d="M0 0V-560Q0 -620 60 -620" fill="none" stroke={INK} strokeWidth={30} /><path d="M-3 0V-560Q-2 -617 58 -620" fill="none" stroke="#5c5680" strokeWidth={12} />
          <Cel d="M30 -620H110L92 -668H48Z" c="#5c5680" w={8} /><ellipse cx={70} cy={-612} rx={34} ry={12} fill="#fff6c9" />
          <Beam x={70} y={-612} w={420} h={640} o={0.34} /><Glow x={70} y={-610} r={130} c="#ffe28a" /></g>; })}
      </Layer>
    </>
  );
};

/** fondo de estudio: rayos giratorios + suelo */
export const Rayos: React.FC<{ t: number; a: string; b: string; floor?: string; cy?: number; ground?: number }> = ({ t, a, b, floor, cy = 760, ground = 1230 }) => {
  const id = useSafeId();
  return (<>
    <Layer d={0.15}>
      <rect x={-700} y={-600} width={2500} height={3200} fill={a} />
      <g transform={`translate(540 ${cy}) rotate(${t * 9})`}>{Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 0L-190 -1700H190Z" fill={b} transform={`rotate(${(i * 360) / 14})`} opacity={0.75} />)}</g>
      <Glow x={540} y={cy} r={780} c={light(b, 0.5)} o={0.75} />
    </Layer>
    {floor && <Layer>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={light(floor, 0.2)} /><stop offset="1" stopColor={dark(floor, 0.7)} /></linearGradient>
      <rect x={-700} y={ground} width={2500} height={1200} fill={`url(#${id})`} /><path d={`M-700 ${ground}H1800`} stroke={INK} strokeWidth={9} />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${540 + (i - 6) * 130} ${ground}L${540 + (i - 6) * 420} ${ground + 1000}`} stroke={INK} strokeWidth={6} opacity={0.18} />)}
      {[70, 190, 380].map((q) => <path key={q} d={`M-700 ${ground + q}H1800`} stroke={INK} strokeWidth={6} opacity={0.18} />)}
    </Layer>}
  </>);
};
export { wob };
