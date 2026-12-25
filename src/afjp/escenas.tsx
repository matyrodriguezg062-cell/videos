import React from "react";
import {
  C, DUR, Estado, Etiqueta, Frasco, Haz, Moneda, Motas, O, O6, P2, Papel, Persona, Poof, Rad, Rayos, Sky, Txt, back, Brazo, BocaD,
  cam, clamp, ini, inn, io, kf, kf2, osc, out, pop, rnd, seg, shake, w,
} from "./base";

type S = React.FC<{ T: number }>;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** punto sobre una parábola de A a B */
const arco = (A: P2, B: P2, k: number, h: number): P2 => [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - Math.sin(k * Math.PI) * h];

const Ciudad: React.FC<{ T: number; c1: string; c2: string; luz: string; y: number; sem?: number; n?: number; x0?: number }> = ({ T, c1, c2, luz, y, sem = 0, n = 16, x0 = -500 }) => (
  <g>
    {range(n).map((i) => {
      const ww = 110 + rnd(i + sem) * 90, h = 260 + rnd(i * 3 + sem) * 420, x = x0 + i * 150;
      return (
        <g key={i}>
          <rect x={x} y={y - h} width={ww} height={h + 900} fill={i % 2 ? c1 : c2} />
          <rect x={x + ww * 0.72} y={y - h} width={ww * 0.28} height={h + 900} fill="#000" opacity={0.14} />
          {range(Math.floor(h / 62)).map((j) => range(3).map((q) => rnd(i * 31 + j * 7 + q + sem) > 0.45 ? (
            <rect key={j + "_" + q} x={x + 16 + q * (ww / 3.4)} y={y - h + 26 + j * 60} width={ww / 6} height={28} rx={3} fill={luz} opacity={0.35 + 0.5 * rnd(i + j + q) * (Math.sin(T * 0.8 + i * 3 + j) > -0.9 ? 1 : 0)} />
          ) : null))}
        </g>
      );
    })}
  </g>
);
const Nube: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#fff", o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-150 40Q-190 0 -140 -30Q-130 -90 -60 -76Q-20 -130 40 -90Q110 -100 116 -36Q180 -20 150 40Z" fill={c} /><path d="M-150 40Q-60 10 150 40Z" fill="#000" opacity={0.08} /></g>
);

// ============ 1. HOOK + LOOP: la mano entra por la ventana ============
export const Dormitorio: S = ({ T }) => {
  // T negativo = final del video; T=0 empalma con el primer cuadro
  const agarra = w("hook", "se"), despierta = w("hook", "ahorros"), saca = w("hook", "con"), fin = ini("legal");
  const mano = kf2(T, [[-1.4, 250, 420], [0, 520, 800], [agarra - 0.35, 690, 905], [agarra, 742, 948], [saca, 742, 940], [saca + 0.9, 560, 640], [fin, 380, 330]]);
  const tiene = T > agarra;
  const jar: P2 = tiene ? [mano[0] + 62, mano[1] + 268] : [804, 1218];
  const k = seg(T, despierta, despierta + 0.28, back), z = kf(T, [[-1, 1.18], [0, 1.06], [agarra, 1.2], [saca + 0.8, 1.02], [fin, 1.1]]);
  const [sx, sy] = shake(T, agarra, 0.35, 16);
  const c = cam(kf(T, [[0, 478], [agarra, 545], [fin, 460]]) + sx, kf(T, [[0, 930], [agarra, 990], [fin, 900]]) + sy, z, kf(T, [[0, -1.2], [fin, 1.4]]));
  const grita = T > despierta;
  return (
    <>
      <g transform={c(0.75)}>
        <Sky a="#232057" b="#3b2560" c="#2e2560" />
        {range(12).map((i) => <path key={i} d={`M${-300 + i * 150} -800V2600`} stroke="#fff" strokeWidth={46} opacity={0.035} />)}
        {/* ventana con ciudad y El Estado espiando */}
        <clipPath id="ven"><path d="M110 1010V430Q110 190 430 190T750 430V1010Z" /></clipPath>
        <g clipPath="url(#ven)">
          <Sky a="#0d1440" b="#5f7fd8" c="#26398f" />
          <circle cx={610} cy={330} r={62} fill="#fff6d6" /><Rad x={610} y={330} r={330} c="#cfe0ff" o={0.75} />
          {range(18).map((i) => <circle key={i} cx={130 + rnd(i) * 600} cy={210 + rnd(i + 5) * 380} r={2 + rnd(i) * 3} fill="#fff" opacity={0.5 + osc(T, 0.6, 0.4, rnd(i))} />)}
          <Ciudad T={T} c1="#1a2560" c2="#22307a" luz="#ffd873" y={980} n={8} x0={60} />
          <Estado x={330 + osc(T, 0.25, 8)} y={1290 + kf(T, [[0, 0], [agarra, -40], [saca, -40], [fin, 40]])} s={0.84} T={T} hL={[-250, 0]} hR={[250, 0]} cara={{ boca: tiene ? "dientes" : "sonrisa", px: 0.8, py: 0.8, ceja: tiene ? 0.7 : 0.2 }} />
          <rect x={100} y={180} width={660} height={840} fill="#1c2f8a" opacity={0.32} />
        </g>
        <path d="M110 1010V430Q110 190 430 190T750 430V1010Z" fill="none" stroke={C.ink} strokeWidth={46} /><path d="M110 1010V430Q110 190 430 190T750 430V1010Z" fill="none" stroke="#8a5a3c" strokeWidth={28} />
        <rect x={70} y={996} width={720} height={44} rx={8} fill="#a06b48" {...O} />
        <path d={`M20 120H840M60 130Q${190 + osc(T, 0.3, 24)} 500 60 1100Q0 1130 -60 1100V130Z`} fill="#8f2f55" {...O} />
        <path d={`M800 130Q${690 + osc(T, 0.3, 24, 0.4)} 420 ${806 + osc(T, 0.3, 10)} 980Q900 1010 960 980V130Z`} fill="#8f2f55" {...O} />
      </g>
      <g transform={c(1)}>
        <rect x={-600} y={1420} width={2300} height={900} fill="#2a1840" /><path d="M-600 1420H1700" {...O} />
        <Haz d="M130 420L720 300L1180 1800H60Z" c="#a9c6ff" o={0.42} />
        {/* mesa de luz */}
        <rect x={660} y={1222} width={300} height={330} rx={12} fill="#7a4a34" {...O} /><rect x={640} y={1204} width={340} height={40} rx={10} fill="#9a6245" {...O} /><rect x={690} y={1280} width={240} height={96} rx={8} fill="#8a563c" {...O6} /><circle cx={810} cy={1328} r={13} fill={C.oro} {...O6} />
        {/* cama */}
        <path d="M-160 1500V1040Q-160 980 -90 980H520Q590 980 590 1040V1500Z" fill="#6e3f2e" {...O} /><path d="M-120 1200V1060Q-120 1020 -80 1020H510Q550 1020 550 1060V1200Z" fill="#8a5239" {...O6} />
        <path d="M0 1240Q-20 1120 110 1120H340Q460 1120 440 1240Z" fill="#fff" {...O} /><path d="M300 1130Q440 1130 430 1230H330Z" fill="#c8cdf0" />
        <Persona look="raulNoche" busto x={225} y={lerp(1660, 1500, k)} s={0.92} T={T} tilt={lerp(-7, 4, k)} hL={grita ? kf2(T, [[despierta, -170, -260], [despierta + 0.3, -190, -560]]) : [-110, -190]} hR={grita ? kf2(T, [[despierta, 170, -260], [despierta + 0.35, 330, -520], [fin, 300, -590]]) : [110, -190]} bL={1} bR={-1}
          cara={grita ? { ojo: 1.25, px: 0.9, py: -0.5, boca: "grito", ceja: -0.9 } : { ojo: 0, boca: "o", ceja: -0.1 }} />
        <path d={`M-190 1760V1400Q-190 ${1330 + osc(T, 0.4, 8) + k * 40} 0 ${1322 + k * 50}H420Q620 1330 620 1420V1760Z`} fill="#3f66c9" {...O} />
        <path d={`M-190 1430Q-190 ${1330 + osc(T, 0.4, 8) + k * 40} 0 ${1322 + k * 50}H420Q620 1330 620 1430Q220 1380 -190 1430Z`} fill="#dfe6ff" {...O} />
        {range(5).map((i) => <circle key={i} cx={-90 + i * 150} cy={1560 + (i % 2) * 70} r={34} fill="#5a80e0" />)}
        {!grita ? range(3).map((i) => { const q = ((T + 5) * 0.5 + i / 3) % 1; return <Txt key={i} x={330 + q * 110 + osc(q, 1, 16)} y={1130 - q * 210} s={44 + q * 50} o={0.2} f="#cfe0ff" sc={Math.sin(q * 3.14)}>Z</Txt>; }) : null}
        <Frasco x={jar[0]} y={jar[1]} T={T} s={0.98} rot={tiene ? osc(T, 1.4, 5) : 0} lleno={0.86} brillo={0.75} label={<g><rect x={-94} y={-168} width={188} height={98} rx={10} fill={C.crema} {...O6} /><Txt x={0} y={-139} s={33} f={C.ink} o={0}>MI</Txt><Txt x={0} y={-101} s={30} f={C.ink} o={0}>JUBILACIÓN</Txt></g>} />
        {tiene && T < saca + 1 ? range(5).map((i) => { const q = clamp((T - agarra) * 1.4 - i * 0.05); const p = arco([830, 1000], [700 + i * 90, 1420], q, 120 + i * 20); return q < 1 ? <Moneda key={i} x={p[0]} y={p[1]} r={24} giro={T * 3 + i} /> : null; }) : null}
      </g>
      {/* brazo gigante en primer plano */}
      <g transform={c(1.12)}>
        <path d={`M-260 -60Q${mano[0] - 230} ${mano[1] - 330} ${mano[0] - 30} ${mano[1] - 60}`} stroke={C.ink} strokeWidth={164} fill="none" /><path d={`M-260 -60Q${mano[0] - 230} ${mano[1] - 330} ${mano[0] - 30} ${mano[1] - 60}`} stroke={C.cel} strokeWidth={144} fill="none" /><path d={`M-290 -20Q${mano[0] - 256} ${mano[1] - 290} ${mano[0] - 56} ${mano[1] - 22}`} stroke={C.celO} strokeWidth={48} fill="none" opacity={0.6} />
        <g transform={`translate(${mano[0]} ${mano[1]}) rotate(${tiene ? 58 : 42 + osc(T, 1.2, 4)}) scale(1.05)`}>
          <path d="M-74 -96Q-92 0 -74 96" stroke={C.ink} strokeWidth={62} fill="none" /><path d="M-74 -92Q-92 0 -74 92" stroke="#fff" strokeWidth={44} fill="none" />
          <g fill="#fff" {...O} strokeWidth={10}>
            {[0, 1, 2, 3].map((i) => { const a = tiene ? 62 : 14 + i * 5 + osc(T, 1.6, 6, i * 0.15), ox = 90 - Math.abs(i - 1.2) * 12, oy = -66 + i * 42; return <g key={i} transform={`translate(${ox} ${oy}) rotate(${(i - 1.5) * 9})`}><path d={`M-40 -26H${tiene ? 40 : 66}Q${tiene ? 72 : 98} -24 ${tiene ? 72 : 98} 0T${tiene ? 40 : 66} 26H-40Z`} transform={`rotate(${a * 0.12})`} /></g>; })}
            <path d="M-50 -92Q30 -112 84 -78Q104 -30 98 40Q88 100 10 104Q-50 100 -66 60Q-84 -20 -50 -92Z" /><path d={tiene ? "M-10 -84Q10 -150 62 -150Q96 -136 78 -108Q60 -80 50 -56" : "M-20 -88Q-16 -160 40 -176Q76 -170 66 -138Q50 -100 44 -66"} />
          </g>
          <path d="M-10 -40Q14 0 -10 44" stroke="#cfd6ea" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      </g>
      <Motas T={T} c="#cfe0ff" o={0.35} />
      {T >= 0 ? <g transform={`translate(540 ${270})`}><Txt x={0} y={0} s={250} f={C.oro} o={0.16} sc={T < 1.75 ? pop(T, -0.12, 0.3) : 1 - seg(T, 1.75, 1.95)} r={-4}>2008</Txt></g> : null}
    </>
  );
};

