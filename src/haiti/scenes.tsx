import React from "react";
import { random } from "remotion";
import { Char, CharProps, FR_SKIN } from "./Character";
import { at, Cam, Glow, INK, lin, mix, out, P, pop, pr, Rays, shake, Sky, Txt, useUid, wob } from "./lib";
import { Boulder, Cloud, Coin, CoinArc, Flame, Fleur, HaitiFlag, Hut, Mountains, Palm, Puff, Sack, Scroll, Sea, Ship, Torch } from "./props";

type S = React.FC<{ t: number }>;
const HERO = { outfit: "freed", hat: "wrap", goatee: "#221613" } as const;
const Hero: React.FC<Partial<CharProps> & { x: number; y: number; t: number }> = (p) => <Char {...HERO} {...p} />;
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const Ground: React.FC<{ y: number; a: string; b: string; bump?: number }> = ({ y, a, b, bump = 40 }) => {
  const id = useUid();
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={y} x2={0} y2={y + 600}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      <path d={`M-900 ${y + 20}Q-300 ${y - bump} 200 ${y}T1100 ${y - bump * 0.4}T2000 ${y}V3000H-900Z`} fill={`url(#${id})`} stroke={INK} strokeWidth={9} />
    </>
  );
};
const Tufts: React.FC<{ y: number; c: string; t: number; n?: number; seed?: string }> = ({ y, c, t, n = 14, seed = "g" }) => (
  <>
    {new Array(n).fill(0).map((_, i) => {
      const x = -200 + random(seed + i) * 1500, yy = y + random(seed + "y" + i) * 420, s = 0.8 + random(seed + "s" + i) * 0.9;
      return <path key={i} transform={`translate(${x} ${yy}) scale(${s}) skewX(${wob(t, 0.5, 7, i)})`} d="M-22 0Q-26 -30 -40 -44Q-14 -34 -8 0Q-6 -44 4 -62Q10 -34 8 0Q18 -30 38 -40Q26 -20 22 0Z" fill={c} />;
    })}
  </>
);

/* 1a · HOOK: el antiguo esclavista cobra */
export const Hook: S = ({ t }) => {
  const z = mix(1.0, 1.1, pr(t, 0, 1.6, out)) + 0.42 * pr(t, 1.62, 1.95);
  const cx = mix(540, 700, pr(t, 1.62, 1.95)), cy = mix(960, 770, pr(t, 1.62, 1.95));
  const sh = shake(t, 0.02, 14, 0.35);
  return (
    <Cam x={cx + sh[0]} y={cy + sh[1]} z={z} r={wob(t, 0.3, 0.8)}>
      <Sky c={["#4b1d5e", "#e2553f", "#ffc35a"]} />
      <Glow x={430} y={760} r={760} c="#ffd98a" o={0.9} />
      <Rays x={430} y={760} t={t} c="#ffe6a0" o={0.5} />
      <Cloud x={200 + t * 14} y={330} s={1.2} c="#ff9c70" o={0.8} /><Cloud x={900 + t * 9} y={480} s={0.9} c="#ffb27a" o={0.8} />
      <Mountains y={1080} c="#8a2f5b" seed={3} dx={-t * 6} />
      <Sea y={1070} t={t} c={["#ff9a62", "#7a2c63"]} />
      <Palm x={-20} y={1330} s={1.25} t={t} dark="#3a1539" />
      <Ground y={1290} a="#a8553f" b="#4a1f3b" />
      <Hero t={t} x={280} y={1560} s={1.5} chains open brow={-0.9} mouth={t > 1.5 ? "sad" : "talk"} eye={1.05} look={[0.9, 0]}
        lh={[-40 + wob(t, 2, 8), -300]} rh={[118 + wob(t, 2.6, 10), -330]} tilt={-5} lean={3} />
      <Char t={t} x={835} y={1600} s={1.95} flip outfit="colonist" hat="wig" skin={FR_SKIN} brow={0.8} mouth={t > 1.7 ? "grin" : "smile"} eye={0.72} look={[0.8, 0.25]}
        lh={[-60, -250]} rh={[150 + wob(t, 3, 10), -345 + wob(t, 3, 12)]} open tilt={wob(t, 0.8, 3) + 3} lean={4} seed={2} />
      <CoinArc t={t} a={-0.6} b={1.9} from={[470, 1040]} to={[545, 925]} n={16} h={210} dur={0.6} r={34} />
    </Cam>
  );
};

/* 1b · la factura por la libertad */
export const Bill: S = ({ t }) => {
  const st = at("hook", "libre");
  const k = pop(t, st, 0.35), s = shake(t, st + 0.06, 26);
  const inn = pop(t, 2.73, 0.4);
  return (
    <Cam x={540 + s[0]} y={960 + s[1]} z={mix(0.94, 1.06, pr(t, 2.73, 3.7, lin))} r={-3}>
      <Sky c={["#2a0f33", "#7a1f35", "#c9423a"]} h={1900} />
      <Rays x={540} y={820} t={t * 2} c="#ff9b70" n={14} o={0.6} />
      <g transform={`translate(0 ${(1 - inn) * -900})`}>
        <Scroll x={540} y={330} w={800} h={930} k={pr(t, 2.72, 2.98, out)}>
          <Txt x={0} y={165} size={128} fill="#3a1a22">FACTURA</Txt>
          <path d="M-330 205H330" stroke="#3a1a22" strokeWidth={9} />
          <Txt x={-330} y={280} size={58} anchor="start" fill="#7d4a2c">Concepto:</Txt>
          <Txt x={0} y={412} size={146} fill="#b3202c">LIBERTAD</Txt>
          <Txt x={-330} y={510} size={58} anchor="start" fill="#7d4a2c">Total:</Txt>
          <Txt x={0} y={628} size={126} fill="#3a1a22">150.000.000</Txt>
          <Txt x={0} y={700} size={66} fill="#3a1a22">de francos</Txt>
          <path d="M-330 742H330" stroke="#3a1a22" strokeWidth={6} strokeDasharray="16 14" />
        </Scroll>
      </g>
      {k > 0 && (
        <g transform={`translate(650 1165) rotate(-9) scale(${mix(3, 1, Math.min(1, k))})`} opacity={Math.min(1, k * 2)}>
          <rect x={-230} y={-80} width={460} height={150} rx={22} fill="#fff1cc" stroke="#d3202f" strokeWidth={18} />
          <Txt x={0} y={38} size={92} fill="#d3202f">¡PAGUEN!</Txt>
        </g>
      )}
    </Cam>
  );
};

