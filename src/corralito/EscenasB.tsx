import React from "react";
import { random } from "remotion";
import { Beam, Bill, Cam, Cel, Coin, Dust, G, Glow, INK, Layer, Limb, P, Puff, Shadow, Txt, clamp, dark, ell, hit, lerp, light, pop, rr, seg, segIn, segOut, shake, wob } from "./kit";
import { Banco, Ciudad, Rayos } from "./Mundo";
import { INES, Look, MINISTRO, NICO, OMAR, Persona, ROSA, TITO, VECINOS } from "./Persona";
import { T, Wd } from "./tiempos";

const Chispa: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <G x={x} y={y} s={s}><Glow x={0} y={0} r={120} c="#ffb52e" /><g transform={`rotate(${(t * 500) % 360})`}><path d="M0 -46L10 -12L44 -16L16 8L30 42L0 18L-30 42L-16 8L-44 -16L-10 -12Z" fill="#fff2a0" stroke="#ff7a1a" strokeWidth={8} strokeLinejoin="round" /></g>
    {[0, 1, 2, 3, 4, 5].map((i) => { const k = (t * 3 + i / 6) % 1; return <circle key={i} cx={Math.cos(i * 2.4) * 90 * k} cy={Math.sin(i * 2.4) * 80 * k + 40 * k * k} r={7 * (1 - k)} fill="#ffd35a" />; })}</G>
);
const Bomba: React.FC<{ x: number; y: number; s: number; t: number; label: string; angry?: boolean; r?: number; fuse?: number }> = ({ x, y, s, t, label, angry, r = 0, fuse = 1 }) => {
  const d = fuse > 1 ? "M74 -196C150 -330 260 -250 220 -180C190 -130 130 -190 190 -260C260 -340 360 -250 330 -150" : "M74 -196Q100 -250 140 -236"; const e = fuse > 1 ? [330, -150] : [140, -236];
  return <G x={x} y={y} s={s} r={r}><path d={d} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={d} fill="none" stroke="#e8c48a" strokeWidth={11} strokeLinecap="round" />
    <g transform="rotate(24 0 0)"><Cel d={rr(-48, -206, 96, 60, 12)} c="#5a5478" /></g><Cel d={ell(0, 0, 170)} c="#3d3560" s="#1c1436" dx={-26} dy={-26} /><path d="M-118 -50A130 130 0 0 1 -50 -118" fill="none" stroke="#fff" strokeWidth={20} strokeLinecap="round" opacity={0.7} />
    {angry ? <g>{[-1, 1].map((q) => <g key={q}><ellipse cx={q * 56} cy={-20} rx={32} ry={36} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={q * 50 - 6} cy={-10} r={13} fill={P.red} /><path d={`M${q * 16} -44L${q * 98} -78`} stroke={P.red} strokeWidth={20} strokeLinecap="round" /></g>)}<path d="M-76 46H76L58 102H-58Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-68 74H68M-36 46V102M0 46V102M36 46V102" stroke={INK} strokeWidth={6} /></g> : <Txt x={0} y={32} s={86} c={P.gold}>{label}</Txt>}
    <Chispa x={e[0]} y={e[1]} t={t} /></G>;
};

