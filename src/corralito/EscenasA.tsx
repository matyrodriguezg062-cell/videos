import React from "react";
import { Bag, Beam, Bill, Cam, Cel, Coin, Dust, G, Glow, Hand, INK, Layer, Limb, P, Puff, Shadow, Txt, clamp, dark, ell, hit, lerp, light, pop, rr, seg, segIn, segOut, shake, wob } from "./kit";
import { Banco, Ciudad, Rayos } from "./Mundo";
import { MINISTRO, Persona, TITO } from "./Persona";
import { T, Wd } from "./tiempos";

/* ============ 1 · HOOK (y cierre en loop: t negativo = CTA) ============ */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const gulp = 1.62, spit = Wd("hook2", "menos"), legal = Wd("hook3", "legal"), bite = -0.22;
  const walk = seg(t, -2.35, -1.05), offer = seg(t, -1.05, -0.4);
  const tug = t > bite && t < gulp, fall = segOut(t, gulp, gulp + 0.35), up = seg(t, 2.0, 2.4);
  const back = fall * (1 - up);
  const pull = tug ? Math.sin(t * 13) : 0;
  const tx = lerp(-160, 262, walk) - offer * 10 - fall * 46 + pull * 9;
  const chew = seg(t, gulp + 0.12, gulp + 0.25) * (1 - seg(t, spit - 0.12, spit));
  const open = t < bite ? lerp(0.35, 1, offer) * (1 - segIn(t, bite - 0.12, bite) * 0.62) : t < gulp - 0.12 ? 0.36 + 0.05 * pull : t < gulp ? 0.9 : t < spit - 0.05 ? 0 : t < spit + 0.3 ? 0.55 * hit(t, spit - 0.05, 3) + 0.1 : t < legal ? 0.12 : 0.02;
  const bagX = t < bite ? tx + 128 + offer * 150 : t < gulp ? 518 + pull * 13 : lerp(518, 660, segIn(t, gulp, gulp + 0.12));
  const bagY = t < bite ? lerp(1185, 1106, offer) - Math.abs(Math.sin(t * 13)) * 10 * (1 - offer) : 1106 + pull * 4;
  const S = 0.96, py = 1326;
  const [sx, sy] = shake(t, 26 * hit(t, legal, 9) + 14 * hit(t, gulp, 9) + 12 * hit(t, bite, 9));
  const z = t < 0 ? lerp(1.0, 1.12, seg(t, -1.2, 0)) : t < gulp ? lerp(1.12, 1.2, t / gulp) : t < spit ? lerp(1.2, 1.26, seg(t, gulp, spit)) : lerp(1.26, 1.12, seg(t, spit, spit + 0.4)) + 0.28 * seg(t, legal - 0.2, legal);
  const cy = t > 3.3 ? lerp(985, 850, seg(t, 3.35, legal)) : lerp(940, 985, seg(t, -1, 0.6));
  const hand = (wx: number, wy: number): [number, number] => [(wx - tx) / S, (wy - py) / S];
  const bk = segOut(t, spit, spit + 0.5);
  const billX = lerp(640, tx + 150, bk), billY = lerp(1110, 1108, bk) - Math.sin(bk * Math.PI) * 250;
  const has = t >= spit;
  return (
    <Cam x={lerp(540, 512, seg(t, -1, 0)) + 40 * seg(t, gulp - 0.1, gulp + 0.3) * (1 - seg(t, spit, spit + 0.4)) + sx + (t > 3.3 ? 8 * seg(t, 3.35, legal) : 0)} y={cy + sy} z={z} r={wob(t, 0.16, 0.7) + (tug ? pull * 0.5 : 0)}>
      <Ciudad t={t + 50} sky="dusk" />
      <Layer>
        <Shadow x={670} y={1296} w={430} />
        <Banco x={670} y={1290} s={0.93} t={t + 40} open={open} chew={chew} look={t < bite ? [-0.55, 0.45] : t > legal - 0.3 ? [-0.1, 0.1] : [-0.6, 0.5]} brow={t < bite - 0.1 ? -0.35 : t > legal ? 0.85 : 0.9} lid={t > legal ? 0.3 : t < bite ? 0.22 : chew * 0.35}
          sq={0.09 * hit(t, gulp, 6) - 0.05 * hit(t, spit, 7) + 0.03 * wob(t, 0.8, 1)}>
          {t < gulp + 0.13 && t > bite && <Bag x={(bagX - 670) / 0.93} y={(bagY - 1290) / 0.93} s={1.36} r={-68} sx={1 + 0.12 * Math.abs(pull)} sy={1 - 0.1 * Math.abs(pull)} />}
        </Banco>
        {t <= bite && <Bag x={bagX} y={bagY} s={1.02} r={lerp(0, -68, offer)} />}
        <Shadow x={tx} y={py} w={120} />
        <Persona k={TITO} x={tx} y={py} s={S} t={t + 30}
          pose={{
            walk: walk > 0 && walk < 1 ? t * 13 : undefined, lean: tug ? -17 + pull * 4 : -30 * back + offer * 7, sq: 0.1 * hit(t, gulp + 0.3, 6), bob: 34 * back,
            turn: 0.75, head: tug ? -8 : has ? 9 : 0,
            L: has ? hand(tx + 88 + bk * 0, 1152 - 60 * (1 - bk)) : tug || t <= bite ? hand(bagX - 118 + (1 - offer) * (t < bite ? 100 : 0), bagY - 26 - (1 - offer) * (t < bite ? 92 : 0)) : [40, -300],
            R: has ? hand(tx + 190, 1158 - 90 * (1 - bk)) : tug || t <= bite ? hand(bagX - 96 + (1 - offer) * (t < bite ? 110 : 0), bagY + 14 - (1 - offer) * (t < bite ? 130 : 0)) : [150, -400],
            bl: 26, br: -30, frontL: true, handL: back > 0.2 && !has ? "open" : "fist", handR: back > 0.2 && !has ? "open" : "fist",
          }}
          face={tug ? { look: [0.9, 0.1], brow: 0.75, mouth: -0.4, open: 0.55, teeth: true, sweat: 1 } : t <= bite ? { look: [0.8, -0.2], brow: -0.1, browY: 0.5, mouth: 1, open: 0.35 } : has ? { look: [0.75, bk > 0.7 ? 0.8 : -0.2], brow: -0.9, browY: 0.7, mouth: -0.9, open: 0.35, pupil: 8 } : { look: [0.9, -0.2], brow: -0.8, browY: 1, mouth: -0.4, open: 0.95, pupil: 7 }} />
        {/* la mitad de un billete */}
        {has && <g transform={`translate(${billX} ${billY}) rotate(${(1 - bk) * 520 - 8 + wob(t, 1, 3)}) scale(1.02)`}>
          <clipPath id="medio"><path d="M-90 -60H6L-8 -34L10 -12L-10 10L8 30L-6 60H-90Z" /></clipPath>
          <g clipPath="url(#medio)"><Bill /></g><path d="M2 -40L-8 -34L10 -12L-10 10L8 30L0 40" fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>}
        <Puff x={690} y={1100} t={t} at={gulp + 0.05} s={1.5} /><Puff x={600} y={1090} t={t} at={spit} s={1} />
        {/* etiqueta 10.000 */}
        <G x={530 + pull * 5} y={392} s={1.14 * (t < 0 ? pop(t, -0.45) : 1) * (1 - segIn(t, gulp - 0.02, gulp + 0.18))} r={-7 + wob(t, 0.8, 2)}>
          <Cel d={rr(-238, -84, 476, 150, 34)} c={P.green} /><Txt x={0} y={27} s={102}>US$10.000</Txt></G>
      </Layer>
      <Layer d={1.4}><Dust t={t + 40} /></Layer>
      {/* sello LEGAL */}
      {t > legal - 0.12 && <g transform={`translate(${540} ${800}) rotate(-13) scale(${lerp(3.2, 1.18, segIn(t, legal - 0.12, legal)) + 0.12 * Math.sin((t - legal) * 40) * hit(t, legal, 9)})`} opacity={seg(t, legal - 0.12, legal - 0.03)}>
        <path d={rr(-330, -130, 660, 250, 30)} fill="#fff3d6" stroke={INK} strokeWidth={30} /><path d={rr(-330, -130, 660, 250, 30)} fill="#fff3d6" stroke={P.red} strokeWidth={16} />
        <path d={rr(-300, -102, 600, 194, 18)} fill="none" stroke={P.red} strokeWidth={7} />
        <Txt x={0} y={72} s={206} c={P.red} o={0} ls={8}>LEGAL</Txt></g>}
      {/* botón seguir (CTA) */}
      {t < -0.35 && (() => { const tap = -1.62; const on = t > tap; const k = pop(t, -2.3) * (1 - segIn(t, -0.65, -0.4)); return <G x={540} y={345} s={k * (1 - 0.14 * hit(t, tap, 9))}>
        <Cel d={rr(-265, -82, 530, 164, 82)} c={on ? "#6d6788" : P.red} dy={-14} dx={-4} /><Txt x={0} y={30} s={86} ls={3}>{on ? "SIGUIENDO" : "+ SEGUIR"}</Txt>
        <G x={190 + 160 * (1 - segOut(t, -2.1, tap))} y={92 + 200 * (1 - segOut(t, -2.1, tap)) + 1700 * segIn(t, -1.4, -0.95)} r={-24} s={1.7}><Limb a={[0, 150]} b={[0, 40]} c={TITO.top} w={46} /><Cel d={rr(-34, 6, 68, 64, 24)} c={TITO.skin} /><Limb a={[-12, 20]} b={[-12, -34]} c={TITO.skin} w={20} /></G>
      </G>; })()}
    </Cam>
  );
};

