import React from "react";
import map from "../data/map.json";
import { CAST, Char, walk } from "../lib/Char";
import { clamp, cue, INK, inOut, linear, mix, out, pop, prog, rnd, shake, wob } from "../lib/anim";
import { Beam, Boom, Cloud, Cross, Fire, Glow, Heli, House, layer, Palm, Puff, Rifle, Sky, Smoke, Source, Stage, Stamp, Stars, Street, Txt, Volcano, Wash } from "../lib/kit";

type P = { t: number };

const MoonClock: React.FC<{ t: number; k?: number; spin: number; num?: boolean }> = ({ t, k = 1, spin, num }) => (
  <g transform={`translate(540 560) scale(${k})`}>
    <circle r={262} fill="#fff3cf" stroke={INK} strokeWidth={14} />
    <circle r={232} fill="#f7dfa0" stroke={INK} strokeWidth={6} />
    <circle cx={-90} cy={90} r={46} fill="#e5c47c" /><circle cx={110} cy={-110} r={30} fill="#e5c47c" /><circle cx={120} cy={80} r={22} fill="#e5c47c" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} transform={`rotate(${i * 30})`} x={-7} y={-222} width={14} height={i % 3 ? 26 : 44} rx={5} fill={INK} />)}
    <g opacity={num ? 0.35 : 1}>
      <path transform={`rotate(${spin})`} d="M-9 26L-6 -186L0 -204L6 -186L9 26Z" fill="#d4142f" stroke={INK} strokeWidth={6} />
      <path transform={`rotate(${spin / 12 + 40})`} d="M-13 22L-9 -120L0 -138L9 -120L13 22Z" fill={INK} />
      <circle r={18} fill="#d4142f" stroke={INK} strokeWidth={6} />
    </g>
    <circle r={262} fill="none" stroke="#ffe7a8" strokeOpacity={0.3 + 0.1 * Math.sin(t * 5)} strokeWidth={26} />
  </g>
);

/* 1 — GANCHO: noche, farol, una silueta desaparece. */
export const Hook: React.FC<P> = ({ t }) => {
  const hit = cue("hook", 3); // "mataban"
  const num = cue("hook", 8) - 0.03; // "setenta y nueve"
  const dead = t >= hit;
  const siren = dead ? clamp((t - hit) * 3) : 0;
  const red = Math.sin(t * 19) > 0;
  const z = mix(1.42, 1.62, prog(t, 0, hit)) - 0.66 * prog(t, hit + 0.25, num + 0.1);
  const cam = { x: mix(-130, 0, prog(t, hit + 0.2, num)), y: mix(150, -10, prog(t, hit + 0.2, num)), z, sh: shake(t, hit, 46, 0.6) };
  const cam2 = { ...cam, sh: [cam.sh[0] + shake(t, num, 26)[0], cam.sh[1] + shake(t, num, 26)[1]] as const };
  const w = walk(t, 1.5, 24);
  return (
    <Stage>
      <Street id="h" cam={cam2} t={t} mode="night" shutter={dead ? 0.36 + 0.05 * pop(t, hit + 0.3) : 0.42}
        sky={<MoonClock t={t} k={1 + 0.06 * pop(t, num)} spin={t * 160 + prog(t, 1.4, 3.2, linear) * 1600} num={t > num} />}
        inside={<Char look={CAST.rosa} x={210} y={dead ? 262 : 250} s={0.82} t={t} seed={1} flip shadow={false} face={{ brow: -1, mouth: dead ? "o" : "flat", eye: dead ? 1.25 : 1, look: [0.9, 0.5] }} pose={{ armF: [140, 25], armB: [-140, -25] }} />}
        over={
          <g>
            {siren ? <g opacity={siren}><Glow id="sr" x={red ? -60 : 1060} y={1080} r={900} c={red ? "#ff1f3d" : "#2f6bff"} o={0.6} /></g> : null}
          </g>
        }
        front={dead ? (
          <g transform={`translate(0 -50) rotate(-5 540 1400) translate(${(1 - prog(t, hit + 0.3, hit + 0.75, out)) * -1500} 0)`}>
            <path d={`M-500 1330Q540 ${1366 + wob(t, 0.6) * 8} 1600 1330V1388Q540 ${1424 + wob(t, 0.6) * 8} -500 1388Z`} fill="#ffd21f" stroke={INK} strokeWidth={9} />
            {Array.from({ length: 6 }, (_, i) => <text key={i} x={-330 + i * 340} y={1388} fontSize={38} fill={INK} style={{ fontFamily: "'Baloo 2'", fontWeight: 800 }}>NO PASAR ✕</text>)}
          </g>
        ) : null}
      >
        {!dead ? (
          <Char look={{ ...CAST.nino, shirt: "#e9e4f2", hair: "short" }} x={mix(330, 440, t / hit)} y={1384} s={0.86} t={t} seed={1} pose={w} face={{ brow: -0.5, look: [0.7, 0.2] }} />
        ) : (
          <g transform="translate(436 1392)" opacity={clamp((t - hit) * 9)}>
            <path d="M-150 -6q-34 -34 6 -46q36 0 34 28l44 -14l-30 -44l24 -12l52 46l66 -6l70 -32l12 24l-62 38l74 22l-6 26l-116 -16l-74 8l-44 26l-22 -20l28 -26z" fill="none" stroke="#fff" strokeWidth={11} strokeDasharray="30 9" strokeLinejoin="round" />
          </g>
        )}
      </Street>
      {t > hit && t < hit + 0.14 ? <rect width={1080} height={1920} fill={t < hit + 0.07 ? "#fff" : "#d4142f"} opacity={0.88} /> : null}
      <Txt x={540} y={530} size={390} k={pop(t, num)} c="#ff3347" r={-4}>79</Txt>
      <Txt x={540} y={760} size={118} k={pop(t, cue("hook", 11))}>MINUTOS</Txt>
      <Source t={t} at={num + 0.1} y={890}>El Salvador, 2015 · datos PNC</Source>
    </Stage>
  );
};

