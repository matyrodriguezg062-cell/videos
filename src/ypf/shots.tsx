import React from "react";
import { B, Beam, Big, Burst, Cam, Dust, G, Glow, INK, Layer, Shape, Txt, back, clamp, elastic, hit, inn, io, lerp, out, p, rnd, rr, sin, usd } from "./lib";
import { Accionista, Ejecutivo, Estado, Hand, Jueza, Limb, Surtidor, Tiburon, Tito } from "./chars";
import { Bono, Court, Desk, Field, Floor, Hall, Maletin, Mate, Office, Paper, Patagonia, Resto, Street, Supreme, Traders, range } from "./sets";

type S = { t: number };
const V = (a: [number, number], b: [number, number], k: number): [number, number] => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

/* 1 · HOOK — cae la petrolera. t<0 = final del video (loop perfecto) */
export const Hook: React.FC<S> = ({ t }) => {
  const f = B.impacto;
  const fall = p(t, -0.25, f + 0.25);
  const py = lerp(-560, 1330, fall * fall);
  const land = t >= f;
  const sq = land ? hit(t, f, 0.5) * Math.cos((t - f) * 22) : -0.35 * p(t, 0, f);
  const look = io(p(t, -0.45, 0.35));
  const z = lerp(1.95, 1, io(p(t, 0.25, 0.85)));
  const hop = land ? Math.max(0, Math.sin(p(t, f, 0.45) * Math.PI)) * 150 : 0;
  const push = io(p(t, B.vendido - 0.1, 0.8)) * 0.1;
  return (
    <Cam t={t} x={lerp(330, 540, io(p(t, 0.25, 0.85)))} y={lerp(860, 960, io(p(t, 0.25, 0.85)))} z={z + push} shake={hit(t, f, 0.6)} r={hit(t, f, 0.4) * 2}>
      <Street t={t + 5} />
      <Layer>
        <ellipse cx={690} cy={1335} rx={lerp(40, 300, clamp(fall))} ry={lerp(6, 40, clamp(fall))} fill="#120828" opacity={0.6 * clamp(fall * 1.5)} />
        <G x={690} y={land ? 1330 : py} s={1.5}>
          {!land && t > 0 ? <g stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.75}>{range(7).map((i) => <path key={i} d={`M${-150 + i * 50} ${-620 - rnd(i) * 60}v${-120 - rnd(i + 2) * 200}`} />)}</g> : null}
          <Surtidor t={t} squash={sq} mouth={land ? "smile" : "open"} wide={land ? 1 : 1.35} brow={land ? 0 : 1} gaze={land ? [-0.7, 0] : [0, 1]} armL={land ? undefined : [-190, -430 + sin(t, 4) * 30]} armR={land ? undefined : [190, -430 - sin(t, 4) * 30]} bendL={land ? 46 : 20} bendR={land ? -46 : -20} cifra="$ $ $" />
          <G x={0} y={-150} s={land ? elastic(p(t, B.vendido, 0.7)) : 0} r={-9}><path d="M-170-46H170L200 0L170 46H-170L-200 0Z" fill="#e8553f" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><Txt y={24} size={70} sw={10}>¡TUYA!</Txt></G>
        </G>
        <Dust t={t} at={f} x={690} y={1330} />
        <Burst t={t} at={f} x={690} y={1000} r={520} />
        <G x={290} y={1340 - hop} s={1.02}>
          <Tito t={t} head={lerp(0, land ? 6 : -10, look)} gaze={land ? [0.9, -0.3] : [0.7 * look, -1 * look]} wide={lerp(1, 1.35, look)} brow={look} mouth={look > 0.5 ? "open" : "smile"} lean={land ? -5 * hit(t, f, 0.7) : 0}
            armL={land ? [-190, -330] : undefined} armR={land ? [170, -360 - hop * 0.4] : V([92, -330], [120, -250], look)} bendR={-50} propR={land ? null : <Mate />} seed={0} />
        </G>
        {land ? <G x={420 + (t - f) * 260} y={1020 - (t - f) * 900 + (t - f) * (t - f) * 1500} r={(t - f) * 500} o={1 - p(t, f + 1, 0.3)}><Mate /></G> : null}
      </Layer>
    </Cam>
  );
};
/* 1b · primer plano: llega el recibo a su nombre */
export const Aviso: React.FC<S> = ({ t }) => {
  const u = t - B.aviso, k = B.avisoPum - B.aviso, boom = u >= k - 0.08;
  const roll = out(p(u, 0.05, 0.5));
  return (
    <Cam t={t} z={1.02 + u * 0.08 + (boom ? 0.14 * out(p(u, k - 0.08, 0.15)) : 0)} shake={hit(u, k - 0.08, 0.4) * 0.6} r={-2}>
      <Layer d={0.5}><G x={-200} y={-200} s={1.3}><Street t={t + 5} /></G></Layer>
      <Layer>
        <G x={390} y={2290} s={2.75}><Tito t={t} mouth={boom ? "open" : "flat"} wide={boom ? 1.4 : 1.05} brow={boom ? 1 : 0.4} gaze={boom ? [0, 0] : [0.9, 0.2]} head={boom ? -3 : 5} armR={[170, -330]} sweat={boom ? 1 : 0} /></G>
        <G x={850} y={lerp(-1100, 330, roll)} r={5 + sin(t, 0.9) * 2} s={1.25}>
          <Paper w={300} h={640} zig><Txt y={84} size={64} fill={INK}>FACTURA</Txt><path d="M-120 112H120" stroke={INK} strokeWidth={6} strokeDasharray="14 10" /><Txt y={186} size={46} fill="#5b5070">1 petrolera</Txt><Txt y={262} size={46} fill="#5b5070">A nombre de</Txt><g transform={`translate(0 370) scale(${boom ? elastic(p(u, k - 0.08, 0.5)) : 0}) rotate(-7)`}><rect x={-122} y={-62} width={244} height={86} rx={10} fill="#ffd23f" stroke={INK} strokeWidth={8} /><Txt size={78} fill="#d42b3a">¡TÚ!</Txt></g><Txt y={500} size={44} fill="#5b5070">Total: ¿¿??</Txt></Paper>
        </G>
      </Layer>
    </Cam>
  );
};