/* ============ 2 · 1 PESO = 1 DÓLAR ============ */
export const Ley: React.FC<{ t: number }> = ({ t }) => {
  const a = T("ley"), ley = Wd("ley", "ley"), pe = Wd("ley", "peso") + 0.12, va = Wd("ley", "valía"), us = Wd("ley", "un", 1) + 0.02;
  const tilt = wob(t, 0.55, 3.5) * (1 - seg(t, ley - 0.3, ley)) - 13 * seg(t, pe, pe + 0.16) * (1 - pop(t, us, 6, 13)) ;
  const py = 1250, beam = 830, R = 330, rad = (tilt * Math.PI) / 180;
  const lx = 540 - Math.cos(rad) * R, ly = beam - Math.sin(rad) * R, rx = 540 + Math.cos(rad) * R, ry = beam + Math.sin(rad) * R;
  const c1 = lerp(-300, 0, segIn(t, pe - 0.3, pe)), c2 = lerp(-300, 0, segIn(t, us - 0.3, us));
  const [sx, sy] = shake(t, 13 * hit(t, ley, 9) + 10 * hit(t, us, 9));
  const jump = Math.abs(Math.sin((t - us) * 9)) * 22 * (t > us + 0.15 ? 1 : 0);
  const Plate = ({ x, y }: { x: number; y: number }) => <g><path d={`M${x} ${y}L${x - 120} ${y + 210}M${x} ${y}L${x + 120} ${y + 210}`} stroke={INK} strokeWidth={9} /><Cel d={`M${x - 150} ${y + 205}H${x + 150}Q${x + 110} ${y + 268} ${x} ${y + 268}Q${x - 110} ${y + 268} ${x - 150} ${y + 205}Z`} c={P.gold} /></g>;
  return (
    <Cam z={lerp(1.0, 1.13, seg(t, a, us)) + 0.06 * hit(t, us, 5)} x={540 + sx} y={950 + sy} r={wob(t, 0.14, 0.8)}>
      <Rayos t={t} a="#1a86b8" b="#3fb6d0" floor="#c89a5e" cy={840} />
      <Layer>
        {/* cartel colgante */}
        <G x={540} y={lerp(-300, 0, pop(t, a + 0.02, 7, 11))} r={wob(t, 0.7, 3 * hit(t, a, 1) + 1)}>
          <path d="M-190 -100V300M190 -100V300" stroke={INK} strokeWidth={14} /><path d="M-190 -100V300M190 -100V300" stroke="#c99a5a" strokeWidth={5} />
          <Cel d={rr(-330, 280, 660, 250, 34)} c="#fff3d6"><rect x={-340} y={270} width={680} height={62} fill="#6cc3ee" /><rect x={-340} y={466} width={680} height={70} fill="#6cc3ee" /></Cel>
          <Txt x={0} y={400} s={98} c="#fff">ARGENTINA</Txt>
          <G x={0} y={492} s={pop(t, Wd("ley", "dos"))}><Txt x={0} y={0} s={112} c={P.gold}>2001</Txt></G>
        </G>
        <Shadow x={540} y={py + 6} w={260} />
        <Cel d={`M500 ${beam}H580L604 ${py - 50}H476Z`} c="#b06a3a" /><Cel d={rr(340, py - 60, 400, 64, 22)} c="#8f4f2c" />
        <Plate x={lx} y={ly} /><Plate x={rx} y={ry} />
        <g transform={`rotate(${tilt} 540 ${beam})`}><Cel d={rr(540 - R - 26, beam - 24, R * 2 + 52, 48, 22)} c="#c9793f" /></g><Cel d={ell(540, beam, 44)} c={P.gold} />
        {t > pe - 0.3 && <Coin x={lx} y={ly + 78 + c1 * 3 - jump} s={0.95} r={wob(t, 1.4, 4)} c={P.peso} label="PESO" face="happy" look={1} t={t} />}
        {t > us - 0.3 && <Coin x={rx} y={ry + 78 + c2 * 3 - jump} s={0.95} r={wob(t, 1.4, 4, 2)} c={P.green} label="US$" face="happy" look={-1} t={t + 1} />}
        {/* candado LEY */}
        {t > ley - 0.22 && <G x={540} y={lerp(300, 1010, segIn(t, ley - 0.22, ley))} s={1 + 0.25 * hit(t, ley, 9)}>
          <path d="M-56 -50V-104Q-56 -164 0 -164Q56 -164 56 -104V-50" fill="none" stroke={INK} strokeWidth={46} /><path d="M-56 -50V-104Q-56 -164 0 -164Q56 -164 56 -104V-50" fill="none" stroke="#c3c9e6" strokeWidth={26} />
          <Cel d={rr(-110, -62, 220, 170, 28)} c={P.red} /><Txt x={0} y={58} s={104}>LEY</Txt></G>}
        <Puff x={540} y={1090} t={t} at={ley} s={1.4} /><Puff x={lx} y={ly + 200} t={t} at={pe} /><Puff x={rx} y={ry + 200} t={t} at={us} />
        <G x={540} y={735} s={pop(t, va)}><Txt x={0} y={0} s={150} c={P.gold}>1 = 1</Txt></G>
      </Layer>
      <Layer d={1.4}><Dust t={t} c="#ffffff" /></Layer>
    </Cam>
  );
};