/* 2a · 1804 */
export const Year1804: S = ({ t }) => {
  const a = at("rev", "1804"), br = at("rev", "Haití"), k = pr(t, br - 0.1, br + 0.15, out), s = shake(t, br + 0.05, 24);
  const num = pop(t, a, 0.5);
  return (
    <Cam x={540 + s[0]} y={mix(900, 960, pr(t, 3.6, 5)) + s[1]} z={mix(1.18, 1, pr(t, 3.6, 5, out)) + 0.08 * pr(t, 5, 6.4, lin)}>
      <Sky c={["#1b1147", "#6d2467", "#ff7a3d"]} />
      <Glow x={540} y={1080} r={900} c="#ff8a3c" o={0.7 + wob(t, 2, 0.1)} />
      {new Array(16).fill(0).map((_, i) => <circle key={i} cx={random("s" + i) * 1080} cy={random("sy" + i) * 420 + 60} r={3 + (i % 3) * 2} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 4 + i)} />)}
      <Mountains y={1020} c="#4a1c5c" seed={5} h={300} dx={-t * 4} />
      <Txt x={540} y={650} size={400} fill="#ffd23f" sw={46} scale={num}>1804</Txt>
      <Mountains y={1140} c="#2c1244" seed={8} h={150} dx={-t * 9} />
      {new Array(9).fill(0).map((_, i) => <Flame key={i} x={-40 + i * 145} y={1190 + (i % 2) * 14} s={1.2 + (i % 3) * 0.3} t={t} seed={i * 3} />)}
      <Ground y={1180} a="#5b2347" b="#250f33" />
      {new Array(8).fill(0).map((_, i) => (
        <Char key={i} t={t} x={40 + i * 145} y={1270 + (i % 2) * 34} s={0.55} seed={i * 1.3} outfit={i % 3 === 1 ? "woman" : "villager"} hat={(["straw", "scarf", "none"] as const)[i % 3]}
          skin={["#74452b", "#96603c", "#6a3d27"][i % 3]} color={["#4fa39a", "#e98a3c", "#8a68b8", "#d9b14b"][i % 4]} mouth="open" brow={0.5}
          rh={[90, -560 - Math.abs(wob(t, 1.6, 50, i))]} lh={[-120, -250]} rprop={i % 2 ? Torch(t + i) : undefined} />
      ))}
      <Hero t={t} x={540} y={1530} s={1.42} brow={0.9} mouth={k > 0.5 ? "open" : "grit"} eye={k > 0.5 ? 1.1 : 0.8} crouch={mix(20, 0, k)}
        lh={[mix(-34, -170, k), mix(-300, -590, k)]} rh={[mix(34, 170, k), mix(-300, -590, k)]} chains={t > br} tilt={mix(6, -4, k)} />
      {t < br && [0, 1, 2].map((i) => <ellipse key={i} cx={510 + i * 30} cy={1098 + wob(t, 14, 4)} rx={24} ry={12} fill="none" stroke="#aab2c4" strokeWidth={10} />)}
      {t >= br && new Array(16).fill(0).map((_, i) => {
        const d = (t - br) * (700 + random("d" + i) * 700), an = (i / 16) * 6.28;
        return <ellipse key={i} transform={`translate(${540 + Math.cos(an) * d} ${1090 + Math.sin(an) * d + 900 * (t - br) ** 2}) rotate(${t * 500 + i * 40})`} rx={26} ry={14} fill="none" stroke="#c9d0de" strokeWidth={11} />;
      })}
      {t >= br && <Glow x={540} y={1090} r={700 * (1 - pr(t, br, br + 0.4))} c="#fff" />}
    </Cam>
  );
};

/* 2b · la batalla */
export const Battle: S = ({ t }) => {
  const a = at("rev", "vencieron"), n = at("rev", "Napoleón");
  const adv = pr(t, 6.3, n, lin), fly = pr(t, a + 0.25, a + 1.35, out);
  const s = shake(t, a + 0.25, 24, 0.7);
  const ph = t * 2.6;
  return (
    <Cam x={mix(500, 580, adv) + s[0]} y={950 + s[1]} z={0.98 + 0.08 * adv} r={mix(-3, 2, adv)}>
      <Sky c={["#2c5fa8", "#f0a45c", "#ffdf93"]} />
      <Glow x={200} y={600} r={700} c="#fff0b8" />
      <Cloud x={900 - t * 20} y={360} s={1.2} c="#ffe3b8" /><Cloud x={250 - t * 12} y={250} s={0.8} c="#fff0d8" />
      <Mountains y={1010} c="#7d6aa0" seed={11} h={320} dx={-adv * 60} />
      <Mountains y={1110} c="#4d7a5a" seed={14} h={150} dx={-adv * 140} />
      <Palm x={1080} y={1180} s={0.9} t={t} />
      <Ground y={1170} a="#86a850" b="#3b5f38" />
      <Tufts y={1230} c="#5b8540" t={t} />
      {[0, 1, 2, 3].map((i) => {
        const v = fly;
        const bx = 800 + i * 105, by = 1270 + (i % 2) * 110;
        return (
          <Char key={i} t={t} x={bx + v * (260 + i * 130)} y={by - Math.sin(v * 2.6) * (420 + i * 90)} s={0.98} rot={v * (200 + i * 70)} flip outfit="soldier" hat="bicorne" hatColor="#202540" skin={FR_SKIN}
            brow={-1} mouth={v > 0 ? "open" : "grit"} eye={1.15} look={[0.9, 0]} lh={v > 0 ? [-180, -520] : [-60, -290]} rh={v > 0 ? [180, -540] : [70, -300]} seed={i}
            walk={v > 0 ? t * 4 : undefined}
            rprop={v > 0 ? undefined : <g transform="rotate(-14)"><rect x={-40} y={-10} width={230} height={18} rx={6} fill="#6d4124" stroke={INK} strokeWidth={7} /><path d="M190 -6L260 0L190 7Z" fill="#dfe6f2" stroke={INK} strokeWidth={6} /></g>} />
        );
      })}
      <Puff x={760} y={1130} k={pr(t, a + 0.2, a + 0.95, lin)} s={2.1} c="#fff2d8" />
      <Puff x={980} y={1230} k={pr(t, a + 0.35, a + 1.15, lin)} s={1.5} c="#ffd9a0" seed={2} />
      {[[-60, 1240, "#8a68b8", "scarf", "woman"], [90, 1370, "#4fa39a", "straw", "villager"]].map(([x, y, c, h, o], i) => (
        <Char key={i} t={t} x={(x as number) + adv * 190 - 120} y={y as number} s={1.02} outfit={o as "woman"} hat={h as "scarf"} color={c as string} skin={i ? "#6a3d27" : "#96603c"} brow={0.9} mouth="open" lean={13}
          walk={ph + i * 0.3} lh={[-90, -300]} rh={[150, -500]} rprop={i ? Torch(t) : <Hoe />} seed={i + 3} />
      ))}
      <Hero t={t} x={270 + adv * 190} y={1420} s={1.25} brow={1} mouth="open" eye={0.95} look={[0.8, 0]} lean={15} walk={ph} lh={[-110, -290 + wob(t, 2.6, 30)]} rh={[175, -500 + wob(t, 2.6, 24)]} rprop={<MiniFlag t={t} />} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Puff key={i} x={180 + adv * 190 - i * 50} y={1420} k={(t * 1.8 + i / 6) % 1} s={0.35} c="#e9d9a8" seed={i} />)}
    </Cam>
  );
};
const Hoe = () => <g transform="rotate(24)"><rect x={-9} y={-190} width={18} height={250} rx={7} fill="#8a5a30" stroke={INK} strokeWidth={7} /><P d="M-6 -196Q50 -210 76 -160Q34 -174 -6 -168Z" fill="#c9d0de" /></g>;
const MiniFlag: React.FC<{ t: number }> = ({ t }) => (
  <g transform="rotate(12)"><rect x={-9} y={-330} width={18} height={390} rx={7} fill="#8a5a30" stroke={INK} strokeWidth={7} /><g transform="scale(-1 1)"><HaitiFlag x={6} y={-324} w={190} h={124} t={t} /></g></g>
);

