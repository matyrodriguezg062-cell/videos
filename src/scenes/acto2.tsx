import React from "react";
import { CAST, Char, Look, walk } from "../lib/Char";
import { clamp, cue, INK, linear, mix, out, pop, prog, rnd, shake, wob } from "../lib/anim";
import { Beam, Cloud, Fire, Glow, Heli, House, layer, Rifle, Sky, Source, Stage, Stamp, Street, Txt, Volcano, Wash } from "../lib/kit";
import { Hook } from "./acto1";

type P = { t: number };
const F = { fontFamily: "'Baloo 2'", fontWeight: 800 } as const;
const Bills = (
  <g transform="rotate(-20)">{[0, 1, 2].map((i) => <rect key={i} x={-34 + i * 5} y={-30 - i * 7} width={76} height={38} rx={5} fill="#7fc98a" stroke={INK} strokeWidth={6} />)}<circle cx={14} cy={-24} r={9} fill="#3f8f5c" /></g>
);

/* 6 — LAS MARAS TOMAN EL BARRIO + torre de homicidios */
export const Maras: React.FC<P> = ({ t }) => {
  const a = cue("maras", 0);
  const y15 = cue("maras", 5);
  const n = cue("maras", 8);
  const cut = y15 - 0.1;
  if (t < cut) {
    const tint = prog(t, cue("maras", 2) - 0.05, cut - 0.1, linear);
    const cam = { z: mix(1.45, 1.22, prog(t, a, cut)), x: 150, y: 110 };
    const give = prog(t, cue("maras", 2), cue("maras", 3) + 0.1);
    return (
      <Stage>
        <Street id="m" cam={cam} t={t} mode="dusk" shutter={1} tint={tint} lamp={0.5}
          inside={<Char look={CAST.luis} x={110} y={92} s={0.7} t={t} seed={3} shadow={false} face={{ brow: -1, mouth: "sad", look: [0.2, 0] }} pose={{ armF: [20, 60] }} />}
        >
          <Char look={CAST.rosa} x={800} y={1400} s={0.94} t={t} flip pose={{ armF: [mix(20, 74, give), 14], armB: [16, 60], lean: 4, head: 6 }} face={{ brow: -1, mouth: "sad", look: [0.4, 0.7], tear: true }} inHandF={give < 0.98 ? Bills : null} />
          <Char look={CAST.mateoGang} x={548} y={1420} s={1.08} t={t} seed={1} pose={{ armF: [mix(60, 82, give), 10], armB: [-20, 40], lean: 6 }} face={{ brow: 1, mouth: "grit", look: [0.9, 0.1] }} inHandF={give >= 0.98 ? Bills : null} />
          <Char look={CAST.pandilleroMS} x={375} y={1440} s={1.04} t={t} seed={5} pose={{ armF: [40, 95], armB: [35, 95] }} face={{ brow: 1, mouth: "smile", look: [0.8, 0] }} />
        </Street>
        <Wash c="#ff8a8a" o={0.4 * tint} />
        <Txt x={540} y={400} size={140} k={pop(t, cue("maras", 2))} c="#ff3347" r={-4}>EXTORSIÓN</Txt>
      </Stage>
    );
  }
  const k = prog(t, n - 0.05, n + 1.35, linear);
  const h = 60 + k * 2900;
  const camY = -Math.max(0, h - 720) * prog(t, n, n + 0.5);
  const val = Math.round(6656 * prog(t, n - 0.05, cue("maras", 13) + 0.3, out));
  const [sx, sy] = [Math.sin(t * 80) * 7 * (k > 0 && k < 1 ? 1 : 0), Math.cos(t * 71) * 7 * (k > 0 && k < 1 ? 1 : 0)];
  const top = 1330 - h;
  return (
    <Stage>
      <g transform={`translate(0 ${-camY * 0.12})`}><Sky id="tw" stops={["#1a0b2a", "#4a1238", "#a3263f", "#ff7a4a"]} /></g>
      <g transform={`translate(0 ${-camY * 0.3})`}>{[0, 1, 2, 3, 4, 5].map((i) => <Cloud key={i} x={(i * 390) % 1200 - 40 + wob(t, 0.2, i) * 30} y={500 - i * 230} s={1 + (i % 2) * 0.4} c="#8a2f4f" />)}</g>
      <g transform={`translate(${sx} ${-camY * 0.62 + sy})`}><Volcano x={300} y={1290} s={1} c="#4a1a40" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <House key={i} seed={i} x={-60 + i * 150} y={1310} w={134} h={120 + (i % 3) * 34} c={["#8d4a4a", "#7a4560", "#a0604a"][i % 3]} roof="#4a2430" lit={0.7} />)}</g>
      <g transform={`translate(${sx} ${-camY + sy})`}>
        <rect x={-100} y={1330} width={1300} height={1100} fill="#5a3a52" stroke={INK} strokeWidth={10} />
        <rect x={300} y={top} width={480} height={h + 8} fill="#e0213c" stroke={INK} strokeWidth={14} />
        <rect x={316} y={top + 14} width={70} height={h} fill="#ff7a82" opacity={0.6} /><rect x={660} y={top} width={114} height={h} fill="#5a0a26" opacity={0.45} />
        {Array.from({ length: 60 }, (_, i) => { const y = 1290 - i * 52; return y > top + 24 ? <g key={i} opacity={0.5}>{[0, 1, 2, 3, 4, 5].map((j) => <path key={j} transform={`translate(${352 + j * 75} ${y})`} d="M-4 14V-4H-14V-12H-4V-24H4V-12H14V-4H4V14Z" fill="#2a0616" />)}</g> : null; })}
        <path d={`M300 1330l-70 24l44 10l-60 34M780 1330l80 20l-50 16l70 30`} stroke={INK} strokeWidth={10} fill="none" opacity={k > 0 ? 1 : 0} />
        <Char look={CAST.rosa} x={150} y={1420} s={0.8} t={t} pose={{ armF: [150, 25], armB: [-20, 30], lean: -6, head: -14 }} face={{ brow: -1, mouth: "o", eye: 1.3, look: [0.5, -1] }} />
        <Char look={CAST.luis} x={935} y={1420} s={0.86} t={t} flip pose={{ armF: [155, 30], lean: -6, head: -14 }} face={{ brow: -1, mouth: "o", eye: 1.2, look: [0.5, -1] }} />
      </g>
      <Glow id="tg" x={540} y={mix(1200, 720, k)} r={620} c="#ff5a4a" o={0.55} />
      <Txt x={540} y={330} size={190} k={pop(t, y15)} c="#ffd21f">2015</Txt>
      <Txt x={540} y={550} size={300} k={pop(t, n) * (1 + 0.1 * pop(t, cue("maras", 13)))} c="#fff" r={-3}>{val.toLocaleString("en-US")}</Txt>
      <Txt x={540} y={740} size={128} k={pop(t, cue("maras", 14))} c="#ff3347">HOMICIDIOS</Txt>
      <Source t={t} at={n + 0.3} y={850}>≈103 por cada 100 mil habitantes · PNC</Source>
    </Stage>
  );
};