/* ============ 3 · LA MAQUINITA TRABADA ============ */
export const Maquina: React.FC<{ t: number }> = ({ t }) => {
  const a = T("maquina"), us = Wd("maquina", "dólares"), no = Wd("maquina", "no"), imp = Wd("maquina", "imprimir");
  const j = t > a && t < no ? 1 : hit(t, no, 5);
  const jam = Math.sin(t * 60) * 5 * j; const red = t > no && Math.sin((t - no) * 18) > -0.2;
  const crank = t < no ? t * 9 : no * 9 + Math.sin(t * 30) * 0.12;
  const cx = 830 + Math.cos(crank) * 62, cy = 930 + Math.sin(crank) * 62;
  const moth = t - us - 0.15;
  const M = { x: 902, y: 1246, s: 0.9 };
  return (
    <Cam z={lerp(1.18, 1.02, segOut(t, a, a + 0.5)) + 0.12 * seg(t, no, imp + 0.6)} x={lerp(500, 540, seg(t, a, no))} y={lerp(860, 930, seg(t, a, us))} r={wob(t, 0.2, 0.7) + jam * 0.05}>
      <Layer d={0.4}><rect x={-600} y={-600} width={2400} height={3200} fill="#1d3a52" />
        {Array.from({ length: 54 }, (_, i) => <path key={i} d={rr(-360 + (i % 9) * 210 + (Math.floor(i / 9) % 2) * 100, 80 + Math.floor(i / 9) * 210, 190, 96, 10)} fill="#284e68" opacity={0.7} />)}
        <Cel d="M-300 240H1400V290H-300Z" c="#4f7f86" /><Cel d="M150 -200H210V260H150Z" c="#4f7f86" /></Layer>
      <Layer><rect x={-600} y={1220} width={2400} height={1300} fill="#132840" /><path d="M-600 1220H1800" stroke={INK} strokeWidth={9} />
        <Beam x={430} y={-60} w={1000} h={1500} o={0.5} />
        <Shadow x={420} y={1250} w={360} o={0.5} />
        {/* máquina */}
        <G x={jam} y={-Math.abs(jam) * 0.6}>
          <Cel d="M250 640L170 420H650L570 640Z" c="#7fa3a8" dx={-20} /><Txt x={410} y={560} s={104} c={P.green}>US$</Txt>
          <path d={ell(410, 420, 240, 34)} fill="#0c1a2c" stroke={INK} strokeWidth={9} />
          <Cel d={rr(110, 640, 600, 500, 46)} c="#e06a3a" dx={-26} dy={-20}><rect x={100} y={1060} width={640} height={90} fill="#a83f2c" /></Cel>
          <Cel d={rr(70, 1120, 680, 110, 26)} c="#8a3b4a" />
          <Txt x={410} y={738} s={64} c="#fff3d6">IMPRIME PESOS</Txt>
          <Cel d={rr(170, 780, 250, 170, 24)} c="#142a40"><g opacity={0.9}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={192 + i * 42} y={t < us ? 850 - Math.abs(Math.sin(t * 9 + i)) * 40 : 922} width={28} height={110} fill={P.green} />)}</g></Cel>
          <Txt x={295} y={878} s={56} c={t > us ? P.red : P.green} o={9}>{t > us ? "VACÍO" : "US$ ▼"}</Txt>
          <Cel d={ell(540, 850, 50)} c={red ? "#ff3346" : "#7a3040"} />
          <Cel d={rr(180, 1000, 460, 54, 16)} c="#1b1128" />
          {/* billete trabado que no sale */}
          <g transform={`translate(410 ${1034 + 22 * Math.max(0, Math.sin(t * 7)) * (t < no ? 1 : 0.3)})`}><clipPath id="sal"><rect x={-200} y={-4} width={400} height={200} /></clipPath><g clipPath="url(#sal)"><Bill s={1.9} kind="peso" y={-20} /></g></g>
        </G>
        {red && <Glow x={540} y={850} r={330} c="#ff2a3a" o={0.9} />}
        {/* último dólar cae y sale una polilla */}
        {t < us && [0, 1].map((i) => { const k = clamp((t - a + 0.15 - i * 0.12) / 0.32); return k < 1 && k > 0 ? <Bill key={i} x={410 + i * 40} y={lerp(120, 430, k * k)} r={k * 140 + i * 50} s={0.9} /> : null; })}
        {moth > 0 && <G x={410 + Math.sin(moth * 5) * 120 + moth * 60} y={430 - moth * 170} s={1.9} r={Math.sin(moth * 7) * 20}><path d={`M0 0Q-60 ${-60 * Math.sin(t * 50)} -66 10Q-40 34 0 6Q40 34 66 10Q60 ${-60 * Math.sin(t * 50)} 0 0Z`} fill="#cbbfae" stroke={INK} strokeWidth={7} /><path d="M0 -12V20" stroke={INK} strokeWidth={13} strokeLinecap="round" /></G>}
        <Puff x={410} y={420} t={t} at={us + 0.05} s={1.3} c="#b9c4c9" /><Puff x={540} y={1010} t={t} at={no} s={1.5} c="#8a94a0" />
        {/* manivela */}
        <Cel d={rr(700, 896, 90, 66, 14)} c="#7fa3a8" /><Limb a={[830, 930]} b={[cx, cy]} c="#c3c9e6" w={22} /><Cel d={ell(830, 930, 28)} c="#c3c9e6" />
        <Shadow x={M.x} y={1250} w={110} />
        <Persona k={MINISTRO} x={M.x} y={M.y} s={M.s} flip t={t} pose={{ lean: 5 + Math.sin(crank) * 4, turn: 0.8, R: [(M.x - cx) / M.s, (cy - M.y) / M.s], L: t > no ? [-60, -500] : [40, -230], bl: t > no ? -34 : 20, br: -20, handL: "open", head: t > no ? wob(t, 3, 5) : 0 }}
          face={t > no ? { look: [0.6, 0.1], brow: -0.7, browY: 0.6, mouth: -0.7, open: 0.5, sweat: 1, teeth: true } : { look: [0.7, -0.4], brow: 0.4, mouth: 0.4, open: 0.2, teeth: true }} />
        {t > no && <G x={410} y={860} s={lerp(2.6, 1, segIn(t, no, no + 0.1))} r={-8}><path d="M-170 -170L170 170M170 -170L-170 170" stroke={INK} strokeWidth={84} strokeLinecap="round" /><path d="M-170 -170L170 170M170 -170L-170 170" stroke={P.red} strokeWidth={54} strokeLinecap="round" /></G>}
      </Layer>
      <Layer d={1.4}><Dust t={t} /></Layer>
    </Cam>
  );
};