/* 2 · Expropiación */
export const Expro: React.FC<S> = ({ t }) => {
  const reach = back(p(t, B.estira, 0.38)), pull = io(p(t, B.tiron, 0.45)), lt = t - B.expro;
  const px = lerp(640, 470, pull), flip = out(p(t, B.expro + 0.35, 0.4));
  const strain = t > B.estira && t < B.tiron + 0.5 ? sin(t, 9) * 5 : 0;
  return (
    <Cam t={t} z={lerp(1.16, 1, out(p(lt, 0, 0.8))) + 0.05 * p(t, B.pct, 1.5)} y={960} shake={hit(t, B.tiron + 0.2, 0.4) * 0.6}>
      <Field t={t + 3} />
      <Layer>
        <G x={lerp(905, 930, pull)} y={1330} s={1.08}><Ejecutivo t={t} lean={lerp(0, -10, pull)} mouth={t > B.estira ? "open" : "smile"} brow={t > B.estira ? 1 : 0} wide={t > B.estira ? 1.3 : 1} gaze={[-0.9, 0]} armL={V([-130, -270], [px - 930 + 150, -250], pull)} bendL={10} propR={<Maletin label="REPSOL" />} armR={[70, -196]} /></G>
        <G x={px + strain} y={1345} s={1.05} r={lerp(0, -9, Math.sin(pull * Math.PI))}><Surtidor t={t} squash={hit(t, B.tiron + 0.42, 0.4) * 0.5} mouth={t > B.estira ? "open" : "smile"} brow={t > B.estira ? 1 : 0} wide={t > B.estira ? 1.25 : 1} gaze={[t > B.estira ? -0.8 : 0.4, 0]} cifra={t > B.pct ? "51 %" : "100 %"} /></G>
        <G x={190} y={1350} s={1.1}><Estado t={t} lean={lerp(0, t > B.tiron ? -7 : 8, reach)} mouth={t > B.tiron ? "grin" : "smirk"} brow={-0.8} gaze={[0.9, 0]} armR={V([140, -190], [(px - 190) / 1.1 - 104, -190], reach)} bendR={lerp(-34, 6, reach)} armL={[-110, -250]} /></G>
        <Dust t={t} at={B.tiron + 0.3} x={470} y={1345} c="#e2c47a" />
        <G x={540} y={300} s={back(p(lt, 0.05, 0.35)) * (1 - inn(p(t, B.estira + 0.2, 0.25)))} r={sin(t, 0.8) * 2}>
          <Shape d={rr(-190, -100, 380, 330, 28)} fill="#fff" /><path d={rr(-190, -100, 380, 100, 28)} fill="#e8553f" stroke={INK} strokeWidth={9} /><Txt y={-26} size={72} sw={8}>ABRIL</Txt>
          <Txt y={166} size={168 } fill={INK}>{flip > 0.5 ? "2012" : "2011"}</Txt>{flip > 0 && flip < 1 ? <path d={`M-186 4H186V${lerp(226, 4, flip)}H-186Z`} fill="#efe9ff" stroke={INK} strokeWidth={6} /> : null}
        </G>
      </Layer>
      <Burst t={t} at={B.pct} x={540} y={420} />
      <Big t={t} at={B.pct} y={480} size={320}>51%</Big>
    </Cam>
  );
};
export const Llora: React.FC<S> = ({ t }) => {
  const u = t - B.repsol, j = t > B.llora;
  return (
    <Cam t={t} z={1 + u * 0.1 + hit(t, B.llora, 0.3) * 0.06} shake={hit(t, B.llora, 0.3) * 0.4} r={2}>
      <Layer d={0.5}><G x={-160} y={-260} s={1.35}><Field t={t} /></G></Layer>
      <Layer><G x={540} y={1950} s={2.25}><Ejecutivo t={t} mouth={j ? "open" : "frown"} brow={1} wide={j ? 1.4 : 1.1} gaze={[-0.6, 0.1]} head={sin(t, 5) * (j ? 3 : 0)} armL={[-118, -500]} armR={[118, -500]} bendL={90} bendR={-90} sweat={1} /></G>
        <G x={540} y={1190} s={1.7 * back(p(u, 0.12, 0.35))} r={-4}><Maletin label="REPSOL" /></G></Layer>
    </Cam>
  );
};

/* 3 · La acción se desploma */
export const Bolsa: React.FC<S> = ({ t }) => {
  const c = B.cae, up = p(t, B.bolsa - 0.2, c - B.bolsa + 0.2), dn = inn(p(t, c, 0.5)) , hitT = c + 0.5;
  const line = (k: number): [number, number] => [lerp(-30, 640, k), 860 - 190 * k + Math.sin(k * 17) * 34];
  const n = 40, pts = range(n + 1).map((i) => line((i / n) * up));
  const a = line(1), tip: [number, number] = dn > 0 ? [lerp(a[0], 720, dn), lerp(a[1], 1170, dn)] : pts[n];
  const cyc = io(p(t, c - 0.1, 0.5));
  return (
    <Cam t={t} x={lerp(500, 560, up)} y={lerp(900, 975, cyc)} z={lerp(1.22, 1, cyc)} shake={hit(t, hitT, 0.55)}>
      <Hall t={t}>
        {range(13).map((i) => { const h = 40 + rnd(i) * 90, y = 940 - i * 14 + rnd(i + 3) * 70, g = rnd(i + 5) > 0.35 && dn === 0; return i / 13 < up ? <g key={i} opacity={0.45}><path d={`M${i * 88} ${y - h}V${y + h}`} stroke={g ? "#37d28c" : "#ff4d5a"} strokeWidth={6} /><rect x={i * 88 - 18} y={y - h * 0.55} width={36} height={h * 1.1} fill={g ? "#37d28c" : "#ff4d5a"} /></g> : null; })}
        <path d={"M" + pts.map((q) => q.join(" ")).join("L")} fill="none" stroke="#37d28c" strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" />
        {dn > 0 ? <path d={`M${a[0]} ${a[1]}L${tip[0]} ${tip[1]}`} stroke="#ff4d5a" strokeWidth={24} strokeLinecap="round" /> : null}
        {dn >= 1 ? <g stroke="#dfe6ff" strokeWidth={7} fill="none" opacity={0.85}><path d="M720 1150L640 1070L590 1080M720 1150L690 1000L740 940M720 1150L800 1050L880 1060M720 1150L900 1120" /></g> : null}
        <G x={tip[0]} y={tip[1] + (dn >= 1 ? 40 : -6)} s={0.62} r={dn >= 1 ? 78 + hit(t, hitT, 0.5) * 10 : dn > 0 ? 40 + sin(t, 3) * 12 : -10 + sin(t, 1.4) * 5}>
          <Surtidor t={t} mouth={dn > 0 ? (dn >= 1 ? "grit" : "open") : "grin"} brow={dn > 0 ? 1 : 0} wide={dn > 0 ? 1.35 : 1} gaze={[0.6, dn > 0 ? 0.6 : -0.3]} armL={[-190, -430]} armR={[190, -430]} bendL={20} bendR={-20} />
        </G>
      </Hall>
      <Layer><Dust t={t} at={hitT} x={720} y={1260} c="#b9c2ff" w={380} /></Layer>
      <Traders t={t} panic={dn > 0 ? 1 : 0.12} />
      {dn > 0.5 ? range(16).map((i) => { const u = t - c - 0.25; return <G key={i} x={40 + rnd(i) * 1000 + sin(u, 0.6, i) * 60} y={-120 + ((u * (420 + rnd(i + 3) * 380) + rnd(i + 8) * 500) % 2200)} r={u * 160 * (rnd(i) - 0.5) + i * 40} s={0.8}><rect x={-34} y={-44} width={68} height={88} fill="#fffaf0" stroke={INK} strokeWidth={6} /><path d="M-20-22H20M-20-4H14M-20 14H18" stroke="#b9afd0" strokeWidth={7} /></G>; }) : null}
      <Burst t={t} at={B.pct32} x={540} y={600} c="#ff9aa0" />
      <Big t={t} at={B.pct32} y={740} size={330} fill="#ff4d5a" r={5} sub="en un solo día">-32%</Big>
    </Cam>
  );
};