// ============ 2. SELLO "LEGAL" ============
export const Sello: S = ({ T }) => {
  const t0 = ini("legal"), hit = w("legal", "legal") + 0.02, y = kf(T, [[t0, 420], [hit - 0.16, 300], [hit, 900], [hit + 0.12, 900], [hit + 0.4, 260]], inn), [sx, sy] = shake(T, hit, 0.4, 34);
  const c = cam(540 + sx, 960 + sy, kf(T, [[t0, 1.02], [hit, 1.12], [ini("raul"), 1.22]]), -3), im = T >= hit;
  return (
    <>
      <g transform={c(0.8)}><Sky a="#7a3a22" b="#3c1717" c="#8f4a2a" />{range(14).map((i) => <path key={i} d={`M-400 ${-60 + i * 170}Q400 ${-20 + i * 170 + rnd(i) * 40} 1500 ${-60 + i * 170}`} stroke="#000" strokeWidth={7} opacity={0.18} fill="none" />)}<Rad x={540} y={800} r={1000} c="#ffcf7a" o={0.5} /></g>
      <g transform={c(1)}>
        <path d="M150 380L960 340L990 1470L170 1500Z" fill="#000" opacity={0.3} transform="translate(26 34)" />
        <path d="M140 360L950 320L980 1450L160 1480Z" fill={C.crema} {...O} />
        <g transform="rotate(-2 540 900)">
          <Txt x={545} y={470} s={104} f={C.ink} o={0}>LEY 26.425</Txt>
          {range(9).map((i) => <path key={i} d={`M230 ${590 + i * 92}H${i % 3 === 2 ? 640 : 870}`} stroke="#b9a68c" strokeWidth={16} strokeLinecap="round" />)}
          {im ? <g transform="translate(545 960) rotate(-11)"><rect x={-370} y={-150} width={740} height={300} rx={34} fill={C.crema} fillOpacity={0.75} stroke={C.rojo} strokeWidth={26} /><Txt x={0} y={14} s={236} f={C.rojo} o={0}>LEGAL</Txt></g> : null}
          {im ? <Poof x={545} y={980} k={(T - hit) / 0.45} s={2.6} c="#f6dcae" /> : null}
        </g>
        <g transform={`translate(545 ${y}) rotate(-11)`}>
          <Brazo S={[330, -760]} H={[0, -330]} a={420} b={420} g={130} c={C.cel} cs={C.celO} piel="#fff" puno="#fff" mano="puno" esc={2.7} bend={-1} rot={100} sw={11} />
          <path d="M-60 -290H60L84 -110H-84Z" fill="#6b3d2a" {...O} /><rect x={-390} y={-116} width={780} height={96} rx={22} fill="#8a5239" {...O} /><rect x={-376} y={-28} width={752} height={36} rx={8} fill={C.rojoO} {...O} />
        </g>
      </g>
    </>
  );
};

