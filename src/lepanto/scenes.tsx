import React from "react";
import {
  at, Banner, Blast, blink, Burst, Cam, CH, Char, Cloud, DateTitle, Dust, Embers, Fig, g, Galley, Grass, H, Hammer, Head, Hills, Horse, inn, Label, Lance, Limb,
  lerp, lin, mix, OL, out, P, Par, Pennon, pop, Pose, Quill, range, rnd, S, Scene, shake, Shield, sin, Sky, Smoke, Sun, Sword, talk, TOTAL, Tree, W, Wings,
} from "./lib";
import { europe, Land, west } from "./map";

type T = { t: number };
const TXT = { fontFamily: "Baloo", fontWeight: 800, textAnchor: "middle" as const, paintOrder: "stroke" as const, stroke: OL, strokeLinejoin: "round" as const };

// ============ 0. TRES PANELES (gancho y punto de unión del loop) ============
const PANELS = ["M-60,-60 H1140 V560 L-60,740 Z", "M-60,772 L1140,592 V1130 L-60,1310 Z", "M-60,1342 L1140,1162 V1990 H-60 Z"];
const PC = ["#d9583b", "#157f91", "#7b3fb0"];
export const Panels: React.FC<{ t: number; ks?: [number, number, number]; noise?: boolean }> = ({ t, ks = [1, 1, 1] }) => (
  <g>
    <defs>{PANELS.map((d, i) => <clipPath key={i} id={"pan" + i}><path d={d} /></clipPath>)}</defs>
    <rect x={-60} y={-60} width={1200} height={2040} fill="#fff4dc" />
    {PANELS.map((d, i) => (
      <g key={i}>
        <g clipPath={`url(#pan${i})`}><g transform={`translate(540 ${[330, 950, 1580][i]}) scale(${1 + 0.35 * (ks[i] > 0 ? 1 - ks[i] : 0)}) translate(-540 ${-[330, 950, 1580][i]})`}>
          <path d={d} fill={PC[i]} />
          <Burst x={[540, 540, 560][i]} y={[330, 960, 1580][i]} t={t + i} c={mix(PC[i], "#ffe9a8", 0.5)} r0={300} o={0.75} n={26} />
          {i === 0 && (
            <g>
              <g transform="translate(215 370) scale(1.75) rotate(-5)"><Head c={CH.martel} t={t} p={{ mouth: "shout", open: 0.8 + 0.2 * sin(t, 7), brow: 1.6, look: 0.9 }} /></g>
              <g transform="translate(885 300) scale(-1.65 1.65) rotate(-5)"><Head c={CH.omeya} t={t} p={{ mouth: "shout", open: 0.75 + 0.2 * sin(t, 6.3), brow: 1.6, look: 0.9 }} /></g>
              <g transform={`translate(440 690) rotate(${21 + sin(t, 6) * 3}) scale(1.95)`}><Sword l={300} /></g>
              <g transform={`translate(680 680) rotate(${-21 - sin(t, 6) * 3}) scale(1.95)`}><Sword l={300} /></g>
              <circle cx={560} cy={390} r={150 + sin(t, 9) * 30} fill="url(#fire)" />
            </g>
          )}
          {i === 1 && (
            <g>
              <Galley t={t} x={170} y={1010} s={0.95} sail2="#274a8f" tilt={-6} />
              <Galley t={t} x={960} y={960} s={0.95} flip sail="#e8f0dc" sail2="#c9302f" crew="#fbf5e8" ph={0.4} tilt={-6} />
              <path d={`M-60,1110 ${range(14).map((j) => `q45,${-44 + sin(t, 1, j * 0.3) * 16} 90,0`).join(" ")} V1400 H-60 Z`} fill="#0e5a78" stroke={OL} strokeWidth={9} />
              <circle cx={570} cy={950} r={200 + sin(t, 8) * 26} fill="url(#fire)" />
            </g>
          )}
          {i === 2 && (
            <g>
              <Horse t={t} x={470} y={1885} s={1.36} c="#e8dccb" mane="#8a5530" cloth="#b3263c">
                <Fig seated c={CH.husar} t={t} back={<Wings t={t} />} pose={{ mouth: "shout", open: 0.8, brow: 1.4, near: [60, 95], far: [40, 80] }} near={<Lance t={t} l={430} />} nearRot={74} />
              </Horse>
              <Dust x={260} y={1900} t={t} s={2} />
            </g>
          )}
          </g>
          <path d={d} fill="#1b1024" opacity={ks[i] > 0 ? 0 : 0.62} />
          <path d={d} fill="#fff" opacity={ks[i] > 0 ? (1 - ks[i]) * 0.8 : 0} />
        </g>
        <path d={d} fill="none" stroke={OL} strokeWidth={20} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);
const Hook1: React.FC<T> = ({ t }) => {
  const hit = [0, 0.32, 0.56];
  const k = (h: number) => lerp(t, h, h + 0.22, 0, 1, out);
  const s = hit.map((h) => shake(t, h, 34, 0.25)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]) as [number, number];
  return (
    <Scene>
      <Cam z={1.03 + t * 0.06} sh={s}>
        <Panels t={t} ks={[1, k(hit[1]), k(hit[2])]} />
      </Cam>
    </Scene>
  );
};

// ============ campo tras la batalla (se reutiliza al final, en paz) ============
const Relic: React.FC<{ i: number; t: number; peace?: boolean }> = ({ i, t, peace }) => {
  const k = i % 5;
  return (
    <g>
      <ellipse cx={0} cy={4} rx={60} ry={11} fill="#1b1024" opacity={0.35} />
      {k === 0 || k === 3 ? <g transform={`rotate(${180 + (rnd(i) - 0.5) * 34}) translate(0 172)`}><g><Sword l={200} /></g></g>
        : k === 1 ? <g transform={`translate(0 -50) rotate(${rnd(i) * 40 - 20}) scale(1 .92)`}><Shield a={["#2f62b5", "#1f8f7c", "#c9302f"][i % 3]} b="#f2c14b" r={66} /></g>
          : k === 2 ? <g transform={`rotate(${(rnd(i) - 0.5) * 22}) translate(0 -60) scale(.8)`}><Banner t={peace ? t * 0.4 : t} a={["#c22f3c", "#1f8f7c", "#2f62b5"][i % 3]} b="#f4e6c8" /></g>
            : <g transform="translate(0 6) scale(.62)"><P d="M-84,0 C-82,-84 -20,-112 6,-142 C32,-112 92,-84 90,0 Z" fill={g("#a9b6c8")} /><P d="M-94,-20 H100 V8 H-94 Z" fill={g("#e0a92e")} /></g>}
      <path d="M-34,6 Q-10,-12 0,0 Q14,-14 36,6 Z" fill={peace ? "#4f9a4a" : "#3a1c30"} stroke={OL} strokeWidth={5} />
    </g>
  );
};
const Field: React.FC<{ t: number; peace?: boolean; n?: number }> = ({ t, peace, n = 60 }) => (
  <g>
    {range(n).map((i) => {
      const d = Math.sqrt((i + 0.5) / n), y = 930 + d * d * 900, s = 0.24 + d * d * 1.15;
      const x = 540 + (((i * 0.618) % 1) - 0.5) * (1150 + 900 * d);
      return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Relic i={i} t={t + i} peace={peace} /></g>;
    })}
  </g>
);
const Bird: React.FC<{ x: number; y: number; s: number; t: number; c?: string }> = ({ x, y, s, t, c = OL }) => {
  const f = Math.sin(t * 22) * 26;
  return <path d={`M-60,${-f} Q-26,${-24 - f * 0.3} 0,0 Q26,${-24 - f * 0.3} 60,${-f} Q26,${-4 - f * 0.2} 6,16 Q0,24 -6,16 Q-26,${-4 - f * 0.2} -60,${-f} Z`} fill={c} transform={`translate(${x} ${y}) scale(${s})`} />;
};
const Hook2: React.FC<T> = ({ t }) => {
  const a = S("hook2") - 0.05, k = t - a;
  return (
    <Scene>
      <Cam z={1.75 - 0.72 * lerp(k, 0, 1.15, 0, 1, out)} y={960 + 140 * (1 - lerp(k, 0, 1, 0, 1, out))} sh={shake(t, a, 20, 0.3)}>
        <Sky id="h2" a="#3a1030" b="#c23a2c" c="#f28a3a" />
        <Sun x={540} y={840} r={130} t={t} c="#ffd98a" />
        <Hills y={900} c="#5a1c3a" seed={3} /><Hills y={960} c="#42163a" seed={9} amp={30} />
        <path d="M-600,930 H1700 V2300 H-600 Z" fill="#6b2438" /><path d="M-600,1300 H1700 V2300 H-600 Z" fill="#4a1a34" opacity={0.6} />
        <Field t={t} />
        {range(12).map((i) => <Bird key={i} x={200 + rnd(i) * 700 + k * (300 * (rnd(i + 4) - 0.5) * 2)} y={1000 - k * (260 + rnd(i) * 300)} s={0.5 + rnd(i + 2) * 0.9} t={t + rnd(i)} />)}
        <Embers t={t * 2} n={34} />
      </Cam>
    </Scene>
  );
};

// ============ 1. EUROPA PARTIDA: dos personas actuales tiran del mapa ============
const Hook3: React.FC<T> = ({ t }) => {
  const a = S("hook3"), tp = at("hook3", "peleando"), kin = lerp(t, a - 0.1, a + 0.35, 0, 1, out);
  const tug = t > tp ? sin(t, 3.2) * 20 : sin(t, 0.9) * 8, rip = lerp(t, tp, tp + 0.65, 0, 1);
  const gap = rip * 58;
  const zig = range(15).map((i) => [540 + (i % 2 ? 26 : -26) + sin(i, 0.17) * 26, 330 + i * 62] as const);
  const cut = zig.slice(0, 15).map(([x, y]) => `${x},${y}`).join(" L");
  const piece = (side: -1 | 1) => (
    <g transform={`translate(${tug * 0.6 + side * gap} 0) rotate(${side * rip * 4} 540 1200)`}>
      <clipPath id={"rip" + side}><path d={`M${540 + side * 900},200 L${540},200 L${cut} L540,1300 L${540 + side * 900},1300 Z`} /></clipPath>
      <g clipPath={`url(#rip${side})`}>
        <P d="M110,380 C300,352 780,404 970,372 C990,640 948,900 976,1172 C760,1200 300,1150 104,1184 C124,900 90,640 110,380 Z" fill="#3a93a8" sw={14} />
        <clipPath id={"pm" + side}><path d="M118,390 C300,362 780,414 962,382 C982,640 940,900 966,1162 C760,1190 300,1140 114,1174 C134,900 100,640 118,390 Z" /></clipPath>
        <g clipPath={`url(#pm${side})`}><g transform="translate(0 -60)"><Land d={europe.d} /></g></g>
        {[[0.34, 46.6, "732", "#d9583b"], [21.2, 38.2, "1571", "#2f62b5"], [16.4, 48.2, "1683", "#7b3fb0"]].map(([lo, la, s, c], i) => {
          const [x, y] = europe.at(lo as number, la as number), k = pop(t, a + 0.25 + i * 0.16);
          return (
            <g key={i} transform={`translate(${x} ${y - 60}) scale(${k * 1.15})`}>
              <P d="M0,0 C-44,-50 -44,-96 0,-100 C44,-96 44,-50 0,0 Z" fill={g(c as string)} /><circle cy={-62} r={16} fill="#fff" stroke={OL} strokeWidth={6} />
              <text {...TXT} y={-114} fontSize={56} strokeWidth={14} fill="#fff">{s}</text>
            </g>
          );
        })}
      </g>
      {rip > 0 && <path d={`M${cut}`} fill="none" stroke="#fff8e8" strokeWidth={12} strokeDasharray={1400} strokeDashoffset={1400 * (1 - rip)} />}
    </g>
  );
  const man = (c: Char, x: number, flip: boolean, seed: number) => (
    <Fig c={c} t={t} x={x + tug * (flip ? 1 : 1)} y={1530} s={1.42} flip={flip}
      pose={{ lean: -15 - (t > tp ? sin(t, 3.2) * 4 : 0), near: [82, 104], far: [112, 122], mouth: t > tp ? "grit" : "flat", brow: 1.3, blink: blink(t, seed), look: 1, lookY: -0.4 }} />
  );
  return (
    <Scene>
      <Cam z={1.35 - 0.33 * kin + (t - a) * 0.015} sh={shake(t, tp, 24, 0.4)}>
        <Sky id="h3" a="#241a4a" b="#5a3f8f" c="#e0785a" />
        <Burst x={540} y={780} t={t * 0.3} c="#f2a86a" o={0.22} r0={520} n={22} />
        {range(16).map((i) => { const h = 260 + rnd(i) * 380; return <g key={i} transform={`translate(${-160 + i * 90} ${1420 - h})`}><rect width={92} height={h + 100} fill="#33245a" />{range(10).map((j) => <rect key={j} x={16 + (j % 2) * 36} y={30 + Math.floor(j / 2) * 60} width={20} height={28} fill={rnd(i * 9 + j) > 0.45 ? "#ffd98a" : "#4b3a72"} />)}</g>; })}
        <rect x={-600} y={1420} width={2300} height={900} fill="#4a2f5e" /><path d="M-600,1420 H1700" stroke={OL} strokeWidth={9} />
        {piece(-1)}{piece(1)}
        {man(CH.modA, 150, false, 1)}{man(CH.modB, 930, true, 2)}
      </Cam>
    </Scene>
  );
};

// ============ 2. POITIERS ============
const Warrior: React.FC<{ c: Char; t: number; x: number; y: number; s: number; flip?: boolean; seed?: number; shield?: [string, string]; pose?: Pose; spear?: boolean }> = ({ c, t, x, y, s, flip, seed = 0, shield = ["#2f62b5", "#f2c14b"], pose, spear }) => (
  <Fig c={c} t={t + seed} x={x} y={y + sin(t, 0.8, seed) * 3} s={s} flip={flip} frontItem far={<Shield a={shield[0]} b={shield[1]} r={88} />}
    near={spear ? <g transform="translate(0 40)"><Lance t={t} l={330} a={shield[0]} b={shield[1]} /></g> : <Sword />} nearRot={spear ? 4 : 24 + sin(t, 0.8, seed) * 4}
    pose={{ near: [-30, 60], far: [24, 60], brow: 1.2, mouth: "grit", blink: blink(t, seed), look: 0.7, ...pose }} />
);
const PoiBG: React.FC<{ t: number; dx?: number }> = ({ t, dx = 0 }) => (
  <g>
    <Sky id="poi" a="#3f8fc0" b="#f6d9a0" c="#f7c37a" />
    <Sun x={760} y={760} r={95} t={t} />
    <Par dx={dx} f={0.2}><Cloud x={150 + t * 14} y={300} s={1.1} /><Cloud x={880 + t * 9} y={440} s={0.8} o={0.9} /><Cloud x={420 + t * 6} y={640} s={0.6} o={0.8} /></Par>
    <Par dx={dx} f={0.3}><Hills y={900} c="#7fae8a" seed={2} outline={false} amp={110} /></Par>
    <Par dx={dx} f={0.45}><Hills y={980} c="#5f9a5c" seed={5} />{range(16).map((i) => <Tree key={i} t={t} x={-420 + i * 128} y={1000 + rnd(i) * 26} s={0.8 + rnd(i) * 0.5} c={i % 3 ? "#3f7a3c" : "#c98a2c"} />)}</Par>
    <Par dx={dx} f={0.8}><Hills y={1120} c="#86b04c" seed={7} amp={40} /></Par>
  </g>
);
const Poi1: React.FC<T> = ({ t }) => {
  const a = S("poi1"), k = t - a, y1 = at("poi1", "Poitiers");
  return (
    <Scene>
      <Cam z={1.0 + k * 0.1} x={540 + k * 16} sh={[shake(t, a + 0.1)[0] + shake(t, y1)[0], shake(t, a + 0.1)[1] + shake(t, y1)[1]]}>
        <PoiBG t={t} dx={-k * 26} />
        {range(7).map((i) => <Warrior key={i} c={i % 2 ? CH.franco : { ...CH.franco, body: "#c9833a" }} t={t} x={20 + i * 66} y={1230 + (i % 2) * 44} s={0.68} seed={i * 0.3} spear={i % 2 === 0} shield={i % 2 ? ["#2f62b5", "#f2c14b"] : ["#c22f3c", "#f4e6c8"]} />)}
        {range(4).map((i) => <Horse key={i} t={t} ph={i * 0.27} x={960 - k * 80 + i * 150 - 90} y={1240 + (i % 2) * 70} s={0.74} flip c={["#8a5530", "#e8dccb", "#4a3028", "#b0743c"][i]} cloth="#1f8f7c"><Fig seated c={CH.omeya} t={t + i} pose={{ near: [40, 150], brow: 1 }} near={i % 2 ? <Banner t={t} a="#1f8f7c" b="#f3ead6" l={260} /> : <Sword />} nearRot={8} /></Horse>)}
        <Dust x={1000} y={1290} t={-t + 100} s={1.2} n={14} />
        <Grass y={1300} c="#5f8f38" t={t} s={1.3} />
      </Cam>
      <DateTitle t={t} t0={a} t1={y1} year="732" place="POITIERS" c="#e0632f" />
    </Scene>
  );
};
const Poi2: React.FC<T> = ({ t }) => {
  const a = S("poi2"), f = at("poi2", "frena"), stop = lerp(t, f + 0.02, f + 0.2, 0, 1, out);
  const hx = 1200 - 410 * lerp(t, a, f + 0.05, 0, 1, lin) + 20 * stop;
  return (
    <Scene>
      <Cam z={1.0 + 0.22 * lerp(t, a, f, 0, 1, lin) - 0.12 * stop} x={lerp(t, a, f, 470, 605, lin)} y={1000} sh={shake(t, f + 0.05, 40, 0.5)}>
        <PoiBG t={t} dx={-(t - a) * 60} />
        <g transform="translate(-40 0)">{range(4).map((i) => <Warrior key={i} c={CH.franco} t={t} x={-90 + i * 120} y={1330 - i * 12} s={0.86} seed={i * 0.3} spear shield={i % 2 ? ["#c22f3c", "#f4e6c8"] : ["#2f62b5", "#f2c14b"]} />)}</g>
        <Horse t={t} x={hx} y={1460} s={1.12} flip gallop={stop > 0.4 ? 0 : 1} rear={stop * (0.9 + 0.1 * sin(t, 2))} c="#5a3626" cloth="#1f8f7c">
          <Fig seated c={CH.omeya} t={t} pose={{ near: stop > 0.5 ? [80, 150] : [60, 160], far: [50, 90], mouth: "shout", open: stop > 0.4 ? 0.9 : 0.5, wide: stop, brow: stop > 0.4 ? -0.6 : 1.2 }} near={<Sword />} nearRot={20 - stop * 40} />
        </Horse>
        <Fig c={CH.martel} t={t} x={270 + 40 * stop} y={1490} s={1.42} frontItem far={<Shield a="#c22f3c" b="#f2c14b" r={100} />} near={<Sword l={230} />} nearRot={-20 + stop * 26 + sin(t, 1.5) * 4}
          pose={{ lean: stop * 9, near: [-70 - stop * 30, -150 + stop * 10], far: [40 + stop * 34, 80 + stop * 8], brow: 1.4, mouth: stop > 0.2 ? "shout" : "flat", open: stop * 0.9, look: 0.9, blink: blink(t) }} />
        {stop > 0 && <Smoke x={620} y={1470} t0={f} t={t} s={2} c="#e9cfa2" d={1.1} dx={90} />}
        <Dust x={hx + 120} y={1460} t={100 - t} s={1.7} n={stop > 0.6 ? 0 : 14} />
        {t > f && t < f + 0.28 && <circle cx={545} cy={1160} r={240} fill="url(#fire)" opacity={1 - (t - f) / 0.28} />}
        <Grass y={1480} c="#5f8f38" t={t} s={1.7} n={18} />
      </Cam>
    </Scene>
  );
};
const Poi3: React.FC<T> = ({ t }) => {
  const a = at("poi2", "llegado"), q = at("poi2", "Al-"), k = lerp(t, a, q + 0.55, 0, 1);
  const p0 = west.at(-4.78, 37.88), p1 = west.at(0.34, 46.58), c = [p0[0] + 170, (p0[1] + p1[1]) / 2 + 30];
  const B = (u: number) => [(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * c[0] + u * u * p1[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * c[1] + u * u * p1[1]];
  const [hx, hy] = B(k), tg = B(Math.min(1, k + 0.02));
  return (
    <Scene>
      <rect width={W} height={H} fill="#2f8aa3" />
      <Cam z={1.4 - 0.2 * k} x={540 - 110 + 40 * k} y={1200 - 180 * k} r={-3 + 3 * k}>
        {range(40).map((i) => <path key={i} d="M-30,0 q15,-16 30,0 q15,16 30,0" stroke="#fff" strokeOpacity={0.35} strokeWidth={7} fill="none" strokeLinecap="round" transform={`translate(${-300 + rnd(i) * 1700 + sin(t, 0.4, rnd(i)) * 16} ${rnd(i + 50) * 2200 - 100})`} />)}
        <Land d={west.d} />
        {[0, 1, 4, 5, 6, 7].map((i) => { const [x, y] = west.at(-1.5 + i * 0.58, 42.9 - i * 0.06); return <P key={i} d="M-30,18 L0,-34 L30,18 Z" fill={g("#a98a6a")} sw={6} transform={`translate(${x} ${y})`} />; })}
        <path d={`M${p0} Q${c} ${p1}`} fill="none" stroke={OL} strokeWidth={36} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - k) + 40} pathLength={1200} />
        <path d={`M${p0} Q${c} ${p1}`} fill="none" stroke="#1f8f7c" strokeWidth={20} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - k) + 40} pathLength={1200} />
        <circle cx={p0[0]} cy={p0[1]} r={24} fill="#1f8f7c" stroke={OL} strokeWidth={9} /><circle cx={p1[0]} cy={p1[1]} r={26} fill="#e0632f" stroke={OL} strokeWidth={9} />
        <Horse t={t} x={hx} y={hy} s={0.42} flip={tg[0] < hx} cloth="#1f8f7c" c="#5a3626"><Fig seated c={CH.omeya} t={t} pose={{ near: [40, 150], brow: 1 }} near={<Banner t={t} a="#1f8f7c" b="#f3ead6" l={240} />} nearRot={6} /></Horse>
        <Label x={p1[0] + 70} y={p1[1] + 105} k={pop(t, a + 0.1)} text="POITIERS" c="#e0632f" size={58} />
        <Label x={p0[0] + 50} y={p0[1] + 90} k={pop(t, q)} text="AL-ÁNDALUS" c="#1f8f7c" size={72} r={-3} />
      </Cam>
    </Scene>
  );
};
const Bubble: React.FC<{ x: number; y: number; k: number; flip?: boolean; children: React.ReactNode }> = ({ x, y, k, flip, children }) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <P d="M-190,-170 C-236,-170 -236,-120 -236,-90 V60 C-236,120 -200,140 -160,140 H-60 L0,220 L20,140 H160 C210,140 236,110 236,60 V-90 C236,-140 220,-170 170,-170 Z" fill="#fffaf0" sw={11} transform={flip ? "scale(-1 1)" : ""} />
    {children}
  </g>
);
const Poi4: React.FC<T> = ({ t }) => {
  const a = S("poi3"), s = at("poi3", "saqueo"), d = S("poi4"), arg = t > d;
  const b1 = pop(t, a), b2 = pop(t, s);
  return (
    <Scene>
      <Cam z={1.02 + (t - a) * 0.03} y={960} sh={arg ? [sin(t, 4) * 3, 0] : [0, 0]}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#5a3a34" />
        {range(5).map((r) => (
          <g key={r} transform={`translate(0 ${170 + r * 250})`}>
            {range(17).map((i) => { const h = 130 + rnd(r * 20 + i) * 80; return <P key={i} d={`M0,0 V${-h} H${52} V0 Z`} fill={g(["#b8325a", "#2f62b5", "#1f8f7c", "#e0a92e", "#7b3fb0", "#c9833a"][Math.floor(rnd(r * 7 + i) * 6)])} sw={6} transform={`translate(${-60 + i * 72} 0)`} />; })}
            <P d="M-300,0 H1400 V34 H-300 Z" fill={g("#8a5a34")} />
          </g>
        ))}
        <rect x={-300} y={-300} width={1700} height={2600} fill="#2a1040" opacity={0.5} />
        <path d="M400,-100 L-100,1500 H1180 L680,-100 Z" fill="url(#ray)" opacity={0.9} />
        <Fig c={CH.profA} t={t} x={250} y={1560} s={1.6} pose={{ near: [arg ? -50 + sin(t, 3) * 20 : -40, arg ? -130 : -120], far: [40, 90 + sin(t, 3, 0.3) * (arg ? 30 : 6)], open: t < s || arg ? talk(t) : 0, brow: arg ? 1.2 : 0.2, look: 1, blink: blink(t, 1), head: sin(t, 1.6) * 4 }} />
        <Fig c={CH.profB} t={t} x={840} y={1560} s={1.6} flip pose={{ near: [arg ? -50 + sin(t, 3, 0.5) * 20 : t > s ? -40 : -10, t > s ? -125 : 30], far: [40, 90], open: t > s ? talk(t + 3) : 0, brow: arg ? 1.2 : t > s ? 0.4 : -0.6, look: 1, blink: blink(t, 2), head: sin(t, 1.8, 0.4) * 4 }} />
        <P d="M-300,1470 H1400 V1560 H-300 Z" fill={g("#a56a3a")} /><P d="M-300,1560 H1400 V2300 H-300 Z" fill={g("#7a4a2a")} />
        <Bubble x={290} y={600} k={b1 * (arg ? 1 + sin(t, 3) * 0.05 : 1)}>
          <P d="M-120,100 V-40 H-84 V-70 H-50 V-40 H-18 V-70 H18 V-40 H50 V-70 H84 V-40 H120 V100 Z" fill={g("#b9a58c")} /><P d="M-26,100 V40 C-26,10 26,10 26,40 V100 Z" fill="#4b3040" sw={7} />
          <g transform="translate(0 -40)"><P d="M-6,0 V-110 H6 V0 Z" fill="#8a5a30" sw={6} /><g transform="translate(6 -112)"><Pennon t={t} a="#d9583b" b="#f2c14b" w={96} h={48} /></g></g>
        </Bubble>
        <Bubble x={795} y={600} k={b2 * (arg ? 1 + sin(t, 3, 0.5) * 0.05 : 1)} flip>
          <P d="M-96,96 C-140,30 -70,-40 -34,-70 L-60,-112 H60 L34,-70 C80,-40 140,30 96,96 Z" fill={g("#c9833a")} /><path d="M-40,-68 H40" stroke="#e8dcc0" strokeWidth={13} strokeLinecap="round" />
          {[[-130, 90], [-96, 112], [118, 104], [146, 84], [0, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y + (i < 4 ? sin(t, 1.5, i * 0.2) * 5 : 0)} r={i === 4 ? 40 : 25} fill={g("#f2c14b")} stroke={OL} strokeWidth={7} />)}
        </Bubble>
        {arg && <g transform={`translate(540 760) scale(${pop(t, d)}) rotate(${sin(t, 2) * 7})`}><text {...TXT} fontSize={230} strokeWidth={36} fill="#f2c14b" y={70}>?</text></g>}
      </Cam>
    </Scene>
  );
};