/* ============ 4 · VIVIR DE PRESTADO ============ */
export const Deuda: React.FC<{ t: number }> = ({ t }) => {
  const a = T("deuda"), viv = Wd("deuda", "Vivir"), pre = Wd("deuda", "prestado");
  const n = clamp((t - viv + 0.3) / 1.15) * 15; const H = 36;
  const full = Math.floor(n), top = 1240 - n * H;
  const [sx, sy] = shake(t, 4 * seg(t, viv, viv + 0.1));
  return (
    <Cam z={1.05} x={540 + sx} y={lerp(950, 770, seg(t, viv, pre + 0.4)) + sy} r={wob(t, 0.2, 1)}>
      <Ciudad t={t} sky="day" sun={[830, 560]} obelisk={false} lamps={false} />
      <Layer>
        <Shadow x={540} y={1246} w={300} />
        {Array.from({ length: full + 1 }, (_, i) => { const k = i < full ? 1 : n - full; const y = 1240 - (i + 1) * H - (1 - k) * 60; const w = 420 + ((i * 53) % 70); return k <= 0 ? null : <g key={i} transform={`rotate(${((i * 37) % 7) - 3} 540 ${y})`} opacity={clamp(k * 3)}><Cel d={rr(540 - w / 2 + wob(t, 0.8, i * 0.6, i * 0.3), y, w, H, 7)} c={i % 3 === 1 ? "#ffe08a" : i % 3 ? "#ffd0c4" : "#fff3d6"} w={7} dx={-10} dy={-7} /><path d={`M${560 - w / 2} ${y + 18}h${w * 0.24}M${540 + w / 4} ${y + 18}h${w * 0.18}`} stroke={P.red} strokeWidth={6} opacity={0.6} /></g>; })}
        {/* prestamistas */}
        {[-1, 1].map((q) => { const k = pop(t, a + 0.35 + (q > 0 ? 0.18 : 0), 6, 10); const hx = 540 + q * (590 - 240 * k), hy = top - 330 + q * 34 + wob(t, 1.4, 22, q); return <g key={q}>
          <Limb a={[540 + q * 760, hy + 180]} b={[hx + q * 90, hy + 20]} c="#33304f" w={84} bend={q * 24} /><Cel d={rr(hx + (q > 0 ? 62 : -112), hy - 26, 50, 92, 12)} c="#fff" />
          <Bill x={hx - q * 42} y={hy - 24} r={q * -14} s={1.15} /><Bill x={hx - q * 30} y={hy + 8} r={q * -30} s={1.15} /><Hand x={hx + q * 26} y={hy + 22} c="#e7b48f" s={1.7} /></g>; })}
        <Persona k={MINISTRO} x={540} y={top - Math.abs(Math.sin(t * 9)) * 12} s={0.86} t={t} pose={{ L: [-190, -460 + wob(t, 2.4, 26)], R: [190, -460 - wob(t, 2.4, 26)], bl: -40, br: 40, handL: "open", handR: "open", head: wob(t, 1.4, 6), sq: 0.04 * Math.sin(t * 18) }} face={{ look: [wob(t, 0.8, 0.8), -0.1], brow: 0.35, browY: 0.4, mouth: 1, open: 0.65, teeth: true }} />
        {Array.from({ length: 12 }, (_, i) => { const k = ((t * 0.75 + i * 0.137) % 1); return t > a + 0.5 ? <Bill key={i} x={90 + ((i * 211) % 920)} y={lerp(-160, 1200, k)} r={k * 420 + i * 60} s={0.62} flip={Math.cos(t * 6 + i)} /> : null; })}
        <G x={540} y={1110} s={pop(t, viv + 0.25)} r={-6}><Txt x={0} y={0} s={150} c={P.red} st="#fff3d6" o={26}>DEUDA</Txt></G>
      </Layer>
      <Layer d={1.4}><Dust t={t} c="#fff" /></Layer>
    </Cam>
  );
};
export { light, dark };