/* 2 — MAPA: de San Salvador a Los Ángeles. */
export const Mapa: React.FC<P> = ({ t }) => {
  const no = cue("origen", 3);
  const go = cue("origen", 6) - 0.05;
  const la = cue("origen", 8);
  const k = prog(t, go, la + 0.12);
  const z = mix(1.55, 1.2, k) - Math.sin(k * Math.PI) * 0.72 + prog(t, la, la + 0.9, out) * 0.1;
  const fx = mix(map.ss[0], map.la[0], k);
  const fy = mix(map.ss[1], map.la[1], k) - Math.sin(k * Math.PI) * 60;
  const [sx, sy] = shake(t, no, 24);
  const arc = `M${map.ss[0]} ${map.ss[1]}Q-1150 -1500 ${map.la[0]} ${map.la[1]}`;
  const up = (d: number) => pop(t, la - 0.05 + d);
  const land: Record<string, string> = { "United States of America": "#7fb685", Mexico: "#e6b35a", Guatemala: "#d98a5a", Honduras: "#c9a24e", Nicaragua: "#8fb26a", "El Salvador": "#ff4356", Belize: "#8fb26a", "Costa Rica": "#d98a5a" };
  return (
    <Stage>
      <Sky id="sea" stops={["#1d5f9c", "#2f86bd", "#2a6fa8"]} />
      <g transform={`translate(${540 + sx} ${860 + sy}) scale(${z}) rotate(${mix(0, -3, k)}) translate(${-fx} ${-fy})`}>
        {Array.from({ length: 90 }, (_, i) => <path key={i} d={`M${-2700 + rnd(i) * 3500 + Math.sin(t * 2 + i) * 9} ${-2000 + rnd(i + 40) * 2700}q22 -16 44 0t44 0`} stroke="#9fd8f2" strokeOpacity={0.45} strokeWidth={7} fill="none" strokeLinecap="round" />)}
        <g transform="translate(14 22)" opacity={0.35}>{Object.values(map.countries).map((d, i) => <path key={i} d={d} fill="#08183a" />)}</g>
        {Object.entries(map.countries).map(([n, d]) => <path key={n} d={d} fill={land[n] ?? "#c9b06a"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />)}
        {Array.from({ length: 46 }, (_, i) => { const x = -1900 + rnd(i + 7) * 1000; const y = -1500 + rnd(i + 70) * 700; return <path key={i} d={`M${x} ${y}l22 -40l22 40z`} fill="#8d6a45" stroke={INK} strokeWidth={5} opacity={x > -1500 + (y + 1400) * -0.2 ? 0.75 : 0} />; })}
        <path d={arc} pathLength={1} fill="none" stroke={INK} strokeWidth={24} strokeDasharray={`${k} 2`} strokeLinecap="round" />
        <path d={arc} fill="none" stroke="#fff" strokeWidth={10} strokeDasharray="34 26" opacity={k > 0.02 ? 1 : 0} strokeDashoffset={-t * 80} mask="url(#am)" />
        <mask id="am"><path d={arc} pathLength={1} fill="none" stroke="#fff" strokeWidth={40} strokeDasharray={`${k} 2`} /></mask>
        <g transform={`translate(${map.ss[0]} ${map.ss[1]})`}>
          <circle r={60 + ((t * 90) % 90)} fill="none" stroke="#fff" strokeWidth={7} opacity={1 - ((t * 90) % 90) / 90} />
          <g transform={`translate(0 ${-Math.abs(Math.sin(t * 5)) * 10}) scale(${pop(t, cue("origen", 0) - 0.05)})`}>
            <path d="M0 0Q-70 -84 -70 -132A70 70 0 0 1 70 -132Q70 -84 0 0Z" fill="#d4142f" stroke={INK} strokeWidth={10} />
            <circle cy={-134} r={42} fill="#fff" stroke={INK} strokeWidth={7} />
            <g transform="translate(0 28) scale(0.4)"><Char look={CAST.mateoGang} x={0} y={0} t={t} bust shadow={false} face={{ brow: 1, mouth: "flat" }} /></g>
          </g>
        </g>
        {/* Los Ángeles emerge del mapa */}
        <g transform={`translate(${map.la[0]} ${map.la[1]})`}>
          <ellipse rx={330 * up(0)} ry={74 * up(0)} fill="#e8cf96" stroke={INK} strokeWidth={9} />
          {[[-190, 150, 74, "#8c7fc4"], [-108, 250, 84, "#d9707a"], [-20, 370, 92, "#5fb0b8"], [82, 290, 80, "#e8a25c"], [168, 180, 72, "#7a8ed0"]].map(([x, h, w, c], i) => (
            <g key={i} transform={`translate(${x} 10) scale(1 ${up(i * 0.05)})`}>
              <rect x={-(w as number) / 2} y={-(h as number)} width={w} height={h} fill={c as string} stroke={INK} strokeWidth={9} />
              <rect x={(w as number) * 0.18} y={-(h as number)} width={(w as number) * 0.32} height={h} fill="#1c0b30" opacity={0.25} />
              {Array.from({ length: Math.floor((h as number) / 44) }, (_, j) => <path key={j} d={`M${-(w as number) * 0.32} ${-(h as number) + 28 + j * 42}h${(w as number) * 0.62}`} stroke="#ffe08a" strokeWidth={13} strokeDasharray="13 9" />)}
            </g>
          ))}
          <g transform={`scale(${up(0.12)})`}><Palm x={-262} y={24} s={0.62} t={t} /><Palm x={250} y={26} s={0.7} t={t} seed={3} /></g>
        </g>
      </g>
      <Cloud x={mix(-100, 1400, k) - 260} y={380} s={1.3} ink /><Cloud x={mix(1200, -500, k)} y={1300} s={1.6} />
      {t < go + 0.12 ? <Stamp x={540} y={1150} t={t} at={no} lines={["NO NACIERON", "AQUÍ"]} size={92} /> : null}
      <Txt x={540} y={1130} size={150} k={pop(t, la)} c="#ffd21f" r={-3}>LOS ÁNGELES</Txt>
      <Wash c="#ffe9c0" o={0.35} />
    </Stage>
  );
};

/* 3 — GUERRA CIVIL */
export const Guerra: React.FC<P> = ({ t }) => {
  const a = cue("guerra", 0);
  const n = cue("guerra", 4);
  const cut = n - 0.12;
  const booms = [a + 0.25, a + 0.62, a + 0.95, a + 1.25];
  const sh = booms.reduce((s, b) => { const q = shake(t, b, 24, 0.4); return [s[0] + q[0], s[1] + q[1]]; }, [0, 0]) as [number, number];
  if (t < cut) {
    const cam = { z: mix(1.2, 1.04, prog(t, a - 0.2, cut, out)), x: mix(60, -20, prog(t, a, cut, linear)), y: 20, sh };
    return (
      <Stage>
        <g transform={layer(cam, 0.1)}><Sky id="war" stops={["#2b1230", "#7a1f35", "#e0522e", "#ffb14a"]} /><Glow id="wg" x={640} y={1020} r={620} c="#ffcf6a" o={0.8} /></g>
        <g transform={layer(cam, 0.25)}><Volcano x={700} y={1210} s={1.15} c="#4a1f3f" /><Smoke x={690} y={780} t={t} c="#5d3348" s={1.5} /></g>
        <g transform={layer(cam, 0.5)}>
          {[0, 1, 2, 3, 4, 5].map((i) => <House key={i} seed={i} x={-160 + i * 235} y={1240 + (i % 2) * 26} w={190} h={170} c={["#8d4a4a", "#a0604a", "#7a4560"][i % 3]} roof="#4a2430" lit={1} />)}
          <Fire x={150} y={1066} s={1.05} t={t} /><Fire x={640} y={1050} s={1.35} t={t} seed={2} /><Fire x={1010} y={1070} s={1} t={t} seed={4} />
          <Smoke x={170} y={960} t={t} s={1.05} c="#3c2438" /><Smoke x={660} y={920} t={t} s={1.3} c="#3c2438" seed={0.4} />
          <Boom x={420} y={1130} t={t} at={booms[0]} s={1.1} /><Boom x={890} y={1090} t={t} at={booms[1]} s={1.4} /><Boom x={200} y={1080} t={t} at={booms[2]} s={1.3} /><Boom x={620} y={1160} t={t} at={booms[3]} s={1.5} />
        </g>
        <g transform={layer(cam, 0.75)}>
          <path d="M-500 1300Q200 1230 560 1290T1700 1270V2300H-500Z" fill="#4a2338" stroke={INK} strokeWidth={9} />
          {[0, 1, 2].map((i) => <Char key={i} look={CAST.soldado} t={t} seed={i} x={mix(-60, 330, prog(t, a, cut, linear)) + i * 175 - 60} y={1370 + i * 6} s={0.62} pose={{ ...walk(t + i * 0.2, 1.7, 32), armF: [48, 62], armB: [30, 70] }} face={{ brow: 1, mouth: "grit" }} inHandF={<Rifle r={-12} />} />)}
          <Heli x={mix(1250, 520, prog(t, a - 0.2, cut + 0.3, linear))} y={560} s={0.86} t={t} flip />
        </g>
        <g style={{ mixBlendMode: "screen" }} transform={layer(cam, 0.75)}><Beam id="hb" x={mix(1200, 470, prog(t, a - 0.2, cut + 0.3, linear))} y={600} a={14 + wob(t, 0.6) * 9} len={800} spread={150} c="#fff3c0" o={0.6} /></g>
        <Wash c="#e88a78" o={0.55} />
        <g transform={layer(cam, 1.3)}>
          <path d="M-300 1500Q300 1400 620 1470T1500 1440V2400H-300Z" fill="#24101f" stroke={INK} strokeWidth={10} />
          <Char look={CAST.madre} x={800} y={1600} s={1.05} t={t} flip pose={{ lean: 12, armF: [40, 55], armB: [30, 60], head: 8 }} face={{ brow: -1, mouth: "o", look: [0.2, 0.9], eye: 1.15 }} />
          <Char look={CAST.mateoKid} x={655} y={1610} s={0.74} t={t} seed={3} pose={{ lean: 8 + wob(t, 5) * 1.5, armF: [150, 40], armB: [-150, -40] }} face={{ brow: -1, mouth: "sad", eye: 1.2, tear: true, look: [-0.5, -0.4] }} />
        </g>
        <Txt x={540} y={340} size={230} k={pop(t, cue("guerra", 1) - 0.1)} c="#ffd21f">1980</Txt>
        <Txt x={540} y={500} size={92} k={pop(t, cue("guerra", 2))}>GUERRA CIVIL</Txt>
      </Stage>
    );
  }
  const k = prog(t, cut, a + 3.1, out);
  const cam = { z: mix(1.9, 1.06, k), y: mix(330, 0, k) };
  const count = Math.round(75 * prog(t, n, n + 0.75, out));
  return (
    <Stage>
      <g transform={layer(cam, 0.15)}><Sky id="wa2" stops={["#1b1238", "#4a2a5e", "#b04a58", "#ff9d5c"]} /><Glow id="wg2" x={540} y={900} r={560} c="#ffb86a" o={0.9} /><Volcano x={560} y={960} s={0.8} c="#372050" /></g>
      <g transform={layer(cam, 1)}>
        <path d="M-900 940Q540 880 2000 940V2500H-900Z" fill="#5a3a58" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 9 }, (_, r) => {
          const d = r / 8; const y = 960 + d * d * 620; const s = 0.22 + d * 0.95;
          return Array.from({ length: 17 }, (_, c) => { const x = 540 + (c - 8 + (r % 2) * 0.5) * 150 * s * 1.05; return x > -160 && x < 1240 ? <Cross key={`${r}-${c}`} x={x} y={y} s={s} k={pop(t, cut + 0.02 + (8 - r) * 0.055 + rnd(r * 20 + c) * 0.1)} /> : null; });
        })}
      </g>
      <Wash c="#c79ac8" o={0.55} />
      <Beam id="gr" x={540} y={260} a={0} len={1200} spread={420} c="#ffd9a0" o={0.35} />
      <Txt x={540} y={400} size={300} k={pop(t, n)} c="#ff3347">{`${count} MIL`}</Txt>
      <Txt x={540} y={580} size={120} k={pop(t, cue("guerra", 8))}>MUERTOS</Txt>
      <Source t={t} at={n + 0.1} y={690}>1980–1992 · más de 75,000 vidas</Source>
    </Stage>
  );
};