// ============ 3. RAÚL APORTA ============
export const Aporta: S = ({ T }) => {
  const t0 = ini("raul"), mes = w("raul", "mes"), nom = w("raul", "nombre"), pan = w("raul", "en"), af = w("raul", "AFJP"), fin = ini("comision");
  const cx = kf(T, [[t0, 500], [pan - 0.05, 560], [pan + 0.55, 1590], [fin, 1640]]), c = cam(cx, kf(T, [[t0, 950], [mes, 990], [pan, 960]]), kf(T, [[t0, 1.16], [mes, 1.04], [pan, 1.12], [pan + 0.3, 1.0], [fin, 1.05]]));
  const viaja = seg(T, pan + 0.02, pan + 0.6), jp = arco([760, 1300], [1452, 1128], viaja, 420), mes0 = Math.floor(clamp((T - t0 - 0.2) / 0.36, 0, 5));
  const aport = [0.35, 0.75, 1.1, 1.45, 1.75].map((d) => t0 + d);
  return (
    <>
      <g transform={c(0.12)}><Sky a="#3fa7e8" b="#ffe3a8" c="#a6dcf5" /><Rad x={820} y={420} r={560} c="#fff3b8" o={0.95} /><circle cx={820} cy={420} r={92} fill="#fff6cf" /></g>
      <g transform={c(0.25)}>{range(6).map((i) => <Nube key={i} x={((i * 420 + T * 22) % 2500) - 300} y={330 + rnd(i) * 380} s={0.8 + rnd(i + 3) * 0.7} o={0.9} />)}</g>
      <g transform={c(0.4)}><Ciudad T={T} c1="#86bfe0" c2="#78b0d6" luz="#fff7cf" y={1180} sem={4} n={16} /></g>
      <g transform={c(0.62)}>
        <Ciudad T={T} c1="#4f86b8" c2="#4478aa" luz="#ffe9a0" y={1330} sem={9} n={18} />
        {/* grúa */}
        <g transform="translate(120 1300)"><path d="M-24 0V-900H24V0M-24 -60L24 -160L-24 -260L24 -360L-24 -460L24 -560L-24 -660L24 -760L-24 -860" fill="none" stroke="#e88b1c" strokeWidth={15} /><path d="M-200 -900H620M-200 -900L0 -1000L620 -900" fill="none" stroke="#e88b1c" strokeWidth={17} /><g transform={`translate(${400 + osc(T, 0.12, 120)} -900)`}><path d="M0 0V300" stroke={C.ink} strokeWidth={6} /><rect x={-90} y={300} width={180} height={34} fill="#b9563a" {...O6} /></g></g>
      </g>
      <g transform={c(1)}>
        <rect x={-800} y={1390} width={4200} height={1200} fill="#c98f52" /><path d="M-800 1390H3400" {...O} /><path d="M-800 1470H3400" stroke="#a9733c" strokeWidth={26} strokeDasharray="170 90" />
        {/* muro en construcción */}
        {range(5).map((f) => range(4).map((k) => <rect key={f + "-" + k} x={-90 + k * 112 + (f % 2) * 50} y={1326 - f * 64} width={104} height={56} rx={5} fill={(f + k) % 3 ? "#d3643f" : "#b94f30"} {...O6} />))}
        <Persona look="raul" x={450} y={1420} s={1.02} T={T} lean={osc(T, 1.4, 1.5)}
          hR={T < pan ? kf2(T, aport.flatMap((a) => [[a - 0.16, 120, -330], [a, 215, -470], [a + 0.14, 190, -330]] as [number, number, number][])) : [190, -560 + osc(T, 3, 30)]} hL={[-190, -300 + osc(T, 1.4, 22)]}
          cara={{ boca: "sonrisa", px: 0.8, py: 0.3, ceja: -0.1 }} tilt={4} />
        {/* mesa + frasco */}
        <path d="M660 1300H870V1330H850V1420H820V1330H710V1420H680V1330H660Z" fill="#9a6245" {...O} />
        {/* AFJP */}
        <g transform="translate(1640 1400)">
          <rect x={-420} y={-1010} width={860} height={1010} fill="#5b3a94" {...O} /><path d="M240 -1010H440V0H240Z" fill="#3e2470" />
          {range(3).map((i) => <g key={i}><rect x={-340 + i * 250} y={-660} width={180} height={170} rx={10} fill="#a9e3ff" {...O} /><path d={`M${-320 + i * 250} -510L${-230 + i * 250} -650`} stroke="#fff" strokeWidth={16} opacity={0.7} /></g>)}
          <rect x={-350} y={-930} width={720} height={210} rx={26} fill={T > af ? C.oro : "#4a3a5e"} {...O} />
          {T > af ? <Rad x={10} y={-825} r={560} ry={330} c={C.oro} o={0.5 + osc(T, 3, 0.1)} /> : null}
          <Txt x={10} y={-812} s={190} f={T > af ? C.rojoO : "#7a6a90"} o={0} sc={T > af ? 0.85 + 0.15 * pop(T, af) : 0.9}>AFJP</Txt>
          <path d="M-440 -450H460L500 -350H-480Z" fill="#fff" {...O} />{range(5).map((i) => <path key={i} d={`M${-440 + i * 200} -450H${-340 + i * 200}L${-368 + i * 206} -350H${-480 + i * 206}Z`} fill={C.rojo} {...O6} />)}
          <rect x={-400} y={-350} width={820} height={350} fill="#2c1850" {...O} />
        </g>
        <Persona look="don" x={1720} y={1400} s={1.0} T={T} hL={kf2(T, [[pan, -120, -300], [pan + 0.45, -262, -330], [fin, -240, -350]])} hR={[90 + osc(T, 1.2, 10), -330 + osc(T, 2.4, 10)]} bR={1} cara={{ boca: "dientes", px: -0.8, py: 0.2, ceja: 0.7 }} tilt={-4} />
        <Frasco x={T < pan ? 765 : jp[0]} y={T < pan ? 1300 : jp[1]} rot={viaja * 360} s={0.88} T={T} lleno={kf(T, [[t0, 0.2], [pan, 0.82]], (x) => x)} brillo={0.45} label={<Etiqueta t="RAÚL" sc={pop(T, nom - 0.1)} s={56} />} />
        {aport.map((a, i) => { const q = (T - a) / 0.32, p = arco([665, 960], [765, 1090], clamp(q), 190); return q > 0 && q < 1 ? <Moneda key={i} x={p[0]} y={p[1]} r={38} giro={T * 4} /> : null; })}
        {T < pan + 0.3 ? <g transform={`translate(190 720) rotate(${-6 + osc(T, 0.5, 2)}) scale(${pop(T, t0 + 0.15) * 0.95})`}><rect x={-130} y={-130} width={260} height={260} rx={22} fill="#fff" {...O} /><path d="M-130 -58V-108Q-130 -130 -108 -130H108Q130 -130 130 -108V-58Z" fill={C.rojo} {...O} /><Txt x={0} y={42} s={118} f={C.ink} o={0} sc={0.8 + 0.2 * pop(T, t0 + 0.2 + mes0 * 0.36, 0.2)}>{["ENE", "FEB", "MAR", "ABR", "MAY", "JUN"][mes0]}</Txt></g> : null}
        {T > af + 0.9 ? <g transform={`translate(1640 345) scale(${pop(T, af + 0.95)}) rotate(-3)`}><rect x={-330} y={-52} width={660} height={104} rx={20} fill="#fff" {...O} /><Txt x={0} y={6} s={62} f={C.violetaO} o={0}>EMPRESA PRIVADA</Txt></g> : null}
      </g>
      <Haz d="M1100 -100L1100 300L-200 1700L-600 1300Z" c="#fff1b0" o={T < pan ? 0.4 : 0.14} />
    </>
  );
};

// ============ 4. LA COMISIÓN ============
export const Comision: S = ({ T }) => {
  const t0 = ini("comision"), uno = w("comision", "uno"), tres = w("comision", "tres"), va = w("comision", "se"), com = w("comision", "comisiones"), fin = ini("crisis");
  const c = cam(540, kf(T, [[t0, 940], [va, 1010], [com, 900], [fin, 860]]), kf(T, [[t0, 1.0], [tres, 1.1], [va, 1.14], [com, 1.05], [fin, 1.2]]), kf(T, [[t0, 1], [fin, -2]]));
  const roba = seg(T, va - 0.05, com + 0.15), m = kf2(T, [[t0, 940, 900], [va - 0.35, 850, 1180], [va, 800, 1235], [va + 0.12, 800, 1235], [com + 0.15, 730, 960], [fin, 720, 945]]);
  const pz = (i: number): P2 => (i === 2 && T > va ? [m[0] - 26, m[1] + 8] : [280 + i * 260, 1262]);
  return (
    <>
      <g transform={c(0.6)}>
        <Sky a="#2d1457" b="#7a3a9a" c="#4b2280" /><Rayos x={540} y={760} r={1500} T={T} c="#c58bff" o={0.16} />
        {[90, 990].map((x) => <g key={x}><rect x={x - 70} y={200} width={140} height={1000} fill="#8a5ac0" {...O} /><path d={`M${x + 20} 200H${x + 70}V1200H${x + 20}Z`} fill="#5e3592" /></g>)}
        <g transform="translate(540 330)"><rect x={-215} y={-100} width={430} height={180} rx={20} fill={C.oro} {...O} /><Txt x={0} y={-2} s={150} f={C.rojoO} o={0}>AFJP</Txt></g><Rad x={540} y={330} r={620} c={C.oro} o={0.3} />
      </g>
      <g transform={c(1)}>
        <g><Persona look="don" busto x={540} y={1500} s={1.36} T={T} tilt={kf(T, [[t0, -5], [va, 7], [com, -4]])}
          hL={kf2(T, [[t0, -190, -190], [uno - 0.1, -190, -215], [uno + 0.05, -186, -300], [tres + 0.2, -190, -190]])}
          cara={{ boca: T > va ? "dientes" : "sonrisa", px: T < va ? kf(T, [[t0, -0.8], [tres, 0.8]]) : 0, py: T < com ? 0.9 : 0, ceja: T > com ? 1 : 0.4, ojo: T > com ? 0.72 : 1 }}
          hR={[(m[0] - 540) / 1.36, (m[1] - 1500) / 1.36]} mR={T > va ? "puno" : "abierta"} /></g>
        <path d="M-200 1330H1280V2100H-200Z" fill="#7b3f2a" {...O} /><path d="M-200 1330H1280V1390H-200Z" fill="#a35b3b" {...O} /><path d="M-200 1470H1280" stroke="#5c2c1d" strokeWidth={12} />
        {[0, 1, 2].map((i) => { const p = pz(i), a = [uno, uno + 0.28, tres][i], s = T < t0 + 0.12 + i * 0.12 ? 0 : 1 + 0.18 * Math.sin(clamp((T - a) / 0.25) * Math.PI); return <g key={i}><g opacity={i === 2 && T > va ? 0 : 1}><ellipse cx={p[0]} cy={1352} rx={86} ry={14} fill="#000" opacity={0.3} /></g><g transform={`translate(${p[0]} ${p[1] - (1 - pop(T, t0 + 0.06 + i * 0.12, 0.3)) * 260}) scale(${s})`}><Moneda x={0} y={0} r={i === 2 && T > va ? 80 : 92} giro={i === 2 && T > va ? roba * 2 : 0} /></g></g>; })}
        {T > com - 0.05 ? <g transform={`translate(540 345) rotate(${-5 + osc(T, 5, 1)}) scale(${pop(T, com - 0.05)})`}><path d="M-400 -96H400L440 0L400 96H-400L-440 0Z" fill={C.rojo} {...O} strokeWidth={13} /><Txt x={0} y={10} s={146} o={0.14}>COMISIÓN</Txt></g> : null}
        {T > com ? range(6).map((i) => { const q = clamp((T - com) * 1.6 - i * 0.06), p = arco([540, 400], [120 + i * 170, 1240], q, 330); return q > 0 && q < 1 ? <Txt key={i} x={p[0]} y={p[1]} s={90} f={C.oro} r={T * 200 + i * 60}>$</Txt> : null; }) : null}
      </g>
      <Haz d="M400 -50H700L1080 1500H0Z" c="#ffe1a0" o={0.35} />
      <Motas T={T} c={C.oro} o={0.5} />
    </>
  );
};