/* ============ 5 · MEGACANJE ============ */
export const Mega: React.FC<{ t: number }> = ({ t }) => {
  const a = T("mega1"), tit = Wd("mega1", "megacanje"), cam = Wd("mega2", "Cambiaron"), num = Wd("mega2", "treinta"), mil = Wd("mega2", "millones"), lar = Wd("mega2", "larga"), car = Wd("mega2", "cara");
  const toss = clamp((t - cam) / 0.5); const amount = Math.round(29500 * segOut(t, num, mil + 0.3)).toLocaleString("es-AR");
  const rise = pop(t, lar - 0.12, 7, 10); const grow = 0.98 + 0.42 * pop(t, car, 6, 14);
  const [sx, sy] = shake(t, 20 * hit(t, car, 6) + 10 * hit(t, tit, 8) + (t > lar ? 3 : 0));
  const hx = 640, hy = 1050; const mx = 262, my = 1250, ms = 0.9;
  const scared = t > lar;
  const bx = toss <= 0 ? mx + 150 : lerp(mx + 150, hx, toss), by = toss <= 0 ? my - 420 + wob(t, 1.2, 8) : lerp(my - 420, hy - 60, toss) - Math.sin(toss * Math.PI) * 330;
  return (
    <Cam z={lerp(1.0, 1.1, seg(t, a, cam)) + 0.08 * seg(t, lar, car + 0.3)} x={540 + sx} y={lerp(900, 930, seg(t, cam, lar)) + sy} r={wob(t, 0.18, 0.9)}>
      <Rayos t={t} a="#6b1236" b="#a3213f" floor="#7b3a5e" cy={760} />
      <Layer d={0.8}>{[-1, 1].map((q) => <g key={q}>{[0, 1, 2].map((i) => <Cel key={i} d={`M${540 + q * (700 - i * 86)} -400H${540 + q * (560 - i * 86)}Q${540 + q * (520 - i * 80 + wob(t, 0.3, 14, i))} 500 ${540 + q * (590 - i * 60)} 1240H${540 + q * 760}Z`} c={i % 2 ? "#c42c48" : "#e23b52"} dx={-22} />).reverse()}</g>)}</Layer>
      <Layer>
        <Beam x={250} y={-100} w={620} h={1450} r={-4} o={0.5} /><Beam x={860} y={-100} w={620} h={1450} r={6} o={0.45} />
        {/* marquesina */}
        <G x={540} y={330} s={pop(t, tit - 0.12, 8, 13)} r={wob(t, 0.5, 1.5)}>
          <Cel d={rr(-440, -108, 880, 210, 40)} c={P.gold} /><path d={rr(-408, -78, 816, 150, 24)} fill="#5a1036" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 26 }, (_, i) => { const top = i < 13; return <circle key={i} cx={-396 + (i % 13) * 66} cy={top ? -92 : 87} r={10} fill={(i + Math.floor(t * 8)) % 2 ? "#fff" : "#ff8a3c"} stroke={INK} strokeWidth={4} />; })}
          <Txt x={0} y={42} s={132} c="#fff">MEGACANJE</Txt></G>
        {/* contador */}
        <G x={540} y={565} s={pop(t, num) * (1 - 0) * (1 + 0.1 * hit(t, mil, 6))}><Txt x={0} y={0} s={112} c={P.green} st="#fff" o={24}>US$ {amount} M</Txt></G>
        {/* bomba gigante */}
        {t > lar - 0.12 && <Bomba x={650} y={lerp(1140, 890, rise)} s={grow * rise} t={t} label="" angry fuse={2} r={wob(t, 2.6, 4)} />}
        {/* galera/mesa */}
        <Shadow x={hx} y={1262} w={220} /><Cel d={rr(hx - 190, 1130, 380, 124, 16)} c="#8a5ad0"><path d={`M${hx - 200} 1150h400`} stroke={P.gold} strokeWidth={14} /></Cel>
        <G x={hx} y={1130} sy={1 + 0.16 * Math.sin((t - cam) * 24) * hit(t, cam + 0.5, 2.4)}>
          <Cel d="M-112 0L-128 -150H128L112 0Z" c="#2c2448" s="#140d28" dx={-20} /><path d="M-116 -36H116L120 -76H-120Z" fill={P.red} stroke={INK} strokeWidth={7} />
          <Cel d={ell(0, -150, 186, 26)} c="#2c2448" s="#140d28" /><path d={ell(0, -154, 118, 13)} fill="#0b0618" /></G>
        <Shadow x={mx} y={my + 4} w={120} />
        <Persona k={MINISTRO} x={mx} y={my} s={ms} t={t} pose={{ turn: 0.6, lean: scared ? -9 : toss > 0 && toss < 0.5 ? 9 : wob(t, 0.9, 3), R: scared ? [120, -520] : toss > 0 ? [170, -380 + toss * 60] : [150, -340], L: scared ? [-150, -520] : t < cam ? [-170, -480 + wob(t, 1.5, 20)] : [-120, -200], bl: scared || t < cam ? -34 : 16, br: scared ? 34 : -22, handL: "open", handR: scared || toss > 0 ? "open" : "fist", head: scared ? wob(t, 6, 4) : 4, sq: -0.05 * hit(t, lar, 5) }}
          face={scared ? { look: [0.9, -0.5], brow: -0.9, browY: 1, mouth: -0.5, open: 0.95, sweat: 1, pupil: 7 } : { look: [0.6, -0.1], brow: 0.5, browY: 0.3, mouth: 1, open: 0.5, teeth: true }} />
        {/* bonos viejos que entran a la galera */}
        {Array.from({ length: 9 }, (_, i) => { const q = (t - cam - 0.55 - i * 0.24) / 0.5; return q > 0 && q < 1 && t < lar ? <G key={i} x={lerp(mx + 150, hx, q)} y={lerp(my - 350, hy - 70, q) - Math.sin(q * Math.PI) * (210 + (i % 3) * 60)} r={q * 300 + i * 40} s={1 - 0.35 * q}><Cel d={rr(-74, -52, 148, 104, 10)} c={["#ffe08a", "#ffd0c4", "#cfe8ff"][i % 3]} w={7} /><Txt x={0} y={14} s={44} c={P.red} st="#fff" o={7}>BONO</Txt></G> : null; })}
        {toss < 1 && <Bomba x={bx} y={by} s={0.42} t={t} label="2001" r={toss * 360} />}
        <Puff x={hx} y={980} t={t} at={cam + 0.5} s={1.4} c="#ffd0f0" /><Puff x={690} y={960} t={t} at={lar - 0.1} s={2.4} c="#ffd0f0" />
        <G x={225} y={1090} s={pop(t, lar) * 0.94} r={-8}><Cel d={rr(-190, -66, 380, 128, 28)} c={P.orange} /><Txt x={0} y={26} s={82}>+ LARGA</Txt></G>
        <G x={600} y={1235} s={pop(t, car) * 1.05} r={3}><Cel d={rr(-280, -74, 560, 142, 30)} c={P.red} /><Txt x={0} y={28} s={90}>+ CARA ≈15%</Txt></G>
      </Layer>
      <Layer d={1.4}><Dust t={t} /></Layer>
    </Cam>
  );
};

