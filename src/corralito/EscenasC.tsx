import React from "react";
import { Beam, Bill, Cam, Cel, Coin, Dust, G, Glow, INK, Layer, P, Puff, Shadow, Txt, clamp, dark, ell, hit, lerp, light, pop, rr, seg, segIn, segOut, shake, wob } from "./kit";
import { Ciudad, Rayos } from "./Mundo";
import { MINISTRO, Persona, TITO } from "./Persona";
import { T, Wd } from "./tiempos";

/* ============ 9 · LA PESIFICADORA ============ */
export const Pesif: React.FC<{ t: number }> = ({ t }) => {
  const a = T("pesif1"), peor = Wd("pesif1", "peor"), pes = Wd("pesif1", "pesificación"), dol = Wd("pesif2", "dólares"), pas = Wd("pesif2", "pasaron"), uno = Wd("pesif2", "uno");
  const on = seg(t, pes - 0.1, pes + 0.05); const flick = t < pes ? (Math.sin(t * 40) > 0.6 ? 0.25 : 0.05) : 1;
  const slam = pas + 0.2; const c = clamp((t - dol + 0.25) / (slam - dol + 0.25)); const press = segIn(t, slam - 0.14, slam) * (1 - seg(t, slam + 0.14, slam + 0.45));
  const [sx, sy] = shake(t, 26 * hit(t, slam, 8) + 8 * hit(t, pes, 8));
  const out = segOut(t, slam + 0.3, slam + 0.85); const belt = (t * 260) % 80;
  return (
    <Cam z={lerp(1.45, 1.02, seg(t, a, pes)) + 0.07 * seg(t, pas, uno)} x={lerp(880, 540, seg(t, a, pes)) + sx} y={lerp(880, 930, seg(t, a, pes)) + sy} r={wob(t, 0.16, 0.8)}>
      <Rayos t={t * 0.6} a="#2a1450" b="#43207a" floor="#3d2768" cy={740} />
      <Layer>
        <Beam x={430} y={-120} w={900} h={1500} c="#c9a0ff" o={0.55 * flick} />
        {/* marco */}
        <Cel d={rr(110, 620, 90, 640, 14)} c="#6d6a94" /><Cel d={rr(660, 620, 90, 640, 14)} c="#6d6a94" />
        {on > 0 && <Glow x={430} y={520} r={430} c="#b07aff" o={0.4 * on} />}
        {/* cinta */}
        <Cel d={rr(-80, 1120, 1240, 84, 40)} c="#4a4668" /><path d="M-60 1138H1140" stroke="#9a96c0" strokeWidth={14} strokeDasharray="44 36" strokeDashoffset={-belt} /><Cel d={rr(60, 1200, 60, 70, 8)} c="#6d6a94" /><Cel d={rr(740, 1200, 60, 70, 8)} c="#6d6a94" />
        {/* moneda US$ entra → sale peso chico */}
        {t < slam ? <Coin x={lerp(-160, 430, c)} y={992} s={0.95} r={lerp(-260, 0, c)} c={P.green} label="US$" face={c > 0.55 ? "scared" : "happy"} t={t} look={0.6} /> :
          <g transform={`translate(${lerp(430, 520, out)} ${1116 - 108 * Math.min(1, pop(t, slam + 0.2, 6, 12)) * 0.72}) scale(${1 + 0.6 * hit(t, slam, 5)} ${lerp(0.12, 1, clamp(pop(t, slam + 0.16, 6, 12), 0, 1.2))})`}><Coin s={0.62} c={P.peso} label="PESO" face="dizzy" r={wob(t, 1.2, 8)} /></g>}
        {/* prensa */}
        <G x={430} y={lerp(700, 1056, press)}><Cel d={rr(-40, -420, 80, 380, 8)} c="#b9b6d6" /><Cel d={rr(-190, -60, 380, 110, 20)} c="#d9455a" /><path d="M-170 32H170" stroke={P.gold} strokeWidth={14} strokeDasharray="28 22" /></G>
        <Cel d={rr(70, 400, 720, 250, 34)} c="#8a5ad0" dx={-24} dy={-18} /><G x={430} y={556} s={0.6 + 0.4 * pop(t, pes)} o={0.3 + 0.7 * on}><Txt x={0} y={0} s={106} c={on > 0.5 ? P.gold : "#6b5a8a"}>PESIFICADORA</Txt></G>
        {[150, 710].map((x, i) => <g key={x}><circle cx={x} cy={440} r={18} fill={Math.sin(t * 16 + i * 3) > 0 && on ? "#ff4a5a" : "#5a2030"} stroke={INK} strokeWidth={7} /></g>)}
        <Puff x={430} y={1100} t={t} at={slam} s={2.2} c="#e6d0ff" />
        <Shadow x={905} y={1306} w={120} />
        <Persona k={TITO} x={905} y={1300} s={0.92} flip t={t} pose={{ turn: 0.6, L: [-60, -470], R: t > slam ? [70, -470] : [110, -300], bl: -30, br: t > slam ? 34 : -20, handL: "open", handR: "open", lean: -5 - 6 * hit(t, slam, 4), head: wob(t, 2.2, 3), sq: -0.05 * hit(t, slam, 5) }} face={t > slam ? { look: [0.8, 0.5], brow: -0.95, browY: 1, mouth: -0.6, open: 1, pupil: 7, sweat: 1 } : { look: [0.8, on ? -0.6 : 0.2], brow: -0.8, browY: 0.5, mouth: -0.7, open: t > peor ? 0.3 : 0 }} />
        <G x={430} y={830} s={pop(t, uno - 0.05) * 1.02} r={-4}><Cel d={rr(-330, -92, 660, 180, 36)} c="#fff3d6" /><Txt x={0} y={32} s={92} c={P.peso}>US$1 → $1,40</Txt></G>
      </Layer>
      <Layer d={1.4}><Dust t={t} c="#d9b8ff" /></Layer>
      <rect width={1080} height={1920} fill="#0d0620" opacity={0.55 * (1 - seg(t, pes - 0.15, pes + 0.05))} />
    </Cam>
  );
};