// ============ 5. LA CRISIS ============
export const Crisis: S = ({ T }) => {
  const t0 = ini("crisis"), cr = w("crisis", "crisis"), hu = w("crisis", "hundió"), fin = ini("congreso");
  const pts: P2[] = [[-120, 520], [120, 430], [250, 560], [420, 470], [560, 800], [700, 720], [820, 1180], [900, 1490]];
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = lens.reduce((a, b) => a + b, 0);
  const at = (k: number): { p: P2; a: number } => { let d = clamp(k) * tot; for (let i = 0; i < lens.length; i++) { if (d <= lens[i] || i === lens.length - 1) { const f = d / lens[i], A = pts[i], B = pts[i + 1]; return { p: [lerp(A[0], B[0], f), lerp(A[1], B[1], f)], a: (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI }; } d -= lens[i]; } return { p: pts[0], a: 0 }; };
  const k = kf(T, [[t0 - 0.1, 0.08], [cr, 0.4], [hu, 0.62], [hu + 0.55, 0.985], [fin, 1]], (x) => x * x * (3 - 2 * x)), h = at(k), j = at(k - 0.03), rayo = [t0 + 0.12, cr + 0.1, hu + 0.05].some((a) => T > a && T < a + 0.12);
  const [sx, sy] = shake(T, hu + 0.45, 0.5, 30), c = cam(kf(T, [[t0, 430], [hu, 540], [fin, 575]]) + sx, kf(T, [[t0, 800], [hu, 900], [fin, 1010]]) + sy, kf(T, [[t0, 1.16], [cr, 1.0], [fin, 1.16]]), kf(T, [[t0, -3], [fin, 3]]));
  const n = pts.map((p, i) => { let ac = 0; for (let q = 0; q < i; q++) ac += lens[q]; return ac / tot <= k ? p : null; }).filter(Boolean) as P2[];
  const linea = "M" + [...n, h.p].map((p) => p.join(" ")).join("L");
  return (
    <>
      <g transform={c(0.3)}><Sky a={rayo ? "#8c93c9" : "#141226"} b="#7a2036" c="#3a1836" />{range(9).map((i) => <Nube key={i} x={((i * 260 + T * 90) % 1900) - 350} y={150 + rnd(i) * 260} s={1.5 + rnd(i + 2)} c={rayo ? "#6a6a9a" : "#2b2440"} />)}
        {rayo ? <path d="M760 200L640 560L740 560L600 960L860 480L750 490L850 200Z" fill="#fff8d0" {...O6} /> : null}</g>
      <g transform={c(0.55)}><Ciudad T={T} c1="#241a38" c2="#2e2144" luz="#ff8a5a" y={1330} sem={21} n={14} /></g>
      <g transform={c(0.8)}>{range(9).map((i) => <path key={i} d={`M-400 ${200 + i * 170}H1500M${-300 + i * 200} 0V1800`} stroke="#ff7a7a" strokeWidth={4} opacity={0.13} />)}</g>
      <g transform={c(1)}>
        <path d={linea + `V2400H-200Z`} fill={C.rojo} opacity={0.16} />
        <path d={linea} fill="none" stroke={C.ink} strokeWidth={70} strokeLinejoin="round" strokeLinecap="round" /><path d={linea} fill="none" stroke={C.rojo} strokeWidth={46} strokeLinejoin="round" strokeLinecap="round" /><path d={linea} fill="none" stroke="#ff9a8a" strokeWidth={10} strokeLinejoin="round" transform="translate(-6 -12)" />
        <g transform={`translate(${h.p[0]} ${h.p[1]}) rotate(${h.a})`}><path d="M-40 -88L110 0L-40 88Z" fill={C.rojo} {...O} strokeWidth={12} /></g>
        <Persona look="raul" x={285} y={1500} s={0.9} T={T} hL={[-150, -640 + osc(T, 5, 8)]} hR={[150, -640 + osc(T, 5, 8, 0.5)]} bL={1} bR={-1} mL="abierta" cara={{ boca: "grito", ojo: 1.25, px: clamp((j.p[0] - 260) / 500, -1, 1), py: clamp((j.p[1] - 1000) / 400, -1, 1), ceja: -1 }} tilt={osc(T, 4, 3)} />
        <Frasco x={j.p[0] - 20} y={j.p[1] - 34} s={0.82} rot={clamp(h.a, -30, 50)} lleno={kf(T, [[t0, 0.85], [hu, 0.7], [hu + 0.7, 0.38]])} T={T} brillo={0.5} label={<Etiqueta t="RAÚL" s={56} />} />
        {range(14).map((i) => { const a = cr + 0.1 + i * 0.075, q = (T - a) / 0.7; if (q <= 0 || q >= 1) return null; const s = at(kf(a, [[t0, 0.1], [cr, 0.4], [hu, 0.62], [hu + 0.55, 0.985]])).p, p = arco([s[0], s[1] - 230], [s[0] - 260 + rnd(i) * 420, s[1] + 700], q, 260); return <Moneda key={i} x={p[0]} y={p[1]} r={30} giro={T * 4 + i} />; })}
        <rect x={-600} y={1500} width={2400} height={900} fill="#1c1126" /><path d="M-600 1500H1800" {...O} />
        <Txt x={760} y={420} s={150} f={C.rojo} sc={pop(T, cr - 0.05)} r={5}>CRISIS</Txt>
      </g>
      {range(46).map((i) => { const y = ((rnd(i) * 2100 + T * 2300) % 2100) - 100, x = rnd(i + 70) * 1300 - 60 - y * 0.08; return <path key={i} d={`M${x} ${y}l-9 78`} stroke="#c9d4ff" strokeWidth={4} opacity={0.35} />; })}
      {rayo ? <rect width={1080} height={1920} fill="#fff" opacity={0.28} /> : null}
    </>
  );
};

// ============ 6. EL CONGRESO ============
export const Congreso: S = ({ T }) => {
  const t0 = ini("congreso"), con = w("congreso", "Congreso"), vo = w("congreso", "votó"), af = w("congreso", "AFJP"), te = w("congreso", "terminan"), fin = ini("traspaso"), hit = te + 0.05;
  const [sx, sy] = shake(T, hit, 0.45, 26), c = cam(540 + sx, kf(T, [[t0, 720], [con, 800], [vo, 1080], [af - 0.1, 1080], [af + 0.3, 780], [fin, 800]]) + sy, kf(T, [[t0, 1.3], [con + 0.2, 1.05], [vo, 1.12], [af - 0.1, 1.05], [te, 1.22], [fin, 1.28]]));
  const caras = ["#e6a271", "#c98253", "#f3c79f", "#a3623a"], ropas = ["#34508f", "#7a2f4f", "#3d6e5c", "#5a4a7a", "#8a5a2a", "#2f3a4a"], cae = seg(T, hit, hit + 0.5, inn), maz = kf(T, [[af, -50], [te - 0.12, -78], [hit, 0], [hit + 0.1, -12], [hit + 0.2, 0]], inn);
  return (
    <>
      <g transform={c(0.5)}>
        <Sky a="#4a1f28" b="#7a3a2a" c="#6b2c30" />
        {range(7).map((i) => <g key={i}><rect x={-160 + i * 215} y={260} width={76} height={900} fill="#d9b98a" {...O6} /><path d={`M${-122 + i * 215} 260h38v900h-38z`} fill="#a98655" /></g>)}
        <path d="M-300 260H1400V150H-300Z" fill="#e6c894" {...O} /><path d="M-200 160Q540 -520 1280 160Z" fill="#8c3b3c" {...O} /><Rad x={540} y={100} r={900} c="#ffd88a" o={0.6} />
      </g>
      <Haz d="M420 -60H660L1100 1500H-20Z" c="#ffe6b0" o={0.5} />
      <g transform={c(0.85)}>
        <Estado x={540} y={1130} s={0.66} T={T} cara={{ boca: T > te ? "dientes" : "habla", py: 0.5, ceja: 0.4 }} hL={[-300, -360 + osc(T, 0.8, 14)]} hR={T < af - 0.2 ? [330, -330] : [330, -470 + maz * -2.4]} mR="puno" bR={-1}
          enMano={T > af - 0.2 ? <g transform={`translate(355 ${-470 + maz * -2.4}) rotate(${maz - 10})`}><rect x={-8} y={-15} width={210} height={30} rx={8} fill="#8a5239" {...O} /><rect x={170} y={-88} width={104} height={176} rx={16} fill="#a86a44" {...O} /></g> : null} />
        <path d="M200 1010H900L940 1240H160Z" fill="#7b4228" {...O} /><path d="M180 990H920V1036H180Z" fill="#a35f3d" {...O} />
        {T > hit ? <Poof x={800} y={985} k={(T - hit) / 0.4} s={0.9} c="#ffe6b0" /> : null}
      </g>
      {/* cartel AFJP que cae */}
      {T > af - 0.15 ? <g transform={c(1)}><g transform={`translate(540 ${lerp(-300, 330, pop(T, af - 0.15, 0.4)) + cae * 1500}) rotate(${osc(T, 0.8, 2) + cae * 38})`}>
        {T < hit ? <path d="M-220 -100V-900M220 -100V-900" stroke={C.ink} strokeWidth={14} /> : null}<rect x={-300} y={-110} width={600} height={220} rx={26} fill={C.oro} {...O} strokeWidth={13} /><Txt x={0} y={12} s={196} f={C.rojoO} o={0}>AFJP</Txt>
        {T > hit ? <path d="M-60 -110L-10 -30L-70 20L10 110" fill="none" {...O} strokeWidth={14} /> : null}{T > te - 0.35 ? <path d={`M-330 ${-130}L${lerp(-330, 330, seg(T, te - 0.35, te - 0.1))} ${lerp(-130, 130, seg(T, te - 0.35, te - 0.1))}`} stroke={C.rojo} strokeWidth={40} strokeLinecap="round" /> : null}</g></g> : null}
      {/* bancas */}
      {[0, 1, 2].map((f) => (
        <g key={f} transform={c(0.95 + f * 0.16)}>
          {range(5 + (f % 2)).map((i) => {
            const n = 5 + (f % 2), x = 540 + (i - (n - 1) / 2) * 236, y = 1330 + f * 210 - Math.abs(i - (n - 1) / 2) * 16, id = f * 7 + i, si = rnd(id + 3) > 0.26, u = si ? pop(T, vo - 0.05 + rnd(id) * 0.28, 0.35) : 0, sk = caras[id % 4], rp = ropas[(id * 5) % 6];
            return (
              <g key={i} transform={`translate(${x} ${y + osc(T, 0.7, 5, rnd(id))})`}>
                {u > 0 ? <g><path d={`M64 0L${80} ${-190 * u}`} stroke={C.ink} strokeWidth={56} strokeLinecap="round" /><path d={`M64 0L${80} ${-190 * u}`} stroke={rp} strokeWidth={38} strokeLinecap="round" /><circle cx={80} cy={-205 * u} r={30} fill={sk} {...O} /></g> : null}
                <path d="M-88 130Q-96 -6 0 -10T88 130Z" fill={rp} {...O} /><circle cx={0} cy={-62} r={62} fill={sk} {...O} />
                <path d={id % 3 === 0 ? "M-64 -56Q-76 -140 0 -136T64 -56Q60 0 40 -6Q0 10 -40 -6Q-60 0 -64 -56Z" : id % 3 === 1 ? "M-62 -62Q-66 -132 0 -130T62 -62Q0 -30 -62 -62Z" : "M-64 -40Q-70 -80 -50 -90Q-50 -40 0 -36T50 -90Q70 -80 64 -40Q0 10 -64 -40Z"} fill={["#2b1d1a", "#6b4a2a", "#d9d2c8", "#1d1420"][(id * 3) % 4]} {...O6} />
              </g>
            );
          })}
          <path d={`M-500 ${1450 + f * 210}Q540 ${1360 + f * 210} 1580 ${1450 + f * 210}V${2100 + f * 210}H-500Z`} fill={["#8f4a2f", "#7d3f28", "#6b3421"][f]} {...O} /><path d={`M-500 ${1450 + f * 210}Q540 ${1360 + f * 210} 1580 ${1450 + f * 210}V${1490 + f * 210}Q540 ${1400 + f * 210} -500 ${1490 + f * 210}Z`} fill="#b56a45" {...O6} />
        </g>
      ))}
      {T > vo && T < af - 0.05 ? <g transform={`translate(540 340) scale(${pop(T, vo)}) rotate(-3)`}><rect x={-260} y={-125} width={520} height={250} rx={30} fill="#10251d" {...O} strokeWidth={13} /><Txt x={0} y={12} s={200} f="#5dff9c" o={0}>SÍ ✓</Txt><Rad x={0} y={0} r={420} ry={260} c="#5dff9c" o={0.35} /></g> : null}
    </>
  );
};

// ============ 7. EL TRASPASO ============
export const Traspaso: S = ({ T }) => {
  const t0 = ini("traspaso"), de = w("traspaso", "desapareció"), mas = w("traspaso", "más"), mil = w("traspaso", "23 mil"), pas = w("traspaso", "pasaron"), fin = ini("promesa");
  const c = cam(kf(T, [[t0, 300], [de + 0.1, 320], [mas, 540]]), kf(T, [[t0, 1330], [de + 0.1, 1310], [mas, 960], [fin, 900]]), kf(T, [[t0, 1.75], [de + 0.1, 1.85], [mas + 0.05, 1.0], [fin, 1.08]]));
  const cant = Math.round(23000 * seg(T, mas, w("traspaso", "dólares") + 0.1, out)), gente = [[120, 1620, 0.66], [960, 1620, 0.66], [330, 1700, 0.76], [760, 1700, 0.76]] as const;
  const Boca2: P2 = [540, 868];
  return (
    <>
      <g transform={c(0.35)}><Sky a="#0f2a55" b="#2f86b8" c="#1c5488" /><Rayos x={540} y={760} r={1700} T={T * 1.6} c="#9fe0ff" o={0.2} /><Rad x={540} y={760} r={900} c="#bfeaff" o={0.5} /></g>
      <g transform={c(0.6)}><Ciudad T={T} c1="#153c6b" c2="#1a4679" luz="#ffe08a" y={1240} sem={33} n={14} /></g>
      <g transform={c(1)}>
        <rect x={-700} y={1330} width={2500} height={1200} fill="#1d5a72" /><path d="M-700 1330Q540 1270 1780 1330" fill="#1d5a72" {...O} />
        <Estado x={540} y={1400} s={0.88} T={T} puerta={1} cara={{ boca: T > pas ? "dientes" : "o", ojo: 1.15, py: 0.7, px: osc(T, 0.7, 0.6), ceja: -0.3 }} hL={[-400 + osc(T, 1.1, 18), -420 + osc(T, 1.6, 26)]} hR={[400 + osc(T, 1.1, 18, 0.5), -420 + osc(T, 1.6, 26, 0.5)]} tilt={osc(T, 0.9, 1)} />
        {T > mas - 0.2 ? gente.map(([x, y, s], g) => range(10).map((i) => { const q = ((T - mas + 0.2) * 0.95 - i * 0.1) , f = q - Math.floor(q); if (q < 0) return null; const p = arco([x, y - 560 * s], [Boca2[0], Boca2[1] + 365], inn(f) * 0.6 + f * 0.4, 60 + (g % 2) * 40); return <Moneda key={g + "_" + i} x={p[0]} y={p[1]} r={32 * (1 - f * 0.45)} giro={T * 3 + i} />; })) : null}
        {gente.map(([x, y, s], i) => i === 2 ? null : <g key={i} opacity={seg(T, de + 0.1, mas)}><Persona look={(["mama", "nene", "raul", "raulNoche"] as const)[i]} x={x} y={y + 40} s={s * (i === 1 ? 1.05 : 1)} T={T + i} hL={[-150, -560 + osc(T, 2, 20, i / 4)]} hR={[150, -560 + osc(T, 2, 20, i / 4 + 0.4)]} cara={{ boca: "o", ojo: 1.15, py: -0.9, px: i % 2 ? -0.5 : 0.5, ceja: -0.7 }} /></g>)}
        <Persona look="raul" x={330} y={1740} s={0.76} T={T} hL={kf2(T, [[t0, -95, -330], [de, -95, -330], [de + 0.3, -190, -470]])} hR={kf2(T, [[t0, 95, -330], [de, 95, -330], [de + 0.3, 200, -500]])} cara={{ boca: T > de ? "grito" : "triste", ojo: 1.2, px: T > mas ? 0.6 : 0, py: T > mas ? -0.9 : 0.9, ceja: -0.9 }} />
        {T < de ? <Frasco x={330} y={1536} s={0.72} T={T} lleno={0.38} rot={osc(T, 9, 3)} label={<Etiqueta t="RAÚL" s={56} />} /> : null}
        <Poof x={330} y={1440} k={(T - de) / 0.5} s={1.1} c="#dff4ff" />
      </g>
      {T > mas - 0.05 ? <g transform={`translate(540 285) scale(${pop(T, mas - 0.05) * (1 + 0.12 * Math.sin(clamp((T - mil - 1.0) / 0.3) * Math.PI))})`}><rect x={-450} y={-125} width={900} height={250} rx={34} fill="#0c1c38" {...O} strokeWidth={14} /><rect x={-428} y={-103} width={856} height={206} rx={22} fill="none" stroke={C.oro} strokeWidth={7} /><Txt x={0} y={-34} s={128} f={C.oro} o={0}>{"US$ " + String(cant).replace(/\B(?=(\d{3})+$)/g, ".")}</Txt><Txt x={0} y={62} s={62} o={0}>MILLONES</Txt></g> : null}
      <Motas T={T} c={C.oro} o={0.6} v={-90} />
    </>
  );
};

// ============ 8. LA PROMESA ============
export const Promesa: S = ({ T }) => {
  const t0 = ini("promesa"), no = w("promesa", "No."), le = w("promesa", "garantizaron"), ig = w("promesa", "igual"), pero = w("promesa", "Pero"), pl = w("promesa", "plata"), su = w("promesa", "suya"), fin = ini("usos");
  const c = cam(kf(T, [[t0, 330], [no, 360], [le, 540], [pero, 540], [pl, 850], [fin, 860]]), kf(T, [[t0, 900], [le, 960], [pero, 960], [pl, 1230], [fin, 1250]]), kf(T, [[t0, 1.4], [no, 1.5], [le, 1.0], [pero, 1.02], [pl + 0.1, 1.5], [fin, 1.62]]));
  const ent = seg(T, le - 0.1, ig), px = kf2(T, [[le - 0.1, 620, 900], [ig, 520, 800], [fin, 510, 820]]), rip = seg(T, pl + 0.1, pl + 0.5, inn), nueva = pop(T, w("promesa", "no", 0) , 0.35);
  return (
    <>
      <g transform={c(0.4)}><Sky a="#134a5e" b="#e9b872" c="#3f9a9a" /><Rad x={540} y={700} r={1000} c="#ffeec2" o={0.55} /></g>
      <g transform={c(0.62)}>{range(6).map((i) => <g key={i}><rect x={-100 + i * 250} y={330} width={96} height={1000} fill="#e9dcc4" {...O6} /><path d={`M${-44 + i * 250} 330h40v1000h-40z`} fill="#bba888" /></g>)}<path d="M-400 330H1500V220H-400Z" fill="#f3e8d3" {...O} /></g>
      <g transform={c(1)}>
        <path d="M-700 1390H1900V2500H-700Z" fill="#a9845c" {...O} /><path d="M-700 1440H1900" stroke="#8a6844" strokeWidth={14} />
        <Estado x={770} y={1390} s={0.86} T={T} cara={{ boca: T > pero ? "dientes" : "sonrisa", px: T > pero ? 0.6 : -0.8, py: 0.4, ceja: T > pero ? 0.8 : -0.2 }} hL={T < le - 0.1 ? [-330, -260] : [(px[0] + 80 - 770) / 0.86, (px[1] - 1390) / 0.86]} hR={[250, -150]} bR={-1} />
        <Persona look="raul" x={225} y={1420} s={0.95} T={T} tilt={T < no ? -9 : 3} hL={T < no ? [-60, -500] : [-150, -240]} bL={T < no ? -1 : 1} hR={ent > 0.8 ? [150, -470] : [150, -230]}
          cara={{ boca: T < no ? "triste" : T < pero ? "sonrisa" : T > pl ? "triste" : "plana", px: 0.8, py: T < no ? -0.7 : 0, ceja: T < no || T > pero ? -0.8 : -0.1, ojo: T > pero ? 1.15 : 1 }} />
        {T < no ? range(3).map((i) => <Txt key={i} x={[150, 420, 290][i]} y={[560, 540, 420][i] + osc(T, 0.7, 14, i / 3)} s={[130, 150, 190][i]} f={C.oro} r={[-16, 14, 0][i]} sc={pop(T, t0 + 0.12 + i * 0.16)}>?</Txt>) : null}
        {T >= no && T < le + 0.1 ? <Txt x={330} y={480} s={250} f={C.verde} r={-6} sc={pop(T, no)}>NO</Txt> : null}
        {T > le - 0.1 ? <Papel x={px[0]} y={px[1]} w={330} h={390} r={kf(T, [[le, 16], [ig, -5]])} s={pop(T, le - 0.1)}><Txt x={0} y={-118} s={48} f={C.ink} o={0}>JUBILACIÓN</Txt><Txt x={0} y={-68} s={48} f={C.ink} o={0}>ESTATAL</Txt><path d="M-120 -30H120" stroke="#c8b28c" strokeWidth={8} /><g transform={`scale(${0.9 + 0.1 * pop(T, ig)})`}><Txt x={0} y={26} s={60} f={C.verde} o={0} sc={pop(T, ig)}>IGUAL O</Txt><Txt x={0} y={82} s={60} f={C.verde} o={0} sc={pop(T, w("promesa", "mejor"))}>MEJOR ✓</Txt></g><path d="M-110 142q20 -30 40 0t40 0t40 -6h60" stroke={C.celO} strokeWidth={8} fill="none" /></Papel> : null}
        {/* frasco retenido */}
        <Frasco x={900} y={1420} s={1.12} T={T} lleno={0.86} brillo={0.6} label={<>
          {rip < 1 ? <g transform={`translate(0 ${rip * 260}) rotate(${rip * 70})`} opacity={1 - rip * 0.3}><Etiqueta t="RAÚL" s={56} /></g> : null}
          {nueva > 0 ? <g transform={`translate(0 -115) rotate(-3) scale(${nueva})`}><rect x={-98} y={-56} width={196} height={112} rx={10} fill={C.cel} {...O6} /><Txt x={0} y={-20} s={42} f={C.ink} o={0}>FONDO</Txt><Txt x={0} y={24} s={42} f={C.ink} o={0}>ESTATAL</Txt></g> : null}</>} />
        <Brazo S={[1040, 920]} H={[1020, 1085]} bend={-1} a={130} b={120} g={54} c={C.cel} cs={C.celO} piel="#fff" puno="#fff" mano="abierta" esc={1.25} rot={158} />
        {T > su - 0.05 ? <Txt x={855} y={1010} s={68} f={C.rojo} r={-6} sc={pop(T, su - 0.05)}>¡NO ES TUYA!</Txt> : null}
      </g>
      <Haz d="M300 -60H560L1080 1500H200Z" c="#fff0c8" o={0.4} />
      <Motas T={T} c="#fff4d0" o={0.4} />
    </>
  );
};

// ============ 9. EN QUÉ SE USÓ: viaje por la cañería ============
export const Usos: S = ({ T }) => {
  const t0 = ini("usos"), te = w("usos", "Tesoro"), ga = w("usos", "gastos"), ru = w("usos", "rutas"), nu = w("usos", "nuclear"), gn = w("usos", "ganancias"), as = w("usos", "Asignación"), fin = ini("giro");
  const Y = kf(T, [[t0, 900], [t0 + 0.55, 960], [te, 2500], [ga + 0.25, 2560], [ru - 0.05, 4100], [nu + 0.25, 4120], [gn + 0.25, 5700], [fin, 5790]]);
  const c = cam(540 + osc(T, 0.2, 14), Y, kf(T, [[t0, 1.15], [te, 1.0], [ga, 1.08], [ru, 1.0], [nu, 1.08], [gn + 0.2, 1.0], [fin, 1.1]]), osc(T, 0.13, 0.8)), v = (y: number, h = 1500) => Math.abs(Y - y) < h;
  const cano = "M540 1300V1780Q540 1880 440 1880H190Q90 1880 90 1980V3280Q90 3400 210 3400H870Q990 3400 990 3520V4860Q990 4980 870 4980H660Q540 4980 540 5080V5210";
  // recorrido de monedas (polilínea aproximada)
  const R: P2[] = [[540, 1300], [540, 1880], [90, 1880], [90, 3400], [990, 3400], [990, 4980], [540, 4980], [540, 5230]];
  const L = R.slice(1).map((p, i) => Math.hypot(p[0] - R[i][0], p[1] - R[i][1])), tot = L.reduce((a, b) => a + b, 0);
  const at = (d: number): P2 => { for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [lerp(R[i][0], R[i + 1][0], d / L[i]), lerp(R[i][1], R[i + 1][1], d / L[i])]; d -= L[i]; } return R[R.length - 1]; };
  const Cartel = (x: number, y: number, t: string, a: number, f: string, ww: number) => <g transform={`translate(${x} ${y}) rotate(-2) scale(${pop(T, a)})`}><rect x={-ww / 2} y={-66} width={ww} height={132} rx={24} fill={f} {...O} strokeWidth={12} /><Txt x={0} y={8} s={92} o={0.14}>{t}</Txt></g>;
  return (
    <>
      <Sky a="#1a1f4e" b="#2c1a4a" c="#26306b" />
      <g transform={`translate(0 ${-(Y * 0.35) % 400})`}>{range(8).map((f) => range(5).map((k) => <rect key={f + "_" + k} x={-80 + k * 260 + (f % 2) * 120} y={-200 + f * 200 + (Y > 0 ? 200 : 0)} width={220} height={160} rx={18} fill="#fff" opacity={0.035} />))}{range(8).map((f) => <rect key={f} x={0} y={1400 + f * 200} width={1080} height={160} fill="#fff" opacity={0.02} />)}</g>
      <Rad x={540} y={900} r={1000} c="#6f7dff" o={0.28} />
      <g transform={c(1)}>
        <path d={cano} fill="none" stroke={C.ink} strokeWidth={138} /><path d={cano} fill="none" stroke="#6db7d9" strokeWidth={118} /><path d={cano} fill="none" stroke="#11314f" strokeWidth={84} /><path d={cano} fill="none" stroke="#fff" strokeWidth={9} opacity={0.45} transform="translate(-34 -34)" />
        {range(72).map((i) => { const d = (i * (tot / 72) + T * 1150) % tot, p = at(d); return v(p[1], 1250) ? <Moneda key={i} x={p[0] + osc(i, 0.37, 13)} y={p[1] + osc(i, 0.53, 13)} r={27} giro={T * 2 + i * 0.3} /> : null; })}
        {[1560, 2300, 3060, 3900, 4600].map((y, i) => <rect key={y} x={[540, 90, 90, 990, 990][i] - 84} y={y} width={168} height={52} rx={12} fill="#e08a12" {...O} />)}
        {v(900) ? <g><Rad x={540} y={1060} r={700} c={C.oro} o={0.4} /><Frasco x={540} y={1310} s={2.25} T={T} lleno={0.84} brillo={0} label={<g transform="translate(0 -125) rotate(-3)"><rect x={-98} y={-56} width={196} height={112} rx={10} fill={C.cel} {...O6} /><Txt x={0} y={-20} s={42} f={C.ink} o={0}>FONDO</Txt><Txt x={0} y={24} s={42} f={C.ink} o={0}>ESTATAL</Txt></g>} /></g> : null}
        {/* TESORO */}
        {v(2500) ? <g>
          <path d="M170 2930H1300V3010H170Z" fill="#8a5239" {...O} /><Rad x={600} y={2480} r={620} c={C.cel} o={0.3} />
          <Estado x={630} y={2940} s={0.74} T={T} cara={{ boca: T > ga ? "dientes" : "sonrisa", px: -0.5, py: 0.3, ceja: 0.2 }} hL={[-390, -300 + osc(T, 2.4, 60)]} hR={[390, -340 + osc(T, 2.4, 60, 0.5)]} />
          {range(12).map((i) => { const q = ((T - te) * 0.9 + i / 12) % 1, l = i % 2 ? 1 : -1; if (T < te - 0.3) return null; const p = arco([630 + l * 290, 2700], [630 + l * (300 + rnd(i) * 200), 3000], q < 0 ? 0 : q, 460 + rnd(i + 3) * 260); return <g key={i} transform={`translate(${p[0]} ${p[1]}) rotate(${T * 160 + i * 40})`}><rect x={-52} y={-28} width={104} height={56} rx={6} fill="#7fd89a" {...O6} /><circle r={15} fill="#dff7e4" stroke={C.ink} strokeWidth={4} /></g>; })}
          {Cartel(560, 2070, "TESORO", te - 0.1, C.celO, 520)}{T > ga - 0.1 ? Cartel(690, 2800, "GASTOS", ga - 0.05, C.rojo, 480) : null}
        </g> : null}
        {/* RUTAS + CENTRAL */}
        {v(4100) ? <g>
          <Rad x={400} y={4000} r={800} c="#ffcf7a" o={0.3} />
          <clipPath id="dio"><rect x={40} y={3700} width={836} height={760} rx={44} /></clipPath>
          <g clipPath="url(#dio)"><rect x={0} y={3690} width={900} height={780} fill="#ffb56b" /><rect x={0} y={3690} width={900} height={330} fill="#ff8f6b" opacity={0.6} /><circle cx={690} cy={3960} r={95} fill="#fff0b8" /><Rad x={690} y={3960} r={360} c="#fff0b8" o={0.8} /><path d="M-60 4260L150 3960L300 4130L470 3920L700 4170L830 4060L1000 4260Z" fill="#9a4f7a" /><path d="M470 3920L700 4170L600 4180Z" fill="#7b3a68" /><g transform="translate(0 -130)">
          <path d="M-300 4330Q200 4170 900 4300V4520H-300Z" fill="#3f8f5c" {...O} />
          <g transform={`translate(350 4290) scale(${0.92 * pop(T, w("usos", "central") - 0.1, 0.4)})`}><path d="M-250 0V-190H250V0Z" fill="#dfe6ee" {...O} /><path d="M-190 -190V-260Q-190 -430 -40 -430T110 -260V-190Z" fill="#f3f6fa" {...O} /><path d="M20 -420Q110 -390 110 -260V-190H50Q60 -340 20 -420Z" fill="#b8c5d6" /><path d="M150 -190V-520H215V-190Z" fill="#dfe6ee" {...O} /><path d="M150 -470H215V-420H150Z" fill={C.rojo} {...O6} />
            <g transform="translate(-40 -300)"><circle r={15} fill={C.oroO} />{[0, 60, 120].map((r) => <ellipse key={r} rx={78} ry={26} fill="none" stroke={C.oroO} strokeWidth={9} transform={`rotate(${r + T * 40})`} />)}</g>
            {range(3).map((i) => <rect key={i} x={-210 + i * 150} y={-130} width={70} height={60} rx={6} fill="#ffe08a" {...O6} />)}
            {range(4).map((i) => { const q = (T * 0.5 + i / 4) % 1; return <circle key={i} cx={182 + q * 90} cy={-540 - q * 200} r={24 + q * 46} fill="#fff" opacity={(1 - q) * 0.8} />; })}</g>
          <path d="M-300 4400H900V4560H-300Z" fill="#3a3f55" {...O} /><path d={`M${-300} 4480H900`} stroke="#ffe08a" strokeWidth={14} strokeDasharray="80 60" strokeDashoffset={-T * 300} />
          {[0, 1].map((i) => { const x = ((T * (420 + i * 90) + i * 560) % 1350) - 330; return <g key={i} transform={`translate(${x} ${4440 + i * 90}) `}><path d="M-100 0V-46Q-96 -62 -70 -62L-40 -104H36L70 -62Q104 -60 104 -36V0Z" fill={i ? C.rojo : C.oro} {...O} /><path d="M-34 -62L-18 -90H26L46 -62Z" fill="#bfe9ff" {...O6} />{[-54, 58].map((q) => <circle key={q} cx={q} cy={2} r={24} fill="#2a2338" {...O6} />)}</g>; })}
          </g></g><rect x={40} y={3700} width={836} height={760} rx={44} fill="none" {...O} strokeWidth={16} />
          {T < nu - 0.1 ? Cartel(450, 3690, "RUTAS", ru - 0.08, "#d9822b", 430) : Cartel(458, 3690, "CENTRAL NUCLEAR", nu - 0.1, "#2f8a57", 800)}
        </g> : null}
        {/* AUH */}
        {v(5750) ? <g>
          <path d="M-300 6190H1400V7200H-300Z" fill="#b5566e" {...O} /><Rad x={540} y={5800} r={760} c="#ffb0c0" o={0.45} />
          <path d="M440 5170H640L670 5260H410Z" fill="#e08a12" {...O} />
          {range(16).map((i) => { const q = (T * 0.95 + i / 16) % 1; return <Moneda key={i} x={540 + (rnd(i) - 0.5) * 420 * q} y={5260 + inn(q) * 860 * (0.7 + rnd(i) * 0.3) + q * 60} r={24} giro={T * 3 + i} sig="%" />; })}
          <Persona look="mama" x={360} y={6200} s={0.98} T={T} hL={[-170, -560 + osc(T, 1.5, 20)]} hR={[180, -330]} cara={{ boca: "sonrisa", py: -0.4, px: 0.4 }} />
          <Persona look="nene" x={720} y={6200 - Math.abs(osc(T, 1.3, 46))} s={0.72} T={T} hL={[-170, -600]} hR={[170, -600 + osc(T, 2.6, 30)]} cara={{ boca: "sonrisa", py: -0.7, ojo: 1.1 }} />
          {T > as - 0.15 ? <g transform={`translate(540 5340) rotate(-2) scale(${pop(T, as - 0.1)})`}><rect x={-440} y={-110} width={880} height={220} rx={28} fill="#d23f66" {...O} strokeWidth={13} /><Txt x={0} y={-40} s={92} o={0.14}>ASIGNACIÓN</Txt><Txt x={0} y={50} s={92} o={0.14}>POR HIJO</Txt></g> : null}
        </g> : null}
      </g>
    </>
  );
};