/* ============ 6 · LA CORRIDA ============ */
export const Corrida: React.FC<{ t: number }> = ({ t }) => {
  const a = T("corrida"), olio = Wd("corrida", "olió"), run = Wd("corrida", "corrió") - 0.12;
  const go = seg(t, run - 0.1, run + 0.12); const scroll = t < run ? 0 : (t - run) * 1500;
  const smell = t > olio && t < run; const ph = t * 15;
  const crowd: [Look, number, number, number][] = [[OMAR, 130, 1190, 0.72], [INES, 930, 1185, 0.72], [NICO, 330, 1215, 0.8], [ROSA, 790, 1235, 0.84]];
  const [sx, sy] = shake(t, 7 * go);
  return (
    <Cam z={lerp(1.62, 1.03, go)} x={lerp(500, 540, go) + sx} y={lerp(850, 930, go) + sy} r={lerp(wob(t, 0.3, 1), -2.5, go)}>
      <Ciudad t={t} sky="storm" scroll={scroll} sun={[780, 420]} />
      <Layer>
        {crowd.map(([k, x, y, s], i) => { const ox = lerp(i % 2 ? 240 : -240, 0, seg(t, a, a + 0.5)) * (i < 2 ? 1 : 1.5) + wob(t, 0.9, 26 * go, i * 2); return <g key={i}><Shadow x={x + ox} y={y} w={90} />
          <Persona k={k} x={x + ox} y={y} s={s} t={t + i} pose={{ walk: go > 0.2 ? ph + i * 1.4 : undefined, stride: 96, lean: 15 * go, turn: go ? 0.9 : i % 2 ? -0.6 : 0.6, L: go > 0.2 ? [Math.sin(ph + i) * 130, -270 - Math.cos(ph + i) * 40] : [-90, -200], R: go > 0.2 ? [130 - Math.sin(ph + i) * 110, -400 + Math.cos(ph + i) * 60] : [90, -200], br: -30, bl: 30, handR: "open", handL: "open" }}
            face={go > 0.2 ? { look: [0.8, 0], brow: -0.8, browY: 0.7, mouth: -0.4, open: 0.9, sweat: i % 2 } : { look: [i % 2 ? -0.7 : 0.7, 0], brow: -0.5, mouth: -0.4 }} /></g>; })}
        <Shadow x={540} y={1300} w={130} />
        <Persona k={TITO} x={540} y={1296} s={1.02} t={t} pose={{ walk: go > 0.2 ? ph : undefined, stride: 104, lean: 17 * go, turn: go ? 0.85 : smell ? -0.5 : 0.2, head: smell ? -9 + wob(t, 4, 4) : 0, hy: smell ? -8 : 0, L: go > 0.2 ? [Math.sin(ph) * 140, -260 - Math.cos(ph) * 50] : [-106, -190], R: go > 0.2 ? [150 - Math.sin(ph) * 100, -420 + Math.cos(ph) * 60] : smell ? [70, -330] : [106, -190], bl: 30, br: -34, handL: "open", handR: "open" }}
          face={go > 0.2 ? { look: [0.9, -0.1], brow: -0.7, browY: 0.8, mouth: -0.4, open: 1, sweat: 1, pupil: 9 } : smell ? { look: [-0.9, -0.3], brow: -0.3, browY: 0.7, mouth: -0.7, lid: 0.2 } : { look: [0.4, 0], brow: -0.1, mouth: 0.3 }} />
        {/* humo de mecha */}
        {go < 0.6 && [0, 1, 2].map((i) => { const k = seg(t, a + 0.1 + i * 0.08, olio + 0.35 + i * 0.1); const x = lerp(-60, 430, k), y = 720 + i * 34; return <path key={i} d={`M-300 ${y + 60}C-100 ${y - 60 + wob(t, 1.5, 20, i)} ${x - 200} ${y + 80} ${x} ${y + 20}q40 -30 10 -54q-34 -10 -34 20`} fill="none" stroke={i === 1 ? "#c8ff8a" : "#8fd65a"} strokeWidth={20 - i * 4} strokeLinecap="round" opacity={0.8 * (1 - go)} />; })}
        {smell && <G x={800} y={640} s={pop(t, Wd("corrida", "peligro") - 0.05) * 0.8} r={8}><path d="M0 -120L130 100H-130Z" fill={P.gold} stroke={INK} strokeWidth={26} strokeLinejoin="round" /><path d="M0 -120L130 100H-130Z" fill={P.gold} stroke={P.gold} strokeWidth={8} strokeLinejoin="round" /><path d="M0 -44V34" stroke={INK} strokeWidth={26} strokeLinecap="round" /><circle cx={0} cy={72} r={15} fill={INK} /></G>}
      </Layer>
      {go > 0 && <g opacity={go * 0.7}>{Array.from({ length: 22 }, (_, i) => { const y = 180 + random("l" + i) * 1500, x = 1300 - ((t * 3600 + random("lx" + i) * 2400) % 2400); return <path key={i} d={`M${x} ${y}h${200 + random("w" + i) * 300}`} stroke="#fff" strokeWidth={4 + random("s" + i) * 7} strokeLinecap="round" opacity={0.6} />; })}</g>}
    </Cam>
  );
};