/* 4 — EXILIO y nacimiento de las maras en L.A. */
export const Exilio: React.FC<P> = ({ t }) => {
  const a = cue("exilio", 0);
  const cut = cue("exilio", 4) - 0.1;
  if (t < cut) {
    const p = (t - a) * 330;
    const cam = { z: 1.1, y: 30 };
    return (
      <Stage>
        <g transform={layer(cam, 0.1)}><Sky id="ex" stops={["#3a5fb0", "#f08a6a", "#ffc56b", "#ffe2a0"]} /><circle cx={560} cy={980} r={170} fill="#fff0b8" stroke="#ffd877" strokeWidth={24} /><Glow id="eg" x={560} y={980} r={620} c="#ffdf90" /></g>
        <Cloud x={820 - (t - a) * 40} y={470} c="#ffe2c4" /><Cloud x={300 - (t - a) * 60} y={690} s={0.7} c="#ffd0b0" />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${900 - i * 90 - (t - a) * 70} ${560 + i * 34 + wob(t, 0.8, i) * 10})`} d={`M-30 ${-14 - Math.sin(t * 14 + i) * 16}Q-12 -12 0 0Q12 -12 30 ${-14 - Math.sin(t * 14 + i) * 16}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
        <g transform="translate(540 1440) scale(1.2) translate(-540 -1440)">
        {[0, 1, 2, 3].map((i) => <path key={i} transform={`translate(${((i * 520 - p * 0.3) % 2080 + 2080) % 2080 - 500} 0)`} d="M-60 1240L0 960L60 930H210L270 970L330 1240Z" fill="#b8564a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />)}
        <path d="M-10 1210Q540 1170 1090 1210V1920H-10Z" fill="#e0a052" stroke={INK} strokeWidth={9} />
        {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 380 - p) % 1900 + 1900) % 1900 - 300; return <path key={i} transform={`translate(${x} ${1290}) scale(${0.8 + (i % 2) * 0.4})`} d="M-24 0V-250Q-24 -280 0 -280T24 -250V-140H52V-190Q52 -210 68 -210T84 -190V-104H24V0ZM-24 -90H-80V-170Q-80 -188 -66 -188T-52 -170V-124H-24Z" fill="#3f8f5c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />; })}
        <g transform={`translate(${mix(1350, 750, prog(t, cue("exilio", 3) - 0.35, cue("exilio", 3) + 0.15, out))} 1330)`}>
          <path d="M-90 0V-300M90 0V-300" stroke={INK} strokeWidth={26} /><path d="M-90 0V-300M90 0V-300" stroke="#9aa3b8" strokeWidth={12} />
          <rect x={-230} y={-500} width={460} height={220} rx={26} fill="#1d8a5a" stroke={INK} strokeWidth={12} /><rect x={-212} y={-482} width={424} height={184} rx={18} fill="none" stroke="#fff" strokeWidth={7} />
          <text textAnchor="middle" y={-372} fontSize={84} fill="#fff" style={{ fontFamily: "'Baloo 2'", fontWeight: 800 }}>California</text>
        </g>
        <path d="M-10 1350H1090V1920H-10Z" fill="#c98540" />
        <Char look={CAST.madre} x={365} y={1420} s={1.02} t={t} pose={{ ...walk(t, 1.7, 30), armB: [-28, 10], lean: 9 }} face={{ brow: -1, mouth: "flat", look: [0.9, 0] }} inHandF={<g transform="translate(0 20)"><path d="M-40 14Q0 -40 40 14" stroke={INK} strokeWidth={9} fill="none" /><rect x={-62} y={10} width={124} height={86} rx={14} fill="#8a5a3a" stroke={INK} strokeWidth={9} /><path d="M-30 10v86M30 10v86" stroke="#e8b35a" strokeWidth={9} /></g>} />
        <Char look={CAST.mateoKid} x={175} y={1430} s={0.76} t={t} seed={2} pose={{ ...walk(t + 0.2, 2.2, 34), armF: [60, 30], lean: 10 }} face={{ brow: -0.7, mouth: "flat", look: [0.9, -0.4] }} />
        {Array.from({ length: 8 }, (_, i) => { const k = (t * 1.4 + i / 8) % 1; return <circle key={i} cx={200 + (i % 3) * 110 - k * 210} cy={1425 - k * 34} r={10 + k * 26} fill="#f2cd8c" opacity={(1 - k) * 0.7} />; })}
        </g>
        <Wash c="#ffcf9a" o={0.35} />
      </Stage>
    );
  }
  const ms = cue("exilio", 7) - 0.05;
  const b18 = cue("exilio", 12);
  const pan = prog(t, cue("exilio", 9) - 0.12, b18);
  const cam = { x: mix(-20, 820, pan), z: mix(1.02, 1.1, prog(t, cut, ms, out)), y: 10 };
  const draw = prog(t, ms, ms + 0.72, linear);
  const draw18 = prog(t, b18 + 0.05, b18 + 0.5, linear);
  return (
    <Stage>
      <g transform={layer(cam, 0.15)}><Sky id="la" stops={["#2a2a6e", "#8a3f8f", "#f0637a", "#ffb45c"]} /><circle cx={620} cy={900} r={190} fill="#ffe28a" /><Glow id="lg" x={620} y={900} r={640} c="#ffc77a" /></g>
      <g transform={layer(cam, 0.35)}>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <g key={i}><rect x={-100 + i * 170} y={1130 - 180 - rnd(i) * 380} width={130} height={900} fill="#4a2f78" stroke={INK} strokeWidth={7} />{[0, 1, 2, 3].map((j) => <path key={j} d={`M${-76 + i * 170} ${1000 - rnd(i) * 380 + j * 60}h84`} stroke="#ffd873" strokeWidth={16} strokeDasharray="16 14" opacity={0.8} />)}</g>)}</g>
      <g transform={layer(cam, 0.6)}><Palm x={150} y={1240} s={1.35} t={t} c="#2f6d5c" /><Palm x={960} y={1240} s={1.5} t={t} seed={2} c="#2f6d5c" /></g>
      <g transform={layer(cam, 1)}>
        <rect x={-300} y={720} width={2600} height={640} fill="#b0564a" stroke={INK} strokeWidth={10} />
        {Array.from({ length: 130 }, (_, i) => <rect key={i} x={-280 + (i % 22) * 118 + (Math.floor(i / 22) % 2) * 54} y={742 + Math.floor(i / 22) * 102} width={78} height={32} rx={5} fill={i % 3 ? "#c46a58" : "#94443f"} opacity={0.75} />)}
        <path d="M-300 720H2300V690H-300Z" fill="#7a3a3a" stroke={INK} strokeWidth={9} />
        <rect x={-300} y={1350} width={2600} height={900} fill="#6a5a80" stroke={INK} strokeWidth={9} />
        {/* pinta azul */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(150 800)">
          {[["#17111f", 58], ["#4fd0ff", 36]].map(([c, w], i) => <path key={i} pathLength={1} strokeDasharray={`${draw} 2`} d="M0 260V20L90 170L180 20V260M390 60Q330 -10 270 50Q240 110 320 140Q400 170 370 230Q320 290 250 230" stroke={String(c)} strokeWidth={w} />)}
          {draw > 0.3 ? [40, 180, 300].map((x, i) => <path key={i} d={`M${x} 262v${Math.min(70, (t - ms) * 90)}`} stroke="#4fd0ff" strokeWidth={9} />) : null}
        </g>
        {draw18 > 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(1190 800)">
          {[["#17111f", 62], ["#ffb02e", 38]].map(([c, w], i) => <path key={i} pathLength={1} strokeDasharray={`${draw18} 2`} d="M0 70L70 10V270M260 130Q180 100 190 50Q220 0 270 0Q340 10 330 60Q320 110 260 130Q180 160 180 210Q200 270 260 270Q340 260 340 210Q330 160 260 130" stroke={String(c)} strokeWidth={w} />)}
        </g> : null}
        <Char look={CAST.mateo} x={mix(270, 610, draw)} y={1440} s={1.04} t={t} pose={{ armF: draw > 0 && draw < 1 ? [148 + Math.sin(t * 24) * 20, 12] : [40, 60], armB: [-14, 20], lean: draw < 1 ? 5 : 0 }} face={{ brow: draw < 1 ? 0.2 : 0.9, mouth: draw < 1 ? "flat" : "smile", look: draw < 1 ? [0.5, -0.9] : [0.5, 0] }}
          inHandF={<g transform="translate(6 -26)"><rect x={-15} y={-34} width={30} height={58} rx={6} fill="#4fd0ff" stroke={INK} strokeWidth={7} /><rect x={-8} y={-48} width={16} height={14} fill="#eee" stroke={INK} strokeWidth={5} /></g>} />
        <Char look={CAST.pandilleroMS} x={150} y={1470} s={1.0} t={t} seed={2} pose={{ armF: [40, 95], armB: [30, 100], head: wob(t, 1.2) * 5 }} face={{ brow: 0.8, mouth: "flat", look: [0.8, -0.2] }} />
        <Char look={{ ...CAST.pandilleroMS, hair: "short", shirt: "#7a8ed0" }} x={880} y={1465} s={0.98} t={t} seed={4} flip pose={{ armF: [70 + wob(t, 2) * 10, 60] }} face={{ brow: 0.6, mouth: "smile", look: [0.6, 0] }} />
        <Char look={CAST.pandillero18} x={1230} y={1450} s={1.04} t={t} seed={5} pose={{ armF: [95 + wob(t, 1.7) * 14, 40], armB: [-34, -30] }} face={{ brow: 1, mouth: "grit", look: [-0.4, 0] }} />
        <Char look={{ ...CAST.pandillero18, shirt: "#ffb02e", hair: "cap", hairColor: "#222" }} x={1430} y={1470} s={1} t={t} seed={7} flip pose={{ armF: [50, 90], armB: [30, 90] }} face={{ brow: 0.9, mouth: "flat" }} />
        <Char look={{ ...CAST.pandillero18, shirt: "#e9e4f2", hair: "short" }} x={1610} y={1455} s={1.02} t={t} seed={8} flip face={{ brow: 0.7, mouth: "smile" }} />
      </g>
      <Wash c="#d89ad0" o={0.4} />
      <Beam id="lb" x={1100} y={300} a={48} len={1700} spread={330} c="#ffcf8a" o={0.45} />
      {pan < 0.5 ? <Txt x={540} y={400} size={128} k={pop(t, ms)} c="#4fd0ff" r={-3}>MARA</Txt> : null}
      {pan < 0.5 ? <Txt x={540} y={530} size={128} k={pop(t, ms + 0.2)} c="#4fd0ff" r={-3}>SALVATRUCHA</Txt> : null}
      <Txt x={540} y={470} size={170} k={pop(t, b18)} c="#ffb02e" r={3}>BARRIO 18</Txt>
    </Stage>
  );
};