/* 4 · La factura */
export const Factura: React.FC<S> = ({ t }) => {
  const u = t - B.factura, L = B.llega, yr = u < 0.35 ? 2012 : u < 0.8 ? 2013 : 2014;
  const enter = io(p(t, L - 0.35, 0.35)), slam = t >= L, un = out(p(t, L, 0.55));
  const m = t > B.monto;
  return (
    <Cam t={t} z={1.04 + 0.12 * io(p(t, L, 0.5))} y={lerp(960, 930, p(t, L, 0.5))} shake={hit(t, L, 0.45) * 0.7 + hit(t, B.monto, 0.4) * 0.6}>
      <Office t={t} day={0.1 + io(p(u, 0, 1.1)) * 2}>
        <G x={790} y={360} s={1.05}><Shape d={rr(-160, -90, 320, 270, 22)} fill="#fff" /><path d={rr(-160, -90, 320, 62, 22)} fill="#e8553f" stroke={INK} strokeWidth={9} /><Txt y={112} size={132} fill={INK}>{yr}</Txt>
          {[0.3, 0.75].map((s) => { const k = p(u, s, 0.4); return k > 0 && k < 1 ? <G key={s} x={k * 160} y={k * 420} r={k * 90} o={1 - k}><rect x={-150} y={-20} width={300} height={190} fill="#efe9ff" stroke={INK} strokeWidth={8} /></G> : null; })}</G>
        <Floor y={1330} />
        <G x={330} y={1310} s={1.22}><Estado t={t} sit mouth={m ? "open" : slam ? "grit" : "smile"} wide={m ? 1.4 : slam ? 1.2 : 0.62} brow={slam ? 1 : 0} gaze={slam ? [0.7, 0.8] : [0, 0]} sweat={slam ? 1 : 0} head={slam ? 0 : sin(t, 0.8) * 4} armL={slam ? [-120, -440] : [-90, -290]} armR={slam ? [130, -430] : [90, -290]} bendL={slam ? 70 : 34} bendR={slam ? -70 : -34} /></G>
        <G x={lerp(1420, 850, enter)} y={1290} s={1.16}><Ejecutivo t={t} walk={enter > 0 && enter < 1 ? t * 16 : undefined} lean={slam ? -8 : 0} mouth={slam ? "grin" : "flat"} brow={-1} gaze={[-1, 0.1]} armL={slam ? [-190, -232] : [-150, -470]} bendL={slam ? 24 : -20} /></G>
        <Desk y={1070} />
        {slam ? <G x={570} y={1078} s={1} r={0}><clipPath id="fac"><rect x={-260} y={-6} width={520} height={lerp(20, 640, un)} /></clipPath><g clipPath="url(#fac)"><Paper w={430} h={560} zig lines={0}><Txt y={92} size={80} fill="#d42b3a">FACTURA</Txt>{range(2).map((i) => <rect key={i} x={-160} y={450 + i * 40} width={200 + rnd(i) * 110} height={16} rx={6} fill="#b9afd0" />)}</Paper></g><Shape d={rr(-228, lerp(0, 545, un), 456, 44, 22)} fill="#efe3c8" /></G> : null}
        <Dust t={t} at={L} x={590} y={1080} n={9} w={330} c="#fff" />
      </Office>
      <Burst t={t} at={B.monto} x={540} y={1230} />
      <Big t={t} at={B.monto} y={1290} size={176} r={-3} sub="a Repsol · acuerdo de 2014">US$5.000 M</Big>
    </Cam>
  );
};