/* 2c · nace una nación */
export const Nation: S = ({ t }) => {
  const a = at("rev", "fundaron"), up = pr(t, a - 0.05, a + 0.75, out);
  return (
    <Cam y={mix(1000, 930, up)} z={mix(1.14, 1, pr(t, a - 0.1, 10.1, out))}>
      <Sky c={["#1f7fd0", "#7fd0f0", "#fff2b8"]} />
      <Glow x={540} y={900} r={1000} c="#fff2b0" /><Rays x={540} y={900} t={t * 2} o={0.75} n={14} />
      <Cloud x={140 + t * 12} y={420} s={1.1} /><Cloud x={960 + t * 8} y={620} s={0.9} />
      <Mountains y={1080} c="#5aa184" seed={21} h={260} /><Mountains y={1150} c="#3d8560" seed={22} h={120} />
      <P d="M470 1300V210" strokeWidth={40} fill="none" /><path d="M470 1300V210" stroke="#a9713e" strokeWidth={22} />
      <circle cx={470} cy={196} r={26} fill="#f0be43" stroke={INK} strokeWidth={9} />
      <HaitiFlag x={482} y={mix(900, 240, up)} w={500} h={330} t={t} />
      <Ground y={1190} a="#7cc257" b="#2f7a4a" />
      {new Array(7).fill(0).map((_, i) => (
        <Char key={i} t={t} x={60 + i * 165} y={1290 + (i % 2) * 60 - Math.abs(wob(t, 1.7, 46, i * 1.1))} s={0.72} outfit={i % 2 ? "woman" : "villager"} hat={(["straw", "scarf", "none"] as const)[(i * 2) % 3]}
          color={["#4fa39a", "#e98a3c", "#8a68b8", "#d9b14b", "#e05a6a"][i % 5]} skin={["#74452b", "#96603c", "#6a3d27"][i % 3]} mouth="open" brow={-0.2} lh={[-130, -570]} rh={[130, -570]} open seed={i} />
      ))}
      <Hero t={t} x={400} y={1500} s={1.2} mouth="open" brow={-0.1} look={[0.3, -0.9]} lh={[-165, -540 + wob(t, 2, 26)]} rh={[165, -560 + wob(t, 2, 26, 2)]} tilt={-7} />
      <Char t={t} x={720} y={1510} s={0.8} outfit="woman" hat="wrap" color="#ffd23f" mouth="open" brow={-0.2} open lh={[-130, -560]} rh={[130, -560 + wob(t, 2, 30)]} look={[-0.3, -0.8]} seed={4} />
      {new Array(34).fill(0).map((_, i) => {
        const f = ((t - a) * (0.5 + random("k" + i) * 0.4) + random("o" + i)) % 1;
        return t > a ? <rect key={i} x={random("cx" + i) * 1080} y={f * 1300} width={22} height={14} fill={["#d6283a", "#2747b8", "#ffd23f", "#fff"][i % 4]} stroke={INK} strokeWidth={4} transform={`rotate(${t * 200 + i * 40} ${random("cx" + i) * 1080} ${f * 1300})`} /> : null;
      })}
    </Cam>
  );
};

/* 3a · Francia vuelve */
export const Return: S = ({ t }) => {
  const v = at("fleet", "volvió"), k = pr(t, v - 0.15, v + 0.1, out), fear = pr(t, 10.2, 10.45);
  return (
    <Cam x={mix(540, 560, k)} y={mix(960, 900, k)} z={mix(1.25, 1.06, k)}>
      <Sky c={[k > 0.5 ? "#2c2550" : "#4e6bb5", "#b98aa8", "#ffc79a"]} />
      <Cloud x={200 - t * 8} y={300} s={1.4} c="#6a5a88" /><Cloud x={880 - t * 10} y={210} s={1.5} c="#584a7c" />
      <Glow x={760} y={900} r={560} c="#ffb070" o={0.8} />
      <Ship x={770} y={mix(1150, 960, k)} s={mix(0.5, 1.05, k)} t={t} tint={0.52} />
      <Sea y={1040} t={t} c={["#8f7fae", "#2f3768"]} />
      <Palm x={60} y={1330} s={1.2} t={t} />
      <Ground y={1300} a="#f0cd8e" b="#a87a55" />
      <Hero t={t} x={330} y={1600} s={1.35} flip={false} brow={mix(-0.1, -0.9, fear)} mouth={k > 0.4 ? "o" : "smile"} eye={mix(1, 1.2, fear)} look={[mix(0.2, 1, fear), -0.2]} lh={[-120, -230]} rh={[mix(130, 190, k), mix(-250, -440, k)]} open tilt={mix(-4, 7, k)} />
      <Char t={t} x={640} y={1590} s={0.85} outfit="woman" hat="wrap" color="#ffd23f" brow={-0.9 * fear} mouth={k > 0.4 ? "sad" : "smile"} eye={1.15} look={[mix(-0.3, 0.6, fear), -0.7]} lh={[mix(-120, -170, k), -300]} rh={[90, -330]} tilt={-6} seed={3} />
      <rect x={-300} y={-300} width={1700} height={2500} fill="#1a1140" opacity={k * 0.22} />
    </Cam>
  );
};

/* 3b · catorce barcos */
const FLEET = new Array(14).fill(0).map((_, i) => {
  const row = i < 5 ? 0 : i < 10 ? 1 : 2;
  const c = row === 0 ? i : row === 1 ? i - 5 : i - 10;
  return { x: row === 2 ? 130 + c * 275 : 60 + c * 240 + (row === 1 ? 20 : 0), y: [735, 940, 1190][row], s: [0.24, 0.3, 0.37][row], row };
});
export const Fleet: S = ({ t }) => {
  const y0 = at("fleet", "1825"), c = at("fleet", "catorce");
  const n = Math.min(14, Math.floor(pr(t, c - 0.1, c + 0.65, lin) * 14.99));
  return (
    <Cam y={mix(860, 960, pr(t, 11, 13.8))} z={mix(1.12, 1, pr(t, 11, 13.8, out))}>
      <Sky c={["#241a4d", "#8a4a7c", "#ff9a63"]} h={900} />
      <Glow x={540} y={680} r={640} c="#ffc27a" /><Rays x={540} y={700} t={t} o={0.35} />
      <Cloud x={120 + t * 10} y={210} s={1.3} c="#5a3f74" /><Cloud x={940 + t * 6} y={300} s={1.2} c="#6d4a7c" />
      <Sea y={690} t={t} c={["#c9707a", "#1f2a5c"]} />
      {FLEET.map((f, i) => {
        const base = t > y0 - 0.2 && i === 2 ? 1 : 0;
        const k = Math.max(base, i < n ? pop(t, c - 0.1 + (i / 14) * 0.75, 0.3) : 0);
        return k > 0 ? (
          <g key={i} transform={`translate(${f.x} ${f.y}) scale(${k})`}><Ship x={mix(0, -14, (t - 11) / 3)} y={0} s={f.s} t={t} seed={i} tint={[0.42, 0.22, 0][f.row]} /></g>
        ) : null;
      })}
      <path d={`M-200 ${1290 + wob(t, 0.3, 8)}Q200 1240 540 1296T1300 1280V2400H-200Z`} fill="#18204c" />
      {t < c - 0.1 && <Txt x={540} y={470} size={330} sw={40} fill="#fff" scale={pop(t, y0, 0.5)}>1825</Txt>}
      {t >= c - 0.1 && (
        <g transform={`translate(540 330) scale(${pop(t, c - 0.1, 0.4)})`}>
          <rect x={-330} y={-130} width={660} height={200} rx={44} fill="#c9252f" stroke={INK} strokeWidth={14} />
          <Txt x={-190} y={44} size={200} sw={18} fill="#ffd23f">{Math.max(1, n)}</Txt>
          <Txt x={110} y={6} size={90} sw={10}>BARCOS</Txt><Txt x={110} y={58} size={56} sw={8}>de guerra</Txt>
        </g>
      )}
    </Cam>
  );
};