const Podium: React.FC<{ t: number; denies?: boolean }> = ({ t, denies }) => (
  <g>
    <Char look={CAST.presidente} x={540} y={1400} s={1.42} t={t}
      pose={denies ? { armF: [104 + Math.sin(t * 17) * 13, 62], armB: [-20, 40], head: Math.sin(t * 15) * 9 } : { armF: [70 + wob(t, 1.4) * 26, 62], armB: [-52 + wob(t, 1.2, 2) * 14, -58], head: wob(t, 0.9) * 5 }}
      face={{ brow: denies ? 0.9 : 0.4, mouth: "talk", look: [denies ? 0 : wob(t, 0.4), 0.1] }} />
    <path d="M330 1130H750L716 1430H364Z" fill="#7a4a36" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><path d="M610 1130H750L716 1430H630Z" fill="#1c0b30" opacity={0.28} />
    <path d="M300 1086H780L754 1144H326Z" fill="#9a6448" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
    <circle cx={540} cy={1270} r={74} fill="#f6f2ea" stroke={INK} strokeWidth={9} /><path d="M484 1240H596V1262H484ZM484 1280H596V1302H484Z" fill="#2f6bc0" /><path d="M540 1238l12 24h-24z" fill="#ffd21f" />
    <path d="M500 1090Q470 1040 494 1000M580 1090Q610 1040 588 1000" stroke={INK} strokeWidth={9} fill="none" /><rect x={480} y={966} width={30} height={46} rx={14} fill="#3a3a46" stroke={INK} strokeWidth={6} /><rect x={574} y={966} width={30} height={46} rx={14} fill="#3a3a46" stroke={INK} strokeWidth={6} />
  </g>
);
const Flag: React.FC<{ x: number; t: number }> = ({ x, t }) => {
  const w = (y: number) => wob(t, 0.7, y) * 12;
  return <g transform={`translate(${x} 560)`}><rect x={-9} y={-30} width={18} height={860} fill="#d9b45a" stroke={INK} strokeWidth={7} />
    {["#2f6bc0", "#f6f2ea", "#2f6bc0"].map((c, i) => <path key={i} d={`M8 ${i * 118}Q90 ${i * 118 + 30 + w(1)} 190 ${i * 118 + w(2)}V${(i + 1) * 118 + w(2)}Q90 ${(i + 1) * 118 + 30 + w(1)} 8 ${(i + 1) * 118}Z`} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />)}</g>;
};
const Hall: React.FC<{ t: number; id: string }> = ({ t, id }) => (
  <g>
    <Sky id={id} stops={["#16204a", "#2d3f86", "#4a5cae"]} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-60 + i * 220} 200Q${10 + i * 220 + wob(t, 0.2, i) * 6} 800 ${-60 + i * 220} 1500H${70 + i * 220}Q${130 + i * 220} 800 ${70 + i * 220} 200Z`} fill="#24357a" stroke={INK} strokeWidth={6} />)}
    <rect x={-100} y={1380} width={1300} height={900} fill="#3a2a4e" stroke={INK} strokeWidth={9} />
    <Flag x={90} t={t} /><Flag x={800} t={t + 1} />
  </g>
);

/* 7 — PLAN CONTROL TERRITORIAL */
export const Plan: React.FC<P> = ({ t }) => {
  const a = cue("plan", 0);
  const sold = cue("plan", 9) - 0.08;
  const chart = cue("plan", 13) - 0.1;
  if (t < sold) {
    const cam = { z: mix(1.0, 1.16, prog(t, a, sold)), y: -30, sh: shake(t, cue("plan", 6), 20) };
    const fl = [0.35, 0.8, 1.15, 1.5, 1.95, 2.3];
    return (
      <Stage>
        <g transform={layer(cam, 0.5)}><Hall t={t} id="ha" /></g>
        <g transform={layer(cam, 0.7)}><Beam id="p1" x={140} y={120} a={-20} len={1400} spread={240} c="#cfe0ff" o={0.6} /><Beam id="p2" x={940} y={120} a={20} len={1400} spread={240} c="#cfe0ff" o={0.6} /></g>
        <g transform={layer(cam, 1)}><Podium t={t} /></g>
        <g transform={layer(cam, 1.5)}>{[0, 1, 2, 3, 4].map((i) => <Char key={i} look={[CAST.nina, CAST.nino, CAST.madre, CAST.luis, CAST.nino][i]} back x={30 + i * 250} y={1850 + (i % 2) * 40} s={1.05} t={t} seed={i} pose={{ armF: [i % 2 ? 165 : 150, 12 + wob(t, 2, i) * 8], armB: [-10, 0] }} inHandF={i % 2 ? <g><rect x={-44} y={-70} width={88} height={58} rx={9} fill="#2a2a33" stroke={INK} strokeWidth={7} /><circle cy={-41} r={18} fill="#9fd4ea" stroke={INK} strokeWidth={6} /></g> : null} />)}</g>
        {fl.map((f, i) => t > a + f && t < a + f + 0.1 ? <Glow key={i} id={`f${i}`} x={[200, 860, 420, 700, 160, 900][i]} y={1330} r={420} c="#fff" o={1} /> : null)}
        <Txt x={540} y={310} size={220} k={pop(t, a + 0.05)} c="#ffd21f">2019</Txt>
        <Stamp x={540} y={545} t={t} at={cue("plan", 6)} lines={["PLAN CONTROL", "TERRITORIAL"]} size={96} r={-4} c="#24408f" />
      </Stage>
    );
  }
  if (t < chart) {
    const cam = { z: mix(1.08, 1.2, prog(t, sold, chart, linear)), x: mix(-60, 60, prog(t, sold, chart, linear)), y: 40 };
    return (
      <Stage>
        <Street id="so" cam={cam} t={t} mode="day" shutter={0.6}
          sky={<Heli x={mix(-100, 1100, prog(t, sold, chart + 0.4, linear))} y={440} s={0.62} t={t} />}
          inside={<Char look={CAST.rosa} x={210} y={118} s={0.74} t={t} shadow={false} face={{ brow: -0.4, look: [-0.8, 0] }} />}>
          {[0, 1, 2, 3, 4].map((i) => <Char key={i} look={i % 2 ? CAST.policia : CAST.soldado} t={t} seed={i} x={mix(-260, 560, prog(t, sold - 0.3, chart + 0.5, linear)) + i * 190 - 160} y={1450 + (i % 2) * 34} s={1.08} pose={{ ...walk(t, 1.9, 34), armF: [48, 62], armB: [30, 70], lean: 5 }} face={{ brow: 0.9, mouth: "grit", look: [0.8, 0] }} inHandF={<Rifle r={-14} />} />)}
        </Street>
        <Txt x={540} y={400} size={92} k={pop(t, cue("plan", 9))} c="#fff" r={-3}>SOLDADOS A LA CALLE</Txt>
      </Stage>
    );
  }
  const data = [[2015, 6656], [2016, 5280], [2017, 3962], [2018, 3346], [2019, 2398], [2020, 1341]];
  const px = (i: number) => 170 + i * 152;
  const py = (v: number) => 1190 - (v / 6656) * 560;
  const k1 = prog(t, chart + 0.1, cue("plan", 17) + 0.2) * 3.45;
  const k2 = prog(t, cue("plan", 18) - 0.05, cue("plan", 19) + 0.35) * 1.55;
  const k = k1 + k2;
  const i0 = Math.min(4, Math.floor(k));
  const val = mix(data[i0][1], data[i0 + 1][1], clamp(k - i0));
  const pts = data.slice(0, i0 + 1).map(([, v], i) => [px(i), py(v)]);
  const head = [px(0) + k * 152, py(val)];
  const d = [...pts, head].map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("");
  const mark = pop(t, cue("plan", 15));
  return (
    <Stage>
      <Sky id="ch" stops={["#1b1740", "#2c2a66", "#3f4a8f"]} />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={((rnd(i + 9) * 1900 - t * 40 * (1 + rnd(i))) % 1900 + 1900) % 1900} r={20 + rnd(i + 3) * 70} fill="#5a6ac8" opacity={0.16} />)}
      <g transform={`translate(540 960) scale(${mix(1.06, 1, prog(t, chart, chart + 0.4, out))}) translate(-540 -960)`}>
        <rect x={62} y={500} width={980} height={800} rx={36} fill={INK} opacity={0.5} />
        <rect x={50} y={484} width={980} height={800} rx={36} fill="#fff6e4" stroke={INK} strokeWidth={12} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M100 ${1190 - i * 168}H980`} stroke="#d9c6a4" strokeWidth={6} />)}
        <rect x={px(3.45)} y={520} width={980 - px(3.45)} height={670} fill="#5a8fe0" opacity={0.2 * clamp(mark)} />
        <path d={`${d}L${head[0]} 1190L${px(0)} 1190Z`} fill="#e0213c" opacity={0.18} />
        <path d={d} fill="none" stroke={INK} strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" /><path d={d} fill="none" stroke="#e0213c" strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" />
        {data.map(([yr, v], i) => <g key={yr}><text x={px(i)} y={1244} textAnchor="middle" fontSize={44} fill={INK} style={F}>{yr}</text>{k >= i - 0.04 ? <g transform={`translate(${px(i)} ${py(v)}) scale(${pop(t, chart + 0.12) })`}><circle r={18} fill="#fff" stroke={INK} strokeWidth={9} /></g> : null}</g>)}
        <Txt x={px(0) + 70} y={py(6656) - 44} size={66} c="#ff3347" k={pop(t, chart + 0.15)}>6,656</Txt>
        <Txt x={px(5) - 14} y={py(1341) - 76} size={74} c="#5fd08a" k={pop(t, cue("plan", 19) + 0.3)}>1,341</Txt>
        <path d={`M${px(3.45)} 520V1190`} stroke="#24408f" strokeWidth={9} strokeDasharray="22 16" opacity={clamp(mark)} />
        <g transform={`translate(${px(3.45) + 128} 590) scale(${mark})`}><rect x={-118} y={-42} width={260} height={84} rx={18} fill="#24408f" stroke={INK} strokeWidth={9} /><text x={12} textAnchor="middle" y={16} fontSize={46} fill="#fff" style={F}>BUKELE →</text></g>
        <circle cx={head[0]} cy={head[1]} r={24 + Math.sin(t * 18) * 5} fill="#ffd21f" stroke={INK} strokeWidth={9} />
      </g>
      <Txt x={540} y={370} size={118} k={pop(t, chart + 0.05)}>HOMICIDIOS</Txt>
      <Source t={t} at={chart + 0.2}>Homicidios por año · PNC de El Salvador</Source>
    </Stage>
  );
};