/* 5 — DEPORTACIÓN */
export const Deporta: React.FC<P> = ({ t }) => {
  const a = cue("deporta", 0);
  const at = cue("deporta", 6) - 0.08;
  const k = prog(t, a - 0.1, at + 0.7, linear);
  const cam = { z: mix(1.35, 1.0, prog(t, a, at)), r: mix(-5, 3, k), sh: shake(t, at, 30) };
  return (
    <Stage>
      <g transform={layer(cam, 0.1)}><Sky id="dp" stops={["#1f2f6b", "#5a6fc0", "#f29a7a", "#ffd38a"]} /><Glow id="dg" x={200} y={1250} r={700} c="#ffd08a" /></g>
      {Array.from({ length: 11 }, (_, i) => { const d = 0.4 + (i % 4) * 0.35; const x = 1500 - ((t * 950 * d + i * 430) % 2300); return <g key={i} transform={layer(cam, 0.5)}><Cloud x={x} y={330 + ((i * 337) % 1250)} s={0.6 + d * 0.7} c={i % 2 ? "#fff" : "#ffd9c0"} o={0.95} /></g>; })}
      <g transform={layer(cam, 1)}>
        <g transform={`translate(${mix(620, 520, k)} ${900 + wob(t, 0.6) * 14}) rotate(${7 + wob(t, 0.5) * 1.5}) scale(1.12)`}>
          <path d="M-60 -60L-250 -330H-150L130 -70Z" fill="#8f9ab8" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
          <path d="M-640 -160Q-600 -180 -560 -170L-440 -110H-660Z" fill="#c23a34" stroke={INK} strokeWidth={10} />
          <path d="M-700 -330H-590L-470 -100H-640Z" fill="#c23a34" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
          <path d="M-660 -110H330Q470 -100 520 0Q480 84 330 94H-380Q-600 80 -660 -110Z" fill="#eef1f8" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          <path d="M-610 0H514Q480 84 330 94H-380Q-540 84 -610 0Z" fill="#33508f" opacity={0.9} /><path d="M-660 -110H330Q470 -100 520 0Q480 84 330 94H-380Q-600 80 -660 -110Z" fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          <path d="M388 -74Q450 -50 476 -14H392Z" fill="#9fd4ea" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {([CAST.pandillero18, CAST.pandilleroMS, CAST.mateo, CAST.pandillero18, CAST.nino] as const).map((l, i) => (
            <g key={i} transform={`translate(${-330 + i * 146} -28)`}>
              <clipPath id={`w${i}`}><rect x={-54} y={-62} width={108} height={112} rx={44} /></clipPath>
              <rect x={-54} y={-62} width={108} height={112} rx={44} fill="#ffe6a8" />
              <g clipPath={`url(#w${i})`}><Char look={l} x={0} y={262} s={0.62} t={t} seed={i} bust shadow={false} face={{ brow: i === 2 ? -0.8 : 0.4, mouth: i === 2 ? "sad" : "flat", look: [0.5, 0.6] }} /></g>
              <rect x={-54} y={-62} width={108} height={112} rx={44} fill="none" stroke={INK} strokeWidth={11} />
            </g>
          ))}
          <path d="M-90 40L-330 330H-190L150 60Z" fill="#b8c2da" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
          <g transform="translate(-70 170)"><rect x={-90} y={-44} width={170} height={82} rx={38} fill="#5a6684" stroke={INK} strokeWidth={10} /><ellipse cx={78} rx={18} ry={40} fill="#2a2f42" stroke={INK} strokeWidth={8} /></g>
        </g>
      </g>
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${1200 - ((t * 2600 + i * 311) % 1700)} ${260 + i * 130}h${120 + rnd(i) * 160}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={7} strokeLinecap="round" />)}
      <Wash c="#ffd0b0" o={0.3} />
      <Txt x={540} y={350} size={110} k={pop(t, cue("deporta", 2))}>AÑOS 90</Txt>
      <Stamp x={540} y={1240} t={t} at={at} lines={["DEPORTADOS"]} size={138} />
    </Stage>
  );
};
export { Puff, Stars, inOut };