// ============ 10. EL GIRO ============
export const Giro: S = ({ T }) => {
  const t0 = ini("giro"), abre = w("giro", "Más") - 0.1, mit = w("giro", "mitad"), pre = w("giro", "prestada"), hoy = w("giro", "Hoy"), och = w("giro", "ocho"), fin = ini("espejo");
  const c = cam(540, kf(T, [[t0, 900], [abre, 930], [abre + 0.6, 960], [fin, 965]]), kf(T, [[t0, 1.3], [abre, 1.2], [abre + 0.6, 1.0], [hoy, 1.06], [och, 1.0], [fin, 1.1]]));
  const p = seg(T, abre, abre + 0.55), es = T > hoy, n = es ? kf(T, [[hoy, 6], [och, 6], [och + 0.35, 8]]) : kf(T, [[mit - 0.2, 0], [pre, 6]], (x) => x);
  return (
    <>
      <g transform={c(0.6)}><Sky a="#2a2f45" b="#4a3a3a" c="#3c4560" />{range(6).map((f) => range(5).map((k) => <g key={f + "_" + k}><rect x={-100 + k * 270} y={-60 + f * 270} width={250} height={250} rx={12} fill="#4a5470" {...O6} /><circle cx={25 + k * 270} cy={65 + f * 270} r={16} fill="#8a94b0" /></g>))}<rect x={-900} y={-900} width={3000} height={3800} fill="#10132a" opacity={0.42} /></g>
      <g transform={c(1)}>
        <Rad x={540} y={780} r={900} c={C.oro} o={0.25 + 0.3 * p} />
        <rect x={-500} y={1690} width={2100} height={900} fill="#2b2f45" /><path d="M-500 1690H1600" {...O} /><g transform="translate(0 -170)"><rect x={70} y={330} width={940} height={920} rx={56} fill="#8c97b5" {...O} strokeWidth={14} /><rect x={116} y={376} width={848} height={828} rx={34} fill="#1a1530" {...O} />
        {/* interior: 10 ladrillos de plata, los prestados son pagarés */}
        {range(10).map((i) => {
          const f = Math.floor(i / 5), x = 214 + (i % 5) * 163, y = 660 + f * 300, k = clamp(n - i), on = k > 0.5, sq = Math.abs(Math.cos(k * Math.PI));
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${Math.max(0.05, sq) * (on ? 1 + 0.14 * Math.sin(clamp(k) * 3.14) : 1)} 1)`}>
              {on ? <g transform={`rotate(${(rnd(i) - 0.5) * 7})`}><rect x={-72} y={-126} width={144} height={252} rx={10} fill={C.crema} {...O} /><rect x={-72} y={-126} width={144} height={62} rx={10} fill={C.rojo} {...O6} /><Txt x={0} y={-94} s={36} o={0}>DEUDA</Txt><Txt x={0} y={-22} s={38} f={C.ink} o={0}>TE</Txt><Txt x={0} y={18} s={38} f={C.ink} o={0}>DEBO</Txt><path d="M-46 58H46" stroke="#c8b28c" strokeWidth={6} /><Txt x={0} y={90} s={30} f={C.celO} o={0}>Estado</Txt></g>
                : <g>{range(8).map((q) => <g key={q}><ellipse cx={0} cy={108 - q * 28} rx={64} ry={21} fill={C.oroO} {...O6} /><ellipse cx={0} cy={101 - q * 28} rx={64} ry={20} fill={C.oro} {...O6} /></g>)}</g>}
            </g>
          );
        })}
        {T > abre + 0.4 ? <Txt x={540} y={452} s={82} f={es ? C.oro : "#fff"} o={0.16} sc={es ? pop(T, hoy) : pop(T, abre + 0.45)}>{es ? "HOY: 78% EN DEUDA" : "2008: 59% EN DEUDA"}</Txt> : null}
        {/* puerta */}
        <g transform={`translate(116 0) scale(${Math.max(0.0001, 1 - p)} 1) translate(-116 0)`}><rect x={116} y={376} width={848} height={828} rx={34} fill="#aab4cf" {...O} /><rect x={170} y={430} width={740} height={720} rx={26} fill="#98a3c2" {...O6} /><g transform={`translate(540 790) rotate(${seg(T, t0 + 0.2, abre, io) * 300})`}><circle r={170} fill="#c9d1e6" {...O} />{range(5).map((i) => <g key={i} transform={`rotate(${i * 72})`}><path d="M0 0V-220" stroke={C.ink} strokeWidth={48} strokeLinecap="round" /><path d="M0 0V-220" stroke={C.oro} strokeWidth={28} strokeLinecap="round" /></g>)}<circle r={64} fill={C.oroO} {...O} /></g></g></g>
        <Haz d="M116 206H964L1300 1700H-200Z" c="#ffd873" o={0.45 * p} />
        <Persona look="raul" x={540} y={1726} s={0.75} T={T} hL={T < abre ? [-170, -300] : [-185, -640 + osc(T, 4, 8)]} hR={T < abre ? [130, -520] : [185, -640 + osc(T, 4, 8, 0.5)]} bR={-1} tilt={osc(T, 0.6, 4)} cara={{ boca: T < abre ? "o" : "grito", ojo: 1.3, px: T < abre ? 0 : osc(T, 0.5, 0.7), py: -0.9, ceja: -0.8 }} />
      </g>
      <Motas T={T} c="#ffe6a0" o={0.5} />
    </>
  );
};

// ============ 11. EL ESPEJO ============
export const Espejo: S = ({ T }) => {
  const t0 = ini("espejo"), deb = w("espejo", "debe"), al = w("espejo", "al"), pr = w("espejo", "propio"), fin = ini("cta");
  const c = cam(kf(T, [[t0, 300], [deb, 320], [al, 540], [fin, 540]]), kf(T, [[t0, 1060], [al, 950], [fin, 930]]), kf(T, [[t0, 1.5], [deb, 1.55], [al, 0.98], [pr, 1.0], [fin, 1.1]])), kk = kf(T, [[al - 0.05, 0], [pr + 0.2, 1]]);
  const x = lerp(400, 680, kk), cruz = T > pr + 0.2;
  const media = (d: number) => <Estado x={540 + d * 262} y={1400} s={0.72} flip={d > 0} T={T} mL="abierta" cara={{ boca: cruz ? "dientes" : d < 0 ? "habla" : "o", px: cruz ? 0 : 0.8, py: 0.1, ceja: cruz ? 0.6 : -0.1, ojo: cruz ? 0.85 : 1 }} hR={d < 0 ? [(Math.min(x, 545) - 50 - 278) / 0.72, -170] : [(802 - Math.max(x, 535) - 50) / 0.72, -170]} hL={[-330, cruz ? -560 : -260]} />;
  return (
    <>
      <g transform={c(0.5)}><Sky a="#14305e" b="#1f1440" c="#28508c" /><path d="M540 -900H2000V2900H540Z" fill="#5a1838" opacity={0.75} /><Rayos x={540} y={900} r={1700} T={T} c="#fff" o={0.07} /></g>
      <g transform={c(1)}>
        <path d="M-700 1400H1800V2500H-700Z" fill="#2a1c4a" {...O} /><path d="M540 1400H1800V2500H540Z" fill="#4a1a38" opacity={0.7} />
        {media(-1)}{media(1)}
        {/* marco del espejo */}
        <path d="M540 250V1440" stroke={C.ink} strokeWidth={44} strokeLinecap="round" /><path d="M540 250V1440" stroke={C.oro} strokeWidth={24} strokeLinecap="round" /><circle cx={540} cy={240} r={40} fill={C.oro} {...O} />
        <Papel x={x} y={1290} w={180} h={190} r={osc(T, 1, 4)} s={1}><Txt x={0} y={-24} s={50} f={C.rojo} o={0}>TE</Txt><Txt x={0} y={30} s={50} f={C.rojo} o={0}>DEBO</Txt></Papel>
        <g transform={`translate(268 480) rotate(-4) scale(${pop(T, w("espejo", "le"))})`}><rect x={-200} y={-58} width={400} height={116} rx={22} fill={C.rojo} {...O} strokeWidth={12} /><Txt x={0} y={8} s={82} o={0}>DEUDOR</Txt></g>
        <g transform={`translate(800 480) rotate(4) scale(${pop(T, al + 0.05)})`}><rect x={-222} y={-58} width={444} height={116} rx={22} fill={C.verde} {...O} strokeWidth={12} /><Txt x={0} y={8} s={82} o={0}>ACREEDOR</Txt></g>
      </g>
      <Haz d="M430 -60H650L900 1500H180Z" c="#fff" o={0.25} />
      <Motas T={T} o={0.35} />
    </>
  );
};

// ============ 12. CTA ============
export const Cta: S = ({ T }) => {
  const t0 = ini("cta"), ma = w("cta", "manotazo"), co = w("cta", "Comenta"), c = cam(540, 960, kf(T, [[t0, 1.12], [co, 1.0], [DUR, 1.1]])), der = T > ma - 0.1, k = seg(T, ma - 0.15, ma + 0.05);
  const Bot = (x: number, y: number, t: string, f: string, a: number, on: boolean, r: number) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${pop(T, a) * (on ? 1.1 + osc(T, 3, 0.02) : 0.9)})`}><rect x={-250} y={-72} width={500} height={156} rx={40} fill={C.ink} /><rect x={-240} y={-78} width={480} height={144} rx={36} fill={f} {...O} strokeWidth={12} /><Txt x={0} y={2} s={86} o={0.14}>{t}</Txt></g>;
  return (
    <>
      <Sky a="#1f62c4" b="#174a9c" /><path d="M620 -100H1200V2100H420Z" fill={C.rojo} /><path d="M620 -100L420 2100" {...O} strokeWidth={20} stroke="#fff" /><Rayos x={540} y={960} r={1700} T={T * 2} c="#fff" o={0.1} />
      <g transform={c(1)}>
        <Rad x={540} y={1000} r={800} c="#fff" o={0.3} />
        <Persona look="raul" x={540} y={1730} s={1.14} T={T} tilt={lerp(-7, 7, k)} hL={T > co ? [-170, -330] : [lerp(-215, -150, k), lerp(-600, -260, k)]} hR={T > co ? [175, -610 + osc(T, 3.2, 16)] : [lerp(150, 215, k), lerp(-260, -600, k)]} mL="indice" mR="indice" cara={{ boca: "habla", px: T > co ? 0 : lerp(-0.9, 0.9, k), ceja: der ? 0.5 : -0.4, ojo: 1.1 }} />
        {Bot(278, 640, "RESCATE", "#3f9bf0", t0 - 0.02, !der, -4)}{Bot(802, 640, "MANOTAZO", C.rojoO, ma - 0.12, der, 4)}
        {T > co - 0.08 ? <g transform={`translate(560 330) scale(${pop(T, co - 0.08)}) rotate(-2)`}><path d="M-380 -110H380Q420 -110 420 -70V60Q420 100 380 100H-180L-270 180L-260 100H-380Q-420 100 -420 60V-70Q-420 -110 -380 -110Z" fill="#fff" {...O} strokeWidth={13} /><Txt x={0} y={2} s={112} f={C.ink} o={0}>COMENTA</Txt></g> : null}
        {T > co ? range(8).map((i) => { const q = clamp((T - co) * 1.1 - i * 0.07); return q > 0 && q < 1 ? <g key={i} transform={`translate(${120 + i * 120} ${1500 - q * 1100}) scale(${Math.sin(q * 3.14) * 0.8})`}><path d="M-56 -40H56V26H-6L-34 56V26H-56Z" fill={i % 2 ? "#ffd0cc" : "#cfe6ff"} {...O} />{[-26, 0, 26].map((d) => <circle key={d} cx={d} cy={-7} r={8} fill={C.ink} />)}</g> : null; }) : null}
      </g>
    </>
  );
};
void BocaD;