/* 3c · quinientos cañones */
const Gun: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-92} y={-82} width={184} height={164} fill="#120a12" stroke={INK} strokeWidth={14} />
    <g transform={`scale(${mix(0.4, 1, k)}) translate(0 ${mix(30, 0, k)})`} opacity={k > 0.05 ? 1 : 0}>
      <circle r={76} fill="#34333f" stroke={INK} strokeWidth={11} /><circle r={58} fill="#4d4c5c" /><circle r={42} fill="#0a070b" stroke={INK} strokeWidth={8} />
      <path d="M-60 -20A64 64 0 0 1 -10 -64" stroke="#a9a8ba" strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>
    <g transform={`translate(0 -88) scale(1 ${mix(1, -0.55, k)})`}>
      <P d="M-98 0H98V168H-98Z" fill="#a8402f" strokeWidth={12} /><path d="M-70 24H70M-70 84H70M-70 144H70" stroke="#6d2520" strokeWidth={9} />
    </g>
  </g>
);
export const Guns: S = ({ t }) => {
  const q = at("fleet", "quinientos"), r = at("fleet", "rodearon");
  const cnt = Math.round(pr(t, q - 0.05, q + 0.95, lin) * 500);
  return (
    <Cam x={mix(400, 760, pr(t, q - 0.1, 15.9, lin))} y={960} z={mix(1.05, 1.16, pr(t, q, 15.9))} r={-4 + wob(t, 0.3, 1)}>
      <rect x={-900} y={-900} width={3400} height={3800} fill="#8a4f2d" />
      {new Array(24).fill(0).map((_, i) => <g key={i}><path d={`M-900 ${-300 + i * 110}H2500`} stroke="#54291a" strokeWidth={9} /><path d={`M-900 ${-276 + i * 110}H2500`} stroke="#b06c3f" strokeWidth={6} opacity={0.6} /></g>)}
      <rect x={-900} y={560} width={3400} height={60} fill="#e8b04a" stroke={INK} strokeWidth={12} />
      <rect x={-900} y={1250} width={3400} height={60} fill="#e8b04a" stroke={INK} strokeWidth={12} />
      {[0, 1].map((row) => new Array(8).fill(0).map((_, i) => {
        const a = q - 0.15 + i * 0.13 + row * 0.07;
        return <Gun key={`${row}${i}`} x={-60 + i * 260 + row * 120} y={780 + row * 290} k={pop(t, a, 0.35)} />;
      }))}
      <Sea y={1420} t={t * 1.4} c={["#4a5a94", "#141b40"]} />
      <rect x={-900} y={-900} width={3400} height={1300} fill="#1a0f33" opacity={0.35} />
      <g transform={`translate(${mix(400, 760, pr(t, q - 0.1, 15.9, lin))} 390) rotate(4) scale(${pop(t, q, 0.4) * (1 + 0.12 * pop(t, r, 0.3) - 0.12 * pr(t, r + 0.2, r + 0.5))})`}>
        <Txt x={0} y={40} size={230} sw={34} fill="#ffd23f">{cnt}</Txt><Txt x={0} y={150} size={110} sw={22}>CAÑONES</Txt>
      </g>
    </Cam>
  );
};

/* 4a · el ultimátum */
export const Ultimatum: S = ({ t }) => {
  const a = at("demand", "Paguen"), m = at("demand", "ciento"), f = at("demand", "francos");
  const val = pr(t, m, f + 0.15, lin) * 150_000_000, s = shake(t, a, 16, 0.35);
  return (
    <Cam x={mix(660, 540, pr(t, a - 0.12, a + 0.15)) + s[0]} y={mix(800, 960, pr(t, a - 0.12, a + 0.15)) + s[1]} z={mix(1.5, 1, pr(t, a - 0.12, a + 0.15)) + 0.05 * pr(t, 17, 18.7, lin)}>
      <Sky c={["#3f2a66", "#c0607a", "#ffc07a"]} />
      <Glow x={200} y={760} r={600} c="#ffd08a" />
      <Ship x={230} y={960} s={0.62} t={t} tint={0.3} /><Ship x={960} y={930} s={0.45} t={t} tint={0.42} seed={2} />
      <Sea y={1000} t={t} c={["#d9887c", "#39366c"]} />
      <g>{new Array(9).fill(0).map((_, i) => <P key={i} d={`M${-300 + i * 200} 1260H${-110 + i * 200}L${-150 + i * 230} 2300H${-420 + i * 230}Z`} fill={i % 2 ? "#96613c" : "#a86f46"} />)}</g>
      <Char t={t} x={690} y={1500} s={1.35} flip outfit="envoy" hat="bicorne" skin={FR_SKIN} brow={0.9} mouth="talk" eye={0.8} look={[0.7, 0.2]} lh={[-110, -250]} rh={[150, -455 + wob(t, 2, 10)]} lean={3} tilt={wob(t, 1.4, 4)} />
      {t > a - 0.1 && (
        <g transform={`rotate(${wob(t, 0.8, 1.2)} 330 360)`}>
          <Scroll x={345} y={330} w={560} h={560} k={pr(t, a - 0.1, a + 0.22, out)}>
            <Txt x={0} y={150} size={112} fill="#b3202c">PAGUEN</Txt>
            <path d="M-220 184H220" stroke="#3a1a22" strokeWidth={7} />
            <Txt x={0} y={320} size={96} fill="#3a1a22">{fmt(val)}</Txt>
            <Txt x={0} y={410} size={76} fill="#3a1a22" scale={pop(t, f, 0.35)}>FRANCOS</Txt>
            <Fleur x={0} y={478} s={0.8} c="#b3202c" />
          </Scroll>
        </g>
      )}
      <Hero t={t} x={215} y={1590} s={1.08} brow={-1} mouth={t > a ? "o" : "flat"} eye={1.2} look={[0.7, -0.9]} lh={[-120, -480]} rh={[110, -480]} open tilt={-8} />
    </Cam>
  );
};

/* 4b · o habrá guerra */
export const War: S = ({ t }) => {
  const g = at("demand", "guerra"), b = pr(t, g + 0.32, 19.5, out);
  const j = wob(t, 13, 5);
  return (
    <Cam x={540 + j} z={mix(1, 1.35, pr(t, 18.65, 19.5))}>
      <Sky c={["#170a1e", "#4d1424", "#a32a2a"]} h={1700} />
      <Rays x={540} y={820} t={t * 5} c="#ff7a4a" o={0.55} />
      <P d="M-60 2100L240 1130H840L1140 2100Z" fill="#6d3f25" strokeWidth={14} />
      <circle cx={540} cy={820} r={370} fill="#2b2a35" stroke={INK} strokeWidth={18} />
      <circle cx={540} cy={820} r={310} fill="#474657" /><circle cx={540} cy={820} r={235} fill="#070408" stroke={INK} strokeWidth={14} />
      <path d="M215 760A330 330 0 0 1 470 500" stroke="#b4b2c8" strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d="M640 470Q720 380 800 360" stroke="#d9b271" strokeWidth={18} fill="none" strokeLinecap="round" strokeDasharray={`${190 * (1 - pr(t, 18.6, g + 0.3, lin))} 400`} />
      {t < g + 0.32 && <Flame x={mix(800, 640, pr(t, 18.6, g + 0.3, lin))} y={mix(375, 485, pr(t, 18.6, g + 0.3, lin))} s={0.75} t={t * 2} />}
      <Glow x={540} y={820} r={300 + 1500 * b} c="#ffb03a" o={0.3 + b} />
      {b > 0 && <circle cx={540} cy={820} r={b * 1300} fill="#fff4cf" opacity={b} />}
    </Cam>
  );
};