// ============ 3. LEPANTO ============
const Sea: React.FC<{ y: number; c: string; t: number; ph?: number; amp?: number; l?: number; foam?: boolean }> = ({ y, c, t, ph = 0, amp = 26, l = 130, foam = true }) => {
  const off = ((t * 60 + ph * 100) % (l * 2)) - 900;
  const d = `M${off},${y} ${range(20).map((i) => `q${l / 2},${(i % 2 ? 1 : -1) * amp * (0.8 + 0.4 * sin(t, 0.5, ph))} ${l},0`).join(" ")}`;
  return <g><path d={`${d} V2800 H-1200 Z`} fill={c} stroke={OL} strokeWidth={8} />{foam && <path d={d} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={9} transform="translate(0 16)" />}</g>;
};
const Lep1: React.FC<T> = ({ t }) => {
  const a = S("lep1"), k = t - a, y1 = at("lep1", "Lepanto");
  return (
    <Scene>
      <Cam z={1.24 - k * 0.1} sh={[shake(t, a + 0.1)[0] + shake(t, y1)[0], shake(t, y1)[1]]}>
        <Sky id="l1" a="#2a6fa8" b="#ffcf8f" c="#ff9f6a" />
        <Sun x={540} y={880} r={120} t={t} />
        <Cloud x={120 + k * 30} y={260} s={1.1} c="#ffe9cf" /><Cloud x={930 - k * 20} y={700} s={0.8} c="#ffe0c0" />
        <Hills y={930} c="#8a5a7a" seed={4} outline={false} amp={90} />
        <Sea y={950} c="#2f8aa3" t={t} amp={12} l={90} />
        {range(5).map((i) => <Galley key={i} t={t} ph={i * 0.2} x={-40 + i * 78 + k * 18} y={985 + i * 12} s={0.26 + i * 0.02} sail2="#274a8f" />)}
        {range(5).map((i) => <Galley key={"o" + i} t={t} ph={i * 0.23} x={1120 - i * 78 - k * 18} y={985 + i * 12} s={0.26 + i * 0.02} flip sail="#e8f0dc" sail2="#c9302f" crew="#fbf5e8" />)}
        <Sea y={1070} c="#23788f" t={t} ph={0.6} amp={20} />
        <Galley t={t} x={120 + k * 40} y={1200} s={0.72} sail2="#274a8f" />
        <Galley t={t} x={980 - k * 40} y={1230} s={0.72} flip sail="#e8f0dc" sail2="#c9302f" crew="#fbf5e8" ph={0.4} />
        <Sea y={1300} c="#1a6480" t={t} ph={1.3} amp={34} l={170} />
        <Sea y={1560} c="#12506c" t={-t} ph={2} amp={40} l={220} />
      </Cam>
      <DateTitle t={t} t0={a} t1={y1} year="1571" place="LEPANTO" c="#157f91" />
    </Scene>
  );
};
const Lep2: React.FC<T> = ({ t }) => {
  const a = S("lep2"), h = at("lep2", "chocan"), d = at("lep2", "solo"), hit = lerp(t, a, h + 0.06, 0, 1, inn);
  const n = Math.round(400 * lerp(t, a + 0.1, at("lep2", "barcos"), 0, 1, out)), e = S("lep3");
  const day = lerp(t, d - 0.1, e, 0, 1, lin), sky = day;
  return (
    <Scene>
      <Cam z={1.0 + hit * 0.12} sh={shake(t, h + 0.06, 46, 0.6)} r={hit * -1.5}>
        <Sky id="l2" a={mix("#3f8fc0", "#3a1450", sky)} b={mix("#bfe0e0", "#f0703a", sky)} />
        <Sun x={140 + day * 860} y={760 - Math.sin((0.35 + day * 0.65) * Math.PI) * 420} r={80} t={t} c={mix("#fff0b8", "#ff8a4a", sky)} />
        <Sea y={860} c={mix("#3a9ab0", "#5a3a72", sky)} t={t} amp={12} l={90} />
        {range(9).map((i) => <g key={i}><Galley t={t} ph={i * 0.2} x={20 + i * 130} y={900 + (i % 3) * 22} s={0.23} flip={i % 2 === 1} sail2={i % 2 ? "#c9302f" : "#274a8f"} />{range(4).map((j) => <Blast key={j} t={t} x={40 + i * 130} y={870} t0={a + rnd(i * 5 + j) * 2} s={0.35} />)}</g>)}
        <Sea y={1000} c={mix("#23788f", "#43305f", sky)} t={t} ph={0.6} amp={20} />
        <Galley t={t} x={-140 + 350 * hit} y={1190} s={1.02} sail2="#274a8f" tilt={hit > 0.99 ? -7 : 0} row={2} />
        <Galley t={t} x={1230 - 350 * hit} y={1200} s={1.02} flip sail="#e8f0dc" sail2="#c9302f" crew="#fbf5e8" ph={0.4} tilt={hit > 0.99 ? -9 : 0} row={2} />
        {t > h && range(16).map((i) => { const q = t - h - 0.05; return q > 0 && <P key={i} d="M-34,-6 L30,-10 L36,4 L-28,8 Z" fill={g("#b0743c")} sw={6} transform={`translate(${590 + (rnd(i) - 0.5) * 900 * q} ${1120 - (300 + rnd(i + 5) * 600) * q + 900 * q * q}) rotate(${q * 700 * (rnd(i) - 0.5)})`} />; })}
        {[[560, 1120, h + 0.02, 1.7], [330, 1090, h + 0.35, 0.9], [830, 1080, h + 0.55, 0.9], [560, 1060, h + 0.8, 1.2]].map((b, i) => <Blast key={i} x={b[0]} y={b[1]} t0={b[2]} t={t} s={b[3]} />)}
        <Sea y={1290} c={mix("#1a6480", "#30234f", sky)} t={t} ph={1.3} amp={36} l={170} />
        <Sea y={1560} c={mix("#12506c", "#251a42", sky)} t={-t} ph={2} amp={40} l={220} />
      </Cam>
      <g transform={`translate(540 400) scale(${pop(t, a + 0.05) * (1 + 0.12 * lerp(t, at("lep2", "barcos"), at("lep2", "barcos") + 0.1) * (1 - lerp(t, at("lep2", "barcos") + 0.1, at("lep2", "barcos") + 0.3)))}) rotate(-3)`}>
        <text {...TXT} fontSize={250} strokeWidth={40} fill="#ffd34d">+{n}</text>
        <text {...TXT} fontSize={92} strokeWidth={24} fill="#fff" y={92} letterSpacing={6}>BARCOS</text>
      </g>
    </Scene>
  );
};
const Lep3: React.FC<T> = ({ t }) => {
  const a = S("lep3"), w = at("lep3", "gana"), k = pop(t, w - 0.05);
  return (
    <Scene>
      <Cam z={1.12 + (t - a) * 0.08} y={940} r={sin(t, 0.6) * 1.4}>
        <Sky id="l3" a="#2a6fa8" b="#ffd08a" c="#ff9f6a" /><Sun x={540} y={640} r={110} t={t * 3} rays={14} />
        <Sea y={960} c="#2f8aa3" t={t} amp={14} />
        <Galley t={t} x={160} y={1030} s={0.42} sail2="#274a8f" /><Galley t={t} x={930} y={1050} s={0.42} sail2="#274a8f" ph={0.5} />
        <Sea y={1120} c="#23788f" t={t} ph={0.6} />
        <P d="M-300,1420 H1400 V2200 H-300 Z" fill={g("#8a5530")} /><path d="M-300,1500 H1400 M-300,1600 H1400" stroke={OL} strokeWidth={6} opacity={0.6} />
        {range(6).map((i) => <P key={i} d="M-16,0 V-130 H16 V0 Z" fill={g("#b0743c")} transform={`translate(${-20 + i * 220} 1420)`} />)}<P d="M-300,1262 H1400 V1300 H-300 Z" fill={g("#b0743c")} />
        <Warrior c={{ ...CH.liga, body: "#274a8f", sleeve: "#8d9ab0", legs: "#274a8f" }} t={t} x={170} y={1500 - Math.abs(sin(t, 1.8)) * 40} s={1.15} spear shield={["#274a8f", "#f2c14b"]} pose={{ mouth: "shout", open: 0.8, brow: -0.3 }} />
        <Warrior c={{ ...CH.liga, body: "#3c8a4a", legs: "#3c8a4a", hair: "#b8692c" }} t={t} x={920} y={1500 - Math.abs(sin(t, 1.8, 0.4)) * 40} s={1.15} flip spear shield={["#c9302f", "#f4e6c8"]} pose={{ mouth: "shout", open: 0.8, brow: -0.3 }} />
        <Fig c={CH.liga} t={t} x={530} y={1530 - k * 30 - Math.abs(sin(t, 1.8, 0.2)) * 24} s={1.75} near={<Banner t={t} a="#274a8f" b="#f2c14b" l={300} />} nearRot={-6 + sin(t, 1.5) * 8}
          pose={{ near: [-70 - 60 * k, -120 - 45 * k], far: [70 + 50 * k, 130 + 30 * k], mouth: "shout", open: 0.4 + 0.6 * k, brow: -0.6, look: 0.3 }} />
        {range(40).map((i) => { const q = (t - w + 0.1); return q > 0 && <rect key={i} width={20} height={12} rx={3} fill={["#f2c14b", "#c9302f", "#fff", "#157f91"][i % 4]} transform={`translate(${rnd(i) * 1080} ${200 + rnd(i + 3) * 700 + q * 500}) rotate(${q * 600 * (rnd(i) - 0.5)})`} />; })}
      </Cam>
    </Scene>
  );
};
const Lep4: React.FC<T> = ({ t }) => {
  const a = S("lep4"), r = at("lep4", "rehacen"), an = at("lep4", "menos"), ph = ((t - a) * 3.4) % 1;
  const sw = ph < 0.35 ? lerp(ph, 0, 0.35, 0, 1, inn) : 1 - lerp(ph, 0.35, 1);
  const M = ["OCT", "NOV", "DIC", "ENE", "FEB", "MAR", "ABR", "MAY", "JUN"], mi = Math.min(8, Math.floor(lerp(t, r, an + 0.55, 0, 8.99, lin))), mf = lerp(t, r, an + 0.55, 0, 8.99, lin) % 1;
  return (
    <Scene>
      <Cam z={1.22 - 0.2 * lerp(t, a, an, 0, 1)} x={lerp(t, a, an, 430, 540)} y={lerp(t, a, an, 1060, 960)}>
        <Sky id="l4" a="#e88a5a" b="#ffd9a0" c="#ffe6bf" /><Sun x={840} y={620} r={85} t={t} />
        <g fill="#b06a72">
          <path d="M-200,960 V800 H60 C60,700 260,700 260,800 H300 V740 C330,690 380,690 400,740 V800 H1300 V960 Z" />
          {[[20, 420], [290, 450], [440, 560]].map(([x, y], i) => <path key={i} d={`M${x},900 V${y + 60} L${x + 12},${y} L${x + 24},${y + 60} V900 Z`} />)}
          <path d="M620,960 V820 C620,740 780,740 780,820 V960 Z" />
        </g>
        <Sea y={940} c="#2f9aa3" t={t} amp={12} l={90} />
        {range(8).map((i) => { const k = pop(t, r + i * 0.16); return k > 0 && <g key={i} transform={`translate(${120 + (i % 4) * 280} ${1000 + Math.floor(i / 4) * 110}) scale(${k})`}><Galley t={t} ph={i * 0.2} s={0.36} sail="#fbf5e8" sail2={i % 2 ? "#c9302f" : "#157f91"} crew="#fbf5e8" /></g>; })}
        <Sea y={1180} c="#23889a" t={t} ph={0.5} amp={16} />
        <P d="M-400,1290 H1500 V2300 H-400 Z" fill={g("#d9a86a")} />{range(5).map((i) => <path key={i} d={`M-400,${1370 + i * 90} H1500`} stroke={OL} strokeWidth={5} opacity={0.35} />)}
        <g transform="translate(720 1420)">
          <P d="M-300,-60 C-260,60 200,70 330,-70 L300,-90 C180,0 -200,0 -270,-90 Z" fill={g("#a5632f")} />
          {range(6).map((i) => <P key={i} d="M-14,0 C-26,-70 -20,-140 0,-190 L22,-186 C6,-130 4,-70 16,0 Z" fill={g("#c98a4a")} transform={`translate(${-200 + i * 78} -10) scale(1 ${lerp(t, a + i * 0.2, a + i * 0.2 + 0.25, 0.1, 1)})`} />)}
        </g>
        <Fig c={CH.carpintero} t={t} x={360} y={1560} s={1.55} near={<Hammer />} nearRot={10 + sw * 95} pose={{ near: [-60 + sw * 105, -160 + sw * 225], far: [60, 80], brow: 0.8, mouth: "smile", look: 0.9, lookY: 0.6, bob: sw * 10, lean: 4 + sw * 7, sweat: true, blink: blink(t) }} />
        {ph > 0.34 && ph < 0.55 && <g transform="translate(610 1330)">{range(7).map((i) => <path key={i} d={`M0,-40 V${-90 - rnd(i + Math.floor(t * 3.4)) * 50}`} stroke="#ffd34d" strokeWidth={13} strokeLinecap="round" transform={`rotate(${-90 + i * 30})`} />)}</g>}
      </Cam>
      <g transform={`translate(800 380) rotate(4) scale(${pop(t, r - 0.1)})`}>
        <P d="M-160,-150 H160 V170 H-160 Z" fill="#fffaf0" sw={12} /><P d="M-160,-150 H160 V-66 H-160 Z" fill={g("#c9302f")} sw={12} />
        <text {...TXT} y={-84} fontSize={72} strokeWidth={14} fill="#fff">{mi < 3 ? "1571" : "1572"}</text>
        <text textAnchor="middle" fontFamily="Baloo" fontWeight={800} y={94} fontSize={136} fill={OL}>{M[mi]}</text>
        {mi < 8 && <path d={`M-154,-60 H154 V${-60 + 224 * (1 - mf)} Q0,${-20 + 224 * (1 - mf)} -154,${-60 + 224 * (1 - mf)} Z`} fill="#f0e6d2" stroke={OL} strokeWidth={5} opacity={mf > 0.5 ? 0.95 : 0} />}
        {[-90, 90].map((x) => <P key={x} d="M-10,-176 H10 V-126 H-10 Z" fill={g("#a9b6c8")} transform={`translate(${x} 0)`} sw={7} />)}
      </g>
    </Scene>
  );
};