/* 5a · billetera vacía */
export const Billetera: React.FC<S> = ({ t }) => {
  const u = t - B.efectivo, open = back(p(u, 0.15, 0.35)), n = t - B.no, moth = p(t, B.no - 0.45, 1.2);
  return (
    <Cam t={t} z={1 + u * 0.05} shake={hit(t, B.no, 0.3) * 0.4}>
      <Office t={t} day={0} />
      <Layer>
        <G x={540} y={1990} s={2.02}><Estado t={t} mouth={n > 0 ? "frown" : "smirk"} brow={n > 0 ? 1 : 0.4} gaze={n > 0 ? [0, -0.4] : [0, 0.9]} wide={n > 0 ? 1.1 : 0.9} armL={[-118, -300]} armR={[118, -300]} bendL={50} bendR={-50} head={n > 0 ? sin(n, 2.4) * 8 : 0} /></G>
        <G x={540} y={1330} s={1.3}>
          <G sy={lerp(0.12, 1, open)} y={-8}><Shape d="M-190 0L-176-190Q0-214 176-190L190 0Z" fill="#6d4329" /><path d="M-160-14L-150-164Q0-184 150-164L160-14Z" fill="#3a2218" /></G>
          <Shape d={rr(-196, -14, 392, 176, 26)} fill="#9a5f3a"><path d="M-170 10H170V140H-170Z" fill="none" stroke="#e0b080" strokeWidth={6} strokeDasharray="16 12" /></Shape><circle cx={0} cy={64} r={24} fill="#ffd23f" stroke={INK} strokeWidth={8} />
        </G>
        {moth > 0 ? <G x={540 + Math.sin(moth * 9) * 210 * moth} y={lerp(1170, 380, moth)} s={1.3} r={sin(t, 1) * 14}>{[-1, 1].map((s) => <G key={s} sx={s * (0.35 + 0.65 * Math.abs(sin(t, 5)))}><path d="M4 0C30-70 96-66 84-16C78 12 36 14 4 4C40 18 56 48 34 56C14 60 4 30 4 6Z" fill="#cbbfe0" stroke={INK} strokeWidth={7} /></G>)}<ellipse rx={11} ry={32} fill="#8a7aa8" stroke={INK} strokeWidth={7} /><path d="M-4-30Q-14-54-26-56M4-30Q14-54 26-56" stroke={INK} strokeWidth={5} fill="none" /></G> : null}
      </Layer>
      <Big t={t} at={B.no} y={420} size={300} fill="#ff4d5a">NO</Big>
    </Cam>
  );
};
/* 5b · la máquina de bonos */
export const Bonos: React.FC<S> = ({ t }) => {
  const u = t - B.bonos, crank = u * 11, pile = clamp(u / 1.5);
  return (
    <Cam t={t} x={lerp(480, 540, io(p(u, 0.4, 1)))} z={lerp(1.06, 1, io(p(u, 0.3, 1)))} shake={0.05 + hit(t, B.deuda, 0.3) * 0.4}>
      <Office t={t} day={0} >
        <Floor y={1290} />
        <G x={420 } y={1310} s={1} >
          <Shape d={rr(-170, -520, 380, 510, 34)} fill="#37b27c" /><Shape d={rr(-130, -480, 300, 150, 18)} fill="#142036" /><Txt x={20} y={-382} size={74} fill="#7dff9a">{"DEUDA"}</Txt>
          {range(3).map((i) => <circle key={i} cx={-90 + i * 60} cy={-280} r={19} fill={Math.floor(t * 9) % 3 === i ? "#ffd23f" : "#1f7a54"} stroke={INK} strokeWidth={7} />)}<rect x={110} y={-250} width={120} height={40} rx={10} fill={INK} /><G x={120} y={-560 + sin(t, 6) * 4}><path d="M-40 40V-40H20V40Z" fill="#6d5a86" stroke={INK} strokeWidth={9} />{range(3).map((i) => { const k = (t * 1.2 + i / 3) % 1; return <circle key={i} cx={-10 + k * 50} cy={-50 - k * 170} r={18 + k * 40} fill="#fff" opacity={(1 - k) * 0.75} />; })}</G>
          <G x={-172} y={-190}><path d={`M0 0L${Math.cos(crank) * 74} ${Math.sin(crank) * 74}`} stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={`M0 0L${Math.cos(crank) * 74} ${Math.sin(crank) * 74}`} stroke="#ffd23f" strokeWidth={11} strokeLinecap="round" /></G>
        </G>
        <G x={110} y={1330} s={1.05}><Estado t={t} lean={Math.sin(crank) * 4} mouth="grin" brow={-0.6} gaze={[0.9, 0.2]} armR={[(248 + Math.cos(crank) * 74 - 110) / 1.05, (1120 + Math.sin(crank) * 74 - 1330) / 1.05]} bendR={-20} /></G>
        <G x={880} y={1340} s={1.05}><Tito t={t} squash={pile * 0.18} mouth={t > B.deuda ? "open" : "flat"} brow={1} wide={lerp(1, 1.35, pile)} gaze={[-0.7, 0.4]} armL={[-112, -250]} armR={[104, -250]} sweat={pile > 0.4 ? 1 : 0} /></G>
        {range(Math.floor(pile * 9)).map((i) => <G key={i} x={876 + (rnd(i) - 0.5) * 40} y={1150 - i * 21} r={(rnd(i + 2) - 0.5) * 22}><Bono s={1.05} /></G>)}
        {range(5).map((i) => { const k = (u * 1.9 + i / 5) % 1; return u * 1.9 + i / 5 > 0.6 ? <G key={i} x={lerp(640, 880, k)} y={1110 - Math.sin(k * Math.PI) * 330 - k * 110} r={k * 400} s={0.9}><Bono /></G> : null; })}
      </Office>
      <Big t={t} at={B.deuda} y={440} size={210} fill="#ff4d5a">+DEUDA</Big>
    </Cam>
  );
};
/* 5c · bola de nieve de intereses */
export const Bola: React.FC<S> = ({ t }) => {
  const u = t - B.interes, k = p(u, 0, B.diez - B.interes + 0.1), R = lerp(110, 330, io(k)), v = lerp(5000, 10000, io(k));
  const run = u * 900;
  return (
    <Cam t={t} z={lerp(1.12, 0.98, io(k))} r={-9} shake={0.08 + k * 0.12 + hit(t, B.diez, 0.4) * 0.6}>
      <Layer d={0.15}><rect x={-1500} y={-900} width={4200} height={3800} fill="#8fc9f0" /><Glow x={260} y={300} r={900} c="#ffffff" o={0.9} />{range(4).map((i) => <path key={i} d={`M${-500 + i * 520 - ((run * 0.08) % 520)} 1300l330-${520 + (i % 2) * 180}l350 ${520 + (i % 2) * 180}Z`} fill="#b7dcf5" />)}{range(4).map((i) => <path key={i} d={`M${-500 + i * 520 - ((run * 0.08) % 520) + 222} ${1300 - (520 + (i % 2) * 180) * 0.67}l108-${(520 + (i % 2) * 180) * 0.33}l115 ${(520 + (i % 2) * 180) * 0.33}l-60-28l-52 34l-54-34Z`} fill="#fff" />)}</Layer>
      <Layer>
        <G x={540} y={1190} r={20}>
          {range(8).map((i) => { const x = ((i * 330 - run * 0.55 + 90000) % 2640) - 1300; return <G key={i} x={x} y={-6} s={0.9 + rnd(i) * 0.5} r={-11}><path d="M-12 0V-40H12V0Z" fill="#6d4329" stroke={INK} strokeWidth={8} /><path d="M-84-36L0-160L84-36ZM-66-112L0-220L66-112ZM-46-186L0-270L46-186Z" fill="#2f8a6a" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></G>; })}
          <path d="M-2200 0H2600V2400H-2200Z" fill="#f4faff" stroke={INK} strokeWidth={10} /><path d="M-2200 90H2600V2400H-2200Z" fill="#d5e8f7" />
          {range(12).map((i) => <path key={i} d={`M${((i * 260 - run + 90000) % 3100) - 1500} ${60 + rnd(i) * 420}h${90 + rnd(i + 3) * 120}`} stroke="#a9cbe6" strokeWidth={14} strokeLinecap="round" />)}
          <G x={-190 - (R - 110) * 0.5} y={-R + 14} r={u * 330}>
            <circle r={R} fill="#cfeec0" stroke={INK} strokeWidth={12} />
            {range(Math.round(9 + k * 16)).map((i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / (9 + k * 16)) * (R - 62); return <G key={i} x={Math.cos(a) * q} y={Math.sin(a) * q} r={i * 47}><Bono s={0.82} /></G>; })}
            <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
          </G>
          <G x={-190 - (R - 110) * 0.5} y={-R + 14}><path d={`M${R * 0.72} ${-R * 0.7}A${R} ${R} 0 0 1 ${-R * 0.5} ${R * 0.86}A${R * 1.25} ${R * 1.25} 0 0 0 ${R * 0.72} ${-R * 0.7}`} fill="rgba(20,8,60,.26)" /></G>
          {range(9).map((i) => { const q = (u * 3 + i / 9) % 1; return <circle key={i} cx={-190 - (R - 110) * 0.5 - R * 0.6 - q * 260} cy={-q * 130 * rnd(i) - 6} r={(1 - q) * 46} fill="#fff" stroke={INK} strokeWidth={5} opacity={1 - q} />; })}
          <G x={285 + sin(t, 0.9) * 18} y={6} s={0.92} r={-13}><Tito t={t} walk={u * 21} lean={15} mouth="open" wide={1.4} brow={1} gaze={[-1, -0.3]} armL={[-170, -430 + sin(t, 3) * 40]} armR={[180, -420 - sin(t, 3) * 40]} sweat={1} /></G>
        </G>
      </Layer>
      <G x={540} y={430} s={1 + 0.1 * k + hit(t, B.diez, 0.45) * 0.3} r={sin(t, 3) * k * 1.5}>
        <Txt y={10} size={144} sw={34} fill={INK}>{k >= 1 ? "+" : ""}US${usd(v)} M</Txt><Txt size={144} sw={22} fill={k >= 1 ? "#ff4d5a" : "#ffd23f"}>{k >= 1 ? "+" : ""}US${usd(v)} M</Txt>
        <Txt y={94} size={50} sw={15}>capital + intereses, según IDESA</Txt>
      </G>
    </Cam>
  );
};