/* 5a · los colonos */
const Salon: React.FC = () => (
  <>
    <rect x={-600} y={-600} width={2300} height={3200} fill="#3f6470" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={-400 + i * 290} y={-400} width={145} height={1600} fill="#4a7480" />)}
    <P d="M380 330H700V960H380Z" fill="#ffe7a8" /><path d="M540 330V960M380 540H700M380 750H700" stroke={INK} strokeWidth={9} />
    <P d="M300 270Q340 700 260 1000H380V270ZM780 270Q740 700 820 1000H700V270Z" fill="#a3283a" /><P d="M270 230H810V290H270Z" fill="#e0a62e" />
    <P d="M40 420H220V660H40Z" fill="#e0a62e" /><P d="M66 446H194V634H66Z" fill="#6d9a8a" strokeWidth={6} /><path d="M66 600Q110 540 140 580T194 560V634H66Z" fill="#3b6d52" />
    <P d="M860 420H1040V660H860Z" fill="#e0a62e" /><P d="M886 446H1014V634H886Z" fill="#b0697c" strokeWidth={6} /><circle cx={950} cy={530} r={38} fill="#f0d8b8" />
    <Glow x={540} y={640} r={700} c="#ffe9a8" o={0.75} />
    <rect x={-600} y={1200} width={2300} height={1500} fill="#7d3f36" stroke={INK} strokeWidth={9} />
    <path d="M-400 1300H1500M-400 1450H1500M-400 1640H1500" stroke="#5a2a2c" strokeWidth={8} />
  </>
);
export const Colonists: S = ({ t }) => {
  const c = at("why", "colonos"), g = at("why", "Para");
  return (
    <Cam y={mix(920, 960, pr(t, 19.5, 21))} z={mix(1.22, 1.04, pr(t, 19.5, 20.2, out)) + 0.05 * pr(t, 20.3, 21.3, lin)}>
      <Salon />
      {t < g && <Txt x={540} y={440} size={420} sw={44} fill="#ffd23f" rot={wob(t, 1.2, 8)} scale={pop(t, 19.55, 0.4)}>?</Txt>}
      <Char t={t} x={250} y={1450} s={1.22} outfit="colonist" hat="wig" skin={FR_SKIN} color="#3f7d8a" brow={0.4} mouth={t > g ? "grin" : "flat"} eye={0.8} look={[0.4, -0.6]} lh={[-120, -440 + wob(t, 2, 12)]} rh={[125, -440 + wob(t, 2, 12, 1)]} open tilt={-5} />
      <Char t={t} x={830} y={1450} s={1.22} flip outfit="colonist" hat="wig" skin={FR_SKIN} brow={0.5} mouth={t > g ? "smile" : "flat"} eye={0.75} look={[0.4, -0.6]} lh={[-120, -440 + wob(t, 2, 12, 2)]} rh={[125, -440 + wob(t, 2, 12, 3)]} open seed={2} />
      <Char t={t} x={540} y={1560} s={1.4} outfit="colonist" hat="wig" skin={FR_SKIN} color="#c9902f" brow={0.7} mouth={t > g ? "grin" : "flat"} eye={0.85} look={[0, t > g ? -0.8 : 0]} lh={[-140, -430 + wob(t, 2.4, 14)]} rh={[140, -430 + wob(t, 2.4, 14, 1)]} open seed={5} />
      {t > g && new Array(40).fill(0).map((_, i) => {
        const st = g + random("r" + i) * 1.2, k = (t - st) / 0.75;
        return k > 0 && k < 1 ? <Coin key={i} x={80 + random("rx" + i) * 920} y={-60 + k * k * 1130} r={30} spin={t * 12 + i} /> : null;
      })}
      {t > c - 0.1 && <Glow x={540} y={760} r={500 * pr(t, c, c + 0.4)} c="#ffd23f" o={0.4} />}
    </Cam>
  );
};

/* 5b · el libro contable: tierras… y personas */
const Sil: React.FC<{ x: number; s: number; w?: boolean }> = ({ x, s, w }) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <circle cy={-150} r={36} fill="#2b1620" /><path d={w ? "M-34 -108Q0 -124 34 -108L58 0H-58Z" : "M-44 -108Q0 -124 44 -108L36 0H-36Z"} fill="#2b1620" />
    <path d="M-26 -60Q0 -34 26 -60" stroke="#8d95a8" strokeWidth={9} fill="none" strokeDasharray="13 6" />
  </g>
);
export const Ledger: S = ({ t }) => {
  const a = at("why", "tierras"), b = at("why", "personas"), e = at("why", "esclavizaban");
  const dn = pr(t, a + 0.45, b - 0.05), dark = pr(t, b, e);
  const s = shake(t, b, 16, 0.4);
  const qx = mix(170, 860, pr(t, a - 0.35, a + 0.35, lin)) * (1 - dn) + dn * mix(170, 880, pr(t, b - 0.1, e + 0.3, lin));
  const Row = (y: number, k: number) => k > 0 && (
    <g transform={`translate(880 ${y}) scale(${mix(2, 1, Math.min(1, k))})`} opacity={Math.min(1, k)}>
      <path d="M-50 0L-14 40L56 -50" stroke="#c9252f" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <Cam x={540 + s[0]} y={mix(800, 1010, dn) + s[1]} z={mix(1.1, 1.0, dn) + 0.07 * dark} r={mix(-3, 2, dn)}>
      <rect x={-600} y={-600} width={2400} height={3400} fill="#4a2430" />
      <path d="M-600 300H1800M-600 900H1800M-600 1500H1800" stroke="#351824" strokeWidth={12} />
      <P d="M50 210H1030V1720H50Z" fill="#7a2f2a" strokeWidth={14} />
      <P d="M84 230H996V1690H84Z" fill="#fbe9c2" /><path d="M930 230H996V1690H930Z" fill="#a8783c" opacity={0.25} />
      <Txt x={520} y={370} size={96} fill="#3a1a22">INDEMNIZACIÓN</Txt><path d="M150 410H920" stroke="#3a1a22" strokeWidth={8} />
      {/* fila 1 */}
      <g opacity={pr(t, a - 0.4, a - 0.1)}>
        <Txt x={150} y={520} size={86} anchor="start" fill="#7d3a1c">Tierras</Txt>
        <g transform="translate(400 770) scale(1.12)"><path d="M-220 0Q-100 -40 0 -10T240 -10V30H-220Z" fill="#7fae52" stroke={INK} strokeWidth={7} /><Hut x={-120} y={-10} s={0.62} /><Palm x={90} y={0} s={0.33} t={t} />{[150, 180, 210].map((x) => <path key={x} d={`M${x} -6V-90M${x} -50L${x - 18} -72M${x} -60L${x + 18} -84`} stroke="#3d7a3a" strokeWidth={9} strokeLinecap="round" />)}</g>
      </g>
      {Row(700, pop(t, a + 0.12, 0.3))}
      <path d="M150 850H920" stroke="#a8783c" strokeWidth={6} strokeDasharray="18 14" />
      {/* fila 2 */}
      <g opacity={pr(t, b - 0.3, b)}>
        <Txt x={150} y={960} size={86} anchor="start" fill="#7d3a1c">Personas</Txt>
        <g transform="translate(0 1230)">
          <Sil x={210} s={1.15} /><Sil x={350} s={1.1} w /><Sil x={475} s={0.75} /><Sil x={595} s={1.15} w /><Sil x={735} s={1.2} />
          {[210, 350, 475, 595, 735].map((x, i) => (
            <g key={x} transform={`translate(${x + 14} -20) scale(${pop(t, b + 0.1 + i * 0.1, 0.3)}) rotate(${10 + wob(t, 1.4, 9, i)})`}>
              <path d="M-4 -60L0 -30" stroke={INK} strokeWidth={5} /><P d="M-34 -14L0 -36L34 -14V48H-34Z" fill="#ffd23f" strokeWidth={7} /><Txt x={0} y={36} size={50} fill="#b3202c">F</Txt>
            </g>
          ))}
        </g>
      </g>
      {Row(1120, pop(t, e + 0.1, 0.3))}
      <rect x={-600} y={-600} width={2400} height={1450} fill="#1c0a1e" opacity={0.55 * dark} />
      {/* pluma */}
      <g transform={`translate(${qx} ${mix(530, 975, dn) + wob(t, 7, 10)}) rotate(24)`}>
        <P d="M0 0L16 -60Q-30 -190 40 -330Q110 -200 40 -56Z" fill="#fff" /><path d="M10 -40Q30 -180 42 -310" stroke="#a9a3b8" strokeWidth={6} fill="none" /><path d="M0 0L16 -60H34Z" fill="#2b2a35" />
      </g>
    </Cam>
  );
};