/* ============ 7 · EL CORRALITO ============ */
export const Corralito: React.FC<{ t: number }> = ({ t }) => {
  const a = T("corralito1"), cor = Wd("corralito1", "corralito"), sac = Wd("corralito2", "sacar"), dos = Wd("corralito2", "doscientos"), sem = Wd("corralito2", "semana");
  const n = 9, at = (i: number) => cor - 0.42 + i * 0.075; const last = at(n - 1) + 0.13;
  const [sx, sy] = shake(t, 9 * Math.max(...Array.from({ length: n }, (_, i) => hit(t, at(i) + 0.13, 14))) + 20 * hit(t, last, 8));
  const cut = seg(t, sac - 0.25, sac + 0.15);
  const bill = segOut(t, dos, dos + 0.5);
  const ty = 1400, tx = lerp(-120, 200, segOut(t, a, a + 0.5));
  const paw = hit(t, last, 4);
  return (
    <Cam z={lerp(1.0, 1.06, seg(t, a, cor)) + 0.2 * cut} x={lerp(540, 490, cut) + sx} y={lerp(930, 1000, cut) + sy} r={wob(t, 0.2, 0.7)}>
      <Ciudad t={t} sky="storm" sun={[180, 330]} />
      <Layer>
        <Banco x={600} y={1240} s={0.9} t={t} open={0.04 + 0.16 * hit(t, dos - 0.05, 4)} brow={0.9} look={[lerp(-0.2, -0.7, cut), 0.6]} lid={0.18} sq={0.05 * hit(t, last, 5) + 0.04 * hit(t, dos, 7)} tongue={0} c="#c9c4d6" />
        {/* ahorros */}
        {Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 10); return <Bill key={i} x={330 + (i % 10) * 62 + r * 24} y={1232 - r * 34 - (i % 3) * 8} r={((i * 47) % 50) - 25} s={0.72} />; })}
        <G x={470} y={1130} s={0.62}><Coin c={P.green} label="US$" face="scared" t={t} r={wob(t, 5, 5)} /></G><G x={770} y={1140} s={0.56}><Coin c={P.green} label="US$" face="scared" t={t + 1} r={wob(t, 5, 5, 1)} /></G>
        <Glow x={620} y={1160} r={330} c="#6dffa0" o={0.35} />
        {/* corral */}
        {[1090, 1200].map((y) => <G key={y} x={595} y={y} sx={seg(t, last - 0.05, last + 0.05)}><Cel d={rr(-420, -18, 840, 40, 10)} c="#c98444" /></G>)}
        {Array.from({ length: n }, (_, i) => { const k = segIn(t, at(i), at(i) + 0.13); return k <= 0 ? null : <G key={i} x={215 + i * 95} y={lerp(100, 1290, k)} sy={1 - 0.18 * hit(t, at(i) + 0.13, 12)} r={((i * 31) % 5) - 2}><Cel d="M-36 0V-250L0 -300L36 -250V0Z" c={i % 2 ? "#e29a52" : "#f0ad60"} dx={-10}><path d="M-10 -230V-20M14 -200V-60" stroke="#a05e2c" strokeWidth={6} opacity={0.6} /></Cel><circle cx={0} cy={-202} r={7} fill={INK} /><circle cx={0} cy={-92} r={7} fill={INK} /></G>; })}
        {Array.from({ length: n }, (_, i) => <Puff key={i} x={215 + i * 95} y={1290} t={t} at={at(i) + 0.13} s={0.7} />)}
        <Shadow x={tx} y={ty} w={120} />
        <Persona k={TITO} x={tx} y={ty} s={0.94} t={t} pose={{ walk: t < a + 0.5 ? t * 15 : undefined, lean: t < cor - 0.3 ? 9 : -13 * paw + 5, turn: 0.7, L: bill > 0.6 ? [70, -330] : t < sac ? [120, -460] : [100, -390], R: bill > 0.6 ? [150, -340] : t < sac ? [180, -400] : [190, -350], bl: 34, br: -26, frontL: true, handL: bill > 0.6 ? "fist" : "open", handR: bill > 0.6 ? "fist" : "open", head: bill > 0.7 ? 11 : 0 }}
          face={bill > 0.7 ? { look: [0.7, 0.9], brow: -0.8, browY: 0.5, mouth: -1, lid: 0.12 } : { look: [0.9, -0.2], brow: -0.7, browY: 0.9, mouth: -0.5, open: 0.85, sweat: 1, pupil: 9 }} />
        {bill > 0 && <Bill x={lerp(600, tx + 112, bill)} y={lerp(1040, ty - 345, bill) - Math.sin(bill * Math.PI) * 150} r={(1 - bill) * 700 - 6 + wob(t, 1, 3)} s={0.62} />}
        <G x={lerp(655, 610, cut)} y={955} s={pop(t, cor) * lerp(1, 0.86, cut)} r={-3 + wob(t, 0.7, 1.6)}><Cel d={rr(-330, -80, 660, 158, 22)} c={P.red} /><Txt x={0} y={32} s={112}>CORRALITO</Txt></G>
      </Layer>
      <G x={540} y={420} s={pop(t, dos + 0.05)} r={-2}><Cel d={rr(-330, -150, 660, 292, 40)} c="#fff3d6" /><Txt x={0} y={46} s={210} c={P.green}>$250</Txt><G x={0} y={116} s={pop(t, sem)}><Txt x={0} y={0} s={74} c={P.red}>POR SEMANA</Txt></G></G>
      <Layer d={1.4}><Dust t={t} c="#cfe6ff" /></Layer>
    </Cam>
  );
};