/* 6 · Inversión */
export const Inversion: React.FC<S> = ({ t }) => {
  const u = t - B.inversion, a = B.triplico, g1 = back(p(t, a - 0.5, 0.4)), g2 = out(p(t, a, 1.0)), w = p(u, 0, 0.75);
  const jump = t > a ? Math.abs(sin(t - a, 1.1)) * 70 : 0;
  const Tower: React.FC<{ x: number; h: number; c: string; lab: string; y: string; val: number; o: number }> = ({ x, h, c, lab, y, val, o }) => (
    <G x={x} y={1300} o={o}><path d={`M-82 0L-46 ${-h}H46L82 0`} fill={c} stroke={INK} strokeWidth={12} strokeLinejoin="round" />{range(Math.floor(h / 92)).map((i) => { const y0 = -i * 92, q = (z: number) => 82 - (36 * z) / h; return <path key={i} d={`M${-q(-y0)} ${y0}L${q(-y0 + 92)} ${y0 - 92}M${q(-y0)} ${y0}L${-q(-y0 + 92)} ${y0 - 92}M${-q(-y0 + 92)} ${y0 - 92}H${q(-y0 + 92)}`} stroke={INK} strokeWidth={8} />; })}<rect x={-62} y={-h - 24} width={124} height={30} rx={8} fill="#fff" stroke={INK} strokeWidth={9} /><Txt y={-h - 52} size={66} sw={18} fill="#ffd23f">{usd(val)}</Txt><g transform="translate(0 -44)"><rect x={-86} y={-38} width={172} height={72} rx={14} fill="#fff" stroke={INK} strokeWidth={8} /><Txt y={20} size={60} fill={INK}>{y}</Txt></g><Txt y={-9999} size={1}>{lab}</Txt></G>
  );
  const h2 = lerp(20, 664, g2);
  return (
    <Cam t={t} x={lerp(500, 560, g2)} y={lerp(1010, 950, g2)} z={lerp(1.18, 1, io(p(t, a - 0.2, 0.8)))} shake={g2 > 0 && g2 < 1 ? 0.14 : 0}>
      <Patagonia t={t} />
      <Layer>
        {g2 >= 0.8 ? <g>{range(18).map((i) => { const k = (t * 1.5 + rnd(i)) % 1, s = rnd(i + 5) - 0.5; return <circle key={i} cx={840 + s * 420 * k} cy={1300 - h2 - 130 - Math.sin(k * Math.PI) * 170 + k * 150} r={(1 - k) * 30 + 8} fill="#241a3a" stroke="#4b3f70" strokeWidth={5} opacity={p(g2, 0.8, 0.2)} />; })}</g> : null}
        <Tower x={560} h={Math.max(24, 240 * g1)} c="#9db4d8" lab="" y="2011" val={2197} o={p(t, a - 0.5, 0.1)} />
        <Tower x={840} h={h2} c="#2f7be0" lab="" y="2014" val={lerp(2197, 6077, g2)} o={p(t, a - 0.02, 0.08)} />
        <G x={lerp(-160, 225, out(w))} y={1360 - jump - Math.abs(Math.sin(w * 12)) * 30 * (1 - w)} s={1.12} r={w < 1 ? Math.sin(w * 14) * 6 : 0}><Surtidor t={t} casco mouth={t > a ? "grin" : "smile"} gaze={[0.8, -0.4]} squash={jump < 14 && t > a ? 0.16 : 0} armR={t > a ? [200, -420] : undefined} armL={t > a ? [-190, -400] : undefined} bendL={t > a ? 20 : 46} bendR={t > a ? -20 : -46} cifra={t > a ? "× 2,8" : "2012"} /></G>
      </Layer>
      <G x={540} y={330} s={back(p(t, a, 0.35))} r={-3}><Txt y={8} size={140} fill={INK} sw={32}>INVERSIÓN ×2,8</Txt><Txt size={140} sw={22} fill="#7dff9a">INVERSIÓN ×2,8</Txt><Txt y={76} size={46} sw={14}>US$ millones por año · datos de YPF</Txt></G>
    </Cam>
  );
};