/* 6a · cofre vacío */
export const Empty: S = ({ t }) => {
  const o = pop(t, at("loan", "tenía") - 0.25, 0.5);
  const m = pr(t, at("loan", "ese") - 0.2, 25.6, lin);
  return (
    <Cam y={mix(930, 990, pr(t, 24, 25.4))} z={mix(1.02, 1.16, pr(t, 24, 25.4))}>
      <rect x={-600} y={-600} width={2400} height={3400} fill="#5a3b4c" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-200 + i * 280} -400V1250`} stroke="#4a2d40" strokeWidth={14} />)}
      <P d="M90 380H350V690H90Z" fill="#8fc6e0" /><path d="M90 600Q180 540 250 580T350 560V690H90Z" fill="#4d9a6a" /><path d="M220 380V690M90 530H350" stroke={INK} strokeWidth={12} />
      <path d="M90 690L-100 1900H700L350 380Z" fill="#ffe6a8" opacity={0.16} />
      <P d="M676 380V640" strokeWidth={16} /><HaitiFlag x={680} y={400} w={270} h={180} t={t * 0.4} />
      <rect x={-600} y={1230} width={2400} height={1500} fill="#8a5a3c" stroke={INK} strokeWidth={9} />
      <Hero t={t} x={540} y={1310} s={1.32} brow={-0.95} mouth={t > at("loan", "tenía") ? "sad" : "flat"} eye={1.1} look={[wob(m, 1, 0.3), t > 24.9 ? -0.6 : 0.9]} lh={[-160, -330 - o * 30]} rh={[160, -330 - o * 30]} open tilt={wob(t, 1.4, 5)} />
      <g transform="translate(540 1290)">
        <g transform={`translate(0 -150) scale(1 ${Math.max(0.05, Math.abs(1 - 2.25 * o))})`}><P d="M-270 0Q-270 -120 0 -124Q270 -120 270 0Z" fill={o > 0.45 ? "#5a3418" : "#a86a35"} strokeWidth={12} /><path d="M-160 -4V-108M160 -4V-108" stroke="#e0a62e" strokeWidth={28} /></g>
        {o > 0.3 && <P d="M-262 -150Q0 -110 262 -150V-120H-262Z" fill="#1c0d14" />}
        <P d="M-280 -150H280L256 60H-256Z" fill="#94582b" strokeWidth={12} /><path d="M-166 -144V54M166 -144V54" stroke="#e0a62e" strokeWidth={30} />
        <P d="M-42 -140H42V-60H-42Z" fill="#e0a62e" /><circle cy={-104} r={11} fill={INK} />
      </g>
      {m > 0 && (
        <g transform={`translate(${540 + Math.sin(m * 9) * 190} ${1110 - m * 640}) rotate(${wob(t, 2, 18)})`}>
          {[-1, 1].map((k) => <g key={k} transform={`scale(${k * (0.35 + Math.abs(Math.sin(t * 24)) * 0.75)} 1)`}><P d="M0 0Q50 -64 88 -34Q86 10 0 12ZM0 8Q50 14 56 46Q20 60 0 20Z" fill="#d9cbb0" /></g>)}
          <ellipse ry={26} rx={9} fill="#6d5a48" stroke={INK} strokeWidth={6} />
        </g>
      )}
    </Cam>
  );
};

/* 6b · el préstamo */
export const Bank: S = ({ t }) => {
  const p = at("loan", "prestado"), b = at("loan", "bancos"), f = at("loan", "franceses");
  const slide = pr(t, p - 0.25, p + 0.3, out), sign = pop(t, b, 0.5), z = pr(t, f, 28.3);
  const s = shake(t, b + 0.08, 14, 0.3);
  return (
    <Cam x={mix(540, 560, z) + s[0]} y={mix(960, 900, z) + s[1]} z={mix(1.02, 1.12, z)}>
      <rect x={-600} y={-600} width={2400} height={3400} fill="#274b45" />
      {[-20, 320, 760, 1100].map((x) => <g key={x}><P d={`M${x - 55} 200H${x + 55}V1200H${x - 55}Z`} fill="#d8c8a0" /><path d={`M${x + 14} 210H${x + 50}V1190H${x + 14}Z`} fill="#6d5a3c" opacity={0.35} /><path d={`M${x - 26} 210V1190M${x} 210V1190`} stroke="#a8956a" strokeWidth={7} /><P d={`M${x - 80} 150H${x + 80}V210H${x - 80}Z`} fill="#eadcb8" /></g>)}
      <Glow x={540} y={500} r={650} c="#ffe39a" o={0.65} />
      <g transform={`translate(540 ${mix(-420, 285, sign)}) rotate(${wob(t, 1.2, 3 * (1 - pr(t, b, b + 1)))})`}>
        <path d="M-280 -500V-70M280 -500V-70" stroke={INK} strokeWidth={12} />
        <P d="M-420 -90H420V90H-420Z" fill="#a3283a" strokeWidth={14} /><path d="M-394 -64H394V64H-394Z" fill="none" stroke="#f0be43" strokeWidth={8} />
        <Txt x={0} y={34} size={98} sw={12} fill="#ffd23f">BANCO DE PARÍS</Txt>
      </g>
      <Char t={t} x={760} y={1370} s={1.2} flip outfit="banker" hat="tophat" skin={FR_SKIN} brow={0.7} mouth={t > b ? "grin" : "smile"} eye={0.8} look={[0.8, 0.3]} lh={[-120, -300]} rh={[mix(60, 178, slide), -320]} open={t < p} tilt={wob(t, 1, 4)} lean={slide * 6} />
      <rect x={-600} y={1160} width={2400} height={1500} fill="#7a4327" stroke={INK} strokeWidth={12} /><rect x={-600} y={1160} width={2400} height={56} fill="#a8653a" stroke={INK} strokeWidth={10} />
      <Hero t={t} x={215} y={1560} s={1.3} brow={-0.8} mouth={t > b ? "o" : "talk"} eye={1.1} look={[0.9, 0]} lh={[-90, -260]} rh={[mix(90, 165, slide), mix(-330, -330, slide)]} open tilt={5} lean={4} />
      <g transform={`rotate(${wob(slide, 1, 5)} 480 1170)`}><Sack x={mix(720, 470, slide)} y={1160} s={1.25} label="30 M" /></g>
      {t > p && <CoinArc t={t} a={p} b={p + 0.4} from={[470, 940]} to={[380, 1180]} n={6} h={120} />}
      <g transform={`translate(860 1155) scale(${pop(t, p + 0.1, 0.4)})`}><P d="M-110 0L-94 -96H94L110 0Z" fill="#fbe9c2" /><Txt x={0} y={-28} size={54} fill="#b3202c">DEUDA</Txt></g>
    </Cam>
  );
};

/* 7 · empujando la deuda 122 años */
const SLOPE = -13;
export const Hill: S = ({ t }) => {
  const o = at("years", "otra"), T0 = at("years", "Terminó"), y47 = at("years", "1947"), c = at("years", "ciento"), an = at("years", "después");
  const land = o + 0.12, s = shake(t, land, 30, 0.45), s2 = shake(t, c, 14, 0.3);
  const run = pr(t, T0 - 0.1, y47 + 0.75, (x) => x * x * (3 - 2 * x));
  const year = Math.round(mix(1825, 1947, run));
  const dist = (t - 28.3) * 190 + run * 2600;
  const cyc = run * Math.PI * 2 * 4;
  const night = 0.5 - 0.5 * Math.cos(cyc);
  const gen = year < 1866 ? 0 : year < 1907 ? 1 : 2;
  const swaps = [1866, 1907].map((yy) => T0 - 0.1 + (y47 + 0.85 - T0) * (yy === 1866 ? 0.385 : 0.61));
  const drop = pr(t, o - 0.12, land, (x) => x * x);
  const push = Math.abs(wob(t, 1.5, 14));
  const outfit = (["freed", "villager", "worker"] as const)[gen];
  const rot = dist * 0.3;
  return (
    <Cam x={540 + s[0] + s2[0]} y={960 + s[1] + s2[1]} z={mix(1.12, 1, pr(t, o - 0.1, o + 0.2))}>
      <Sky c={["#2a8ad0", "#8fd4ee", "#ffe9b0"]} />
      <g opacity={night}><Sky c={["#0e0c33", "#2f2468", "#7a4a86"]} />{new Array(30).fill(0).map((_, i) => <circle key={i} cx={random("n" + i) * 1080} cy={random("ny" + i) * 800} r={3 + (i % 3) * 2} fill="#fff" />)}</g>
      <g transform={`rotate(${(cyc * 180) / Math.PI} 540 1000)`}><Glow x={540} y={330} r={300} c="#fff0a8" /><circle cx={540} cy={330} r={80} fill="#ffe27a" stroke={INK} strokeWidth={9} /><circle cx={540} cy={1670} r={66} fill="#e6e8ff" stroke={INK} strokeWidth={9} /></g>
      <Mountains y={1080} c={night > 0.5 ? "#3a3470" : "#7fb0a0"} seed={31} h={280} dx={-((dist * 0.08) % 400)} />
      <g transform={`rotate(${SLOPE} 540 1290)`}>
        <Ground y={1290} a={night > 0.5 ? "#4f5a74" : "#b0a05c"} b="#4a3440" bump={0} />
        {new Array(9).fill(0).map((_, i) => { const x = ((i * 230 - dist) % 2070 + 2070) % 2070 - 450; return <g key={i} transform={`translate(${x} ${1310 + (i % 3) * 70})`}><path d="M-40 10Q-30 -26 6 -22Q44 -20 46 10Z" fill="#7a6a6a" stroke={INK} strokeWidth={7} /><path d="M80 80Q90 50 116 58" stroke={INK} opacity={0.35} strokeWidth={8} fill="none" /></g>; })}
        <Boulder x={650 + push * 0.6} y={1108} r={185} rot={rot} label="DEUDA" />
        {t > o - 0.14 && <Boulder x={728 + push * 0.6} y={mix(100, 800, drop) - (t > land ? Math.abs(Math.sin((t - land) * 11)) * 50 * Math.exp(-(t - land) * 6) : 0)} r={132} rot={-rot * 1.2 * pr(t, land, land + 0.6)} label="+DEUDA" />}
        <Puff x={680} y={940} k={pr(t, land, land + 0.5, lin)} s={1.2} c="#e6dccb" />
        <Char t={t} x={345 + push} y={1298} s={1.12} outfit={outfit} hat="wrap" goatee={gen === 0 ? "#221613" : gen === 1 ? "#d8d2cc" : undefined} brow={-0.5} mouth="grit" eye={t < land + 0.4 && t > o ? 1.2 : 0.7} look={[0.9, t > o && t < land + 0.4 ? -1 : 0.1]}
          lh={[118, -330]} rh={[168, -390]} open lean={22} walk={t * 1.5} crouch={t > land ? 26 * Math.exp(-(t - land) * 3) + 8 : 0} tilt={-6} />
        {swaps.map((q, i) => <Puff key={i} x={350} y={950} k={pr(t, q - 0.04, q + 0.42, lin)} s={1.7} c="#fff6dc" seed={i} />)}
      </g>
      {t > T0 - 0.3 && (
        <g transform={`translate(540 ${330}) scale(${pop(t, T0 - 0.3, 0.4) * (1 + 0.1 * pr(t, y47 + 0.7, y47 + 0.85) - 0.1 * pr(t, y47 + 0.85, y47 + 1.1))})`}>
          <rect x={-300} y={-150} width={600} height={225} rx={46} fill="#1d1230" stroke="#ffd23f" strokeWidth={12} />
          <Txt x={0} y={42} size={220} fill={year === 1947 ? "#ffd23f" : "#fff"}>{year}</Txt>
        </g>
      )}
      {t > c && (
        <g transform={`translate(330 640) rotate(-8) scale(${mix(2.4, 1, Math.min(1, pop(t, c, 0.35)))})`} opacity={pr(t, c, c + 0.08)}>
          <rect x={-250} y={-105} width={500} height={185} rx={26} fill="#fff4d6" stroke="#d3202f" strokeWidth={18} />
          <Txt x={0} y={38} size={104} fill="#d3202f" scale={1 + 0.06 * pop(t, an, 0.3)}>122 AÑOS</Txt>
        </g>
      )}
    </Cam>
  );
};

/* 8a · lo que nunca se construyó */
const Vanish: React.FC<{ t: number; a: number; x: number; y: number; children: React.ReactNode }> = ({ t, a, x, y, children }) => {
  const g = a + 0.28, k = pr(t, g, g + 0.25);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g opacity={0.95 * pr(t, g, g + 0.2)} style={{ filter: "grayscale(1) brightness(3)" }}><g opacity={0.22}>{children}</g></g>
      {k < 1 && <g opacity={1 - k} transform={`scale(${1 + 0.06 * Math.sin(k * 3) + 0.05 * pop(t, a - 0.05, 0.25)})`}>{children}</g>}
      <Puff x={0} y={-110} k={pr(t, g, g + 0.5, lin)} s={1.5} c="#fff1cf" />
      <CoinArc t={t} a={g} b={g + 0.35} from={[0, -100]} to={[1150 - x, 150 - y]} n={12} h={160} dur={0.65} r={30} />
    </g>
  );
};
export const Lost: S = ({ t }) => {
  const e = at("cost", "escuelas"), c = at("cost", "caminos"), h = at("cost", "hospitales");
  const cam = pr(t, c - 0.3, c) + pr(t, h - 0.35, h - 0.02);
  return (
    <Cam x={540} y={mix(960, 975, cam / 2)} z={mix(1.12, 1.02, cam / 2)}>
      <Sky c={["#3a7fc0", "#f0b48a", "#ffe6b0"]} /><Glow x={160} y={420} r={500} c="#fff0b0" />
      <Cloud x={820 - t * 9} y={200} s={1.1} /><Cloud x={200 - t * 6} y={330} s={0.8} />
      <Mountains y={640} c="#7aa08c" seed={41} h={240} />
      <Ground y={640} a="#a8c068" b="#5d8a4c" /><Tufts y={700} c="#7ba04e" t={t} n={20} seed="z" />
      <Vanish t={t} a={c} x={560} y={1060}>
        <path d="M-300 330Q-60 200 60 60T330 -290" stroke={INK} strokeWidth={150} fill="none" /><path d="M-300 330Q-60 200 60 60T330 -290" stroke="#c9b08a" strokeWidth={130} fill="none" /><path d="M-300 330Q-60 200 60 60T330 -290" stroke="#fff4d6" strokeWidth={13} strokeDasharray="44 36" fill="none" />
      </Vanish>
      <Vanish t={t} a={e} x={290} y={860}>
        <P d="M-210 0V-190H210V0Z" fill="#f2c14e" /><path d="M100 -186H206V-4H100Z" fill="#30124a" opacity={0.2} /><P d="M-240 -184L0 -320L240 -184Z" fill="#c9463c" /><P d="M-40 -300V-390H40V-300" fill="#f7f0df" /><circle cy={-346} r={20} fill="#e0a62e" stroke={INK} strokeWidth={6} />
        <P d="M-36 0V-104H36V0Z" fill="#6d3a26" />{[-150, -90, 90, 150].map((x) => <P key={x} d={`M${x - 24} -120H${x + 24}V-60H${x - 24}Z`} fill="#a8e0f0" strokeWidth={7} />)}<P d="M-130 -180H130V-134H-130Z" fill="#fff" strokeWidth={6} /><Txt x={0} y={-143} size={42} fill={INK}>ESCUELA</Txt>
      </Vanish>
      <Vanish t={t} a={h} x={770} y={1250}>
        <P d="M-220 0V-250H220V0Z" fill="#eef3f5" /><path d="M110 -246H216V-4H110Z" fill="#30124a" opacity={0.16} /><P d="M-240 -290H240V-244H-240Z" fill="#4f9db5" /><P d="M-60 -420H60V-290H-60Z" fill="#eef3f5" /><path d="M0 -400V-316M-42 -358H42" stroke="#d6283a" strokeWidth={28} />
        <P d="M-40 0V-104H40V0Z" fill="#4f9db5" />{[-160, -96, 96, 160].map((x) => <P key={x} d={`M${x - 24} -140H${x + 24}V-76H${x - 24}Z`} fill="#a8e0f0" strokeWidth={7} />)}<Txt x={0} y={-176} size={50} fill={INK}>HOSPITAL</Txt>
      </Vanish>
      <Char t={t} x={230} y={1600} s={1.05} outfit="woman" hat="wrap" color="#ffd23f" brow={-0.9} mouth={t > e + 0.3 ? "sad" : "smile"} eye={1.15} look={[0.7, t > h ? -0.1 : -0.8]} lh={[-110, -240]} rh={[mix(120, 175, pr(t, e, e + 0.3)), mix(-240, -440, pr(t, e, e + 0.3))]} open tilt={5} />
    </Cam>
  );
};

/* 8b · 21 mil millones */
export const Cost: S = ({ t }) => {
  const v = at("cost", "veintiún"), d = at("cost", "dólares"), q = at("cost", "costo");
  const val = pr(t, at("cost", "Al", 0), v + 0.6, lin) * 21, s = shake(t, v + 0.6, 26, 0.45);
  const rise = pr(t, 37.1, 39.2, out);
  return (
    <Cam x={540 + s[0]} y={mix(1060, 960, rise) + s[1]} z={mix(1.18, 1, rise)}>
      <Sky c={["#160c30", "#4a1c5c", "#c9463c"]} h={1500} /><Rays x={540} y={640} t={t * 2} c="#ffcf6a" o={0.6} n={14} /><Glow x={540} y={640} r={760} c="#ffb84a" o={0.7} />
      {new Array(5).fill(0).map((_, row) => new Array(13 - row * 2).fill(0).map((__, i) => (
        <Coin key={`${row}-${i}`} x={540 + (i - (12 - row * 2) / 2) * 98} y={mix(1700, 1290 - row * 62, pr(t, 37.1 + row * 0.18, 37.9 + row * 0.22, out)) + (i % 2) * 14} r={62} spin={0.5 + random(`q${row}${i}`) * 0.5} />
      )))}
      {new Array(30).fill(0).map((_, i) => { const k = ((t - 37) * 0.9 + random("f" + i)) % 1; return <Coin key={i} x={random("fx" + i) * 1080} y={-100 + k * 1500} r={24 + (i % 3) * 8} spin={t * 10 + i} />; })}
      <rect x={-300} y={1330} width={1700} height={900} fill="#2a1238" stroke={INK} strokeWidth={9} />
      <Hero t={t} x={540} y={1345} s={0.62} goatee={undefined} outfit="worker" brow={-1} mouth="o" eye={1.2} look={[0, -1]} lh={[-120, -470]} rh={[120, -470]} open />
      {t < at("cost", "Al") - 0.05 && t > q - 0.35 && <Txt x={540} y={620} size={190} sw={30} fill="#fff" scale={0.72 * pop(t, q - 0.35, 0.4)}>¿EL COSTO?</Txt>}
      {t >= at("cost", "Al") - 0.05 && (
        <g transform={`translate(540 490) scale(${pop(t, at("cost", "Al") - 0.05, 0.35) * (1 + 0.12 * pop(t, v + 0.55, 0.3) - 0.06)})`}>
          <Txt x={0} y={-210} size={80} sw={16}>AL MENOS</Txt>
          <Txt x={0} y={20} size={300} sw={44} fill="#ffd23f">{Math.max(1, Math.round(val))} mil</Txt>
          <Txt x={0} y={170} size={150} sw={30} fill="#ffd23f">MILLONES</Txt>
          <Txt x={0} y={280} size={100} sw={20} scale={pop(t, d - 0.1, 0.35)}>de dólares</Txt>
        </g>
      )}
      {t > v && <g opacity={pr(t, v, v + 0.2)}><rect x={190} y={822} width={700} height={52} rx={26} fill="#000" opacity={0.5} /><Txt x={540} y={860} size={36}>Estimación: The New York Times, 2022</Txt></g>}
    </Cam>
  );
};

/* 9 · hoy: CTA que enlaza con el gancho */
export const Today: S = ({ t }) => {
  const si = at("cta", "sí"), c = at("cta", "cuéntale"), p = at("cta", "pobre");
  const sh = pop(t, at("cta", "porque"), 0.35) - pr(t, si + 0.25, si + 0.45), z = pr(t, c - 0.15, c + 0.2);
  const pt = pr(t, at("cta", "alguien") - 0.1, at("cta", "alguien") + 0.15) * (1 - pr(t, p - 0.1, p + 0.1));
  return (
    <Cam x={540} y={mix(960, 900, z)} z={mix(1.02, 1.28, z) + 0.04 * pr(t, 39.8, 42, lin)}>
      <Sky c={["#1f6fc4", "#7fc8ee", "#ffe9b8"]} /><Glow x={820} y={360} r={600} c="#fff0b0" /><Rays x={820} y={360} t={t} o={0.4} />
      <Cloud x={200 + t * 6} y={270} s={1.1} /><Mountains y={900} c="#5f9a80" seed={51} h={320} />
      {new Array(26).fill(0).map((_, i) => { const r = Math.floor(i / 7), x = -60 + (i % 7) * 190 + (r % 2) * 90; return <Hut key={i} x={x} y={900 + r * 130 + (i % 3) * 14} s={0.72} c={["#f2766b", "#ffd25e", "#66c3b7", "#f7a35a", "#a688d8", "#7fb7ec"][(i * 5) % 6]} roof={["#8a4a35", "#5d6d85", "#a35a3a"][i % 3]} />; })}
      <Palm x={1010} y={1330} s={1} t={t} flip /><Ground y={1320} a="#d9b27a" b="#8a5a44" />
      <Char t={t} x={540} y={1650} s={1.72} outfit="modern" hat="wrap" skin="#8a5535" brow={sh > 0.3 ? 0.2 : z > 0.5 ? 0.6 : 0.1} mouth="talk" eye={z > 0.5 ? 1.1 : 1} look={[0, 0]} open={pt < 0.5}
        lh={[mix(mix(-120, -190, sh), -60, z), mix(mix(-240, -380, sh), -330, z)]} rh={[mix(mix(mix(120, 190, sh), 60, pt), 90, z), mix(mix(mix(-250, -380, sh), -350, pt), -350, z)]} tilt={sh * 9 + wob(t, 0.9, 3) - z * 5}
        rprop={z > 0.3 ? <g transform="rotate(8) translate(0 -52)"><rect x={-44} y={-84} width={88} height={160} rx={16} fill="#22202e" stroke={INK} strokeWidth={8} /><rect x={-34} y={-70} width={68} height={128} rx={6} fill="#7fd6ff" /></g> : undefined} />
      {t > p - 0.05 && t < c - 0.1 && (
        <g transform={`translate(800 430) scale(${pop(t, p - 0.05, 0.35)}) rotate(4)`}><P d="M-190 -110H190Q220 -110 220 -80V50Q220 80 190 80H-40L-110 150L-104 80H-190Q-220 80 -220 50V-80Q-220 -110 -190 -110Z" fill="#fff" strokeWidth={12} /><Txt x={0} y={-22} size={68} fill={INK}>«porque</Txt><Txt x={0} y={48} size={68} fill={INK}>sí»</Txt>
          {t > si + 0.07 && <path d="M-170 60L170 -90" stroke="#d3202f" strokeWidth={26} strokeLinecap="round" strokeDasharray={`${380 * pr(t, si + 0.05, si + 0.22)} 500`} />}</g>
      )}
      {t > c && (
        <g transform={`translate(540 ${430}) scale(${pop(t, c, 0.4) * (1 + wob(t, 2.2, 0.025))})`}>
          <rect x={-330} y={-78} width={660} height={150} rx={75} fill="#e0323c" stroke={INK} strokeWidth={14} />
          <path d="M-262 34Q-256 -30 -196 -30V-58L-140 -8L-196 40V10Q-240 8 -262 34Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Txt x={62} y={25} size={74} sw={11}>COMPÁRTELO</Txt>
        </g>
      )}
    </Cam>
  );
};