/* 8 — LA ACUSACIÓN DEL PACTO */
export const Pacto: React.FC<P> = ({ t }) => {
  const a = cue("pacto", 0);
  const no = cue("pacto", 10) - 0.1;
  if (t < no) {
    const g = prog(t, cue("pacto", 6), cue("pacto", 9));
    const sw = Math.sin(t * 2.1) * 9;
    const cam = { z: mix(1.05, 1.3, prog(t, a, no)), y: 60 };
    return (
      <Stage>
        <g transform={layer(cam, 0.5)}><Sky id="pc" stops={["#0c0a1c", "#1c1838", "#2a2148"]} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${i * 180} 300V1400`} stroke="#3a3060" strokeWidth={14} opacity={0.6} />)}</g>
        <g transform={layer(cam, 1)}>
          <Char look={CAST.oficial} x={250} y={1440} s={1.2} t={t} pose={{ armF: [mix(35, 78, g), mix(40, 10, g)], armB: [20, 60], lean: 9 }} face={{ brow: 0.6, mouth: "flat", look: [0.9, 0.2], eye: 0.7 }} inHandF={g < 0.96 ? <g transform="rotate(-14)"><rect x={-24} y={-42} width={124} height={78} rx={8} fill="#f3dca8" stroke={INK} strokeWidth={8} /><path d="M-24 -42L38 8L100 -42" fill="none" stroke={INK} strokeWidth={7} /></g> : null} />
          <Char look={{ ...CAST.pandillero18, shirt: "#e9e4f2" }} x={840} y={1440} s={1.24} t={t} seed={3} flip pose={{ armF: [mix(20, 80, g), 12], armB: [20, 70], lean: 8 }} face={{ brow: 1, mouth: g > 0.8 ? "smile" : "flat", look: [0.9, 0.2], eye: 0.75 }} />
          <path d="M130 1260H950L1010 1330H70Z" fill="#8a5638" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><path d="M70 1330H1010V1376H70Z" fill="#5d3626" stroke={INK} strokeWidth={11} /><path d="M160 1376V1700M920 1376V1700" stroke={INK} strokeWidth={50} /><path d="M160 1376V1700M920 1376V1700" stroke="#5d3626" strokeWidth={28} />
        </g>
        <Wash c="#8a7ac0" o={0.75} />
        <g transform={layer(cam, 1)}><g transform={`rotate(${sw} 540 100)`}><path d="M540 -200V640" stroke={INK} strokeWidth={12} /><path d="M450 720Q460 640 540 636Q620 640 630 720Z" fill="#3f8f5c" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><ellipse cx={540} cy={722} rx={40} ry={14} fill="#fff3c0" /><Beam id="pl" x={540} y={722} a={0} len={820} spread={430} c="#ffe08a" o={0.8} /><Glow id="pg" x={540} y={730} r={230} c="#fff0b0" o={0.9} /></g></g>
        <Stamp x={540} y={400} t={t} at={cue("pacto", 2)} lines={["ACUSACIÓN DE", "EE. UU. · 2021"]} size={88} r={-4} />
        <Source t={t} at={cue("pacto", 2) + 0.2} y={560}>Fuente: Departamento del Tesoro de EE. UU.</Source>
      </Stage>
    );
  }
  const cam = { z: mix(1.5, 1.62, prog(t, no, no + 1, out)), y: -70 };
  return (
    <Stage>
      <g transform={layer(cam, 0.5)}><Hall t={t} id="hb" /></g>
      <Beam id="p3" x={540} y={-80} a={0} len={1600} spread={460} c="#cfe0ff" o={0.55} />
      <g transform={layer(cam, 1)}><Podium t={t} denies /></g>
      <g transform={`translate(790 470) scale(${pop(t, cue("pacto", 12) - 0.06)}) rotate(5)`}><path d="M-210 -120H210V90H-60L-140 170L-130 90H-210Z" fill="#fff" stroke={INK} strokeWidth={13} strokeLinejoin="round" /><text textAnchor="middle" y={46} fontSize={170} fill="#d4142f" style={F}>¡NO!</text></g>
    </Stage>
  );
};

/* 9 — 87 ASESINATOS + RÉGIMEN DE EXCEPCIÓN */
export const Excepcion: React.FC<P> = ({ t }) => {
  const a = cue("excepcion", 0);
  const n = cue("excepcion", 3);
  const resp = cue("excepcion", 12) - 0.08;
  const jail = cue("excepcion", 16) - 0.08;
  if (t < resp) {
    const hits = [n + 0.02, n + 0.3, n + 0.58];
    const sh = hits.reduce((s, b) => { const q = shake(t, b, 28, 0.35); return [s[0] + q[0], s[1] + q[1]]; }, [0, 0]) as [number, number];
    const cam = { z: mix(0.9, 1.04, prog(t, a, resp)), y: -30, r: mix(-2, 2, prog(t, a, resp, linear)), sh };
    const red = Math.sin(t * 18) > 0;
    return (
      <Stage>
        <Sky id="ca" stops={["#2a1030", "#5a1a3a", "#8a2a40"]} />
        <Glow id="cg" x={red ? 60 : 1020} y={900} r={900} c={red ? "#ff2a45" : "#3a6bff"} o={0.6} />
        <g transform={layer(cam, 1)}>
          <rect x={112} y={702} width={880} height={660} rx={30} fill={INK} opacity={0.5} />
          <rect x={95} y={680} width={890} height={660} rx={30} fill="#fff6e4" stroke={INK} strokeWidth={13} />
          <path d="M95 710Q95 680 125 680H955Q985 680 985 710V810H95Z" fill="#c23a34" stroke={INK} strokeWidth={12} />
          <text x={540} y={776} textAnchor="middle" fontSize={92} fill="#fff" style={F}>MARZO 2022</text>
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={200 + i * 132} y={646} width={20} height={66} rx={10} fill="#c9cfdd" stroke={INK} strokeWidth={7} />)}
          {Array.from({ length: 31 }, (_, d) => { const c = (d + 1) % 7; const r = Math.floor((d + 1) / 7); const x = 164 + c * 125; const y = 872 + r * 98; const h = d - 24; const hit = h >= 0 && h < 3; const k = hit ? pop(t, hits[h]) : 0;
            return <g key={d}>{hit ? <g transform={`translate(${x} ${y - 14}) scale(${k * 1.12}) rotate(${h * 40})`}><path d="M-46 -8Q-60 -44 -22 -42Q-4 -66 18 -44Q58 -48 48 -10Q66 14 36 30Q22 58 -6 40Q-44 52 -40 20Q-66 10 -46 -8Z" fill="#d4142f" stroke={INK} strokeWidth={7} /></g> : null}<text x={x} y={y + 4} textAnchor="middle" fontSize={56} fill={hit && k > 0.4 ? "#fff" : "#3a2a4e"} style={F}>{d + 1}</text></g>; })}
        </g>
        <Txt x={540} y={345} size={350} k={pop(t, n)} c="#ff3347" r={-4}>87</Txt>
        <Txt x={540} y={535} size={104} k={pop(t, cue("excepcion", 6))}>ASESINATOS</Txt>
        <Source t={t} at={cue("excepcion", 9)} y={625}>25, 26 y 27 de marzo · un fin de semana</Source>
      </Stage>
    );
  }
  if (t < jail) {
    const slam = cue("excepcion", 12) + 0.1;
    const c = prog(t, resp, slam + 0.06, (x) => x * x * x);
    const cam = { z: mix(1.05, 1.16, prog(t, slam, jail, out)), sh: shake(t, slam + 0.06, 44, 0.5) };
    return (
      <Stage>
        <g transform={layer(cam, 0.8)}><Sky id="ce" stops={["#1c2238", "#39435f", "#58657f"]} /><path d="M0 1400H1080V2000H0Z" fill="#434d66" stroke={INK} strokeWidth={9} />
          {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${(i % 5) * 230 + (Math.floor(i / 5) % 2) * 110} ${260 + Math.floor(i / 5) * 230}h160`} stroke={INK} strokeWidth={6} opacity={0.25} />)}
          <Char look={CAST.pandilleroMS} x={250} y={1460} s={1.05} t={t} seed={2} pose={{ armF: [150, 40], armB: [-150, -40], head: 10 }} face={{ brow: -0.5, mouth: "sad", look: [0, 0.8] }} />
          <Char look={CAST.pandillero18} x={830} y={1460} s={1.05} t={t} seed={4} flip pose={{ armF: [150, 40], armB: [-150, -40], head: 10 }} face={{ brow: -0.5, mouth: "sad", look: [0, 0.8] }} />
          <Char look={CAST.mateoGang} x={540} y={1500} s={1.25} t={t} pose={{ armF: [58, 104], armB: [-58, -104], head: 4 }} face={{ brow: -0.8, mouth: t > slam ? "o" : "flat", eye: 1.2 }} /></g>
        <Beam id="cb" x={860} y={100} a={28} len={1700} spread={280} c="#dfe8ff" o={0.55} />
        <g transform={layer(cam, 1.1)}><g transform={`translate(${(1 - c) * -1250} 0)`}>
          {Array.from({ length: 9 }, (_, i) => <g key={i}><path d={`M${-20 + i * 140} -200V2100`} stroke={INK} strokeWidth={56} /><path d={`M${-20 + i * 140} -200V2100`} stroke="#8d98b3" strokeWidth={36} /><path d={`M${-28 + i * 140} -200V2100`} stroke="#d3dbec" strokeWidth={9} /></g>)}
          {[700, 1330].map((y) => <g key={y}><path d={`M-120 ${y}H1200`} stroke={INK} strokeWidth={70} /><path d={`M-120 ${y}H1200`} stroke="#77829e" strokeWidth={48} /></g>)}
        </g></g>
        <Stamp x={540} y={430} t={t} at={cue("excepcion", 13)} lines={["RÉGIMEN DE", "EXCEPCIÓN"]} size={142} r={-5} />
      </Stage>
    );
  }
  const num = cue("excepcion", 18);
  const k = prog(t, jail, jail + 1.6, out);
  const cam = { z: mix(1.75, 1, k), y: mix(330, 0, k) };
  const rows = 8;
  return (
    <Stage>
      <g transform={layer(cam, 0.9)}>
        <Sky id="mp" stops={["#2c3550", "#4c5975", "#77849f"]} />
        <path d="M-400 420L400 800H680L1480 420V-300H-400Z" fill="#3c475f" stroke={INK} strokeWidth={9} />
        {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M${540 - 60 * Math.pow(1.75, i)} ${800 - 28 * Math.pow(1.72, i)}H${540 + 60 * Math.pow(1.75, i)}`} stroke={INK} strokeWidth={4 + i * 3} /><Glow id={`ml${i}`} x={540} y={800 - 30 * Math.pow(1.72, i)} r={46 * Math.pow(1.5, i)} c="#eaf2ff" o={0.9} /></g>)}
        {[-1, 1].map((s) => <g key={s}><path d={`M${540 + s * 140} 800L${540 + s * 1100} 300V2300L${540 + s * 140} 900Z`} fill="#5a6680" stroke={INK} strokeWidth={9} />{Array.from({ length: 12 }, (_, i) => { const q = Math.pow(i / 11, 1.7); const x = 540 + s * (150 + q * 900); return <path key={i} d={`M${x} ${800 - q * 470}V${900 + q * 1300}`} stroke={INK} strokeWidth={5 + q * 20} opacity={0.8} />; })}</g>)}
        <path d="M400 900H680L2000 2300H-920Z" fill="#8a95ad" stroke={INK} strokeWidth={9} />
      </g>
      <g transform={layer(cam, 1)}>
        {Array.from({ length: rows }, (_, r) => { const d = r / (rows - 1); const s = 0.17 + d * d * 0.72; const y = 930 + d * d * 560; const cols = r < 3 ? 9 : 7;
          return Array.from({ length: cols }, (_, c) => { const x = 540 + (c - (cols - 1) / 2) * 235 * s * (r < 3 ? 0.95 : 1); if (x < -130 || x > 1210) return null; const me = r === rows - 1 && c === 3;
            const L: Look = me ? CAST.mateoPrison : { ...CAST.mateoPrison, scar: false, tattoo: rnd(r * 9 + c) > 0.35, skin: ["#c98454", "#a96c46", "#b97b50", "#d49666"][(r + c) % 4] };
            return <Char key={`${r}${c}`} look={L} x={x} y={y} s={s} t={t} seed={r * 7 + c} shadow={r > 4} pose={{ armF: [-22, -50], armB: [22, 50], head: me ? 0 : 12, lean: 0 }} face={{ brow: me ? -0.8 : 0.1, mouth: me ? "sad" : "flat", look: me ? [0, 0] : [0, 0.9], eye: me ? 1 : 0.65 }} />; }); })}
      </g>
      <Wash c="#aebbe0" o={0.5} />
      <Beam id="mb" x={540} y={-100} a={wob(t, 0.35) * 16} len={2000} spread={330} c="#f2f6ff" o={0.5} />
      <Txt x={540} y={390} size={236} k={pop(t, num)} c="#ffd21f" r={-3}>{`+${Math.round(90 * prog(t, num, num + 0.6, out))} MIL`}</Txt>
      <Txt x={540} y={570} size={128} k={pop(t, cue("excepcion", 20))}>DETENIDOS</Txt>
      <Source t={t} at={num + 0.2} y={690}>Acumulado a 2026 · AFP, EFE</Source>
    </Stage>
  );
};

/* 10 — LA MISMA CALLE, DE DÍA */
export const Resultado: React.FC<P> = ({ t }) => {
  const a = cue("resultado", 0);
  const n = cue("resultado", 1);
  const cmp = cue("resultado", 5) - 0.1;
  const cam = { z: mix(1.35, 1.0, prog(t, a - 0.1, n + 0.6)), x: mix(110, 0, prog(t, a, n + 0.6)), y: mix(90, 10, prog(t, a, n + 0.6)) };
  const p = (t * 1.05) % 1;
  const Card: React.FC<{ x: number; at: number; c: string; n: string; l: string[]; r: number }> = ({ x, at, c, n: num, l, r }) => {
    const k = pop(t, at, 0.8);
    return k ? <g transform={`translate(${x} ${mix(-420, 470, k)}) rotate(${r + wob(t, 0.5, x) * 1.6} 0 -500)`}>
      <path d="M-120 -170V-900M120 -170V-900" stroke={INK} strokeWidth={9} /><rect x={-222} y={-172} width={460} height={392} rx={32} fill={INK} opacity={0.45} /><rect x={-232} y={-188} width={464} height={392} rx={32} fill="#fff6e4" stroke={INK} strokeWidth={12} /><path d="M-232 80H232V172Q232 204 200 204H-200Q-232 204 -232 172Z" fill={c} stroke={INK} strokeWidth={11} />
      <Txt x={0} y={-62} size={236} c={c}>{num}</Txt>{l.map((s, i) => <text key={i} y={128 + i * 52} textAnchor="middle" fontSize={50} fill="#fff" style={F}>{s}</text>)}</g> : null;
  };
  return (
    <Stage>
      <Street id="r" cam={cam} t={t} mode="day" shutter={prog(t, a - 0.05, a + 0.5, out)}
        inside={<Char look={CAST.rosa} x={210} y={118} s={0.74} t={t} shadow={false} pose={{ armF: [150 + Math.sin(t * 11) * 16, 14], armB: [-14, 20] }} face={{ brow: -0.1, mouth: "smile", look: [-0.7, 0.1] }} />}>
        <Char look={CAST.nino} x={190} y={1450} s={0.78} t={t} pose={{ legF: [Math.sin(p * 6.28) * 46, -20], legB: [-8, 0], armF: [-40, 20], armB: [50, 20], bob: -Math.abs(Math.sin(p * 6.28)) * 12 }} face={{ mouth: "smile", look: [0.8, 0.4], brow: -0.2 }} />
        <Char look={CAST.nina} x={530} y={1480} s={0.76} t={t} seed={2} flip pose={{ armF: [135 + wob(t, 2) * 14, 10], armB: [-130, -10], bob: -Math.abs(Math.sin(t * 7)) * 26 }} face={{ mouth: "smile", look: [0.7, 0.4], brow: -0.2 }} />
        <g transform={`translate(${mix(255, 465, p < 0.5 ? p * 2 : 2 - p * 2)} ${1440 - Math.abs(Math.sin(p * 6.28)) * 130}) rotate(${t * 420})`}><circle r={34} fill="#fff" stroke={INK} strokeWidth={8} /><path d="M0 -13l13 10l-5 15h-16l-5 -15z" fill={INK} /><path d="M0 -13V-32M13 -3L30 -10M8 12L19 26M-8 12L-19 26M-13 -3L-30 -10" stroke={INK} strokeWidth={6} /></g>
      </Street>
      {t < cmp + 0.05 ? <g><Txt x={540} y={420} size={420} k={pop(t, n)} c="#5fe08a" r={-4}>82</Txt><Txt x={540} y={640} size={116} k={pop(t, cue("resultado", 4))}>HOMICIDIOS</Txt></g> : null}
      <Card x={285} at={cmp} c="#d4142f" n="87" l={["un fin de semana", "2022"]} r={-3} />
      <Card x={795} at={cmp + 0.22} c="#2a9d5c" n="82" l={["todo el año", "2025"]} r={3} />
      <Source t={t} at={n + 0.3} y={730}>Cifras oficiales · no incluyen muertes a manos de agentes</Source>
    </Stage>
  );
};

const Frame: React.FC<{ look: Look; t: number; id: string; s?: number; flip?: boolean }> = ({ look, t, id, s = 1, flip }) => (
  <g transform={`scale(${s})`}><rect x={-88} y={-112} width={176} height={216} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={10} /><clipPath id={id}><rect x={-66} y={-90} width={132} height={172} /></clipPath><rect x={-66} y={-90} width={132} height={172} fill="#bfe0e8" /><g clipPath={`url(#${id})`}><Char look={look} x={0} y={316} s={0.78} t={t} bust shadow={false} flip={flip} face={{ mouth: "smile", brow: -0.1, look: [0.2, 0] }} pose={{ armF: [5, 0], armB: [-5, 0], head: 0 }} /></g><rect x={-66} y={-90} width={132} height={172} fill="none" stroke={INK} strokeWidth={7} /></g>
);

/* 11 — EL COSTO */
export const Costo: React.FC<P> = ({ t }) => {
  const a = cue("costo", 0);
  const c1 = cue("costo", 4) - 0.1;
  const c2 = cue("costo", 6) + 0.02;
  if (t < c1) {
    const cam = { z: mix(1.0, 1.18, prog(t, a - 0.2, c1)), y: 30 };
    return (
      <Stage>
        <g transform={layer(cam, 0.1)}><Sky id="co" stops={["#26305c", "#5a5a92", "#c98a8a", "#f0b88a"]} />{[0, 1, 2].map((i) => <Cloud key={i} x={i * 460 + wob(t, 0.1, i) * 30} y={360 + i * 90} c="#8a84b8" />)}</g>
        <g transform={layer(cam, 0.6)}>
          <rect x={-300} y={700} width={1800} height={760} fill="#8f99ae" stroke={INK} strokeWidth={11} />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-240 + i * 190} 700V1460`} stroke={INK} strokeWidth={5} opacity={0.3} />)}
          <path d={Array.from({ length: 42 }, (_, i) => `M${-300 + i * 44} 690a34 34 0 1 1 1 0`).join("")} fill="none" stroke={INK} strokeWidth={7} />
          <rect x={820} y={360} width={190} height={400} fill="#75809a" stroke={INK} strokeWidth={10} /><rect x={790} y={300} width={250} height={130} fill="#a9d4ea" stroke={INK} strokeWidth={10} /><path d="M770 300H1060L1010 240H820Z" fill="#4a546e" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        </g>
        <rect x={-100} y={1400} width={1300} height={900} fill="#6a6480" stroke={INK} strokeWidth={9} />
        <g transform={layer(cam, 1)}>
          <Char look={CAST.madre} x={150} y={1440} s={0.96} t={t} seed={4} pose={{ armF: [28, 78], armB: [24, 80] }} face={{ brow: -1, mouth: "sad" }} inHandF={<g transform="translate(-10 -6)"><Frame id="f1" look={CAST.nino} t={0.5} s={0.62} /></g>} />
          <Char look={{ ...CAST.nina, shirt: "#8c7fc4", skirt: "#4a4578" }} x={940} y={1440} s={0.98} t={t} seed={6} flip pose={{ armF: [28, 78], armB: [24, 80] }} face={{ brow: -1, mouth: "sad", tear: true }} inHandF={<g transform="translate(-10 -6) scale(-1 1)"><Frame id="f2" look={{ ...CAST.nino, shirt: "#e8a25c" }} t={0.5} s={0.62} /></g>} />
          <Char look={CAST.rosa} x={540} y={1490} s={1.36} t={t} pose={{ armF: [22, 72], armB: [-22, -72], head: 4 }} face={{ brow: -1, mouth: "sad", tear: true, look: [0, 0.2] }} />
          <g transform={`translate(545 ${1190 + wob(t, 0.5) * 4})`}><Frame id="f3" look={CAST.luis} t={0.5} s={1.12} /></g>
        </g>
        <Wash c="#a8a0d8" o={0.55} />
        <Beam id="ct" x={910} y={380} a={34 + wob(t, 0.4) * 14} len={1500} spread={210} c="#fff3c0" o={0.6} />
        <Txt x={540} y={390} size={170} k={pop(t, a + 0.08)} c="#ffd21f" r={-3}>¿EL COSTO?</Txt>
      </Stage>
    );
  }
  if (t < c2) {
    const cam = { z: mix(1.3, 1.5, prog(t, c1, c2, linear)), y: -10 };
    return (
      <Stage>
        <g transform={layer(cam, 0.6)}><Sky id="ci" stops={["#161c30", "#2c3650", "#465270"]} /></g>
        <g transform={layer(cam, 1)}><Char look={CAST.luisPrison} x={540} y={1500} s={1.35} t={t} pose={{ armF: [96, 62], armB: [-96, -62], head: -3 }} face={{ brow: -1, mouth: "sad", tear: true, eye: 1.1, look: [0, 0.1] }} /></g>
        <Beam id="cx" x={880} y={200} a={30} len={1500} spread={260} c="#dfe8ff" o={0.6} />
        <g transform={layer(cam, 1.12)}>{Array.from({ length: 7 }, (_, i) => i === 3 ? null : <g key={i}><path d={`M${66 + i * 158} -200V2200`} stroke={INK} strokeWidth={48} /><path d={`M${66 + i * 158} -200V2200`} stroke="#8d98b3" strokeWidth={30} /><path d={`M${59 + i * 158} -200V2200`} stroke="#d3dbec" strokeWidth={8} /></g>)}</g>
        <Txt x={540} y={400} size={106} k={pop(t, c1 + 0.08)} r={-3}>INOCENTES PRESOS</Txt>
        <Source t={t} at={c1 + 0.1} y={510}>Denuncias de Cristosal y Human Rights Watch</Source>
      </Stage>
    );
  }
  const k = prog(t, c2, c2 + 1.5, out);
  const cam = { z: mix(2.1, 1, k), y: mix(120, 0, k) };
  const looks = [CAST.nino, CAST.pandillero18, CAST.luis, CAST.oficial, CAST.mateo, CAST.soldado].map((l) => ({ ...l, hair: l.hair === "helmet" ? "short" as const : l.hair, tattoo: false, vest: false, scar: false, suit: false }));
  return (
    <Stage>
      <Sky id="al" stops={["#120a24", "#2a1638", "#4a2038"]} />
      <g transform={layer(cam, 1)}>
        {Array.from({ length: 5 }, (_, r) => <g key={r}>
          {Array.from({ length: 7 }, (_, c) => { const x = 540 + (c - 3) * 208; const y = 770 + r * 280; const on = pop(t, c2 + (Math.abs(c - 3) + Math.abs(r - 1)) * 0.09); return <g key={c} transform={`translate(${x} ${y})`}><Frame id={`a${r}${c}`} look={{ ...looks[(r * 3 + c * 2) % 6], shirt: ["#7a8494", "#8c7fc4", "#5cae4c", "#d9707a"][(r + c) % 4] }} t={0.5} s={0.82} /><g transform="translate(88 92)"><rect x={-11} y={-44} width={22} height={48} rx={5} fill="#fff3dc" stroke={INK} strokeWidth={6} />{on > 0.05 ? <g transform={`translate(0 -42) scale(${on * 0.27})`}><Fire x={0} y={0} t={t} seed={r * 7 + c} /></g> : null}</g></g>; })}
          <path d={`M-700 ${882 + r * 280}H1800`} stroke={INK} strokeWidth={26} /><path d={`M-700 ${882 + r * 280}H1800`} stroke="#6b4332" strokeWidth={12} />
        </g>)}
      </g>
      <Wash c="#c08a9a" o={0.5} />
      <Glow id="ag" x={540} y={1100} r={900} c="#ff9d4a" o={0.42 + wob(t, 2) * 0.05} />
      <rect width={1080} height={640} fill="#120a24" opacity={0.55} />
      <Txt x={540} y={350} size={200} k={pop(t, cue("costo", 7))} c="#ff3347" r={-3}>CIENTOS</Txt>
      <Txt x={540} y={500} size={70} k={pop(t, cue("costo", 9))}>DE MUERTES BAJO CUSTODIA</Txt>
      <Source t={t} at={cue("costo", 9)} y={606}>474 (Cristosal) a 571 (Socorro Jurídico) · 2026</Source>
    </Stage>
  );
};

/* 12 — CTA y rebobinado: el círculo se abre sobre el primer fotograma */
export const Cta: React.FC<P & { end: number }> = ({ t, end }) => {
  const a = cue("cta", 0);
  const com = cue("cta", 4);
  const back = cue("cta", 5) - 0.02;
  const tilt = wob(t, 0.42) * 9 * (1 - prog(t, back, back + 0.2));
  const b = [540 + 330 * Math.cos((tilt * Math.PI) / 180), 540 + 330 * Math.sin((tilt * Math.PI) / 180)];
  const L = [1080 - b[0], 1080 - b[1]];
  const rw = prog(t, back, end - 0.05, linear);
  const hole = prog(t, end - 0.62, end - 0.1, (x) => x * x) * 1250;
  const pan = (p: number[], c: string, child: React.ReactNode) => (
    <g transform={`translate(${p[0]} ${p[1]})`}><path d="M0 0L-170 330M0 0L170 330" stroke={INK} strokeWidth={9} /><g transform="translate(0 330)">{child}</g><path d="M-205 326H205Q180 420 0 424Q-180 420 -205 326Z" fill={c} stroke={INK} strokeWidth={12} strokeLinejoin="round" /></g>
  );
  return (
    <Stage>
      <g transform={`translate(540 960) rotate(${-rw * rw * 200}) scale(${1 - rw * 0.35}) translate(-540 -960)`}>
        <Sky id="ct1" stops={["#2f9be0", "#8fd0f0", "#ffe2a0"]} />
        <path d="M600 -900H2400V3000H480Z" fill="#2a2148" /><path d="M600 -900L480 3000" stroke={INK} strokeWidth={14} />
        <Beam id="cta1" x={60} y={100} a={-24} len={1700} spread={300} c="#fff2b8" o={0.6} />
        <Cloud x={150 + wob(t, 0.2) * 40} y={400} s={0.8} /><Cloud x={950 + wob(t, 0.2) * 40} y={330} s={0.8} c="#4a4078" />
        <rect x={-900} y={1430} width={3000} height={1500} fill="#7a7494" stroke={INK} strokeWidth={10} />
        <path d="M518 1440V560H562V1440Z" fill="#d9a83a" stroke={INK} strokeWidth={12} />
        <path d={`M${L[0]} ${L[1]}L${b[0]} ${b[1]}`} stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d={`M${L[0]} ${L[1]}L${b[0]} ${b[1]}`} stroke="#f2c74e" strokeWidth={24} strokeLinecap="round" /><circle cx={540} cy={540} r={40} fill="#f2c74e" stroke={INK} strokeWidth={12} />
        {pan(L, "#5fc9a0", <g><House x={-150} y={0} w={130} h={130} c="#f2b84b" roof="#e2483d" /><Char look={CAST.nina} x={32} y={0} s={0.42} t={t} pose={{ armF: [140, 10], armB: [-140, -10], bob: -Math.abs(Math.sin(t * 7)) * 20 }} face={{ mouth: "smile" }} /><Char look={CAST.nino} x={112} y={0} s={0.42} t={t} seed={2} pose={{ armF: [120 + wob(t, 2) * 20, 10] }} face={{ mouth: "smile" }} /></g>)}
        {pan(b, "#a34a5a", <g><rect x={-130} y={-250} width={260} height={250} fill="#3a4560" stroke={INK} strokeWidth={9} /><Char look={CAST.luisPrison} x={0} y={0} s={0.46} t={t} face={{ mouth: "sad", brow: -1, tear: true }} pose={{ armF: [80, 60], armB: [-80, -60] }} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-104 + i * 52} -250V0`} stroke="#aab4cc" strokeWidth={11} />)}<rect x={-130} y={-250} width={260} height={250} fill="none" stroke={INK} strokeWidth={11} /></g>)}
        <path d="M400 1440H680L720 1500H360Z" fill="#d9a83a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <Char look={CAST.rosa} x={540} y={1440} s={0.92} t={t} pose={{ armF: [40, 100], armB: [-30, -20], head: Math.sin(t * 3.4) * 9 }} face={{ brow: -0.7, mouth: "flat", look: [Math.sin(t * 3.4), -0.5] }} />
      </g>
      {t < back ? <g><Txt x={540} y={300} size={128} k={pop(t, a + 0.03)}>¿SEGURIDAD</Txt><Txt x={540} y={430} size={92} k={pop(t, cue("cta", 2))} c="#ffd21f">A CUALQUIER PRECIO?</Txt></g> : null}
      {t < back + 0.1 ? <g transform={`translate(540 760) scale(${pop(t, com - 0.04) * (1 + 0.04 * Math.sin(t * 16))}) rotate(-4)`}><path d="M-330 -120Q-330 -160 -290 -160H290Q330 -160 330 -120V60Q330 100 290 100H-60L-150 190L-140 100H-290Q-330 100 -330 60Z" fill="#fff" stroke={INK} strokeWidth={14} strokeLinejoin="round" /><text textAnchor="middle" y={8} fontSize={124} fill="#d4142f" style={F}>COMENTA</text><circle cx={300} cy={-150} r={52} fill="#e0213c" stroke={INK} strokeWidth={11} /><text x={300} y={-128} textAnchor="middle" fontSize={62} fill="#fff" style={F}>1</text></g> : null}
      {rw > 0 ? <g><Wash c="#6a5ac0" o={0.5 * clamp(rw * 4)} />
        <g transform={`translate(540 760) scale(${pop(t, back + 0.02)})`}><circle r={300} fill="#fff3cf" stroke={INK} strokeWidth={18} />{Array.from({ length: 12 }, (_, i) => <rect key={i} transform={`rotate(${i * 30})`} x={-8} y={-262} width={16} height={i % 3 ? 30 : 52} rx={5} fill={INK} />)}<path transform={`rotate(${-rw * 1900})`} d="M-11 30L-7 -216L0 -236L7 -216L11 30Z" fill="#d4142f" stroke={INK} strokeWidth={7} /><path transform={`rotate(${-rw * 420})`} d="M-15 26L-10 -140L0 -160L10 -140L15 26Z" fill={INK} /><circle r={20} fill="#d4142f" stroke={INK} strokeWidth={7} /></g>
        <Txt x={540} y={340} size={150} k={pop(t, back + 0.08)} c="#ffd21f">◀◀ 2015</Txt></g> : null}
      {hole > 0 ? <g><clipPath id="hole"><circle cx={540} cy={800} r={hole} /></clipPath><g clipPath="url(#hole)"><Hook t={0} /></g><circle cx={540} cy={800} r={hole} fill="none" stroke={INK} strokeWidth={26} /></g> : null}
    </Stage>
  );
};
