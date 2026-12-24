import React from "react";
import { at, env, FPS, INK, inn, io, m, out, pop, range, rnd, sin } from "./util";
import { Char, Face } from "./rig";
import { Aus, Bill, Calendar, Can, Cart, Clock, Dust, FlyBills, Grad, Milk, Rays, Stack, Tag, Txt } from "./props";
import { Bus, Cam, Crowd, Kitchen, Room, Shop, Street } from "./sets";
const S = { stroke: INK, strokeWidth: 8, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** Cada plano recibe t = segundo absoluto del video, así todo se ancla a la palabra narrada. */
export type ShotFC = React.FC<{ t: number }>;
const talk = (t: number) => Math.min(1, (env[Math.round(t * FPS)] ?? 0) * 1.5);

/* ───── set del gancho: también es el del cierre, para que el loop empalme ───── */
const HookSet: React.FC<{ t: number; k: number; melt: number; clock: number; z: number; face: Face; tilt?: number; point?: number; bubble?: number; turn?: number }> = ({ t, k, melt, clock, z, face, tilt = 0, point = 0, bubble = 0, turn = 0 }) => {
  const hx = m(point, 0, 1, 175, 236), hy = m(point, 0, 1, -470, -720) + (point > 0.9 ? sin(k, 1.6) * 10 : 0);
  return (
    <Cam z={z} fx={540} fy={880}>
      <Kitchen />
      <Clock x={845} y={500} s={1.05} h={clock} />
      <Rays x={60} y={420} ang={38} n={3} c="#ffb35c" o={0.4} t={k} />
      <Char kind="ramon" t={k} x={540} y={1720} s={1.28} turn={turn} tilt={tilt} face={face}
        L={{ x: -150, y: -400 }} R={{ x: hx, y: hy + 70 }} bendL={1} bendR={-1 + 2 * point}
        holdL={<g transform="translate(-10 -50) rotate(-10)">{range(4).map((i) => <Bill key={i} x={-40 + i * 24} y={-i * 20} r={-34 + i * 17} s={0.86} c={i} melt={melt} t={t} />)}</g>}
        holdR={point < 0.5 ? <g transform="translate(20 -50) rotate(10)">{range(3).map((i) => <Bill key={i} x={-10 + i * 22} y={-i * 18} r={-10 + i * 18} s={0.86} c={i + 1} melt={melt} t={t + 2} />)}</g> : <g transform="rotate(-24)"><path d="M0 -10V-84" stroke={INK} strokeWidth={36} strokeLinecap="round" /><path d="M0 -10V-84" stroke="#f2b184" strokeWidth={20} strokeLinecap="round" /></g>} />
      {melt > 0.05 && range(14).map((i) => { const c = (t * 1.1 + rnd(i)) % 1; return <path key={i} d="M0 -26C-16 0 -14 16 0 16C14 16 16 0 0 -26Z" transform={`translate(${(i % 2 ? 330 : 760) + (rnd(i + 3) - 0.5) * 250} ${1190 + c * c * 560}) scale(${melt * (0.8 + rnd(i))})`} fill={["#f3b7a0", "#b7dcb0", "#c9c3ec"][i % 3]} stroke={INK} strokeWidth={6} />; })}
      {bubble > 0.01 && <g transform={`translate(285 560) scale(${bubble * 0.95}) rotate(${sin(t, 0.8) * 3})`}><g transform="scale(-1 1)"><path d="M-190 -120H190Q220 -120 220 -90V60Q220 90 190 90H-60L-130 160L-126 90H-190Q-220 90 -220 60V-90Q-220 -120 -190 -120Z" fill="#fff" {...S} strokeWidth={11} /></g><Txt y={-28} size={66} fill="#d8413a">¿UN MES?</Txt><Txt y={52} size={66} fill={INK}>¿UN DÍA?</Txt></g>}
      <Dust t={k} o={0.5} c="#ffd08a" />
    </Cam>
  );
};
export const Hook: ShotFC = ({ t }) => (
  <HookSet t={t} k={t} melt={m(t, 0, 1.9, 0.3, 1, out)} clock={5 + t * 1.6} z={m(t, 0, 0.35, 1.28, 1.12, out) + m(t, 0.35, 2.2, 0, 0.16)} tilt={sin(t, 1.8) * 4}
    face={{ open: 0.35 + 0.65 * pop(t, 0.35, 0.35), smile: -0.6, brow: -0.8, browY: 1, wide: 1.25, lookX: sin(t, 1.2) * 0.8, lookY: 0.3 }} />
);
export const Cta: ShotFC = ({ t }) => {
  const a = at("cta"), com = at("cta", 8), por = at("cta", 9), e = 52.37;
  const back = m(t, por, por + 0.7, 0, 1);
  const melt = m(t, por + 0.1, e, 0, 0.3), point = m(t, a + 0.1, a + 0.5, 0, 1) * (1 - m(t, por - 0.15, por + 0.25, 0, 1));
  const ta = talk(t);
  return <HookSet t={t - e} k={t - e} melt={melt} clock={5 + (t - e) * (0.25 + 1.35 * back)} z={m(t, a, com, 1.02, 1.2) - m(t, por, e, 0, 0.0) + m(t, por, e, 0, 0.08)} tilt={sin(t, 0.6) * 5 * (1 - back)} point={point} bubble={pop(t, com, 0.4) * (1 - m(t, por - 0.1, por + 0.15, 0, 1))}
    face={{ open: ta * (1 - back) + 0.35 * back, smile: 0.35 * (1 - back) - 0.6 * back, brow: 0.35 - 1.15 * back, browY: 0.4 + 0.6 * back, wide: 1.02 + 0.23 * back, lookX: -0.2 * (1 - back), lookY: 0.05 + 0.25 * back }} />;
};

/* ───── 1989 ───── */
export const City: ShotFC = ({ t }) => {
  const a = at("corre"), y = at("corre", 1), k = t - a;
  return <Cam z={m(k, 0, 3, 1.22, 1.02, out)} fy={m(k, 0, 2.6, 660, 960)}>
    <Street obelisk off={0} />
    <Rays x={760} y={520} ang={110} n={5} o={0.35} t={t} c="#fff0b0" />
    {range(5).map((i) => { const X = 200 + i * 60 + k * (90 + i * 24), Y = 420 + i * 46 - k * 20; return <path key={i} d={`M${X - 26} ${Y - 14 * sin(t, 2.4, i * 0.2)}Q${X - 8} ${Y - 12} ${X} ${Y}Q${X + 8} ${Y - 12} ${X + 26} ${Y - 14 * sin(t, 2.4, i * 0.2)}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />; })}
    <Bus t={t} x={m(k, 0, 3, -420, 760, (q) => q)} y={1560} s={0.95} />
    <Char kind="senora" t={t} x={960 - k * 50} y={1370} s={0.42} flip turn={0.6} fL={{ x: sin(t, 1.4) * 60 - 20, y: -26 }} fR={{ x: -sin(t, 1.4) * 60 + 20, y: -26 }} />
    <Char kind="mama" t={t} x={120 + k * 60} y={1370} s={0.42} turn={0.6} fL={{ x: sin(t, 1.5) * 60 - 20, y: -26 }} fR={{ x: -sin(t, 1.5) * 60 + 20, y: -26 }} />
    <g transform={`translate(540 640) scale(${pop(t, y, 0.5)}) rotate(${-4 + sin(t, 0.5) * 1.5})`}><rect x={-330} y={-150} width={660} height={260} rx={36} fill="#d8413a" {...S} strokeWidth={14} /><rect x={-306} y={-126} width={612} height={212} rx={24} fill="none" stroke="#ffd34d" strokeWidth={8} /><Txt y={-56} size={70} fill="#ffd34d" ls={8}>ARGENTINA</Txt><Txt y={76} size={176} o={14}>1989</Txt></g>
    <Dust t={t} o={0.4} />
  </Cam>;
};
export const Payday: ShotFC = ({ t }) => {
  const a = at("corre", 2), k = t - a, shock = m(t, at("corre", 3) + 0.15, at("corre", 3) + 0.4, 0, 1);
  return <Cam z={1.12 + k * 0.12 + shock * 0.12} fy={900}>
    <Street off={420} />
    <g transform="translate(860 1240)"><rect x={-240} y={-860} width={600} height={900} fill="#8f5a4a" {...S} strokeWidth={10} /><rect x={-190} y={-800} width={480} height={96} rx={12} fill="#2b3a63" {...S} /><Txt x={50} y={-732} size={66} fill="#ffd34d">PAGOS</Txt><rect x={-150} y={-640} width={330} height={300} rx={10} fill="#ffe6a6" {...S} strokeWidth={10} /><path d="M-90 -640V-340M-20 -640V-340M50 -640V-340M120 -640V-340" {...S} /></g>
    <g transform={`translate(${m(k, 0, 0.3, 860, 760, out)} 760)`}><path d="M200 0H0" stroke={INK} strokeWidth={76} strokeLinecap="round" /><path d="M200 0H0" stroke="#2b3a63" strokeWidth={56} strokeLinecap="round" /><circle r={38} fill="#efb48d" {...S} /></g>
    <Char kind="ramon" t={t} x={390} y={1660} s={1.15} turn={0.5 - shock * 0.5} tilt={-4 + shock * 6} face={{ open: 0.3 + shock * 0.6, smile: 0.9 - shock * 1.5, wide: 1 + shock * 0.25, brow: 0.2 - shock, browY: 0.5 + shock * 0.6, lookX: 0.7 - shock * 0.7, lookY: 0.4 }}
      L={{ x: 40, y: -430 }} R={{ x: 190, y: -470 }} bendL={1}
      holdR={<g transform={`translate(20 -60) rotate(${8 + sin(t, 2) * 3}) scale(${0.5 + 0.5 * pop(k, 0.05)})`}>{range(3).map((i) => <Bill key={i} x={-20 + i * 26} y={-70 - i * 14} r={-16 + i * 14} s={0.62} c={i} />)}<rect x={-120} y={-80} width={240} height={150} rx={8} fill="#f3e2bd" {...S} /><path d="M-120 -80L0 6L120 -80" fill="none" {...S} /><Txt y={52} size={50} fill="#8d3349">SUELDO</Txt></g>} />
    <Dust t={t} />
  </Cam>;
};
const run = (p: number, d: number) => { const q = (p + d) % 1; return q < 0.5 ? { x: 130 - q * 520, y: -26 } : { x: -130 + (q - 0.5) * 520, y: -26 - Math.sin((q - 0.5) * Math.PI * 2) * 170 }; };
export const Run: ShotFC = ({ t }) => {
  const a = at("corre", 4), k = t - a, p = (k * 2.7) % 1, off = k * 1500 + 300;
  return <Cam z={1.06} r={-2.5} fx={540 + sin(t, 5.4) * 6} fy={960 + sin(t, 5.4) * 8}>
    <Street off={off} />
    <g transform={`translate(${m(k, 0.5, 1.6, 1500, 960)} 1240)`}><rect x={-60} y={-700} width={620} height={700} fill="#f4efe2" {...S} strokeWidth={10} /><rect x={-90} y={-640} width={680} height={150} fill="#d8413a" {...S} /><Txt x={240} y={-540} size={92}>SÚPER</Txt></g>
    {range(9).map((i) => <path key={i} d={`M${((rnd(i) * 1600 - k * 3400) % 1700 + 1700) % 1700 - 300} ${500 + i * 95}h${150 + rnd(i + 2) * 200}`} stroke="#fff" strokeWidth={8} opacity={0.5} strokeLinecap="round" />)}
    <Char kind="ramon" t={t} x={m(k, 0, 1.6, 330, 560)} y={1500} s={1.08} turn={0.75} lean={14} tilt={-4} bob={-Math.abs(Math.sin(p * Math.PI * 2)) * 34} fL={run(p, 0)} fR={run(p, 0.5)} kneeL={-1} kneeR={-1}
      L={{ x: 40 + Math.sin(p * 6.283) * 170, y: -430 - Math.cos(p * 6.283) * 30 }} R={{ x: 150 - Math.sin(p * 6.283) * 140, y: -470 }} bendL={1} bendR={1}
      face={{ open: 0.55, smile: -0.4, brow: -0.6, browY: 0.7, wide: 1.15, lookX: 0.8 }}
      holdR={<g transform="translate(20 -30) rotate(20)">{range(3).map((i) => <Bill key={i} r={-20 + i * 22} x={i * 12} y={-i * 12} s={0.55} c={i} />)}</g>} />
    <FlyBills t={k + 3} n={11} vx={-1500} vy={-30} s={0.55} />
  </Cam>;
};

/* ───── supermercado ───── */
export const Prices: ShotFC = ({ t }) => {
  const a = at("precios"), hits = [a + 0.35, at("precios", 4), at("precios", 5), at("precios", 7)];
  const n = hits.filter((h) => t >= h).length, last = hits[Math.max(0, n - 1)], q = n ? t - last : 9;
  const P = [["12", "8", "24", "15"], ["14", "10", "27", "18"], ["17", "12", "31", "21"], ["21", "15", "36", "26"], ["25", "19", "42", "31"]][n];
  const press = q < 0.18 ? Math.sin((q / 0.18) * Math.PI) : 0;
  const big = ["24", "27", "31", "36", "42"][n];
  return <Cam z={m(t, a, a + 2.2, 1, 1.13) + press * 0.02} fx={m(t, a, a + 2.2, 520, 580)} fy={920}>
    <Shop prices={P} flip={q < 0.16 ? Math.abs(Math.cos((q / 0.16) * Math.PI)) : 1} red={q < 0.3 ? 1 : 0} off={120} />
    <Rays x={520} y={130} ang={90} n={3} o={0.22} t={t} c="#fff6cf" />
    <Char kind="empleado" t={t} x={360} y={1690} s={1.18} turn={0.6} tilt={press * -5} lean={press * 4} face={{ smile: 0.7, brow: 0.3, lookX: 0.8, lookY: -0.3, open: press * 0.4, browY: press }}
      L={{ x: -130, y: -300 }} R={{ x: 215 + press * 26, y: -520 }} bendR={-1}
      holdR={<g transform={`translate(26 -34) rotate(${press * -8})`}><path d="M-30 40L-14 -40H100L130 -14V26H30L8 70Z" fill="#3a6fc4" {...S} strokeWidth={9} /><path d={`M20 30Q${24 - press * 14} 60 54 32`} fill="none" {...S} /><circle cx={40} cy={-60} r={34} fill="#fff4d8" {...S} /><circle cx={40} cy={-60} r={11} fill={INK} /><rect x={118} y={-16} width={34} height={34} fill="#cfd5dd" {...S} /></g>} />
    <g transform={`translate(800 760) scale(${1.5 + press * 0.28}) rotate(${-6 + press * 6})`}><g transform="translate(0 40)"><rect x={-95} y={-124} width={190} height={250} rx={18} fill="#fffaf0" {...S} strokeWidth={10} /><Milk y={104} s={0.62} /></g><Tag y={-96} s={1.12} n={big} fill={q < 0.3 ? "#ff5a48" : "#ffd34d"} ink={q < 0.3 ? "#fff" : INK} /></g>
    {q < 0.4 && range(10).map((i) => <path key={i} d="M0 -230V-300" transform={`translate(800 760) rotate(${i * 36}) translate(0 ${-q * 220})`} stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={1 - q * 2.5} />)}
    <Dust t={t} o={0.3} n={14} />
  </Cam>;
};
export const Grab: ShotFC = ({ t }) => {
  const a = at("leche"), g = at("leche", 2), k = t - a, reach = m(t, a, g, 0, 1), lift = m(t, g + 0.05, g + 0.45, 0, 1);
  const hx = m(reach, 0, 1, 210, 560), hy = m(reach, 0, 1, 1500, 850) + lift * 60;
  return <Cam z={1.05 + k * 0.1} fx={560} fy={900}>
    <rect x={-300} y={-300} width={1700} height={2600} fill="#5a2b43" /><defs><Grad id="gb" c={[[0, "#8a4a4e"], [1, "#3b1d38"]]} /></defs><rect x={-300} y={-300} width={1700} height={1270} fill="url(#gb)" />
    <g>{[120, 560, 1000].map((x, i) => (i !== 1 ? <Milk key={i} x={x} y={960} s={1.75} /> : null))}{[-100, 330, 780, 1200].map((x) => <Milk key={x} x={x} y={920} s={1.45} />)}<rect x={-300} y={400} width={1700} height={600} fill={INK} opacity={0.15} /></g>
    <Rays x={560} y={-100} ang={90} n={3} o={0.35} t={t} spread={10} />
    <rect x={-300} y={960} width={1700} height={150} fill="#f4efe2" {...S} strokeWidth={11} /><rect x={-300} y={1070} width={1700} height={40} fill={INK} opacity={0.25} /><Tag x={560} y={1036} s={1.5} n="42" /><rect x={-300} y={1112} width={1700} height={1200} fill="#3b1d38" />
    <Milk x={560 - lift * 60} y={960 - lift * 40 + lift * 60} s={1.8 + lift * 0.3} r={lift * -9} />
    <g transform={`translate(${hx - lift * 60} ${hy + 60})`}><path d="M0 40L-300 900" stroke={INK} strokeWidth={196} strokeLinecap="round" /><path d="M0 40L-300 900" stroke="#1c6350" strokeWidth={172} strokeLinecap="round" /><path d="M-24 40L-324 900" stroke="#2f8f6b" strokeWidth={110} strokeLinecap="round" />
      <path d="M-110 20C-130 -90 -90 -150 -10 -156C90 -160 130 -90 112 10C100 80 -90 90 -110 20Z" fill="#f2b184" {...S} strokeWidth={12} />{range(4).map((i) => <path key={i} d={`M${-20 + i * 6} ${-120 + i * 46}H${120 - reach * 10}`} stroke={INK} strokeWidth={58} strokeLinecap="round" />)}{range(4).map((i) => <path key={i} d={`M${-26 + i * 6} ${-120 + i * 46}H${120 - reach * 10}`} stroke="#f2b184" strokeWidth={38} strokeLinecap="round" />)}</g>
    <Dust t={t} />
  </Cam>;
};
export const Checkout: ShotFC = ({ t }) => {
  const a = at("leche", 4), ya = at("leche", 10), k = t - a, w = m(t, a, ya - 0.3, 0, 1, (q) => q), hit = pop(t, ya, 0.35), on = t >= ya;
  const p = (k * 2.2) % 1, walking = w < 1 ? 1 : 0;
  const price = on ? Math.round(m(t, ya, ya + 0.45, 42, 58, out)) : 42;
  const shake = on ? Math.exp(-(t - ya) * 6) * 16 : 0;
  return <Cam z={m(t, ya - 0.1, ya + 0.25, 1.0, 1.2, out)} fx={540 + sin(t, 17) * shake} fy={m(t, ya, ya + 0.3, 960, 880) + sin(t, 13) * shake}>
    <Shop prices={on ? ["31", "24", "58", "39"] : ["25", "19", "42", "31"]} red={on && t < ya + 0.35 ? 1 : 0} off={500} floor={1270} />
    <Char kind="cajera" t={t} x={800} y={1395} s={1.0} turn={-0.6} legs={false} face={{ lid: on ? 0.35 : 0.5, smile: on ? 0.3 : -0.1, lookX: -0.6, open: on ? talk(t) * 0.6 : 0 }} L={{ x: -170, y: -430 }} R={{ x: 60, y: -400 }} />
    <g transform="translate(720 1300)"><rect x={-260} y={-60} width={800} height={600} fill="#a8463f" {...S} strokeWidth={11} /><rect x={-300} y={-110} width={860} height={64} rx={10} fill="#e6d3ae" {...S} strokeWidth={11} /><rect x={-300} y={-106} width={240} height={30} fill={INK} opacity={0.5} /></g>
    <g transform={`translate(800 1190) scale(${1 + 0.12 * (hit - (on ? 1 : 0)) + (on ? 0.05 : 0)})`}><rect x={-20} y={-300} width={40} height={140} fill="#8b86a0" {...S} /><rect x={-150} y={-170} width={300} height={170} rx={18} fill="#e8dcc2" {...S} strokeWidth={11} />{range(12).map((i) => <rect key={i} x={-120 + (i % 4) * 44} y={-140 + Math.floor(i / 4) * 40} width={32} height={28} rx={6} fill={i === 11 ? "#d8413a" : "#fff"} {...S} strokeWidth={5} />)}<rect x={74} y={-140} width={54} height={108} rx={8} fill="#2f8f6b" {...S} strokeWidth={6} />
      <g transform="translate(0 -370)"><rect x={-210} y={-110} width={420} height={200} rx={22} fill="#2a2333" {...S} strokeWidth={12} /><rect x={-184} y={-86} width={368} height={150} rx={10} fill={on ? "#5a0f14" : "#0f2e22"} /><Aus y={42} size={150} n={String(price)} fill={on ? "#ff6a55" : "#6dff9c"} /></g></g>
    <Char kind="ramon" t={t} x={m(w, 0, 1, -60, 300, (q) => q)} y={1640} s={1.12} turn={0.6} lean={walking * 6 - (on ? hit * 7 : 0)} bob={walking * -Math.abs(Math.sin(p * 6.28)) * 18}
      fL={walking ? run(p, 0) : undefined} fR={walking ? run(p, 0.5) : undefined} kneeL={-1} kneeR={-1}
      face={{ open: on ? 0.3 + hit * 0.7 : 0.1, smile: on ? -0.7 : 0.6, brow: on ? -0.9 : 0.1, browY: on ? 1.2 : 0.2, wide: on ? 1.3 : 1, lookX: 0.8, lookY: on ? -0.5 : 0 }}
      L={{ x: on ? -190 : -60, y: on ? -640 : -350 }} R={{ x: 180, y: -430 }} bendL={on ? -1 : 1} holdR={<Milk x={26} y={50} s={0.72} r={6} />} />
    {on && range(12).map((i) => <path key={i} d="M0 -260V-350" transform={`translate(800 820) rotate(${i * 30}) translate(0 ${-(t - ya) * 200})`} stroke="#ffd34d" strokeWidth={14} strokeLinecap="round" opacity={Math.max(0, 1 - (t - ya) * 2.2)} />)}
  </Cam>;
};
export const Thief: ShotFC = ({ t }) => {
  const a = at("robo"), r = at("robo", 3), k = t - a, reach = m(t, r - 0.25, r + 0.25, 0, 1), grab = m(t, r + 0.3, r + 0.75, 0, 1), sneak = m(t, a, r - 0.2, 0, 1);
  const hx = m(reach, 0, 1, 130, 268) - grab * 130, hy = m(reach, 0, 1, -380, -330) - Math.sin(grab * Math.PI) * 170 - grab * 60;
  return <Cam z={1.1 + k * 0.05} fx={560} fy={1110}>
    <Shop prices={["31", "24", "58", "39"]} off={840} floor={1250} />
    <Rays x={540} y={130} n={3} o={0.2} t={t} c="#fff6cf" />
    <Char kind="ramon" t={t} x={870} y={1500} s={1.05} turn={0.75} tilt={sin(t, 0.7) * 5} face={{ lookX: 0.7, lookY: -0.6, brow: 0.3, smile: -0.3 }} L={{ x: -120, y: -390 }} R={{ x: 120, y: -640 }} bendR={-1} />
    <Cart x={620} y={1560} s={0.98}>{[[-90, 0, "#f0a531"], [30, 0, "#3f8fd8"], [-30, -120, "#2f8f6b"]].map(([x, y, c], i) => <Can key={i} x={x as number} y={-130 + (y as number)} c={c as string} />)}{grab < 0.02 && <Milk x={-120} y={-250} s={0.8} r={-8} />}<Can x={105} y={-130} c="#8a4fa8" /></Cart>
    <Char kind="senora" t={t} x={m(sneak, 0, 1, 40, 240)} y={1640} s={1.0} turn={0.65} lean={8 + reach * 9 - grab * 14} bob={Math.abs(sin(t, 2)) * -14 * (sneak < 1 ? 1 : 0)} tilt={-4}
      face={{ lookX: grab > 0.6 ? sin(t, 2) : 0.8, smile: 0.4 + grab * 0.6, brow: 0.5, lid: 0.2, open: grab * 0.3 }} L={{ x: -90, y: -340 }} R={{ x: hx, y: hy }} bendR={-1}
      holdR={reach > 0.95 ? <Milk x={20} y={30} s={0.8} r={-8} /> : undefined} />
  </Cam>;
};
export const OldPrice: ShotFC = ({ t }) => {
  const a = at("robo", 7), vi = at("robo", 12), k = t - a, w = pop(t, vi, 0.4);
  return <Cam z={1.1 + k * 0.06} fy={900}>
    <Shop prices={["31", "24", "58", "39"]} off={300} floor={1500} />
    <rect x={-300} y={-300} width={1700} height={2600} fill="#3b1038" opacity={0.35} />
    <Rays x={540} y={0} n={5} o={0.4} t={t} />
    <Char kind="senora" t={t} x={430} y={2020} s={1.6} turn={0.35} tilt={sin(t, 1) * 4} face={{ lookX: 0.7, lookY: 0.1, smile: 1, brow: 0.6, lid: 0.2, open: 0.12 + 0.3 * w }} L={{ x: -110, y: -330 }} R={{ x: 190, y: -470 }} bendR={-1} holdR={<Milk x={50} y={70} s={1.05} r={sin(t, 1.2) * 4 + 4}><Tag x={-6} y={-236} s={0.95 + 0.2 * w} r={-6} n="42" fill="#7ee08a" /></Milk>} />
    <g transform={`translate(790 470) scale(${pop(t, a + 0.15, 0.4)}) rotate(6)`}><Tag s={1.5} n="58" fill="#ff5a48" ink="#fff" />{w > 0.02 && <g stroke={INK} strokeLinecap="round"><path d={`M-150 70L${-150 + 300 * Math.min(1, w)} ${70 - 140 * Math.min(1, w)}`} strokeWidth={34} /><path d={`M-150 70L${-150 + 300 * Math.min(1, w)} ${70 - 140 * Math.min(1, w)}`} stroke="#fff" strokeWidth={16} /></g>}</g>
  </Cam>;
};

/* ───── banco central y dólar ───── */
export const Rewind: ShotFC = ({ t }) => {
  const a = at("banco"), f = at("banco", 3), k = t - a, idx = t < a + 0.35 ? 0 : t >= f - 0.05 ? 5 : Math.min(4, 1 + Math.floor((t - a - 0.35) / 0.18));
  const M = ["JULIO", "JUNIO", "MAYO", "ABRIL", "MARZO", "FEBRERO"];
  return <Cam z={1.04 + k * 0.05} r={sin(t, 0.3) * 1.5}>
    <defs><Grad r id="rwg" c={[[0, "#5b3f9c"], [1, "#160d33"]]} /></defs><rect x={-300} y={-300} width={1700} height={2600} fill="#160d33" /><circle cx={540} cy={820} r={1100} fill="url(#rwg)" />
    {range(18).map((i) => <path key={i} d="M0 -300L-46 -1500H46Z" transform={`translate(540 820) rotate(${i * 20 - k * 40})`} fill="#8f6be0" opacity={0.16} />)}
    <Clock x={540} y={820} s={2.9} h={8 - k * 1.4} /><rect x={-300} y={-300} width={1700} height={2600} fill="#160d33" opacity={0.42} />
    <Calendar x={540} y={830} s={1.75 + 0.12 * (pop(t, f - 0.05, 0.35) - (t > f - 0.05 ? 1 : 0))} month={M[idx]} day={idx === 5 ? "6" : String(28 - ((Math.floor(k * 40) * 7) % 27))} r={sin(t, 0.8) * 2} />
    {range(5).map((i) => { const q = (t - a - 0.35 - i * 0.18) / 0.7; return q > 0 && q < 1 ? <g key={i} opacity={1 - q}><Calendar x={540 + (i % 2 ? 1 : -1) * q * 900} y={830 - q * 700} s={1.7 - q * 0.6} r={q * 200 * (i % 2 ? 1 : -1)} month={M[i]} day={String(20 - i * 3)} /></g> : null; })}
    <Dust t={t} c="#c9b3ff" />
  </Cam>;
};
export const Bank: ShotFC = ({ t }) => {
  const a = at("banco", 4), d = at("banco", 7), k = t - a, sh = m(t, d, d + 0.22, 0, 1, inn), jolt = t > d + 0.2 ? Math.exp(-(t - d - 0.2) * 7) * 22 : 0, no = pop(t, d + 0.3, 0.35);
  return <Cam z={m(t, a, d, 1, 1.12) + m(t, d, d + 0.35, 0, 0.12)} fx={540 + sin(t, 16) * jolt} fy={m(t, a, d, 800, 900) + sin(t, 19) * jolt}>
    <Street off={200} />
    <g transform="translate(540 1300)"><rect x={-480} y={-820} width={960} height={820} fill="#e9dcc0" {...S} strokeWidth={12} /><path d="M-540 -820L0 -1080L540 -820Z" fill="#f5ebd4" {...S} strokeWidth={12} /><circle cy={-908} r={54} fill="#ffcf4a" {...S} /><Aus x={0} y={-882} size={70} n="" />
      <rect x={-530} y={-840} width={1060} height={130} fill="#d6c39d" {...S} strokeWidth={12} /><Txt y={-748} size={92} fill="#5b3a2a" ls={2}>BANCO CENTRAL</Txt>
      {[-410, -280, 280, 410].map((x) => <g key={x}><rect x={x - 42} y={-690} width={84} height={650} fill="#fbf3e2" {...S} strokeWidth={10} /><path d={`M${x - 16} -670V-60M${x + 8} -670V-60`} stroke={INK} strokeWidth={5} opacity={0.3} /><rect x={x + 16} y={-684} width={24} height={640} fill={INK} opacity={0.15} /><rect x={x - 58} y={-706} width={116} height={34} fill="#d6c39d" {...S} /><rect x={x - 58} y={-50} width={116} height={50} fill="#d6c39d" {...S} /></g>)}
      <clipPath id="wnd"><rect x={-200} y={-640} width={400} height={440} /></clipPath><rect x={-200} y={-640} width={400} height={440} fill="#ffe08a" {...S} strokeWidth={12} />
      <g clipPath="url(#wnd)"><rect x={-200} y={-640} width={400} height={440} fill="#7a4a35" /><Txt y={-570} size={56} fill="#ffe08a">DÓLARES</Txt>{range(3).map((i) => <g key={i} transform={`translate(${-110 + i * 110} -230)`}>{range(5 - Math.min(4, Math.floor(k * 2.2 + i * 0.4))).map((j) => <g key={j} transform={`translate(0 ${-j * 46})`}><rect x={-46} y={-44} width={92} height={42} rx={5} fill="#8fce8a" {...S} strokeWidth={6} /><Txt y={-8} size={38} fill="#1f5a36">$</Txt></g>)}</g>)}
        <g transform={`translate(0 ${-470 * (1 - sh)})`}><rect x={-206} y={-650} width={412} height={456} fill="#8d94a8" />{range(11).map((i) => <path key={i} d={`M-206 ${-620 + i * 41}H206`} stroke={INK} strokeWidth={7} opacity={0.7} />)}<rect x={-206} y={-216} width={412} height={24} fill="#5d6378" {...S} /></g></g>
      <rect x={-200} y={-640} width={400} height={440} fill="none" {...S} strokeWidth={14} /><rect x={-240} y={-200} width={480} height={46} fill="#d6c39d" {...S} strokeWidth={10} />
      {no > 0.01 && <g transform={`translate(0 -420) scale(${no}) rotate(-8)`}><rect x={-210} y={-90} width={420} height={180} rx={18} fill="#d8413a" {...S} strokeWidth={13} /><Txt y={-8} size={76}>SIN VENTA</Txt><Txt y={66} size={62} fill="#ffd34d">DE DÓLARES</Txt></g>}
      <path d="M-560 0H560V50H-560Z" fill="#d6c39d" {...S} /></g>
    {t > d + 0.2 && range(8).map((i) => { const q = (t - d - 0.2) * 1.6; return q < 1 ? <circle key={i} cx={540 + (i - 3.5) * 70 * (1 + q)} cy={1100 - q * 40} r={22 + q * 40} fill="#fff" opacity={0.6 * (1 - q)} /> : null; })}
    <Crowd y={1420} n={7} t={t} s={1.35} arms={sh > 0.9} jump={sh > 0.9 ? 34 : 6} c={["#8a4fa8", "#2d5fa3", "#9c2430", "#2f8f6b", "#bb6f1c"]} />
  </Cam>;
};
export const Dollar: ShotFC = ({ t }) => {
  const a = at("dolar"), ex = at("dolar", 3), dz = at("dolar", 5), mil = at("dolar", 8), e = 26.6;
  const go = m(t, ex, ex + 0.5, 0, 1, inn), alt = m(t, ex, mil + 0.6, 0, 1, io), shake = t > ex ? 7 : 2 + m(t, a, ex, 0, 5);
  const val = t < dz + 0.4 ? 17 : Math.round(17 * Math.pow(1810 / 17, m(t, dz + 0.4, mil + 0.75, 0, 1, (q) => q)));
  const space = m(alt, 0.45, 0.85, 0, 1);
  return <Cam z={m(t, a, ex, 1.12, 1.0) + m(t, mil, mil + 0.4, 0, 0.08)} fx={540 + sin(t, 13) * shake} fy={960 + sin(t, 11) * shake}>
    <defs><Grad id="sky1" c={[[0, "#3f8fc4"], [1, "#ffdf9e"]]} /><Grad id="sky2" c={[[0, "#0a0724"], [0.7, "#2b1a5e"], [1, "#7a3f8f"]]} /></defs>
    <rect x={-300} y={-300} width={1700} height={2600} fill="url(#sky1)" /><rect x={-300} y={-300} width={1700} height={2600} fill="url(#sky2)" opacity={space} />
    {range(50).map((i) => <path key={i} d={`M${rnd(i) * 1300 - 100} ${(rnd(i + 60) * 2100 + t * (500 + rnd(i) * 900)) % 2100 - 60}v${8 + 60 * go * rnd(i + 3)}`} stroke="#fff" strokeWidth={4 + rnd(i + 5) * 5} strokeLinecap="round" opacity={space} />)}
    <g transform={`translate(0 ${alt * 2300})`}>{range(6).map((i) => { const x = 90 + ((i * 397) % 1000), y = 1260 - i * 330; return <path key={i} d={`M${x - 150} ${y}q10 -80 100 -66q50 -80 140 -10q100 -10 90 76Z`} fill="#fff" {...S} opacity={0.95} />; })}
      <g transform="translate(0 340)">{range(11).map((i) => <g key={i} transform={`translate(${-160 + i * 128} ${900 - rnd(i) * 260})`}><rect width={120} height={700} fill={["#e9a35f", "#d9785f", "#efca86", "#9fb58a"][i % 4]} {...S} />{range(6).map((q) => <rect key={q} x={20 + (q % 2) * 50} y={30 + Math.floor(q / 2) * 80} width={30} height={44} fill="#7fb4c9" {...S} strokeWidth={5} />)}</g>)}<path d="M-300 1130C100 1050 900 1050 1400 1130V2600H-300Z" fill="#7a9b62" {...S} strokeWidth={10} /></g></g>
    <circle cx={920} cy={m(space, 0, 1, -400, 700)} r={120} fill="#fdf3cf" {...S} strokeWidth={10} /><g opacity={0.25} transform={`translate(920 ${m(space, 0, 1, -400, 700)})`}><circle cx={-30} cy={-30} r={30} /><circle cx={40} cy={34} r={22} /></g>
    <g transform={`translate(${540 + sin(t, 0.7) * 26 * go} ${m(t, a, ex, 1130, 1150) - go * 210}) rotate(${sin(t, 0.9) * 4 * go}) scale(${m(t, ex - 0.15, ex, 1, 1) + (t < ex ? sin(t, 9) * 0.01 : 0)})`}>
      {range(12).map((i) => { const q = (t * 2.4 + i / 12) % 1; return <circle key={i} cx={(rnd(i) - 0.5) * (80 + q * 260)} cy={250 + q * (260 + go * 460)} r={(30 + q * 90) * (t > a ? 1 : 0)} fill={q < 0.25 ? "#ffd34d" : "#f3e2d8"} stroke={INK} strokeWidth={6} opacity={(1 - q) * (0.35 + go * 0.65)} />; })}
      <path d={`M-78 200Q-100 ${330 + sin(t, 12) * 40} 0 ${440 + go * 160 + sin(t, 15) * 60}Q100 ${330 + sin(t, 11) * 40} 78 200Z`} fill="#ff7a3c" {...S} strokeWidth={10} opacity={0.4 + go * 0.6} /><path d={`M-40 200Q-50 280 0 ${330 + go * 90 + sin(t, 17) * 40}Q50 280 40 200Z`} fill="#ffe08a" opacity={0.4 + go * 0.6} />
      <path d="M-120 60L-230 210L-120 190ZM120 60L230 210L120 190Z" fill="#d8413a" {...S} strokeWidth={11} /><path d="M-130 200V-120C-130 -260 -60 -350 0 -390C60 -350 130 -260 130 -120V200Z" fill="#7fc47c" {...S} strokeWidth={12} /><path d="M50 200V-340C100 -290 130 -220 130 -120V200Z" fill="#2d7a4a" opacity={0.5} /><path d="M-74 -274C-40 -340 -20 -370 0 -390C20 -370 40 -340 74 -274Z" fill="#d8413a" {...S} strokeWidth={11} /><circle cy={-60} r={98} fill="#fff6e0" {...S} strokeWidth={11} /><Txt y={0} size={190} fill="#1f6b3d">$</Txt><path d="M-130 110H130" {...S} strokeWidth={9} /><Txt y={176} size={54} fill="#fff6e0" o={8}>DÓLAR</Txt></g>
    {t > dz - 0.25 && <g transform={`translate(540 330) scale(${pop(t, dz - 0.25, 0.4) * (1 + 0.14 * (t > mil + 0.7 ? Math.exp(-(t - mil - 0.7) * 5) : 0))})`}><rect x={-370} y={-130} width={740} height={290} rx={40} fill="#1b1016" opacity={0.9} /><rect x={-370} y={-130} width={740} height={290} rx={40} fill="none" stroke="#ffd34d" strokeWidth={10} /><Aus y={42} size={164} n={val >= 1000 ? String(val >= 1810 ? "1.800+" : "1." + String(val).slice(1)) : String(val)} fill={val > 1000 ? "#ff6a55" : "#fff"} /><Txt y={118} size={52} fill="#ffd34d" ls={1}>{t < mil + 0.7 ? "POR UN DÓLAR" : "POR DÓLAR A FIN DE AÑO"}</Txt></g>}
    {t > e && null}
  </Cam>;
};
export const July: ShotFC = ({ t }) => {
  const a = at("julio"), tr = at("julio", 5), un = at("julio", 6), day = Math.min(31, 1 + Math.floor(m(t, a + 0.3, un + 0.4, 0, 30.9, (q) => q)));
  const h = 3 + m(t, a + 0.4, tr + 0.35, 0, 6, io), fall = pop(t, tr, 0.5), sc = t > tr ? Math.exp(-(t - tr) * 6) * 14 : 0;
  return <Cam z={m(t, a, un, 1.12, 1) } fx={540 + sin(t, 15) * sc} fy={m(t, a, tr, 1040, 940) + sin(t, 18) * sc}>
    <Room c={["#2a1b52", "#7a2f5e", "#d9573f"]} />
    <Rays x={540} y={-60} n={5} o={0.4} t={t} c="#ffd08a" />
    <FlyBills t={t} n={9} vx={-60} vy={260} s={0.4} /><Calendar x={255} y={420} s={1.08} month="JULIO" day={String(day)} r={-4 + sin(t, 6) * 1.5} />
    <rect x={-60} y={1250} width={1200} height={70} rx={14} fill="#7a3b22" {...S} strokeWidth={11} />
    <Milk x={255} y={1250} s={1.35} />
    <Stack x={720} y={1250} n={Math.round(h * 1.6)} s={1.25} /><g transform={`translate(720 ${1250 - Math.round(h * 1.6) * 46 * 1.25 - 80})`}><Tag s={1.35 + 0.35 * fall} r={-5} n={String(Math.round(m(h, 3, 9, 100, 297, (q) => q)))} fill={fall > 0.3 ? "#ff5a48" : "#ffd34d"} ink={fall > 0.3 ? "#fff" : INK} /></g>
    <Char kind="ramon" t={t} x={470} y={1700} s={0.85} turn={0.5} tilt={-12 * m(t, a, tr, 0, 1)} face={{ lookX: 0.6, lookY: -1, open: 0.1 + 0.8 * Math.min(1, fall), smile: -0.6, wide: 1 + 0.3 * Math.min(1, fall), brow: -0.8, browY: 1 }} L={{ x: -105 - 40 * fall, y: -640 - 40 * fall }} R={{ x: 105 + 40 * fall, y: -640 - 40 * fall }} bendL={-1} bendR={1} />
    {fall > 0.01 && <g transform={`translate(265 850) scale(${fall}) rotate(-10)`}><Txt size={280} fill="#ffd34d" o={26}>×3</Txt></g>}
  </Cam>;
};

/* ───── hambre, saqueos, estado de sitio ───── */
export const Hunger: ShotFC = ({ t }) => {
  const a = at("hambre"), k = t - a, sw = sin(t, 0.35) * 5, op = m(t, at("hambre", 5), at("hambre", 5) + 0.35, 0, 1);
  return <Cam z={1.02 + k * 0.07} fy={930}>
    <Room c={["#10152f", "#263056", "#3e2f52"]} />
    <g transform="translate(110 420)"><rect width={230} height={300} fill="#2b3a6e" {...S} strokeWidth={11} />{range(16).map((i) => <path key={i} d={`M${(i * 53) % 220 + 6} ${(rnd(i) * 300 + t * 420) % 290}l-8 26`} stroke="#8fb6e8" strokeWidth={4} opacity={0.7} />)}<path d="M115 0V300M0 150H230" {...S} strokeWidth={10} /></g>
    <Char kind="mama" t={t} x={250} y={1480} s={0.98} legs={false} turn={0.4} tilt={6} face={{ smile: -0.8, brow: -0.9, lookX: 0.6, lookY: 0.7 }} L={{ x: -60, y: -400 }} R={{ x: 150, y: -300 }} tears={0.8} />
    <Char kind="ramon" t={t} x={840} y={1480} s={1.02} legs={false} turn={-0.4} tilt={-6} face={{ smile: -0.9, brow: -0.9, lookX: -0.6, lookY: 0.8, lid: 0.25 }} L={{ x: -170, y: -330 }} R={{ x: 90, y: -640 }} bendR={-1} />
    <Char kind="nene" t={t} x={545} y={1440} s={0.72} legs={false} turn={sin(t, 0.4) * 0.3} tilt={sin(t, 0.5) * 5} face={{ smile: -0.7, brow: -1, lookY: 0.7, wide: 1.12 }} L={{ x: -150, y: -300 }} R={{ x: 150, y: -300 }} />
    <path d="M40 1240H1040L1120 1420H-40Z" fill="#8f5636" {...S} strokeWidth={12} /><rect x={-40} y={1416} width={1160} height={44} fill="#5b3422" {...S} strokeWidth={11} /><path d="M40 1460V1900M1040 1460V1900" stroke="#5b3422" strokeWidth={60} />
    {[[230, 0], [850, 1], [545, 2]].map(([x, i]) => <g key={i} transform={`translate(${x} ${i === 2 ? 1290 : 1340})`}><ellipse rx={118} ry={36} fill="#fbf6ea" {...S} strokeWidth={9} /><ellipse rx={74} ry={20} fill="#ddd2c2" {...S} strokeWidth={5} /></g>)}
    <g transform="translate(545 1370)"><path d="M-110 -70H110L92 30Q0 60 -92 30Z" fill="#8d94a8" {...S} strokeWidth={11} /><ellipse cy={-70} rx={110} ry={28} fill="#1d1730" {...S} strokeWidth={10} /><g transform={`translate(${op * 130} ${-90 - op * 40}) rotate(${op * 38})`}><ellipse rx={112} ry={24} fill="#a8afc4" {...S} strokeWidth={10} /><circle cy={-26} r={16} fill="#d8413a" {...S} /></g>{op > 0.7 && <g fill="none" stroke="#8fa0c8" strokeWidth={7} strokeLinecap="round" opacity={0.8}><path d={`M-30 ${-110 - sin(t, 1) * 10}q16 -20 0 -40`} /></g>}</g>
    <g transform={`translate(545 -60) rotate(${sw})`}><path d="M0 0V430" {...S} strokeWidth={10} /><path d="M-130 520C-120 430 -60 410 0 410C60 410 120 430 130 520Z" fill="#d8713a" {...S} strokeWidth={11} /><circle cy={530} r={36} fill="#fff3c0" {...S} /><path d="M-110 530L-560 1700H560L110 530Z" fill="#ffd98a" opacity={0.17} style={{ mixBlendMode: "screen" }} /></g>
    <Dust t={t} o={0.35} />
  </Cam>;
};
export const Looting: ShotFC = ({ t }) => {
  const a = at("hambre", 8), sm = a + 0.22, q = t - sm, sh = q > 0 ? Math.exp(-q * 5) * 30 : 0;
  const cx = 540, cy = 800;
  return <Cam z={m(t, a - 0.2, sm, 1.25, 1.05, inn) + m(q, 0, 1.3, 0, 0.1)} fx={540 + sin(t, 14) * sh} fy={940 + sin(t, 17) * sh} r={-2}>
    <Street night off={100} />
    <g transform="translate(540 1330)"><rect x={-500} y={-880} width={1000} height={900} fill="#4a2f58" {...S} strokeWidth={12} /><rect x={-520} y={-900} width={1040} height={150} fill="#d8413a" {...S} strokeWidth={12} /><Txt y={-794} size={104}>SUPERMERCADO</Txt>
      <path d={`M-530 -750H530L560 -660H-560Z`} fill="#fff4d8" {...S} />{range(8).map((i) => <path key={i} d={`M${-530 + i * 134} -750h66l${(i - 4) * 4} 90h-68Z`} fill="#d8413a" />)}
      <rect x={-430} y={-640} width={860} height={560} fill="#ffdf94" {...S} strokeWidth={14} />{range(2).map((r) => <g key={r}><rect x={-430} y={-370 + r * 230} width={860} height={26} fill="#8f5636" {...S} />{range(9).map((i) => q > 0.25 + rnd(i + r * 9) * 0.7 ? null : <Can key={i} x={-370 + i * 92} y={-370 + r * 230} c={["#d8413a", "#3f8fd8", "#2f8f6b", "#f0a531"][(i + r) % 4]} />)}</g>)}
      {q < 0 && <g><rect x={-430} y={-640} width={860} height={560} fill="#bfe6f2" opacity={0.35} /><path d="M-380 -120L-60 -620M-280 -100L60 -640" stroke="#fff" strokeWidth={26} opacity={0.5} /></g>}
      {q >= 0 && <path d="M-430 -640H430V-80H-430ZM-300 -600L-340 -440L-390 -380L-330 -260L-380 -130L-180 -180L-60 -110L60 -190L220 -110L300 -210L390 -160L340 -320L390 -470L280 -520L200 -610L60 -560L-80 -620L-170 -550Z" fillRule="evenodd" fill="#d8f0f7" opacity={0.75} {...S} strokeWidth={6} />}</g>
    {q < 0.02 && <g transform={`translate(${m(t, a - 0.25, sm, 1000, cx)} ${m(t, a - 0.25, sm, 1500, cy, out)}) rotate(${t * 900})`}><path d="M-46 -20L-10 -46L40 -30L48 20L6 46L-40 30Z" fill="#8d94a8" {...S} strokeWidth={10} /></g>}
    {q >= 0 && range(34).map((i) => { const an = rnd(i) * 6.283, v = 300 + rnd(i + 20) * 1000, X = cx + Math.cos(an) * v * q, Y = cy + Math.sin(an) * v * q + 900 * q * q; return <path key={i} d="M-30 20L0 -40L34 24Z" transform={`translate(${X} ${Y}) rotate(${q * 700 * (rnd(i + 5) - 0.5) + i * 40}) scale(${0.6 + rnd(i + 9) * 1.3})`} fill="#dff5fb" stroke={INK} strokeWidth={6} opacity={0.92} />; })}
    {q >= 0 && q < 0.12 && <rect x={-400} y={-400} width={2000} height={2800} fill="#fff" opacity={0.75 - q * 6} />}
    {range(4).map((i) => { const K = (["mama", "empleado", "ramon", "cajera"] as const)[i], p = (t * 2.3 + i * 0.27) % 1, dir = i % 2 ? -1 : 1, X = 540 + dir * (-760 + Math.max(0, q + 0.25) * (980 + i * 170) - i * 60); return <Char key={i} kind={K} t={t} x={X} y={1540 + i * 45} s={0.82} flip={dir < 0} turn={0.7} lean={12} bob={-Math.abs(Math.sin(p * 6.28)) * 26} fL={run(p, 0)} fR={run(p, 0.5)} kneeL={-1} kneeR={-1} L={{ x: 90, y: -430 }} R={{ x: 170, y: -470 }} face={{ open: 0.6, smile: -0.5, brow: -0.7, wide: 1.1, lookX: 0.7 }} holdR={i !== 1 ? <g><Can x={-30} y={50} s={0.8} c="#f0a531" /><Milk x={50} y={50} s={0.6} /></g> : undefined} />; })}
    <Dust t={t * 2} c="#ff9a4a" o={0.8} n={34} size={7} />
    <rect x={-400} y={-400} width={2000} height={2800} fill="#ff5a2a" opacity={0.08 + 0.04 * sin(t, 3)} style={{ mixBlendMode: "screen" }} />
  </Cam>;
};
export const Siege: ShotFC = ({ t }) => {
  const a = at("sitio"), k = t - a, b = sin(t, 1.5) > 0, st = pop(t, a + 0.05, 0.4), beam = 90 + sin(t, 0.28) * 26;
  return <Cam z={1.1 - k * 0.03} fy={930}>
    <Street night off={700} />
    <rect x={-400} y={-400} width={2000} height={2800} fill={b ? "#c4152c" : "#1e49d8"} opacity={0.24} style={{ mixBlendMode: "screen" }} />
    <Rays x={200} y={-60} ang={beam} n={1} o={0.75} len={2100} c="#eef3ff" /><Rays x={900} y={-60} ang={180 - beam} n={1} o={0.6} len={2100} c="#eef3ff" />
    {[230, 545, 860].map((x, i) => <g key={i} transform={`translate(${x} ${1560 + (i % 2) * 46}) scale(${1.02})`}><ellipse cy={0} rx={140} ry={20} fill="#000" opacity={0.4} /><path d="M-96 0V-330H96V0H20V-250H-20V0Z" fill="#161229" {...S} strokeWidth={10} /><path d="M-110 -300C-130 -480 -110 -560 0 -560C110 -560 130 -480 110 -300Z" fill="#232044" {...S} strokeWidth={10} /><circle cy={-620 + sin(t, 0.5, i * 0.3) * 4} r={76} fill="#1b1836" {...S} strokeWidth={10} /><path d={`M-100 ${-624 + sin(t, 0.5, i * 0.3) * 4}C-100 -740 100 -740 100 -624Z`} fill="#2f3a5c" {...S} strokeWidth={10} /><path d="M-40 -700Q0 -724 50 -690" stroke={b ? "#ff6a6a" : "#7fa4ff"} strokeWidth={9} fill="none" strokeLinecap="round" />
      <g transform={`translate(${-10} -330)`}><rect x={-108} y={-130} width={216} height={330} rx={26} fill="#3a4672" fillOpacity={0.96} {...S} strokeWidth={11} /><rect x={-76} y={-96} width={152} height={70} rx={10} fill="#a9c4e8" opacity={0.6} {...S} strokeWidth={6} /><path d="M-90 -110V180" stroke={b ? "#ff6a6a" : "#7fa4ff"} strokeWidth={8} opacity={0.8} /></g></g>)}
    {[60, 1020].map((x, i) => <g key={i} transform={`translate(${x} 1240)`}><circle r={120} fill={b === !i ? "#ff3b3b" : "#3b6bff"} opacity={0.35} /><path d="M-36 20C-36 -50 36 -50 36 20Z" fill={b === !i ? "#ff5a5a" : "#5a86ff"} {...S} /></g>)}
    <g transform={`translate(540 520) scale(${m(st, 0, 1, 2.2, 1, (q) => q)}) rotate(-5)`} opacity={Math.min(1, st * 2)}><rect x={-430} y={-150} width={860} height={300} rx={14} fill="#f4ead2" {...S} strokeWidth={14} /><path d="M-400 -88H400" stroke={INK} strokeWidth={6} /><Txt y={-102} size={44} fill="#5b3a2a" ls={3}>DECRETO · MAYO 1989</Txt><Txt y={22} size={118} fill="#b3202b">ESTADO</Txt><Txt y={126} size={118} fill="#b3202b">DE SITIO</Txt></g>
    <Dust t={t} c="#9fb4ff" o={0.4} up={false} />
  </Cam>;
};
export const Candles: ShotFC = ({ t }) => {
  const a = at("sitio", 3), k = t - a;
  return <Cam z={1.16 - k * 0.05} fy={960 - k * 12}>
    <defs><radialGradient id="glow"><stop offset="0" stopColor="#ffb35c" stopOpacity={0.6} /><stop offset="1" stopColor="#ffb35c" stopOpacity={0} /></radialGradient><Grad r id="cng" c={[[0, "#6b2f2a"], [0.5, "#2a1330"], [1, "#0b0716"]]} /></defs><rect x={-300} y={-300} width={1700} height={2600} fill="#0b0716" /><ellipse cx={540} cy={960} rx={1000} ry={900} fill="url(#cng)" />
    {range(14).map((i) => { const row = i < 4 ? 0 : i < 9 ? 1 : 2, n = [4, 5, 5][row], c = i - [0, 4, 9][row], x = 540 + (c - (n - 1) / 2) * 200, y = 790 + row * 235, lit = pop(t, a - 0.1 + i * 0.05, 0.3), f = sin(t, 2.3 + rnd(i), i) * 7, h = 120 + rnd(i) * 40; return <g key={i} transform={`translate(${x} ${y})`}><circle cy={-h - 40} r={190} fill="url(#glow)" opacity={0.75 * lit * (0.9 + 0.1 * sin(t, 3, i * 0.3))} /><ellipse rx={70} ry={16} fill="#000" opacity={0.4} /><path d={`M-32 0V${-h}Q0 ${-h + 16} 32 ${-h}V0Q0 12 -32 0Z`} fill="#f4e6c8" {...S} strokeWidth={9} /><path d={`M8 6V${-h + 8}L32 ${-h}V0Z`} fill="#b98b6a" opacity={0.5} /><path d={`M0 ${-h}V${-h - 18}`} {...S} /><g transform={`translate(0 ${-h - 14}) scale(${lit})`}><path d={`M0 0C-30 -14 -22 -50 ${f} -86C24 -50 30 -14 0 0Z`} fill="#ff9a3c" {...S} strokeWidth={7} /><path d={`M0 -6C-12 -16 -8 -34 ${f * 0.5} -48C12 -34 12 -16 0 -6Z`} fill="#fff3c0" /></g></g>; })}
    <Dust t={t} c="#ffb35c" o={0.5} n={18} />
  </Cam>;
};

/* ───── Alfonsín ───── */
const Office: React.FC<{ t: number }> = ({ t }) => <g><Room c={["#1a1838", "#3a2c54", "#6a3f4e"]} />
  <g transform="translate(540 330)"><path d="M-190 460V0C-190 -110 -110 -170 0 -170C110 -170 190 -110 190 0V460Z" fill="#1d2a5e" {...S} strokeWidth={13} />{range(12).map((i) => <circle key={i} cx={-150 + rnd(i) * 300} cy={-90 + rnd(i + 8) * 300} r={4} fill="#fff" />)}<path d="M-190 460V330H-120V270H-50V350H30V250H100V340H190V460Z" fill="#0f1533" /><path d="M0 -170V460M-190 120H190" {...S} strokeWidth={11} /><path d="M-290 -210C-180 -100 -190 200 -250 480H-340V-210ZM290 -210C180 -100 190 200 250 480H340V-210Z" fill="#8d3349" {...S} strokeWidth={11} /></g>
  <g transform="translate(980 1240)"><path d="M0 60V-640" {...S} strokeWidth={22} /><circle cy={-650} r={20} fill="#ffcf4a" {...S} /><path d={`M0 -630C70 ${-600 + sin(t, 0.4) * 8} 90 -300 60 -120L0 -150Z`} fill="#74b8ea" {...S} strokeWidth={10} /><path d="M0 -480C50 -460 70 -300 66 -260L0 -290Z" fill="#fff" /></g></g>;
const Desk: React.FC = () => <g><path d="M60 1270H1020L1080 1350H0Z" fill="#a5653c" {...S} strokeWidth={12} /><rect x={20} y={1350} width={1040} height={600} fill="#6e3a26" {...S} strokeWidth={12} /><rect x={120} y={1410} width={840} height={420} fill="#824a30" {...S} /></g>;
export const President: ShotFC = ({ t }) => {
  const a = at("alfonsin"), k = t - a;
  return <Cam z={1.02 + k * 0.1} fy={900}>
    <Office t={t} />
    <Char kind="presidente" t={t} x={540} y={1610} s={1.2} legs={false} sash={1} tilt={sin(t, 0.5) * 3} face={{ smile: -0.35, brow: -0.5, lookX: sin(t, 0.35) * 0.6, lookY: 0.1, browY: 0.2 }} L={{ x: -170, y: -270 }} R={{ x: 170, y: -270 }} />
    <Desk />
    <g transform="translate(190 1300)">{range(6).map((i) => <rect key={i} x={-100 + rnd(i) * 16} y={-26 - i * 22} width={210} height={24} fill={i % 2 ? "#fffaf0" : "#eadfc6"} {...S} strokeWidth={6} />)}</g>
    <g transform={`translate(860 1300) rotate(${sin(t, 9) * 3 * (sin(t, 0.9) > 0 ? 1 : 0)})`}><path d="M-90 0C-90 -60 -60 -76 0 -76C60 -76 90 -60 90 0Z" fill="#c9372e" {...S} strokeWidth={10} /><circle cy={-30} r={24} fill="#fff4d8" {...S} strokeWidth={6} /><path d="M-110 -84C-100 -124 100 -124 110 -84L70 -74C50 -92 -50 -92 -70 -74Z" fill="#c9372e" {...S} strokeWidth={10} /></g>
    <Rays x={540} y={120} ang={90} n={3} o={0.25} t={t} c="#9fb4ff" /><Dust t={t} o={0.3} />
  </Cam>;
};
export const Balcony: ShotFC = ({ t }) => {
  const a = at("alfonsin", 3), k = t - a, f = (i: number) => sin(t, 1.3, i * 0.3) * 16;
  return <Cam z={m(k, 0, 2.1, 1.22, 1.02, out)} fy={m(k, 0, 2.1, 780, 960, out)}>
    <defs><Grad id="bsk" c={[[0, "#5db3e6"], [0.7, "#ffe3a0"], [1, "#ffc36b"]]} /></defs><rect x={-300} y={-300} width={1700} height={2600} fill="url(#bsk)" />
    {range(16).map((i) => <path key={i} d="M0 0L-60 -1500H60Z" transform={`translate(540 760) rotate(${i * 22.5 + t * 8})`} fill="#fff" opacity={0.22} />)}
    <g transform="translate(540 1130)"><rect x={-420} y={-720} width={840} height={800} fill="#e79a9a" {...S} strokeWidth={12} /><rect x={-450} y={-760} width={900} height={60} fill="#fbf3e2" {...S} strokeWidth={10} /><path d="M-170 0V-420C-170 -560 170 -560 170 -420V0Z" fill="#5a2f45" {...S} strokeWidth={12} />{[-300, 300].map((x) => <path key={x} d={`M${x - 70} -120V-420C${x - 70} -500 ${x + 70} -500 ${x + 70} -420V-120Z`} fill="#7fb4c9" {...S} strokeWidth={10} />)}</g>
    <Char kind="presidente" t={t} x={540} y={1330} s={0.92} legs={false} sash={1} tilt={sin(t, 1) * 4} face={{ smile: 0.9, open: 0.35, brow: 0.2, browY: 0.5 }} L={{ x: -210, y: -760 + f(0) }} R={{ x: 210, y: -760 + f(1) }} bendL={-1} bendR={1} />
    <g transform="translate(540 1130)"><rect x={-300} y={-50} width={600} height={40} rx={8} fill="#fbf3e2" {...S} strokeWidth={10} />{range(9).map((i) => <path key={i} d={`M${-260 + i * 65} -10q-18 40 0 84h10q18 -44 0 -84Z`} fill="#fbf3e2" {...S} strokeWidth={7} />)}<rect x={-310} y={70} width={620} height={40} rx={8} fill="#fbf3e2" {...S} strokeWidth={10} /></g>
    <Txt x={540} y={300} size={150} fill="#fff" o={22} rot={-3}>1983</Txt>
    {[120, 390, 760, 990].map((x, i) => <g key={i} transform={`translate(${x} ${1390 + (i % 2) * 50}) rotate(${sin(t, 0.9, i * 0.2) * 10})`}><path d="M0 200V-240" {...S} strokeWidth={14} /><path d={`M0 -240Q60 ${-260 + f(i)} 180 ${-236 - f(i)}V${-116 - f(i)}Q60 ${-140 + f(i)} 0 -120Z`} fill="#74b8ea" {...S} strokeWidth={9} /><path d={`M4 -200Q60 ${-220 + f(i)} 176 ${-196 - f(i)}V${-156 - f(i)}Q60 ${-180 + f(i)} 4 -160Z`} fill="#fff" /></g>)}
    <Crowd y={1480} n={9} t={t} arms jump={36} s={1.05} c={["#8a4fa8", "#2d5fa3", "#9c2430", "#2f8f6b", "#bb6f1c"]} /><Crowd y={1680} n={7} t={t + 1} arms jump={30} s={1.4} seed={3} c={["#5d2f7c", "#1c6350", "#2d5fa3", "#9c2430"]} />
    {range(40).map((i) => <rect key={i} x={rnd(i) * 1100} y={(rnd(i + 9) * 2000 + t * (160 + rnd(i) * 160)) % 2000} width={16} height={24} fill={["#fff", "#74b8ea", "#ffd34d"][i % 3]} transform={`rotate(${sin(t, 1, i * 0.1) * 40} ${rnd(i) * 1100} ${(rnd(i + 9) * 2000 + t * (160 + rnd(i) * 160)) % 2000})`} />)}
  </Cam>;
};
export const Exhausted: ShotFC = ({ t }) => {
  const a = at("alfonsin", 9), k = t - a, d = m(k, 0.05, 0.7, 0, 1);
  return <Cam z={1.24 + k * 0.08} fy={960}>
    <Office t={t} /><rect x={-300} y={-300} width={1700} height={2600} fill="#120a2a" opacity={0.35} />
    <Char kind="presidente" t={t} x={540} y={1640 + d * 26} s={1.2} legs={false} sash={1} lean={d * 5} headY={d * 34} tilt={d * 11} face={{ smile: -0.9, brow: -1, lookY: 0.9, lid: d * 0.55, open: 0.12 * (1 - d) }} L={{ x: m(d, 0, 1, -170, -62), y: m(d, 0, 1, -270, -790) }} R={{ x: 190, y: -260 }} bendL={1 - 2 * d} />
    <Desk /><g transform="translate(850 1310)">{range(9).map((i) => <rect key={i} x={-110 + rnd(i) * 26} y={-26 - i * 22} width={210} height={24} fill={i % 2 ? "#fffaf0" : "#eadfc6"} {...S} strokeWidth={6} />)}</g>
    <Rays x={540} y={120} ang={90} n={3} o={0.2} t={t} c="#9fb4ff" />
  </Cam>;
};
export const Handover: ShotFC = ({ t }) => {
  const a = at("entrega"), ci = at("entrega", 3), k = t - a, g = m(t, a + 0.15, a + 0.75, 0, 1), tear = m(t, ci, ci + 0.45, 0, 1, inn), slam = pop(t, ci + 0.25, 0.4);
  return <Cam z={1.0 + k * 0.05} fy={950}>
    <Room c={["#3a1d3f", "#8f3f4a", "#e08a4a"]} /><path d="M-300 1320H1400" {...S} strokeWidth={10} /><path d="M300 1320L-60 2300H1140L780 1320Z" fill="#a8323c" {...S} />
    <Rays x={540} y={-60} n={5} o={0.4} t={t} />
    <Char kind="presidente" t={t} x={230} y={1590} s={0.98} turn={0.6} tilt={g * 5} sash={0} face={{ smile: -0.5, brow: -0.8, lookX: 0.7, lookY: 0.3, lid: 0.2 }} L={{ x: 60, y: -440 }} R={{ x: m(g, 0, 1, 120, 270), y: -440 }} bendL={1} bendR={1} />
    <Char kind="sucesor" t={t} x={850} y={1590} s={0.98} turn={-0.6} tilt={sin(t, 1.2) * 3} sash={0} face={{ smile: 0.9, open: 0.25 * g, brow: 0.1, browY: 0.5, lookX: -0.6 }} L={{ x: m(g, 0, 1, -120, -260), y: -450 }} R={{ x: -40, y: -430 }} bendL={-1} bendR={-1} />
    <g transform={`translate(${m(g, 0, 1, 380, 545)} ${1150 + sin(t, 1) * 4}) scale(1.05)`}><path d="M-170 -30C-80 60 80 60 170 -30L186 30C90 130 -90 130 -186 30Z" fill="#74b8ea" {...S} strokeWidth={11} /><path d="M-176 -8C-84 84 84 84 176 -8L181 12C88 106 -88 106 -181 12Z" fill="#fff" /><circle cy={64} r={28} fill="#ffcf4a" {...S} strokeWidth={7} />{range(8).map((i) => <path key={i} d="M0 -32V-42" transform={`translate(0 64) rotate(${i * 45})`} stroke="#ffcf4a" strokeWidth={6} strokeLinecap="round" />)}</g>
    <Calendar x={540} y={510} s={1.12} month="JULIO" day="8" sub="1989" r={3 * (1 - slam)} />
    {tear < 1 && <g opacity={1 - Math.max(0, tear - 0.7) * 3}><Calendar x={540 - tear * 380} y={510 + tear * 700} s={1.13} r={-tear * 70} month="DICIEMBRE" day="10" sub="1989" c="#2d5fa3" /></g>}
    {slam > 0.01 && <g transform={`translate(${800} 700) scale(${slam * 0.92}) rotate(7)`}><rect x={-190} y={-76} width={380} height={140} rx={24} fill="#ffd34d" {...S} strokeWidth={12} /><Txt y={36} size={84} fill="#b3202b">−5 MESES</Txt></g>}
    <Dust t={t} />
  </Cam>;
};
export const Fifty: ShotFC = ({ t }) => {
  const a = at("x50"), c = at("x50", 7), fill = m(t, a + 0.1, c, 0, 1), til = m(t, a + 0.3, c + 0.2, -13, 0, io) + (t > c ? Math.exp(-(t - c) * 4) * Math.sin((t - c) * 16) * 4 : 0), n = Math.max(1, Math.round(1 + 49 * m(t, a + 0.3, c + 0.25, 0, 1, inn))), hit = pop(t, c, 0.45);
  const R = (til * Math.PI) / 180, X = 330, lx = -X * Math.cos(R), ly = -X * Math.sin(R);
  return <Cam z={m(t, a, c, 1.1, 1.0) + 0.05 * hit} fy={940}>
    <Room c={["#0f3a3f", "#1f6b5e", "#d9a03f"]} /><Rays x={540} y={-60} n={6} o={0.35} t={t} c="#ffe9a8" />
    <g transform="translate(540 1330)"><path d="M-150 0H150L110 -46H-110Z" fill="#c98a2f" {...S} strokeWidth={11} /><rect x={-20} y={-640} width={40} height={600} fill="#e8b84a" {...S} strokeWidth={11} />
      <g transform="translate(0 -640)"><path d={`M${lx} ${ly}L${-lx} ${-ly}`} stroke={INK} strokeWidth={44} strokeLinecap="round" /><path d={`M${lx} ${ly}L${-lx} ${-ly}`} stroke="#e8b84a" strokeWidth={24} strokeLinecap="round" /><circle r={36} fill="#ffcf4a" {...S} strokeWidth={10} />
        {[[lx, ly, 0], [-lx, -ly, 1]].map(([x, y, w]) => <g key={w} transform={`translate(${x} ${y})`}><path d="M0 0L-150 390M0 0L150 390" {...S} strokeWidth={7} fill="none" />{w === 0 ? <Milk y={392} s={1.15} /> : <g>{range(3).map((q) => { const cnt = Math.max(q === 1 ? 1 : 0, Math.round(fill * (q === 1 ? 13 : 9))); return <Stack key={q} x={(q - 1) * 92} y={392} n={cnt} s={0.55} seed={q} />; })}</g>}<path d="M-180 390H180C160 450 80 470 0 470C-80 470 -160 450 -180 390Z" fill="#e8b84a" {...S} strokeWidth={11} /></g>)}</g></g>
    {range(10).map((i) => { const q = ((t - a) * 1.7 + rnd(i)) % 1; return t < c + 0.1 ? <Bill key={i} x={870 + (rnd(i + 3) - 0.5) * 260} y={-100 + q * 900} r={q * 300 + i * 40} s={0.42} c={i} /> : null; })}
    <Char kind="ramon" t={t} x={540} y={1830} s={0.92} turn={0.35} tilt={sin(t, 0.7) * 6} face={{ lookX: 0.8, lookY: -0.6, smile: -0.6, open: 0.15 + 0.5 * Math.min(1, hit), brow: -0.8, browY: 0.9, wide: 1.15 }} L={{ x: -100, y: -640 }} R={{ x: 100, y: -640 }} bendL={-1} bendR={1} />
    <g transform={`translate(540 400) scale(${1 + 0.35 * Math.min(1.2, hit)}) rotate(-4)`}><Txt size={250} fill={hit > 0.1 ? "#ff5a48" : "#ffd34d"} o={28}>{`×${n}`}</Txt></g>
  </Cam>;
};