/* 7a · el fondo compra el juicio */
export const Fondo: React.FC<S> = ({ t }) => {
  const u = t - B.fondo, pop = B.compra - 0.38, em = back(p(t, pop, 0.4)), sw = io(p(t, B.compra + 0.15, 0.45)), out1 = t > pop;
  const fx = lerp(1250, 740, io(p(u, 0, pop - B.fondo)));
  const folder = <G r={-6}><Shape d="M-100-64H-20L0-84H100V74H-100Z" fill="#ffcf5a" /><Txt y={24} size={58} fill="#8a3a1f">JUICIO</Txt></G>;
  const bag = <g transform="translate(0 20)"><Shape d="M-30-70Q-110 0-84 66Q0 100 84 66Q110 0 30-70Z" fill="#d9b27a" /><path d="M-40-74H40" stroke={INK} strokeWidth={16} strokeLinecap="round" /><Txt y={40} size={92} fill="#2d7a3a">$</Txt></g>;
  return (
    <Cam t={t} x={lerp(640, 540, p(u, 0, 0.8))} z={lerp(1.14, 1.02, io(p(t, pop - 0.1, 0.4))) + 0.06 * p(t, B.compra + 0.6, 1.4)} shake={hit(t, pop, 0.4) * 0.6}>
      <Office t={t} day={0.5}>
        <Floor y={1240} c="#2d3a63" c2="#44548a" />
        <G x={260} y={1330} s={1.12}><Accionista t={t} mouth={sw >= 1 ? "grin" : out1 ? "open" : "flat"} wide={out1 && sw < 1 ? 1.35 : 1} brow={sw >= 1 ? 0 : 1} gaze={[1, out1 ? -0.4 : 0.6]} lean={out1 && sw < 0.5 ? -7 : 0} armR={V([170, -270], [120, -230], sw)} armL={V([-120, -200], [-60, -230], sw)} /></G>
        <G x={260 + 120} y={1330 - 270} s={sw >= 1 ? 1.1 : 0}>{bag}</G>
        {!out1 ? <G x={fx} y={1352} s={1.5}><path d="M-60 0Q-20-140 90-170Q54-90 84 0Z" fill="#5c7f9e" stroke={INK} strokeWidth={8} strokeLinejoin="round" />{range(4).map((i) => <path key={i} d={`M${100 + i * 60} ${-4 + (i % 2) * 14}q30-16 60 0`} stroke="#9db4ff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - i * 0.22} />)}<ellipse rx={130} ry={16} fill="rgba(160,190,255,.35)" /></G> : null}
        <clipPath id="piso"><rect x={-1000} y={-1000} width={3500} height={2350} /></clipPath>
        {out1 ? <g clipPath="url(#piso)"><G x={790} y={lerp(2100, 1345, em)} s={1.3}><Tiburon t={t} mouth={sw >= 1 ? "grin" : "open"} brow={-1} gaze={[-1, 0.1]} lean={-3} armL={V([-190, -270], [-150, -330], sw)} armR={[150, -210]} /></G></g> : null}
        <Dust t={t} at={pop} x={790} y={1345} c="#9db4ff" w={360} />
        {out1 ? <G x={lerp(260 + 190, 790 - 215, sw)} y={lerp(1030, 900, sw) - Math.sin(sw * Math.PI) * 170} s={1.25} r={sw * 360}>{folder}</G> : <G x={450} y={1030} s={1.25}>{folder}</G>}
        {out1 && sw < 1 ? <G x={lerp(560, 380, sw)} y={lerp(980, 1060, sw) + Math.sin(sw * Math.PI) * 110} s={1.1}>{bag}</G> : null}
      </Office>
      <G x={790} y={360} s={out1 ? back(p(t, pop + 0.15, 0.3)) : 0} r={4}><path d="M-190-70H190V50H40L0 104L-20 50H-190Z" fill="#37b27c" stroke={INK} strokeWidth={10} strokeLinejoin="round" /><Txt y={20} size={86} sw={14}>FONDO</Txt></G>
    </Cam>
  );
};
/* 7b · la condena */
export const Condena: React.FC<S> = ({ t }) => {
  const m = B.martillo, d = B.dieciseis, up = p(t, m - 0.42, 0.26), dn = inn(p(t, m - 0.12, 0.12)), ang = lerp(lerp(-10, -80, out(up)), 24, dn);
  const drop = inn(p(t, d - 0.06, 0.2)), smash = t >= d + 0.14;
  return (
    <Cam t={t} z={lerp(1.22, 1, io(p(t, d - 0.35, 0.4)))} y={lerp(820, 960, io(p(t, d - 0.35, 0.4)))} shake={hit(t, m, 0.35) * 0.7 + hit(t, d + 0.14, 0.6)}>
      <Court t={t} />
      <Layer>
        <G x={560} y={980} s={1.12}><Jueza t={t} brow={-0.9} mouth={t > m ? "open" : "frown"} gaze={[-0.3, 0.7]} armR={[190, lerp(lerp(-260, -430, out(up)), -190, dn)]} bendR={-46} armL={[-150, -190]} propR={<G r={ang + 30}><rect x={-10} y={-190} width={20} height={200} rx={8} fill="#a8653a" stroke={INK} strokeWidth={8} /><Shape d={rr(-78, -262, 156, 88, 16)} fill="#8a4f35" /><path d="M-48-262V-174M48-262V-174" stroke="#ffd23f" strokeWidth={13} /></G>} /></G>
        <Shape d={rr(120, 800, 880, 270, 18)} fill="#8a4f35" dx={-24}><path d="M340 830V1100M560 830V1100M780 830V1100" stroke="rgba(40,10,10,.4)" strokeWidth={9} /></Shape><Shape d={rr(80, 770, 960, 56, 14)} fill="#b56f45" />
        <Burst t={t} at={m} x={850} y={760} r={190} c="#ffd23f" />
        <Floor y={1130} c="#7a4a3a" c2="#a5674a" />
        <G x={540} y={1345} s={0.98}><Estado t={t} squash={smash ? 0.95 + hit(t, d + 0.14, 0.4) * 0.3 : 0} mouth={smash ? "grit" : "open"} wide={1.3} brow={1} gaze={[0, -1]} sweat={1} armL={smash ? [-200, -300] : [-150, -480]} armR={smash ? [200, -300] : [150, -480]} bendL={30} bendR={-30} /></G>
        {t > d - 0.06 ? <G x={540} y={lerp(-200, 1010, drop) + (smash ? sin(t, 5) * 3 : 0)} r={smash ? -2 : 4}><Shape d={rr(-470, -150, 940, 200, 30)} fill="#d42b3a" sw={14} shade="rgba(60,0,40,.35)" /><Txt y={8} size={156} sw={22}>US$16.100 M</Txt></G> : null}
        <Dust t={t} at={d + 0.14} x={540} y={1340} c="#e8c9a0" />
      </Layer>
      {smash ? <G x={540} y={170} s={back(p(t, d + 0.3, 0.3))}><Txt size={64} sw={18}>condena en Nueva York · 2023</Txt></G> : null}
    </Cam>
  );
};
/* 8a · anulada */
export const Anulado: React.FC<S> = ({ t }) => {
  const s = B.sello, u = t - B.anulado, arm = t < s ? lerp(-900, -330, out(p(t, B.anulado + 0.3, 0.6))) - 90 * Math.sin(p(t, s - 0.35, 0.25) * Math.PI) : 0;
  const st = t < s - 0.1 ? arm : t < s ? lerp(-330, 0, inn(p(t, s - 0.1, 0.1))) : lerp(0, -1200, inn(p(t, s + 0.12, 0.4)));
  const ok = t >= s, jump = ok ? Math.abs(sin(t - s, 1.5)) * 80 : 0;
  return (
    <Cam t={t} z={1.02 + 0.05 * u - 0.05 * p(t, s, 0.3)} shake={hit(t, s, 0.5)}>
      <Court t={t} />
      <Layer>
        <Floor y={1210} c="#7a4a3a" c2="#a5674a" />
        <G x={540} y={400} r={ok ? sin(t, 0.8) * 1.5 : 0} s={1}>
          <Paper w={680} h={620}><Txt y={110} size={96} fill={INK}>CONDENA</Txt><path d="M-280 146H280" stroke={INK} strokeWidth={8} /><Txt y={280} size={112} fill="#d42b3a">US$16.100 M</Txt>{range(4).map((i) => <rect key={i} x={-270} y={370 + i * 52} width={400 + rnd(i) * 130} height={22} rx={8} fill="#b9afd0" />)}</Paper>
          {ok ? <G y={300} r={-13} s={1 + hit(t, s, 0.2) * 0.1}><rect x={-340} y={-108} width={680} height={196} rx={24} fill="rgba(255,255,255,.88)" stroke="#1f9e5a" strokeWidth={20} /><Txt y={40} size={150} fill="#1f9e5a">ANULADA</Txt></G> : null}
        </G>
        {st > -1100 ? <G x={560} y={690 + st} r={-8}><path d="M0-110V-1300" stroke={INK} strokeWidth={150} /><path d="M0-110V-1300" stroke="#2d2440" strokeWidth={130} /><Shape d="M-46-150H46L60-40H-60Z" fill="#a8653a" /><Hand x={0} y={-140} c="#b87a58" /><Shape d={rr(-190, -50, 380, 60, 14)} fill="#8a4f35" /></G> : null}
        <G x={160} y={1385 - jump} s={0.8}><Tito t={t} mouth={ok ? "grin" : "flat"} brow={ok ? 0.3 : 1} gaze={ok ? [0, 0] : [0.6, -1]} armL={ok ? [-140, -560] : undefined} armR={ok ? [140, -560] : undefined} bendL={ok ? 30 : 34} bendR={ok ? -30 : -34} /></G>
        <G x={925} y={1385 - (ok ? Math.abs(sin(t - s, 1.5, 1)) * 80 : 0)} s={0.78}><Estado t={t} mouth={ok ? "grin" : "grit"} brow={ok ? 0.3 : 1} gaze={ok ? [0, 0] : [-0.6, -1]} armL={ok ? [-150, -560] : [-100, -420]} armR={ok ? [150, -560] : [100, -420]} bendL={ok ? 30 : 60} bendR={ok ? -30 : -60} sweat={ok ? 0 : 1} /></G>
        <Burst t={t} at={s} x={540} y={720} r={560} c="#7dff9a" />
        {ok ? range(46).map((i) => { const k = t - s, a = rnd(i) * Math.PI * 2, v = 500 + rnd(i + 3) * 900; return <rect key={i} x={-13} y={-8} width={26} height={16} fill={["#ffd23f", "#6fbdec", "#fff", "#e8553f", "#7dff9a"][i % 5]} stroke={INK} strokeWidth={3} transform={`translate(${540 + Math.cos(a) * v * out(clamp(k * 1.1))} ${700 + Math.sin(a) * v * 0.7 * out(clamp(k * 1.1)) + k * k * 700}) rotate(${k * 600 * (rnd(i) - 0.5)})`} />; }) : null}
      </Layer>
      <G x={540} y={320} s={back(p(u, 0.1, 0.3))}><Txt size={190} sw={34} fill="#ffd23f">2026</Txt></G>
    </Cam>
  );
};
/* 8b · Corte Suprema */
export const Corte: React.FC<S> = ({ t }) => {
  const u = t - B.corte, D = B.cierre - B.corte, k = p(u, 0, D * 0.78), turn = t > B.suprema + 0.05, fl = hit(t, B.suprema, 0.5) + hit(t, B.corte + 0.15, 0.25) * 0.6;
  return (
    <Cam t={t} z={1.02 + 0.14 * io(k)} y={lerp(1000, 930, k)} x={lerp(500, 560, k)} shake={hit(t, B.suprema, 0.5) * 0.5}>
      <Supreme t={t} flash={clamp(fl)} />
      <Layer>
        <G x={lerp(960, 560, k)} y={lerp(1640, 1385, k)} s={lerp(1.15, 0.9, k)}><ellipse cx={0} cy={6} rx={170} ry={24} fill="rgba(10,6,40,.4)" /><Tiburon t={t} walk={k < 1 ? u * 13 : undefined} mouth={turn ? "grin" : "smirk"} brow={-1} gaze={turn ? [0.2, 0.1] : [-1, -0.3]} lean={-5} armL={[-185, -350]} propL={<G x={-62} y={-34} s={1.05} r={-8}><Shape d="M-100-64H-20L0-84H100V74H-100Z" fill="#ffcf5a" /><Txt y={24} size={58} fill="#8a3a1f">JUICIO</Txt></G>} /></G>
      </Layer>
      <G x={540} y={330} s={back(p(t, B.suprema, 0.3))} r={-3}><rect x={-350} y={-78} width={700} height={116} rx={24} fill="#ffd23f" stroke={INK} strokeWidth={11} /><Txt y={12} size={82} fill={INK}>AÚN SIN DECISIÓN</Txt></G>
    </Cam>
  );
};
/* 9a · la mesa */
export const Mesa: React.FC<S> = ({ t }) => {
  const u = t - B.cierre, pt = io(p(u, 0.5, 0.35)), bill = out(p(u, 0.15, 0.55));
  return (
    <Cam t={t} z={1 + 0.2 * io(p(u, 0.55, 0.7))} y={lerp(960, 985, p(u, 0.6, 0.6))}>
      <Resto t={t} />
      <Layer>
        <G x={175} y={1300} s={1.02}><Estado t={t} sit mouth="smirk" gaze={[1, 0.2]} brow={0} armR={V([110, -230], [210, -290], pt)} bendR={-14} /></G>
        <G x={905} y={1300} s={1.06}><Tiburon t={t} sit mouth="grin" gaze={[-1, 0.2]} brow={-0.6} armL={V([-110, -230], [-205, -280], pt)} bendL={14} /></G>
        <G x={720} y={1215} s={0.86}><Ejecutivo t={t} sit mouth="smirk" gaze={[-1, 0.2]} armL={V([-90, -230], [-150, -320], pt)} bendL={14} /></G>
        <G x={455} y={1310} s={1.06}><Tito t={t} sit mouth={u > 0.6 ? "open" : "smile"} wide={u > 0.6 ? 1.3 : 1} brow={u > 0.6 ? 1 : 0} gaze={u > 0.6 ? [sin(t, 1.6), 0] : [0.2, 0.7]} armL={[-104, -200]} armR={[100, -200]} /></G>
        <Shape d="M-60 1130H1140L1200 1240H-120Z" fill="#fff6ea" /><Shape d="M-120 1240H1200V1330H-120Z" fill="#e8553f">{range(14).map((i) => <rect key={i} x={-120 + i * 100} y={1240} width={50} height={90} fill="#fff" opacity={0.35} />)}</Shape>
        {[130, 700, 930].map((x, i) => <g key={i} transform={`translate(${x} 1180)`}><ellipse rx={92} ry={28} fill="#fff" stroke={INK} strokeWidth={8} /><ellipse rx={58} ry={15} fill="#e6e0f2" /><path d="M-24-4q12-14 26 0t24-4" stroke="#a8653a" strokeWidth={8} fill="none" strokeLinecap="round" /></g>)}
        <G x={lerp(1350, 455, bill)} y={1186} r={(1 - bill) * 40}><ellipse rx={128} ry={34} fill="#c8ccd8" stroke={INK} strokeWidth={9} /><G y={-150} r={4}><Paper w={150} h={150} zig><Txt y={58} size={38} fill={INK}>CUENTA</Txt><Txt y={122} size={64} fill="#d42b3a">$$$</Txt></Paper></G></G>
      </Layer>
      <Big t={t} at={B.cierre + 0.1} y={400} size={138}>¿QUIÉN PAGÓ?</Big>
    </Cam>
  );
};
export const Tu: React.FC<S> = ({ t }) => {
  const u = t - B.tu;
  return (
    <Cam t={t} z={1.05 + 0.16 * out(p(u, 0, 0.16)) + u * 0.06} shake={hit(u, 0.02, 0.4) * 0.8}>
      <Layer d={0.5}><Resto t={t} /></Layer>
      <g>{range(20).map((i) => <path key={i} d="M0-420L-46-1700H46Z" fill="#ffd23f" opacity={0.28} transform={`translate(540 960) rotate(${i * 18 + t * 24})`} />)}</g>
      <Layer><G x={540} y={2260} s={2.6}><Tito t={t} mouth="open" wide={1.42} brow={1} gaze={[0, 0]} head={sin(t, 5) * 2} sweat={1} armL={[-118, -330]} armR={[118, -330]} bendL={50} bendR={-50} /></G>
        {[-1, 1].map((s) => <G key={s} x={540 + s * (470 + sin(t, 2.4) * 14)} y={1010} sx={s} r={0}><path d="M260-46H20V46H260Z" fill={s < 0 ? "#2e3f7f" : "#2b2438"} stroke={INK} strokeWidth={11} /><path d="M34-50Q-30-56-40-24L-140-22Q-164-4-140 14L-46 18Q-30 58 34 50Z" fill={s < 0 ? "#f0a3a8" : "#7aa3c4"} stroke={INK} strokeWidth={11} strokeLinejoin="round" /></G>)}</Layer>
      <Big t={t} at={B.tu} y={430} size={380} fill="#ff4d5a">TÚ</Big>
    </Cam>
  );
};
/* 9c · balanza + CTA */
export const Pena: React.FC<S> = ({ t }) => {
  const u = t - B.pena, a = Math.sin(u * 4.2) * 13 * (1 - 0.25 * u) , cta = t > B.comenta, cx = 540, cy = 650, R = 330, ra = (a * Math.PI) / 180;
  const L: [number, number] = [cx - Math.cos(ra) * R, cy - Math.sin(ra) * R], Q: [number, number] = [cx + Math.cos(ra) * R, cy + Math.sin(ra) * R];
  const pan = (q: [number, number], c: React.ReactNode) => <G x={q[0]} y={q[1]}><path d="M0 0L-138 350M0 0L138 350" stroke={INK} strokeWidth={8} />{c}<Shape d="M-160 350H160Q120 430 0 430Q-120 430-160 350Z" fill="#ffd23f" /></G>;
  const btn = (x: number, c: string, s: string, at: number, ph: number) => <G x={x} y={360} s={cta ? back(p(t, at, 0.3)) * (1 + 0.05 * sin(t, 2, ph)) : 0} r={x < 540 ? -5 : 5}><path d="M-190-110H190Q220-110 220-80V60Q220 90 190 90H20L-30 150L-40 90H-190Q-220 90-220 60V-80Q-220-110-190-110Z" fill={c} stroke={INK} strokeWidth={12} strokeLinejoin="round" /><Txt y={46} size={160} sw={24}>{s}</Txt></G>;
  return (
    <Cam t={t} z={lerp(1.1, 1, out(p(u, 0, 0.4)))}>
      <Patagonia t={t} />
      <Layer>
        <path d={`M${cx} ${cy}V1300`} stroke={INK} strokeWidth={44} /><path d={`M${cx} ${cy}V1300`} stroke="#ffb21f" strokeWidth={24} /><Shape d="M380 1330Q400 1270 540 1270Q680 1270 700 1330Z" fill="#ffb21f" />
        {pan(L, <G y={360} s={0.5}><Surtidor t={t} casco mouth="grin" gaze={[1, 0]} cifra="× 2,8" /></G>)}
        {pan(Q, <g>{range(8).map((i) => <G key={i} x={(rnd(i) - 0.5) * 120} y={322 - i * 24} r={(rnd(i + 4) - 0.5) * 30}><Bono s={0.95} /></G>)}</g>)}
        <G x={cx} y={cy} r={a}><path d={`M${-R} 0H${R}`} stroke={INK} strokeWidth={42} strokeLinecap="round" /><path d={`M${-R} 0H${R}`} stroke="#ffb21f" strokeWidth={22} strokeLinecap="round" /></G><circle cx={cx} cy={cy} r={34} fill="#e8553f" stroke={INK} strokeWidth={10} />
        <G x={540} y={1400} s={0.92}><Tito t={t} mouth={cta ? "grin" : "flat"} brow={cta ? 0 : 0.8} wide={1.1} gaze={cta ? [0, 0] : [Math.sin(u * 4.2) * -1, -0.9]} armL={cta ? [-150, -120 + sin(t, 3) * 26] : [-110, -400]} armR={cta ? [150, -120 + sin(t, 3) * 26] : [110, -400]} bendL={cta ? 34 : 70} bendR={cta ? -34 : -70} /></G>
      </Layer>
      {btn(290, "#1f9e5a", "SÍ", B.comenta, 0)}{btn(790, "#d42b3a", "NO", B.comenta + 0.14, 2)}
    </Cam>
  );
};
export { Limb, Beam };