// ============ 4. VIENA ============
const Vienna: React.FC<{ night?: number }> = ({ night = 0 }) => {
  const st = mix("#cdb490", "#4b4a7a", night), rf = mix("#b8503a", "#5a3560", night), wl = mix("#a98f72", "#45406a", night);
  return (
    <g>
      {range(13).map((i) => { const h = 110 + rnd(i + 2) * 120, x = 60 + i * 76; return <g key={i} transform={`translate(${x} 1010)`}><P d={`M0,0 V${-h} H76 V0 Z`} fill={st} sw={7} /><P d={`M-8,${-h} L38,${-h - 70} L84,${-h} Z`} fill={rf} sw={7} />{range(2).map((j) => <rect key={j} x={16 + j * 28} y={-h + 26} width={16} height={26} fill={night > 0.4 ? "#ffd34d" : "#4b3040"} />)}</g>; })}
      <g transform="translate(560 1010)">
        <P d="M-50,0 V-330 H50 V0 Z" fill={st} /><P d="M-62,-330 L0,-640 L62,-330 Z" fill={rf} /><path d="M-40,-420 H40 M-24,-510 H24" stroke={OL} strokeWidth={6} />
        <P d="M50,0 V-190 L130,-280 L250,-190 V0 Z" fill={st} /><P d="M40,-190 L130,-300 L262,-190 Z" fill={rf} /><P d="M-14,-250 C-14,-290 14,-290 14,-250 V-210 H-14 Z" fill={night > 0.4 ? "#ffd34d" : "#4b3040"} sw={6} />
        <circle cy={-648} r={11} fill="#f2c14b" stroke={OL} strokeWidth={6} />
      </g>
      <P d={`M-200,1180 L-120,970 ${range(17).map((i) => `H${-120 + i * 84 + 42} V946 H${-120 + (i + 1) * 84} V970`).join(" ")} L1400,1180 Z`} fill={wl} />
      <path d="M-160,1070 H1350 M-140,1020 H1340" stroke={OL} strokeWidth={5} opacity={0.35} />
      <P d="M330,1180 L400,960 H620 L720,1180 Z" fill={mix(wl, "#ffffff", 0.1)} />
    </g>
  );
};
const Tent: React.FC<{ x: number; y: number; s: number; c: string; t: number }> = ({ x, y, s, c, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d="M-130,0 L-110,-90 L0,-190 L110,-90 L130,0 Z" fill={g("#f4e6c8")} />
    <P d="M-110,-90 L0,-190 L110,-90 C80,-66 56,-66 36,-90 C14,-66 -14,-66 -36,-90 C-56,-66 -84,-66 -110,-90 Z" fill={g(c)} />
    <P d="M-34,0 L0,-84 L34,0 Z" fill="#4b3040" sw={7} /><path d="M0,-190 V-236" stroke={OL} strokeWidth={9} /><g transform="translate(2 -240)"><Pennon t={t} a={c} b="#f2c14b" w={70} h={34} /></g>
  </g>
);
const Vie1: React.FC<T> = ({ t }) => {
  const a = S("vie1"), y1 = at("vie1", "Viena"), k = t - a;
  return (
    <Scene>
      <Cam z={1.02 + k * 0.1} y={960 + k * 14} sh={[shake(t, a + 0.1)[0] + shake(t, y1)[0], shake(t, y1)[1]]}>
        <Sky id="v1" a="#4a3a8a" b="#f08a72" c="#ffc98a" /><Sun x={260} y={820} r={100} t={t} c="#ffe0a0" />
        <Cloud x={820 - k * 20} y={300} c="#f7b8a0" /><Cloud x={150 + k * 20} y={700} s={0.7} c="#ffd0b0" />
        <Hills y={960} c="#7a5a8a" seed={6} outline={false} amp={140} />
        <g transform="translate(0 60)"><Vienna /></g>
        <Hills y={1230} c="#8f9a4a" seed={8} amp={30} />
        {range(11).map((i) => <Tent key={i} t={t + i} x={-20 + (i % 6) * 220 + (i > 5 ? 100 : 0)} y={1290 + (i > 5 ? 150 : 0)} s={i > 5 ? 0.86 : 0.6} c={["#157f91", "#c9302f", "#d9833a"][i % 3]} />)}
        {range(3).map((i) => <Blast key={i} t={t} x={260 + i * 300} y={1190} t0={a + 0.3 + i * 0.5} s={0.6} />)}
        <Fig c={CH.otomano} t={t} x={200} y={1640} s={0.95} pose={{ near: [100, 110], look: 1, brow: 0.7, blink: blink(t) }} /><Fig c={{ ...CH.otomano, body: "#c9302f", sleeve: "#157f91", hat2: "#157f91" }} t={t} x={860} y={1650} s={0.95} flip pose={{ brow: 0.7, near: [0, 40] }} near={<Banner t={t} a="#c9302f" b="#f2c14b" l={250} />} />
      </Cam>
      <DateTitle t={t} t0={a} t1={y1} year="1683" place="VIENA" c="#7b3fb0" />
    </Scene>
  );
};
const Vie2: React.FC<T> = ({ t }) => {
  const a = S("vie2"), e = S("vie3"), n = 0.5 - 0.5 * Math.cos((t - a) * Math.PI * 2 * 1.9), day = Math.max(1, Math.round(lerp(t, a, e - 0.1, 1, 60, lin)));
  return (
    <Scene>
      <Cam z={1.05 + (t - a) * 0.08} y={960} sh={[sin(t, 9) * 5, sin(t, 7.3) * 5]}>
        <Sky id="v2" a={mix("#5aa0d0", "#15123a", n)} b={mix("#f7dba8", "#3a2a6a", n)} />
        <g transform={`rotate(${(t - a) * 360 * 1.5} 540 1200)`} opacity={0.95}><circle cx={540} cy={330} r={74} fill="#e6ecff" /><circle cx={540} cy={2070} r={86} fill="#ffe9a8" /></g>
        <g transform="translate(0 190) scale(1)"><Vienna night={n} /></g>
        <P d={`M-300,2300 V1420 H40 V1350 H200 V1420 H400 V1350 H560 V1420 H760 V1350 H920 V1420 H1400 V2300 Z`} fill={g(mix("#a98f72", "#45406a", n))} />
        {range(20).map((i) => <path key={i} d="M0,0 H100 V44 H0" stroke={OL} strokeWidth={5} opacity={0.3} fill="none" transform={`translate(${rnd(i) * 1080} ${1470 + rnd(i + 7) * 400})`} />)}
        {range(5).map((i) => { const q = ((t - a) * 1.5 + i * 0.21) % 1; return <g key={i}><path d={`M${1150 - q * 1300 + 90},${700 - Math.sin(q * 3.1) * 430 + i * 60 - 20} l90,${40 - q * 90}`} stroke="#ffb347" strokeWidth={26} opacity={0.6} strokeLinecap="round" /><circle cx={1150 - q * 1300} cy={700 - Math.sin(q * 3.1) * 430 + i * 60} r={30} fill={g("#39324a")} stroke={OL} strokeWidth={8} /></g>; })}
        <Fig c={CH.vienes} t={t} x={540} y={1640} s={1.75} pose={{ near: [-40, -170 + sin(t, 6) * 10], far: [40, 170], mouth: "grit", brow: -1.2, wide: 0.8, look: Math.sign(sin(t, 1.7)), lookY: -0.6, sweat: true, bob: sin(t, 8) * 4 }} />
        <P d="M330,2300 V1530 H750 V2300 Z" fill={g(mix("#b99f82", "#55507a", n))} />
        {range(3).map((i) => <Blast key={i} t={t} x={[180, 900, 800][i]} y={[1330, 1300, 1000][i]} t0={a + 0.15 + i * 0.28} s={1.2} />)}
      </Cam>
      <g transform={`translate(540 380) rotate(-3) scale(${pop(t, a)})`}><text {...TXT} fontSize={190} strokeWidth={36} fill="#ffd34d">DÍA {day}</text></g>
    </Scene>
  );
};
const HusBG: React.FC<{ t: number }> = ({ t }) => (
  <g><Sky id="v3" a="#2f6fb0" b="#ffd08a" c="#ff9a5a" /><Sun x={250} y={420} r={120} t={t} rays={14} /></g>
);
const Vie3: React.FC<T> = ({ t }) => {
  const a = S("vie3"), h = at("vie3", "alados"), k = pop(t, h - 0.08, 11, 12);
  return (
    <Scene>
      <Cam z={1.34 - 0.24 * lerp(t, a, h + 0.3, 0, 1)} y={900} x={540} sh={shake(t, h, 16, 0.3)}>
        <HusBG t={t} />
        <Hills y={1150} c="#5f8a4a" seed={5} amp={60} />{range(9).map((i) => <Tree key={i} t={t} x={-60 + i * 150} y={1170} s={1} c="#3f7a3c" />)}
        {[[170, 1500, 0.95, 1], [930, 1500, 0.95, 2]].map(([x, y, s, sd], i) => <Horse key={i} t={t + sd} gallop={0} x={x} y={y + sin(t, 0.8, sd * 0.3) * 5} s={s} c={i ? "#8a5530" : "#4a3028"} cloth="#b3263c"><Fig seated c={CH.husar} t={t + sd} back={<Wings t={t} open={0.25 + 0.75 * k} />} pose={{ near: [-46, -10], brow: 1.1 }} near={<Lance t={t} l={430} />} nearRot={-2} /></Horse>)}
        <Horse t={t} gallop={0} x={500} y={1660 + sin(t, 0.8) * 5} s={1.55} c="#e8dccb" mane="#8a5530" cloth="#b3263c">
          <Fig seated c={CH.husar} t={t} back={<Wings t={t} open={0.15 + 0.85 * k} />} pose={{ near: [-46, -10], far: [40, 90], brow: 1.3, mouth: k > 0.5 ? "grit" : "flat", look: 0.6, blink: blink(t) }} near={<Lance t={t} l={430} />} nearRot={-4} />
        </Horse>
        <Grass y={1640} c="#4f7a34" t={t} s={1.8} n={16} />
      </Cam>
    </Scene>
  );
};
const Charge: React.FC<{ t: number; still?: boolean; run: number }> = ({ t, run }) => (
  <g>
    <HusBG t={t} />
    <g transform={`rotate(17 540 1100)`}>
      <Par dx={-run * 260} f={0.5}><Hills y={1010} c="#7fa45a" seed={2} amp={60} /></Par>
      {range(14).map((i) => <Tree key={i} t={t} x={((-run * 500 + i * 190) % 2660 + 2660) % 2660 - 700} y={1060} s={0.9} c={i % 2 ? "#3f7a3c" : "#c98a2c"} />)}
      <rect x={-1200} y={1050} width={3600} height={2200} fill="#86a84a" stroke={OL} strokeWidth={8} />
      {range(7).map((i) => <g key={i}><Dust x={-60 + i * 170 - 80} y={1180 + (i % 3) * 30} t={t} s={0.9} n={5} /><Horse t={t} ph={i * 0.31} x={-60 + i * 175 + sin(t, 0.7, i * 0.2) * 20} y={1190 + (i % 3) * 30} s={0.62} c={["#8a5530", "#4a3028", "#b0743c"][i % 3]} cloth="#b3263c"><Fig seated c={CH.husar} t={t} back={<Wings t={t} />} pose={{ near: [60, 95], mouth: "shout", open: 0.6, brow: 1.2 }} near={<Lance t={t} l={380} />} nearRot={72} /></Horse></g>)}
      <Dust x={40} y={1500} t={t} s={2.2} n={18} />
      <Horse t={t} x={760 + sin(t, 0.8, 0.4) * 24} y={1420} s={1.05} ph={0.4} c="#8a5530" cloth="#274a8f"><Fig seated c={CH.husar} t={t} back={<Wings t={t} />} pose={{ near: [60, 95], mouth: "shout", open: 0.8, brow: 1.3 }} near={<Lance t={t} />} nearRot={74} /></Horse>
      <Horse t={t} x={350 + sin(t, 0.8) * 24} y={1600} s={1.42} c="#e8dccb" mane="#8a5530" cloth="#b3263c">
        <Fig seated c={CH.sobieski} t={t} pose={{ near: [70, 100], far: [40, 90], mouth: "shout", open: 0.85, brow: 1.2, lean: 8 }} near={<Sword curved l={230} />} nearRot={76} />
      </Horse>
      <Grass y={1620} c="#5a7a30" t={t} s={2} n={14} seed={Math.floor(run * 12)} />
    </g>
    <Burst x={620} y={900} t={t} c="#fff" o={0.35} r0={620} n={24} />
  </g>
);
const cg = () => at("vie3", "Sobieski");
const Vie4: React.FC<T> = ({ t }) => {
  const a = cg(), k = t - a;
  return <Scene><Cam z={1.0 + k * 0.08} sh={[sin(t, 8) * 7, sin(t, 6.3) * 9]}><Charge t={t} run={k} /></Cam></Scene>;
};

// ============ 5. GIRO ============
const Cron: React.FC<{ t: number; x: number; y: number; s: number; pose?: Pose; flip?: boolean; q?: boolean; qr?: number }> = ({ t, x, y, s, pose, flip, q = true, qr = -14 }) => (
  <Fig c={CH.cronista} t={t} x={x} y={y} s={s} flip={flip} near={q ? <g transform="translate(0 20) scale(.95)"><Quill /></g> : undefined} nearRot={qr} pose={{ blink: blink(t, 3), ...pose }} />
);
const Gir1: React.FC<T> = ({ t }) => {
  const a = S("gir1") - 0.04, k = pop(t, a + 0.06, 13, 13), fz = a, ns = at("gir1", "simple");
  return (
    <>
      <Scene style={{ filter: "grayscale(.85) sepia(.35) brightness(.72)" }}><Cam z={1.12 + (t - a) * 0.03}><Charge t={fz} run={fz - cg()} /></Cam></Scene>
      <Scene>
        <rect width={W} height={H} fill="#fff" opacity={lerp(t, a, a + 0.16, 0.9, 0)} />
        <g transform={`translate(0 ${(1 - k) * 1000})`}>
          <Cron t={t} x={540} y={1720} s={2.15} qr={-22 + sin(t, 1.5) * 5}
            pose={{ near: [-60, -150], far: [96, 150 + sin(t, 2.6) * 10], open: talk(t, t < S("gir1") + 1.05), brow: -0.5 + lerp(t, ns, ns + 0.1) * 1.2, head: lerp(t, ns, ns + 0.15, 0, -7) + sin(t, 2) * 3, wide: 0.4 }} />
        </g>
        <g transform={`translate(540 470) rotate(-5) scale(${pop(t, a + 0.1)})`}><P d="M-330,-120 H330 V96 H-330 Z" fill={g("#d8334a")} sw={13} /><text {...TXT} fontSize={190} strokeWidth={26} fill="#fff" y={52}>¡ALTO!</text></g>
      </Scene>
    </>
  );
};
const Duo: React.FC<{ t: number; t0: number; tb: number; left: React.ReactNode; right: React.ReactNode; bg: [string, string]; label: string; lc: string; sub: string; dark?: boolean; id: string }> = ({ t, t0, tb, left, right, bg, label, lc, sub, id }) => {
  const f = lerp(t, tb - 0.12, tb + 0.22, 0, 1);
  return (
    <Scene>
      <Cam z={1.14} x={430 + 190 * f} y={960 + 30 * f}>
        <Sky id={id} a={bg[0]} b={bg[1]} /><Burst x={540} y={900} t={t * 0.35} c="#fff" o={0.13} r0={420} n={20} />
        <Hills y={1230} c={mix(bg[0], "#20301c", 0.45)} seed={3} amp={90} outline={false} />
        {range(6).map((i) => <Tent key={i} t={t + i} x={-40 + i * 230} y={1290} s={0.6} c={i % 2 ? lc : "#f2c14b"} />)}
        <Hills y={1330} c={mix(bg[1], "#4a6a2c", 0.65)} seed={6} amp={24} />
        <path d="M780,-200 L380,1700 H1220 Z" fill="url(#ray)" opacity={f * 1.6} />
        <g transform={`translate(${(1 - lerp(t, t0, t0 + 0.28, 0, 1, out)) * -700} 0)`}>{left}</g>
        <g transform={`translate(${(1 - pop(t, tb - 0.3, 12, 12)) * 800} 0)`}>{right}</g>
        <Grass y={1640} c="#5a7a30" t={t} s={1.6} n={16} />
      </Cam>
      <Label x={540} y={400} k={pop(t, tb)} text={label} c={lc} r={-3} size={112} />
      <g transform={`translate(540 530) rotate(-3) scale(${pop(t, tb + 0.15)})`}><text {...TXT} fontSize={76} strokeWidth={20} fill="#ffe27a">{sub}</text></g>
    </Scene>
  );
};
const Gir2: React.FC<T> = ({ t }) => {
  const a = S("gir2"), b = at("gir2", "tártaros");
  return <Duo id="g2" t={t} t0={a - 0.1} tb={b} bg={["#3a6fb0", "#ffd9a0"]} label="TÁRTAROS" sub="junto a Sobieski" lc="#dc7a2c"
    left={<Fig c={CH.sobieski} t={t} x={270} y={1610} s={1.7} near={<Sword curved />} nearRot={8 + sin(t, 0.9) * 4} pose={{ near: [-40, -160], far: [70, 80], brow: 0.3, mouth: "smile", look: t > b ? 1 : 0.2, blink: blink(t, 1), head: t > b ? 5 : 0 }} />}
    right={<Fig c={CH.tartaro} t={t} x={810} y={1610} s={1.75} flip near={<g transform="translate(0 10)"><P d="M0,-150 C70,-110 70,-50 34,0 C70,50 70,110 0,150 C44,100 44,50 14,0 C44,-50 44,-100 0,-150 Z" fill={g("#a5632f")} sw={8} /><path d="M0,-150 L-6,0 L0,150" stroke="#fff" strokeWidth={5} fill="none" /></g>} nearRot={0}
      pose={{ near: [-62, -30], far: [30, 70], brow: 0.5, mouth: "smile", look: 0.7, blink: blink(t, 2), bob: sin(t, 1) * 4, head: sin(t, 0.8) * 4 }} />} />;
};
const Gir3: React.FC<T> = ({ t }) => {
  const a = S("gir3"), b = at("gir3", "húngaros");
  return <Duo id="g3" t={t} t0={a - 0.1} tb={b} bg={["#7a3f8a", "#ffc08a"]} label="HÚNGAROS" sub="junto a los otomanos" lc="#3c8a4a"
    left={<Fig c={CH.otomano} t={t} x={270} y={1610} s={1.7} near={<Sword curved />} nearRot={-6 + sin(t, 0.9) * 4} pose={{ near: [-50, -150], far: [70, 80], brow: 0.3, mouth: "flat", look: t > b ? 1 : 0.2, blink: blink(t, 1), head: t > b ? 5 : 0 }} />}
    right={<Fig c={CH.hungaro} t={t} x={810} y={1610} s={1.75} flip near={<Sword curved />} nearRot={6} pose={{ near: [-66, -150 + sin(t, 0.9) * 6], far: [60, 88], brow: 0.5, mouth: "smile", look: 0.7, blink: blink(t, 2), bob: sin(t, 1) * 4, head: sin(t, 0.8) * 4 }} />} />;
};

// ============ 6. HOY ============
const Hoy1: React.FC<T> = ({ t }) => {
  const a = S("hoy1"), r = at("hoy1", "resistió"), mor = lerp(t, a, a + 0.3, 0, 1, out);
  return (
    <Scene>
      <Cam z={1.3 - 0.27 * mor + (t - a) * 0.02} y={960} sh={shake(t, r, 10, 0.3)}>
        <Sky id="y1" a="#2b3f7a" b="#e8a0a0" c="#ffd0a0" />
        {range(9).map((i) => { const h = 420 + rnd(i + 3) * 300; return <g key={i} transform={`translate(${-120 + i * 150} 1180)`}><P d={`M0,0 V${-h} H150 V0 Z`} fill={["#c98a72", "#d9b08a", "#a8788a"][i % 3]} sw={7} /><P d={`M-8,${-h} L24,${-h - 74} H126 L158,${-h} Z`} fill="#6a4a6a" sw={7} />{range(8).map((j) => <rect key={j} x={26 + (j % 2) * 58} y={-h + 40 + Math.floor(j / 2) * 104} width={36} height={58} rx={6} fill={rnd(i * 7 + j) > 0.4 ? "#ffe09a" : "#4a3a5a"} stroke={OL} strokeWidth={5} />)}</g>; })}
        <rect x={-300} y={1180} width={1700} height={1200} fill="#8a7a92" stroke={OL} strokeWidth={8} />
        <g transform="translate(540 400)">
          <P d="M-330,-140 H330 V240 H-300 Z" fill={g("#274a8f")} sw={11} />
          <P d="M-60,-84 C-20,-64 20,-64 60,-84 C80,20 50,90 0,122 C-50,90 -80,20 -60,-84 Z" fill={g("#f2c14b")} transform={`translate(0 -4) scale(${1 + 0.25 * pop(t, r) * (1 - lerp(t, r + 0.2, r + 0.5))})`} />
          {["732", "1571", "1683"].map((s, i) => <text key={s} {...TXT} x={-205 + i * 205} y={208} fontSize={82} strokeWidth={16} fill="#fff" transform={`scale(1 ${pop(t, a + 0.3 + i * 0.13)})`}>{s}</text>)}
        </g>
        <g transform="translate(0 -60)">
          <Fig c={CH.orador} t={t} x={540} y={1330} s={1.35} pose={{ near: [-60 + sin(t, 1.4) * 16, -140], far: [60, 110 + sin(t, 1.4, 0.3) * 40], open: talk(t), brow: 0.8, head: sin(t, 1.4) * 5, blink: blink(t) }} />
          <P d="M400,1400 L420,1190 H660 L680,1400 Z" fill={g("#a5632f")} /><path d="M600,1190 C600,1130 620,1110 640,1090" stroke={OL} strokeWidth={13} fill="none" /><circle cx={644} cy={1084} r={19} fill="#5b6474" stroke={OL} strokeWidth={7} />
          <P d="M300,1400 H780 V1470 H300 Z" fill={g("#6a4a6a")} />
        </g>
        {range(9).map((i) => {
          const x = -10 + i * 137, up = Math.abs(sin(t, 1.3, rnd(i))) * 26, cs = ["#b8325a", "#2a9d8f", "#e0632f", "#3a5fa0"][i % 4];
          return (
            <g key={i} transform={`translate(${x} ${1660 + (i % 2) * 70 - up})`}>
              {i % 3 === 1 && <g transform={`translate(30 -120) rotate(${sin(t, 1.3, rnd(i)) * 7})`}><P d="M-7,0 V-230 H7 V0 Z" fill="#b0743c" sw={6} /><P d="M-92,-330 H92 V-210 H-92 Z" fill="#fffaf0" /><text x={0} y={-242} textAnchor="middle" fontFamily="Baloo" fontWeight={800} fontSize={80} fill={["#d9583b", "#157f91", "#7b3fb0"][Math.floor(i / 3)]}>{["732", "1571", "1683"][Math.floor(i / 3)]}</text></g>}
              <P d="M-100,240 C-100,60 -60,20 0,20 C60,20 100,60 100,240 Z" fill={g(cs)} /><circle cy={-40} r={70} fill={g(["#4a2a1c", "#c9a04a", "#2a1c22", "#8a4a22"][(i * 3) % 4])} stroke={OL} strokeWidth={9} />
            </g>
          );
        })}
      </Cam>
    </Scene>
  );
};
const Hoy2: React.FC<T> = ({ t }) => {
  const a = S("hoy2"), c = at("hoy2", "comercio"), al = at("hoy2", "alianzas"), m = at("hoy2", "mezcla");
  const sh = lerp(t, al - 0.12, al + 0.12), pump = t > al ? sin(t, 2.6) * 7 * (1 - lerp(t, m, m + 0.3)) : 0, orb = lerp(t, m - 0.1, m + 0.35, 0, 1, out);
  const items = [
    <g key="b"><P d="M-50,-34 C-20,-46 -6,-40 0,-30 C6,-40 20,-46 50,-34 V36 C20,26 6,30 0,40 C-6,30 -20,26 -50,36 Z" fill={g("#fff4e2")} /><path d="M0,-30 V40" stroke={OL} strokeWidth={6} /></g>,
    <g key="l"><P d="M-34,30 C-60,-10 -20,-50 10,-30 L54,-84 L70,-70 L24,-14 C50,14 10,60 -34,30 Z" fill={g("#c9833a")} /><circle cx={-4} cy={6} r={11} fill={OL} /></g>,
    <g key="a"><circle r={44} fill={g("#f2c14b")} stroke={OL} strokeWidth={9} /><circle r={27} fill="none" stroke={OL} strokeWidth={5} /><path d="M-26,18 L26,-18 M-10,-26 L10,26" stroke={OL} strokeWidth={6} /></g>,
    <g key="n"><P d="M-44,40 L-52,-26 H52 L44,40 Z" fill={g("#c9833a")} />{[-28, 0, 28].map((x) => <circle key={x} cx={x} cy={-34} r={20} fill={g("#ff8a2a")} stroke={OL} strokeWidth={7} />)}</g>,
    <g key="v"><P d="M-20,-50 H20 V-30 C60,-10 50,44 0,48 C-50,44 -60,-10 -20,-30 Z" fill={g("#2f62b5")} /><path d="M-38,4 q10,-14 19,0 q10,14 19,0 q10,-14 19,0 q10,14 19,0" stroke="#fff" strokeWidth={6} fill="none" /></g>,
    <g key="s"><P d="M-44,40 C-60,0 -30,-30 0,-34 C30,-30 60,0 44,40 Z" fill={g("#d9583b")} /><path d="M-30,-20 L0,-60 L30,-20 Z" fill="#ff9a3a" stroke={OL} strokeWidth={7} /></g>,
  ];
  return (
    <Scene>
      <Cam z={1.0 + 0.1 * lerp(t, a, m)} y={960}>
        <Sky id="y2" a="#2f9ac0" b="#ffe6b0" c="#ffd08a" /><Sun x={540} y={720} r={110} t={t} rays={12} />
        <Cloud x={180 + t * 6} y={250} s={0.9} />
        <Sea y={930} c="#2f9aa3" t={t} amp={12} l={90} /><Galley t={t} x={300 + (t - a) * 40} y={960} s={0.4} sail2="#157f91" /><Galley t={t} x={800 - (t - a) * 30} y={985} s={0.4} flip sail2="#c22f3c" ph={0.4} />
        <Sea y={1060} c="#23889a" t={t} ph={0.6} amp={14} />
        <P d="M-300,1180 H1400 V2300 H-300 Z" fill={g("#e0b878")} />
        {[-1, 1].map((d) => <g key={d} transform={`translate(${540 + d * 500} 1200) scale(${d} 1)`}><P d="M-60,140 V-560 H-30 V140 Z" fill={g("#8a5a30")} /><P d="M-190,-470 L60,-640 V-520 L-190,-400 C-170,-380 -140,-380 -130,-410 C-110,-370 -80,-370 -70,-440 C-40,-410 -10,-420 0,-470 Z" fill={g(d < 0 ? "#c22f3c" : "#157f91")} /></g>)}
        <Fig c={CH.mercaderO} t={t} x={280} y={1600} s={1.62} pose={{ near: [20 - orb * 90, 60 - orb * 200], far: [66 + pump * 0.6, 88 + pump], mouth: "smile", brow: -0.5, look: 0.9, blink: blink(t, 1), open: t < c ? talk(t) : 0, head: sin(t, 1.1) * 4 }} />
        <Fig c={CH.mercaderE} t={t} x={800} y={1600} s={1.62} flip pose={{ near: [20 - orb * 90, 60 - orb * 200], far: [66 + pump * 0.6, 88 + pump], mouth: "smile", brow: -0.5, look: 0.9, blink: blink(t, 2), open: t > c && t < al ? talk(t) : 0, head: sin(t, 1.1, 0.5) * 4 }} />
        {sh > 0 && orb < 0.5 && <g opacity={sh}>{range(10).map((i) => <path key={i} d="M0,-100 V-140" stroke="#ffd34d" strokeWidth={14} strokeLinecap="round" transform={`translate(540 ${1275 + pump}) rotate(${i * 36}) scale(${0.9 + 0.2 * sin(t, 2)})`} />)}</g>}
        {items.map((it, i) => {
          const L = i % 2 ? 1 : -1, dly = lerp(t, c - 0.15 + i * 0.05, c + 0.35 + i * 0.05);
          const x0 = 540 + L * 60 * (1 - 2 * dly), y0 = 1170 - Math.sin(dly * Math.PI) * 130 - Math.floor(i / 2) * 112;
          const an = i * 60 + t * 90, x1 = 540 + Math.cos((an * Math.PI) / 180) * 300, y1 = 800 + Math.sin((an * Math.PI) / 180) * 210;
          return <g key={i} transform={`translate(${x0 + (x1 - x0) * orb} ${y0 + (y1 - y0) * orb}) scale(${pop(t, a + 0.1 + i * 0.09) * (0.98 + 0.42 * orb)}) rotate(${sin(t, 0.8, i * 0.2) * 10})`}>{it}</g>;
        })}
      </Cam>
    </Scene>
  );
};

// ============ 7. CIERRE + LOOP ============
const Fin1: React.FC<T> = ({ t }) => {
  const a = S("fin1"), k = t - a;
  return (
    <Scene>
      <Cam z={1.5 - 0.35 * lerp(k, 0, 1.2, 0, 1, out)} y={1160 - 100 * lerp(k, 0, 1.2, 0, 1, out)}>
        <Sky id="f1" a="#5ab0d8" b="#ffe9c0" c="#ffe0a0" /><Sun x={540} y={830} r={120} t={t} c="#fff4c8" />
        <Hills y={900} c="#8fc09a" seed={3} outline={false} /><Hills y={960} c="#6fae62" seed={9} amp={30} />
        <path d="M-600,930 H1700 V2300 H-600 Z" fill="#7fbf56" /><path d="M-600,1300 H1700 V2300 H-600 Z" fill="#5fa348" opacity={0.6} />
        <Field t={t} peace n={34} />
        {range(60).map((i) => { const d = rnd(i + 8), s = (0.4 + d) * pop(t, a - 0.2 + rnd(i) * 0.7); return <g key={i} transform={`translate(${-60 + rnd(i) * 1200} ${1000 + d * d * 760}) scale(${s})`}><path d="M0,0 V-46" stroke="#3f7a3c" strokeWidth={8} />{range(5).map((j) => <circle key={j} cx={Math.cos(j * 1.256) * 15} cy={-52 + Math.sin(j * 1.256) * 15} r={12} fill={["#ff6b6b", "#fff", "#c77dff", "#ffd34d"][i % 4]} stroke={OL} strokeWidth={4} />)}<circle cy={-52} r={9} fill="#f2a92e" /></g>; })}
        {range(4).map((i) => <Bird key={i} x={100 + i * 170 + k * 200} y={700 - i * 60 + sin(t, 0.8, i * 0.2) * 24} s={0.7} t={t * 0.7 + i} c="#fff" />)}
      </Cam>
    </Scene>
  );
};
const Study: React.FC<T> = ({ t }) => (
  <g>
    <rect x={-400} y={-400} width={1900} height={2800} fill="#3a2350" />
    {range(4).map((r) => <g key={r} transform={`translate(0 ${200 + r * 260})`}>{range(18).map((i) => { const h = 120 + rnd(r * 31 + i) * 90; return <P key={i} d={`M0,0 V${-h} H50 V0 Z`} fill={g(["#8a3a5a", "#2f4a8a", "#2a7a6c", "#a87a2e", "#5a3a8a"][Math.floor(rnd(r * 5 + i) * 5)])} sw={6} transform={`translate(${-90 + i * 72} 0)`} />; })}<P d="M-400,0 H1500 V32 H-400 Z" fill={g("#6b4430")} /></g>)}
    <rect x={-400} y={-400} width={1900} height={2800} fill="#20103a" opacity={0.45} />
    <circle cx={900} cy={760} r={520} fill="url(#glow)" opacity={0.4 + sin(t, 2.3) * 0.03} />
    <g transform="translate(930 1330)"><P d="M-30,0 V-150 H30 V0 Z" fill={g("#fff4e2")} /><path d={`M0,-160 C${-34 + sin(t, 3) * 6},-200 ${sin(t, 2) * 8},-236 0,-262 C${10 + sin(t, 2) * 8},-236 ${34 + sin(t, 3) * 6},-200 0,-160 Z`} fill="#ffb347" stroke={OL} strokeWidth={7} /></g>
  </g>
);
const Desk: React.FC = () => <g><P d="M-400,1330 H1500 V1420 H-400 Z" fill={g("#a56a3a")} /><P d="M-400,1420 H1500 V2400 H-400 Z" fill={g("#6b4024")} /></g>;
const Fin2: React.FC<T> = ({ t }) => {
  const a = S("fin2"), n = at("fin2", "no"), tug = sin(t, 2.8) * 46, hot = pop(t, n - 0.05);
  const arm = (c: string, sk: string, d: 1 | -1) => (
    <g transform={`translate(${540 + tug * 0.9} 0) scale(${d} 1)`}><Limb x={760} y={930} a={-84} b={-98} l1={260} l2={230} w={92} c={c} /><g transform="translate(262 885)"><P d="M-34,-50 C20,-70 60,-40 60,4 C56,50 10,60 -34,48 Z" fill={g(sk)} />{range(4).map((i) => <path key={i} d={`M-36,${-34 + i * 23} H4`} stroke={OL} strokeWidth={34} strokeLinecap="round" />)}{range(4).map((i) => <path key={"b" + i} d={`M-36,${-34 + i * 23} H4`} stroke={sk} strokeWidth={19} strokeLinecap="round" />)}</g></g>
  );
  return (
    <Scene>
      <Cam z={1.1 + 0.08 * lerp(t, a, n)} y={930} sh={shake(t, n, 26, 0.35)}>
        <Study t={t} />
        <Cron t={t} x={540 + tug * 0.25} y={1720} s={1.7} q={false} pose={{ near: [-60, -160], far: [60, 160], mouth: hot > 0.3 ? "shout" : "sad", open: hot > 0.3 ? 0.8 : 0, brow: -1.2, wide: 0.7, look: Math.sign(tug) * 0.9, lookY: -0.5, sweat: true }} />
        <Desk />
        <g transform="translate(540 1370)"><P d="M-420,40 C-300,-50 -100,-50 0,14 C100,-50 300,-50 420,40 V80 C300,0 100,0 0,60 C-100,0 -300,0 -420,80 Z" fill={g("#fff4e2")} sw={11} />{range(3).map((i) => <path key={i} d={`M-340,${14 + i * 14 - 8} C-240,${-24 + i * 14} -120,${-20 + i * 14} -50,${8 + i * 14} M340,${14 + i * 14 - 8} C240,${-24 + i * 14} 120,${-20 + i * 14} 50,${8 + i * 14}`} stroke={OL} strokeOpacity={0.4} strokeWidth={5} fill="none" />)}</g>
        <g transform={`translate(${540 + tug} 890) rotate(${90 + sin(t, 2.8) * 3}) scale(2.3)`}><g transform="translate(0 90)"><Quill c="#ffd34d" /></g></g>
        {arm("#e0632f", "#f0b58a", -1)}{arm("#2a9d8f", "#c78552", 1)}
        {range(8).map((i) => { const q = (t * 1.6 + i / 8) % 1; return <circle key={i} cx={540 + tug + (rnd(i) - 0.5) * 500 * q} cy={930 + q * q * 420} r={12 * (1 - q) + 5} fill="#2a1a5a" stroke={OL} strokeWidth={4} />; })}
      </Cam>
      <g transform={`translate(540 430) rotate(-5) scale(${hot})`}><P d="M-190,-140 H190 V110 H-190 Z" fill={g("#d8334a")} sw={13} /><text {...TXT} fontSize={220} strokeWidth={28} fill="#fff" y={60}>NO.</text></g>
    </Scene>
  );
};
const Cta1: React.FC<T> = ({ t }) => {
  const a = S("cta1"), k = pop(t, a - 0.05), f = at("cta1", "falta"), full = "Falta la de…", n = Math.floor(lerp(t, a + 0.15, f + 0.3, 0, full.length, lin));
  return (
    <Scene>
      <Cam z={1.08 + (t - a) * 0.05} y={940}>
        <Study t={t} />
        <Cron t={t} x={400} y={1650} s={1.95} q={false} pose={{ near: [-30, 20 + sin(t, 3) * 12], far: [70, 10 + sin(t, 3) * 14], open: talk(t), brow: -0.6, look: 0.1, head: sin(t, 1.6) * 5, bob: sin(t, 3) * 6 }} />
        <Desk />
      </Cam>
      <g transform={`translate(540 480) scale(${k}) rotate(${-2 + sin(t, 1) * 1.5})`}>
        <P d="M-400,-130 C-440,-130 -450,-110 -450,-80 V70 C-450,110 -430,130 -390,130 H-120 L-60,220 L-10,130 H390 C430,130 450,110 450,70 V-80 C450,-120 430,-130 390,-130 Z" fill="#fffaf0" sw={13} />
        <circle cx={-340} r={70} fill={g("#2a9d8f")} stroke={OL} strokeWidth={9} /><circle cx={-340} cy={-16} r={24} fill="#fff" /><path d="M-386,46 C-376,8 -304,8 -294,46 Z" fill="#fff" />
        <text x={-240} y={34} fontFamily="Baloo" fontWeight={800} fontSize={100} fill={OL}>{full.slice(0, n)}{Math.floor(t * 5) % 2 ? "|" : ""}</text>
      </g>
      <g transform={`translate(820 ${1180 + Math.abs(sin(t, 1.6)) * 50}) scale(${pop(t, a + 0.15)})`}><P d="M-46,-120 H46 V20 H100 L0,130 L-100,20 H-46 Z" fill={g("#ffd34d")} sw={12} /></g>
    </Scene>
  );
};
const Cta2: React.FC<T> = ({ t }) => {
  const a = S("cta2"), end = TOTAL, b = at("cta2", "bastaron"), dive = lerp(t, a + 0.5, end - 0.04, 0, 1, inn), open = lerp(t, a - 0.05, a + 0.35, 0, 1, out);
  // la página central guarda los tres paneles: la cámara se zambulle y empalma con el primer cuadro
  const pz = 0.3, zz = Math.exp(Math.log(1.03 / pz) * dive), px = 540, py = 960;
  return (
    <Scene>
      <Cam z={zz} x={px} y={py} r={-6 * (1 - dive)} sh={t > b ? [sin(t, 9) * 5, sin(t, 7) * 5] : [0, 0]}>
        <rect x={-900} y={-900} width={2900} height={3800} fill="#7a4a2a" />
        {range(12).map((i) => <path key={i} d={`M-900,${-800 + i * 300} H2000`} stroke={OL} strokeWidth={7} opacity={0.4} />)}
        <circle cx={540} cy={960} r={900} fill="url(#glow)" opacity={0.45} />
        <g transform={`translate(${px} ${py})`}>
          <P d="M-215,-350 H590 V350 H-215 Z" fill={g("#8a2b48")} sw={12} transform={`translate(${-190} 0) scale(1.0 1.05)`} />
          <P d="M-190,-330 H190 V330 H-190 Z" fill="#fff4dc" sw={9} />
          <g transform={`scale(${pz}) translate(-540 -960)`}><g opacity={lerp(t, a, a + 0.3)}><Panels t={t - TOTAL + 10} /></g></g>
          <g transform={`translate(-190 0) scale(${Math.cos(open * Math.PI)} 1)`}>
            <P d="M0,-330 H380 V330 H0 Z" fill={open < 0.5 ? g("#8a2b48") : "#f7e8c8"} sw={9} />
            {open > 0.5 && range(11).map((i) => <path key={i} d={`M36,${-270 + i * 52} H${200 + rnd(i) * 140}`} stroke={OL} strokeOpacity={0.45} strokeWidth={9} strokeLinecap="round" />)}
          </g>
        </g>
        <g transform={`translate(${860} ${1330}) rotate(${-40 + sin(t, 2) * 4}) scale(1.1)`} opacity={1 - dive}><Quill c="#ffd34d" /></g>
      </Cam>
    </Scene>
  );
};

/** cada plano arranca en el instante exacto de su frase o palabra */
export const SHOTS: { t: number; C: React.FC<T>; id: string; tr?: "ink" | "whip" | "flash" | "page" }[] = [
  { id: "hook1", t: 0, C: Hook1 },
  { id: "hook2", t: S("hook2") - 0.05, C: Hook2, tr: "flash" },
  { id: "hook3", t: S("hook3") - 0.1, C: Hook3, tr: "whip" },
  { id: "poi1", t: S("poi1") - 0.12, C: Poi1, tr: "ink" },
  { id: "poi2", t: S("poi2") - 0.08, C: Poi2, tr: "whip" },
  { id: "poi3", t: at("poi2", "llegado") - 0.05, C: Poi3, tr: "page" },
  { id: "poi4", t: S("poi3") - 0.08, C: Poi4, tr: "whip" },
  { id: "lep1", t: S("lep1") - 0.12, C: Lep1, tr: "ink" },
  { id: "lep2", t: S("lep2") - 0.08, C: Lep2, tr: "whip" },
  { id: "lep3", t: S("lep3") - 0.08, C: Lep3, tr: "flash" },
  { id: "lep4", t: S("lep4") - 0.06, C: Lep4, tr: "whip" },
  { id: "vie1", t: S("vie1") - 0.12, C: Vie1, tr: "ink" },
  { id: "vie2", t: S("vie2") - 0.06, C: Vie2, tr: "flash" },
  { id: "vie3", t: S("vie3") - 0.06, C: Vie3, tr: "whip" },
  { id: "vie4", t: cg() - 0.04, C: Vie4, tr: "flash" },
  { id: "gir1", t: S("gir1") - 0.04, C: Gir1 },
  { id: "gir2", t: S("gir2") - 0.1, C: Gir2, tr: "page" },
  { id: "gir3", t: S("gir3") - 0.08, C: Gir3, tr: "whip" },
  { id: "hoy1", t: S("hoy1") - 0.12, C: Hoy1, tr: "ink" },
  { id: "hoy2", t: S("hoy2") - 0.08, C: Hoy2, tr: "page" },
  { id: "fin1", t: S("fin1") - 0.1, C: Fin1, tr: "flash" },
  { id: "fin2", t: S("fin2") - 0.08, C: Fin2, tr: "whip" },
  { id: "cta1", t: S("cta1") - 0.1, C: Cta1, tr: "flash" },
  { id: "cta2", t: S("cta2") - 0.06, C: Cta2, tr: "whip" },
];