/* ============ 10 · EL DÓLAR EN LA CALLE ============ */
export const Calle: React.FC<{ t: number }> = ({ t }) => {
  const a = Wd("pesif2", "Pero"), d = Wd("pesif2", "dólar"), cu = Wd("pesif2", "cuatro");
  const k = seg(t, d - 0.25, cu - 0.05); const v = lerp(1.4, 3.87, k); const gx = 170, gw = 740, gy = 900, gh = 470;
  const pts = Array.from({ length: 40 }, (_, i) => i / 39).filter((q) => q <= k + 0.001).map((q) => [gx + q * gw, gy - (q ** 1.7 * gh + Math.sin(q * 22) * 15 * q)]);
  const tip = pts[pts.length - 1] ?? [gx, gy]; const line = "M" + pts.map((q) => q.join(" ")).join("L");
  const [sx, sy] = shake(t, 5 * k + 16 * hit(t, cu, 6));
  return (
    <Cam z={lerp(1.12, 1.0, segOut(t, a, a + 0.5)) + 0.08 * k} x={540 + sx} y={lerp(1000, 900, seg(t, a, cu)) + sy} r={wob(t, 0.2, 0.9)}>
      <Ciudad t={t} sky="riot" sun={[840, 330]} obelisk={false} lamps={false} />
      <Layer>
        <Cel d={rr(230, 940, 44, 330, 8)} c="#5c5680" /><Cel d={rr(806, 940, 44, 330, 8)} c="#5c5680" />
        <Cel d={rr(80, 250, 920, 720, 44)} c="#5c5680" dx={-20} /><path d={rr(116, 286, 848, 648, 26)} fill="#120c26" stroke={INK} strokeWidth={9} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M150 ${500 + i * 120}H930`} stroke="#3a3264" strokeWidth={5} />)}
        <Txt x={540} y={362} s={64} c="#ffe08a">DÓLAR EN LA CALLE</Txt>
        <path d={`${line}L${tip[0]} ${gy}L${gx} ${gy}Z`} fill={P.red} opacity={0.25} />
        <path d={line} fill="none" stroke={INK} strokeWidth={38} strokeLinejoin="round" strokeLinecap="round" /><path d={line} fill="none" stroke={P.red} strokeWidth={21} strokeLinejoin="round" strokeLinecap="round" />
        <Glow x={tip[0]} y={tip[1]} r={210} c="#ff3a4a" /><G x={tip[0]} y={tip[1]} r={lerp(70, 28, k)} s={1.15}><path d="M0 -62L52 34H-52Z" fill={P.red} stroke={INK} strokeWidth={13} strokeLinejoin="round" /></G>
        <G x={400} y={560} s={1 + 0.16 * hit(t, cu, 5) + 0.03 * Math.sin(t * 30) * k * (1 - seg(t, cu, cu + 0.1))}><Txt x={0} y={0} s={188} c={k > 0.98 ? "#ff5a66" : "#fff"}>${v.toFixed(2).replace(".", ",")}</Txt></G>
        <G x={402} y={640} s={pop(t, a + 0.12)}><Txt x={0} y={0} s={56} c="#9db8ff">TE PAGARON $1,40</Txt></G>
        <Shadow x={540} y={1386} w={130} />
        <Persona k={TITO} x={540} y={1380} s={0.96} t={t} pose={{ L: [-120, -330], R: [120, -330], bl: 24, br: -24, head: wob(t, 1.4, 4), sq: 0.12 * k, turn: lerp(-0.4, 0.5, k) }} held={<g><G x={0} y={-330} s={lerp(1.5, 0.62, k)}><Bill kind="peso" r={-10} x={-22} /><Bill kind="peso" r={9} x={22} /></G></g>} face={{ look: [lerp(-0.4, 0.7, k), -0.9], brow: -0.9, browY: 0.9, mouth: -0.6, open: lerp(0.3, 1, k), sweat: k, pupil: lerp(12, 7, k) }} />
      </Layer>
      <Layer d={1.4}><Dust t={t} c="#ff9a3c" up={200} /></Layer>
    </Cam>
  );
};

/* ============ 11 · DOMINÓ: DEUDA → DEVALUACIÓN → EMISIÓN ============ */
export const Domino: React.FC<{ t: number }> = ({ t }) => {
  const a = T("leccion"), h = [Wd("leccion", "deuda"), Wd("leccion", "devaluación"), Wd("leccion", "emisión")];
  const D = [{ n: "DEUDA", c: P.red }, { n: "DEVALUACIÓN", c: P.orange }, { n: "EMISIÓN", c: P.purple }];
  const X = [140, 340, 540]; const fall = h.map((q) => segIn(t, q + 0.02, q + 0.32) );
  const [sx, sy] = shake(t, h.reduce((s, q) => s + 14 * hit(t, q + 0.32, 8), 0));
  const focus = lerp(490, 560, seg(t, h[0], h[2]));
  const printing = t > h[2];
  return (
    <Cam z={lerp(1.0, 1.08, seg(t, a, h[2]))} x={focus + sx} y={925 + sy} r={lerp(-1.5, 1.5, seg(t, a, h[2] + 0.4))}>
      <Rayos t={t} a="#0f6b6a" b="#17908a" floor="#c58a4e" cy={760} />
      <Layer>
        <Shadow x={420} y={1256} w={480} />
        {/* empujón del ministro */}
        <Persona k={MINISTRO} x={lerp(-240, -30, segOut(t, a, h[0] - 0.1))} y={1250} s={0.86} t={t} pose={{ walk: t < h[0] - 0.1 ? t * 14 : undefined, turn: 0.8, lean: 6 + 12 * seg(t, h[0] - 0.1, h[0] + 0.05), R: [lerp(90, 176, seg(t, h[0] - 0.12, h[0] + 0.04)), -430], L: [60, -330], br: -24, bl: 24, handR: "open" }} face={{ look: [0.9, 0], brow: 0.5, mouth: 0.9, open: t > h[0] ? 0.55 : 0.15, teeth: true }} />
        {[2, 1, 0].map((i) => { const ang = [8 * fall[0] + 9 * fall[1] + 10 * fall[2], 8 * fall[1] + 24 * fall[2], 37 * fall[2]][i] + (t > h[2] + 0.32 ? -2.5 * Math.sin((t - h[2]) * 30) * hit(t, h[2] + 0.32, 6) : 0); return <g key={i} transform={`translate(${X[i] + 52} 1250) rotate(${ang}) translate(-104 0)`}>
          <Cel d={rr(0, -690, 104, 690, 22)} c={D[i].c} dx={-18} dy={-14} /><g transform="translate(70 -345) rotate(-90)"><Txt x={0} y={12} s={i === 1 ? 76 : 94}>{D[i].n}</Txt></g></g>; })}
        {h.map((q, i) => <Puff key={i} x={[340, 540, 830][i]} y={[620, 640, 830][i]} t={t} at={q + 0.32} s={1.5} />)}
        {/* billetes por emisión */}
        {printing && Array.from({ length: 26 }, (_, i) => { const q = t - h[2] - 0.1 - i * 0.025; return q > 0 ? <Bill key={i} kind="peso" x={800 + Math.cos(i * 2.3) * q * 640} y={760 - q * (760 + (i % 5) * 130) + q * q * 1500} r={q * 500 + i * 40} s={0.72} flip={Math.cos(q * 12 + i)} /> : null; })}
        <Shadow x={880} y={1300} w={110} />
        <Persona k={TITO} x={880} y={1296} s={0.84} flip t={t} pose={{ turn: 0.6, L: [-70, -480], R: [120, -470], bl: -30, br: 34, handL: "open", handR: "open", lean: -5 - 6 * seg(t, h[1], h[2]), head: wob(t, 3, 3), sq: 0.27 * seg(t, h[2] + 0.2, h[2] + 0.32) }} face={{ look: [0.9, -0.3], brow: -0.9, browY: 0.8, mouth: -0.5, open: 0.8, sweat: 1, pupil: 8 }} />
      </Layer>
      <Layer d={1.4}><Dust t={t} c="#e0fff4" /></Layer>
    </Cam>
  );
};

/* ============ 12 · LA CUENTA ============ */
export const Cuenta: React.FC<{ t: number }> = ({ t }) => {
  const a = T("factura"), pago = Wd("factura", "pagó"), cta = Wd("factura", "cuenta"), el = Wd("factura", "El"), aho = Wd("factura", "ahorró");
  const roll = segOut(t, pago, cta + 0.35), close = seg(t, el - 0.12, el + 0.2);
  const L = 150 + roll * 720;
  return (
    <Cam z={1 + 1.0 * close + 0.08 * seg(t, el, aho + 0.5)} x={lerp(540, 268, close)} y={lerp(930, 905, close)} r={wob(t, 0.2, 0.8) - 2 * close}>
      <Ciudad t={t} sky="dusk" sun={[820, 520]} lamps />
      <Layer>
        <Shadow x={890} y={1250} w={130} /><Shadow x={250} y={1300} w={130} />
        <Persona k={MINISTRO} x={lerp(1250, 890, segOut(t, a, a + 0.4))} y={1246} s={0.96} flip t={t} pose={{ turn: 0.6, R: [170, -470], L: [-110, -210], br: 34, lean: 6, head: 5 }} face={{ look: [0.8, 0.2], lid: 0.28, brow: 0.5, mouth: 1, open: 0.35, teeth: true }} />
        {/* cuenta */}
        <G x={lerp(1080, 595, segOut(t, a, a + 0.4))} y={500} r={wob(t, 0.8, 1.6)}>
          <clipPath id="tk"><rect x={-190} y={-60} width={380} height={L + 60} /></clipPath>
          <path d={`M-165 -40H165V${L}${Array.from({ length: 10 }, (_, i) => `l-16.5 ${i % 2 ? 24 : -24}l-16.5 0`).join("")}Z`} fill="#fffaf0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <g clipPath="url(#tk)"><Txt x={0} y={36} s={62} c={P.red} st="#fffaf0" o={2}>LA CUENTA</Txt>
            {["Megacanje", "Intereses", "Default", "Devaluación", "Inflación"].map((q, i) => <g key={q}><text x={-140} y={130 + i * 92} fontFamily="Baloo" fontSize={46} fill={INK}>{q}</text><path d={`M112 ${114 + i * 92}h28M126 ${100 + i * 92}v28`} stroke={P.red} strokeWidth={9} strokeLinecap="round" /><path d={`M-140 ${150 + i * 92}H140`} stroke="#cfc4b4" strokeWidth={5} strokeDasharray="12 10" /></g>)}
            <Txt x={0} y={650} s={62} c={P.red} st="#fffaf0" o={2}>PAGA: TITO</Txt></g></G>
        <Persona k={TITO} x={250} y={1296} s={1.0} t={t} pose={{ turn: lerp(0.6, 0.1, close), L: [-150, -190], R: [150, -190], bl: 24, br: -24, handL: "open", handR: "open", pockets: pop(t, cta - 0.1), head: 7 * close + wob(t, 0.6, 2), bob: 8 * close }} face={close > 0.4 ? { look: [0, 0.35], brow: -1, browY: 0.7, mouth: -1.3, open: 0.12, tear: seg(t, el + 0.1, el + 0.4), lid: 0.1, pupil: 16 } : { look: [0.8, -0.4], brow: -0.8, browY: 0.8, mouth: -0.6, open: 0.6 }} />
      </Layer>
      <Layer d={1.4}><Dust t={t} /></Layer>
    </Cam>
  );
};
export { ell, dark, light };