/* ============ 8 · ESTALLIDO ============ */
const Fuego: React.FC<{ x: number; y: number; s: number; t: number; p: number }> = ({ x, y, s, t, p }) => (
  <G x={x} y={y} s={s}><Glow x={0} y={-70} r={270} c="#ff7a1a" o={0.7} />{["#ff4a1f", "#ff9a2e", "#ffe27a"].map((c, i) => { const h = 210 - i * 58 + wob(t, 3.4, 22, p + i), w = 88 - i * 24; return <path key={i} d={`M${-w} 0Q${-w - 10} ${-h * 0.45} ${-w * 0.35 + wob(t, 4, 9, i + p)} ${-h * 0.72}Q${-w * 0.1} ${-h * 0.5} ${wob(t, 3, 14, p)} ${-h}Q${w * 0.35} ${-h * 0.56} ${w * 0.6} ${-h * 0.62}Q${w + 14} ${-h * 0.3} ${w} 0Z`} fill={c} stroke={i ? "none" : INK} strokeWidth={9} />; })}</G>
);
const PRES: Look[] = [
  { ...MINISTRO, top: "#4b4f63", bottom: "#4b4f63", tie: "#3f7fd0", hair: "#b9b6c4", style: "side", tall: 0 },
  { ...MINISTRO, top: "#6d3b2e", bottom: "#6d3b2e", tie: "#ffc53a", hair: "#4a2b1b", style: "short", tall: 0, belly: 14 },
  { ...MINISTRO, top: "#1f6f5c", bottom: "#1f6f5c", tie: "#ff8a3c", style: "short", beard: true, tall: 0 },
  { ...MINISTRO, top: "#6a3fa0", bottom: "#6a3fa0", tie: "#3fd0c0", style: "bald", glasses: true, tall: 0, belly: 10 },
  { ...MINISTRO, top: "#232a52", bottom: "#232a52", tie: "#ef3e4a", hair: "#7d7888", style: "side", tall: 0, belly: 22 },
];
export const Estallido: React.FC<{ t: number }> = ({ t }) => {
  const a = T("estallido"), boom = Wd("estallido", "estalló"), cin = Wd("estallido", "cinco"), end = T("pesif1");
  const step = (end - 0.3 - cin) / 5; const idx = clamp(Math.floor((t - cin) / step), 0, 4), lt = t - cin - idx * step;
  const [sx, sy] = shake(t, 5 + 24 * hit(t, boom, 5)); const beat = Math.abs(Math.sin(t * 13));
  const up = seg(t, cin - 0.25, cin + 0.05); const dia = Math.round(lerp(1, 11, seg(t, Wd("estallido", "en"), Wd("estallido", "días"))));
  const people: [Look, number, number, number][] = [[OMAR, 110, 1290, 0.8], [INES, 330, 1270, 0.76], [NICO, 760, 1270, 0.76], [ROSA, 975, 1290, 0.8], [TITO, 540, 1360, 0.98]];
  const Chair = <g><Cel d="M-120 -330Q0 -440 120 -330V0H-120Z" c="#c92b4a" dx={-20}><path d="M-80 -300Q0 -380 80 -300V-120H-80Z" fill="none" stroke={P.gold} strokeWidth={10} /></Cel><Cel d={ell(0, -384, 26)} c={P.gold} /></g>;
  const ChairF = <g><Cel d={rr(-140, -120, 280, 66, 20)} c="#e23b52" /><Cel d={rr(-168, -200, 44, 210, 14)} c={P.gold} /><Cel d={rr(124, -200, 44, 210, 14)} c={P.gold} /></g>;
  return (
    <Cam z={lerp(1.3, 1.03, up)} x={540 + sx} y={lerp(1060, 890, up) + sy} r={wob(t, 0.35, 1.3)}>
      <Ciudad t={t} sky="riot" sun={[540, 900]} lamps={false} />
      <Layer d={0.7}><Fuego x={60} y={1240} s={1.5} t={t} p={0} /><Fuego x={1020} y={1240} s={1.6} t={t} p={2} /><Fuego x={400} y={1230} s={0.8} t={t} p={4} />
        {/* helicóptero */}
        <G x={lerp(150, 1150, seg(t, cin - 0.3, end))} y={lerp(470, 150, seg(t, cin - 0.3, end))} s={0.62} r={-9}><path d={`M${-190 * Math.cos(t * 60)} -98H${190 * Math.cos(t * 60)}`} stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M0 -98V-60" stroke={INK} strokeWidth={13} /><Cel d="M-90 -40Q-60 -70 20 -66Q110 -60 120 0Q110 50 10 50Q-60 50 -90 0L-250 -26L-262 -78L-232 -80L-214 -48Z" c="#dfe3f4" /><Cel d="M40 -46Q100 -40 102 2H40Z" c="#7fd3f0" /><path d="M-60 78H90M-20 50V78M50 50V78" stroke={INK} strokeWidth={11} strokeLinecap="round" /></G></Layer>
      <Layer>
        {/* sillón presidencial: entran y salen eyectados */}
        <G x={540} y={lerp(-700, 800, pop(t, cin - 0.3, 7, 8))} s={0.92}>
          <Cel d={rr(-240, 0, 480, 520, 18)} c="#b9608a" dx={-24}><path d="M-250 60H250M-250 40H250" stroke={dark("#b9608a")} strokeWidth={10} /></Cel><Cel d={rr(-270, -14, 540, 56, 14)} c={P.stone} />
          {Chair}
          {t > cin - 0.3 && PRES.map((k, i) => { if (i > idx || i < idx - 1) return null; const out = i < idx ? lt : -1; if (out > 0.5) return null; const inn = i === idx ? pop(lt, 0, 11, 16) : 1; const dir = i % 2 ? 1 : -1; return <g key={i} transform={out >= 0 ? `translate(${dir * out * 1300} ${-out * 1500 + out * out * 1600}) rotate(${dir * out * 620} 0 -260)` : `translate(0 ${lerp(-420, 0, inn)})`}>
            <Persona k={k} x={0} y={56} s={0.74} t={t + i} pose={{ noLegs: true, L: [-150, out >= 0 ? -470 : -330], R: [150, out >= 0 ? -470 : -330], bl: -26, br: 26, handL: "open", handR: "open" }} face={{ look: [0, 0.3], brow: -0.8, browY: 0.9, mouth: -0.5, open: 0.8, sweat: 1, pupil: 8 }} /></g>; })}
          {ChairF}
          <G x={0} y={150} s={1 + 0.3 * hit(lt, 0, 9)}><Cel d={ell(0, 40, 82)} c={P.gold} /><Txt x={0} y={82} s={124}>{idx + 1}</Txt></G>
        </G>
        {people.map(([k, x, y, s], i) => { const hop = Math.abs(Math.sin(t * 7 + i)) * 26, b = Math.sin(t * 13 + i * 0.5); return <g key={i}><Shadow x={x} y={y} w={100} />
          <Persona k={k} x={x} y={y - hop} s={s} t={t + i} pose={{ turn: x < 540 ? 0.3 : x > 540 ? -0.3 : 0, head: b * 5, L: [-104, -480], R: [44 - Math.max(0, b) * 70, -520 - Math.max(0, b) * 14], bl: -30, br: 44, frontL: true }}
            held={<g><G x={-104} y={-512}><Limb a={[0, 30]} b={[0, 0]} c="#3b3b52" w={16} /><Cel d="M-66 -66H66L56 10Q0 26 -56 10Z" c={["#8fa3b8", "#e8603a", "#ffc53a", "#6fae3f", "#b9c4d8"][i]} /><path d={ell(0, -66, 66, 13)} fill="#2a2440" stroke={INK} strokeWidth={7} /></G><g transform={`translate(${44 - Math.max(0, b) * 70} ${-520 - Math.max(0, b) * 14}) rotate(${-56 - b * 20})`}><Limb a={[0, 20]} b={[0, -70]} c="#c98444" w={13} /><Cel d={ell(0, -90, 21, 27)} c="#e2a562" w={7} /></g>{b > 0.75 && <path d="M-70 -640l-22 -40M-14 -620l24 -34M-110 -600l-40 -14" stroke="#ffe27a" strokeWidth={11} strokeLinecap="round" />}</g>}
            face={{ look: [0, -0.5], brow: 0.95, mouth: -0.3, open: 0.6 + 0.35 * beat, teeth: true }} /></g>; })}
      </Layer>
      <G x={250} y={330} s={pop(t, Wd("estallido", "en") - 0.05)} r={-6}><Cel d={rr(-160, -130, 320, 290, 24)} c="#fff" /><path d={rr(-160, -130, 320, 78, 24)} fill={P.red} stroke={INK} strokeWidth={8} /><Txt x={0} y={-68} s={56}>DÍA</Txt><Txt x={0} y={118} s={176} c={P.red} st="#fff" o={2}>{dia}</Txt></G>
      <Layer d={1.5}><Dust t={t} n={46} c="#ff9a3c" up={420} seed="ember" /></Layer>
      <rect width={1080} height={1920} fill="#fff" opacity={0.75 * hit(t, boom, 12)} />{void a}
    </Cam>
  );
};
export { VECINOS, light };
