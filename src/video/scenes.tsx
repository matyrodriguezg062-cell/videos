import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { C, INK, SW, Camera, Grain, Stage, SharedDefs, tw, wob, Shadow, clamp } from "./lib";
import { PostalArt, StreetArt } from "./arts";
import { Rey, Tourist, Vecino, Vecina } from "./characters";
import { Bill, Coin, Bolt, CubaMap, Candle, Fridge, Stove, Suitcase, PersonIcon, Plane, Phone, Mattress, Stars, Building } from "./props";
import { SourceTag, StatCard, TitleCard, NameTag, FONT, Word } from "./ui";

export type SceneProps = {
  f: number; // frame local (0 = inicio del segmento de narración)
  dur: number;
  wf: (w: string) => number; // frame local en que empieza la palabra
  words: Word[];
  msAt: (f: number) => number; // ms globales para un frame local
};

/* ---------------- Postal 3D (frente / dorso) ---------------- */
const Postcard: React.FC<{
  scale: number;
  rotate: number;
  flip: number; // 0..1 -> 0..180deg
  front: React.ReactNode;
  back: React.ReactNode;
  border?: number;
  stamp?: boolean;
  backFilter?: string;
}> = ({ scale, rotate, flip, front, back, border = 1, stamp = true, backFilter }) => {
  const face: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    backfaceVisibility: "hidden",
    overflow: "hidden",
    outline: `${34 * border}px solid #fffaf0`,
    boxShadow: border > 0.05 ? `0 0 0 ${34 * border + 6}px ${INK}, 0 50px 80px rgba(0,0,0,${0.45 * border})` : undefined,
  };
  return (
    <AbsoluteFill style={{ perspective: 2600 }}>
      <AbsoluteFill style={{ transform: `scale(${scale}) rotate(${rotate}deg) rotateY(${flip * 180}deg)`, transformStyle: "preserve-3d" }}>
        <div style={face}>
          {front}
          {stamp && border > 0.3 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 120,
                textAlign: "center",
                fontFamily: FONT,
                fontWeight: 800,
                fontSize: 96,
                color: "#fff",
                WebkitTextStroke: `14px ${C.coral}`,
                paintOrder: "stroke fill",
                transform: "rotate(-6deg)",
                opacity: border,
                textShadow: `0 8px 0 ${INK}`,
              }}
            >
              ¡Saludos desde
              <br />
              La Habana!
            </div>
          )}
        </div>
        <div style={{ ...face, transform: "rotateY(180deg)", filter: backFilter }}>{back}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Table: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #6b4a35 0%, #3a261b 70%, #22150f 100%)" }}>
    <Stage>
      {Array.from({ length: 14 }).map((_, i) => (
        <path key={i} d={`M0,${i * 150 + 40} Q540,${i * 150 + 80} 1080,${i * 150 + 20}`} stroke="#2a1a12" strokeWidth={5} fill="none" opacity={0.5} />
      ))}
    </Stage>
  </AbsoluteFill>
);

/* ---------------- 1. POSTAL ---------------- */
export const S1Postal: React.FC<SceneProps> = ({ f, wf }) => {
  const shot = wf("postal");
  const raise = tw(f, [shot - 30, shot - 14], [0, 1]);
  const frozen = Math.min(f, shot);
  const toCard = tw(f, [shot + 2, shot + 16], [0, 1], Easing.out(Easing.back(1.4)));
  const zoom = interpolate(f, [0, 70, 160], [1.18, 1.0, 1.04], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const flash = tw(f, [shot, shot + 10], [1, 0]) * (f >= shot ? 1 : 0);
  const art = <PostalArt f={frozen} touristRaise={raise} />;
  return (
    <AbsoluteFill>
      {f < shot ? (
        <Camera zoom={zoom} y={1150}>
          {art}
        </Camera>
      ) : (
        <>
          <Table />
          <Postcard scale={1 - 0.24 * toCard} rotate={-3 * toCard} flip={0} border={toCard} front={<PostalArt f={shot} touristRaise={1} />} back={null} />
        </>
      )}
      {f < shot && <TitleCard />}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Grain seed={1} />
    </AbsoluteFill>
  );
};

/* ---------------- 2. GIRA LA CÁMARA ---------------- */
export const S2Gira: React.FC<SceneProps> = ({ f, wf, dur }) => {
  const g = wf("gira");
  const flip = tw(f, [g, g + 20], [0, 1], Easing.inOut(Easing.cubic));
  const fill = tw(f, [g + 22, g + 40], [0, 1], Easing.inOut(Easing.cubic));
  const shake = f > wf("cambia") && f < wf("cambia") + 10 ? wob(f, 3, 8) : 0;
  const sat = tw(f, [g + 20, dur], [1, 0.7]);
  return (
    <AbsoluteFill>
      <Table />
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
        <Postcard
          scale={0.76 + 0.24 * fill}
          rotate={-3 * (1 - fill) + flip * 6 * (1 - fill)}
          flip={flip}
          border={1 - fill}
          front={<PostalArt f={1000} carX={600} touristRaise={1} />}
          back={<StreetArt f={f} />}
          backFilter={`saturate(${sat})`}
        />
      </div>
      <Grain seed={2} />
    </AbsoluteFill>
  );
};

/* ---------------- 3. REY ---------------- */
export const S3Rey: React.FC<SceneProps> = ({ f, wf }) => {
  const r = wf("rey");
  const sal = wf("salario");
  const num = wf("6.930");
  const zoom = tw(f, [0, 40], [1.0, 1.32]);
  const waving = f >= r - 4 && f < sal;
  const count = Math.round(tw(f, [num - 4, num + 22], [0, 6930], Easing.out(Easing.cubic)));
  const countStr = count.toLocaleString("de-DE");
  const armR: [number, number] = waving ? [-150, -20 + wob(f, 10, 25)] : f >= sal ? [-40, -70] : [-12, 8];
  const armL: [number, number] = f >= sal ? [40, 70] : [12, -8];
  return (
    <AbsoluteFill>
      <Camera zoom={zoom} x={560} y={1330}>
        <StreetArt
          f={f}
          rey
          reyPose={{
            mouth: f < sal ? "smile" : f < num + 20 ? "neutral" : "sad",
            brows: f >= num + 10 ? "worried" : "normal",
            armR,
            armL,
            headTilt: waving ? wob(f, 20, 4) : f >= num + 10 ? 6 : 0,
            lookY: f >= num + 10 ? 0.6 : 0,
          }}
        />
        {/* billetes que suben al decir la cifra */}
        <Stage>
          {Array.from({ length: 7 }).map((_, i) => {
            const t = tw(f, [num + i * 3, num + 30 + i * 3], [0, 1], Easing.out(Easing.cubic));
            if (t <= 0) return null;
            return <Bill key={i} x={560 + (i - 3) * 125} y={1600 - t * (120 + Math.abs(i - 3) * 45)} r={(i - 3) * 9 + wob(f, 30, 4, i)} s={0.5 * t + 0.0001} />;
          })}
        </Stage>
      </Camera>
      <NameTag name="Rey" role="trabajador estatal" x={90} y={560} delay={r} />
      {f >= num - 4 && (
        <StatCard big={`${countStr} CUP`} small="salario medio estatal / mes" delay={num - 4} top={300} />
      )}
      {f >= num - 4 && <SourceTag text="ONEI · Salario medio 2025" delay={num} />}
      <Grain seed={3} />
    </AbsoluteFill>
  );
};

/* ---------------- 4. DÓLARES ---------------- */
export const S4Dolares: React.FC<SceneProps> = ({ f, wf }) => {
  const usd = wf("13");
  const menos = wf("menos");
  const shrink = tw(f, [usd - 18, usd], [1, 0], Easing.in(Easing.cubic));
  const coinsIn = tw(f, [usd - 4, usd + 8], [0, 1], Easing.out(Easing.back(2)));
  const toPan = tw(f, [menos, menos + 16], [0, 1]);
  const bal = tw(f, [menos - 2, menos + 10], [0, 1], Easing.out(Easing.back(1.5)));
  const tilt = tw(f, [wf("cena") - 4, wf("cena") + 14], [0, 14], Easing.out(Easing.bounce));
  const rad = (tilt * Math.PI) / 180;
  const L = 300;
  const leftPan = { x: 540 - L * Math.cos(rad), y: 900 - L * Math.sin(rad) };
  const rightPan = { x: 540 + L * Math.cos(rad), y: 900 + L * Math.sin(rad) };
  const coinBase = { x: 540, y: 1000 };
  const cx = interpolate(toPan, [0, 1], [coinBase.x, leftPan.x]);
  const cy = interpolate(toPan, [0, 1], [coinBase.y, leftPan.y + 150]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #7d5fc2 0%, #3b2a6b 60%, #1c1436 100%)" }}>
      <Stage>
        <SharedDefs />
        <circle cx={540} cy={900} r={520} fill="#ffe7a8" opacity={0.12} filter="url(#softblur)" />
        {/* pila de billetes que se encoge */}
        {shrink > 0.01 &&
          Array.from({ length: 7 }).map((_, i) => (
            <Bill key={i} x={540 + wob(f + i * 9, 40, 30)} y={1000 - i * 26} r={(i - 3) * 6 + f * (1 - shrink) * 4} s={0.9 * shrink} />
          ))}
        {/* balanza */}
        {bal > 0 && (
          <g opacity={Math.min(1, bal * 1.5)} transform={`translate(540,900) scale(${bal}) translate(-540,-900)`}>
            <path d="M500,1330 L580,1330 L560,900 L520,900 Z" fill="#c99a4a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <rect x={420} y={1320} width={240} height={40} rx={14} fill="#a87a32" stroke={INK} strokeWidth={SW} />
            <g transform={`rotate(${tilt},540,900)`}>
              <rect x={220} y={884} width={640} height={32} rx={16} fill="#e0b25c" stroke={INK} strokeWidth={SW} />
            </g>
            <circle cx={540} cy={900} r={26} fill="#f6d27a" stroke={INK} strokeWidth={SW} />
            {[leftPan, rightPan].map((p, i) => (
              <g key={i}>
                <line x1={p.x} y1={p.y} x2={p.x - 110} y2={p.y + 170} stroke={INK} strokeWidth={5} />
                <line x1={p.x} y1={p.y} x2={p.x + 110} y2={p.y + 170} stroke={INK} strokeWidth={5} />
                <path d={`M${p.x - 140},${p.y + 170} Q${p.x},${p.y + 250} ${p.x + 140},${p.y + 170} Z`} fill="#e0b25c" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              </g>
            ))}
            {/* cena del turista */}
            <g transform={`translate(${rightPan.x},${rightPan.y + 150})`}>
              <ellipse cx={0} cy={0} rx={110} ry={30} fill="#fff" stroke={INK} strokeWidth={SW} />
              <path d="M-70,-10 Q-60,-70 0,-74 Q60,-70 70,-10 Z" fill="#ff7a5c" stroke={INK} strokeWidth={SW} />
              <path d="M-40,-40 q20,-20 40,0 q20,-20 40,0" fill="none" stroke={INK} strokeWidth={5} />
              <g transform="translate(95,-20)">
                <path d="M-26,-90 L26,-90 L10,-20 L-10,-20 Z" fill="#bff2d0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <line x1={0} y1={-20} x2={0} y2={10} stroke={INK} strokeWidth={5} />
                <circle cx={18} cy={-96} r={10} fill="#9be36a" stroke={INK} strokeWidth={4} />
              </g>
            </g>
            <text x={leftPan.x} y={leftPan.y + 300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
              1 mes de Rey
            </text>
            <text x={rightPan.x} y={rightPan.y + 300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={C.gold} stroke={INK} strokeWidth={10} paintOrder="stroke">
              1 cena turística
            </text>
          </g>
        )}
        {/* monedas: 13 dólares */}
        {coinsIn > 0 &&
          [-60, 0, 60].map((dx, i) => (
            <Coin key={i} x={cx + dx * (1 - toPan * 0.5)} y={cy - i * 14 - (1 - coinsIn) * 80} s={coinsIn * (1 - toPan * 0.35)} spin={Math.cos(f * 0.25 + i)} />
          ))}
      </Stage>
      {f >= usd - 4 && <StatCard big="≈ US$13" small="al mes · tasa informal" delay={usd - 4} top={300} />}
      <SourceTag text="elTOQUE · ~525 CUP por dólar" delay={8} />
      {bal > 0 && (
        <Stage>
          <Shadow cx={930} cy={1890} rx={90} />
          <Tourist f={f} x={930} y={1890} scale={0.55} mouth="grin" armL={[150, 30]} lookX={-1} />
        </Stage>
      )}
      <Grain seed={4} />
    </AbsoluteFill>
  );
};

/* ---------------- 5. LUZ ---------------- */
const CITIES: [number, number][] = [
  [90, 182], [205, 128], [300, 150], [380, 185], [440, 215], [520, 205], [600, 218], [700, 240], [780, 270], [870, 300], [930, 330], [250, 190], [640, 260],
];

export const S5Luz: React.FC<SceneProps> = ({ f, wf }) => {
  const toMap = wf("hasta") - 6;
  const col = wf("colapsó");
  const step = 5;
  const offAt = (i: number) => col + i * step;
  const allOff = offAt(7) + 4;
  const bulbOn = f < 6 ? 1 : f < 9 ? 0.3 : f < 12 ? 1 : f < 14 ? 0.2 : 1;
  const mapIn = tw(f, [toMap, toMap + 14], [0, 1]);
  const dark = tw(f, [allOff, allOff + 16], [1, 0.08]);
  const swing = wob(f, 50, 10);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#070b22, #18224d)" }}>
      {/* bombillo colgante */}
      {mapIn < 1 && (
        <AbsoluteFill style={{ opacity: 1 - mapIn, transform: `scale(${1 + mapIn * 0.6})` }}>
          <Stage>
            <SharedDefs />
            <g transform={`rotate(${swing},540,0)`}>
              <line x1={540} y1={0} x2={540} y2={760} stroke={INK} strokeWidth={10} />
              <rect x={505} y={740} width={70} height={70} rx={10} fill="#5b5f70" stroke={INK} strokeWidth={SW} />
              <circle cx={540} cy={900} r={330} fill="#ffe9a0" opacity={0.35 * bulbOn} filter="url(#softblur)" />
              <path d="M490,810 Q420,880 460,960 Q490,1010 540,1010 Q590,1010 620,960 Q660,880 590,810 Z" fill={bulbOn > 0.5 ? "#fff3b8" : "#8a8a7a"} stroke={INK} strokeWidth={SW} />
              <path d="M520,830 q20,60 0,120 M560,830 q-20,60 0,120" stroke={INK} strokeWidth={4} fill="none" opacity={0.6} />
            </g>
          </Stage>
        </AbsoluteFill>
      )}
      {mapIn > 0 && (
        <AbsoluteFill style={{ opacity: mapIn, transform: `scale(${1.25 - 0.25 * mapIn})` }}>
          <Stage>
            <SharedDefs />
            <Stars f={f} n={50} h={1920} />
            {/* mar */}
            <ellipse cx={540} cy={1000} rx={700} ry={330} fill="#1e3a6e" opacity={0.5} filter="url(#softblur)" />
            <CubaMap x={38} y={800} s={1} fill={dark > 0.5 ? "#3d6e57" : "#1f2d38"}>
              {CITIES.map(([cx, cy], i) => (
                <g key={i} opacity={dark * (0.7 + 0.3 * Math.sin(f * 0.3 + i))}>
                  <circle cx={cx} cy={cy} r={22} fill="#ffd36b" opacity={0.6} filter="url(#glow)" />
                  <circle cx={cx} cy={cy} r={7} fill="#fff6cf" />
                </g>
              ))}
            </CubaMap>
            {/* 8 rayos = 8 apagones nacionales */}
            {Array.from({ length: 8 }).map((_, i) => {
              const on = f < offAt(i) ? 1 : 0;
              const pop = tw(f, [toMap + 6 + i * 2, toMap + 14 + i * 2], [0, 1], Easing.out(Easing.back(2)));
              return <Bolt key={i} x={155 + i * 110} y={680} s={0.9 * pop + 0.0001} on={on} />;
            })}
          </Stage>
        </AbsoluteFill>
      )}
      {f >= col && <StatCard big="8" small="apagones nacionales en 2026 (hasta sept.)" delay={col} top={290} />}
      {f >= toMap && <SourceTag text="France 24 / AFP · sep 2026" delay={toMap + 4} />}
      <AbsoluteFill style={{ background: "#000", opacity: tw(f, [allOff, allOff + 3, allOff + 8], [0, 0.6, 0]) }} />
      <Grain seed={5} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 6. REUTERS ---------------- */
const NightSkyline: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Building id="n1" x={-60} base={1260} w={380} h={620} color="#6d5a7a" night lit={[]} floors={3} cols={3} />
    <Building id="n2" x={300} base={1260} w={300} h={760} color="#5a6a80" night lit={[2]} floors={4} cols={2} />
    <Building id="n3" x={590} base={1260} w={300} h={560} color="#6a5a5a" night lit={[]} floors={3} cols={2} />
    <Building id="n4" x={870} base={1260} w={300} h={700} color="#59607a" night lit={[]} floors={3} cols={2} />
    <Candle x={757} y={1050} f={f} s={0.6} />
  </g>
);

export const S6Reuters: React.FC<SceneProps> = ({ f, wf, words, msAt }) => {
  const qStart = wf("esta");
  const zoom = tw(f, [0, 200], [1.0, 1.12]);
  const ms = msAt(f);
  const qi = words.findIndex((w) => w.text.toLowerCase().startsWith("esta"));
  const quote = words.slice(qi);
  const bubble = tw(f, [wf("reuters") - 4, wf("reuters") + 8], [0, 1], Easing.out(Easing.back(1.6)));
  const fan = wob(f, 8, 22);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#090d26, #1d2650 70%, #2a2f5a)" }}>
      <Camera zoom={zoom} x={540} y={1300}>
        <Stage>
          <SharedDefs />
          <Stars f={f} n={70} h={900} />
          <circle cx={860} cy={250} r={70} fill="#f4f0dc" stroke={INK} strokeWidth={5} />
          <circle cx={860} cy={250} r={160} fill="#f4f0dc" opacity={0.12} filter="url(#softblur)" />
          <NightSkyline f={f} />
          {/* azotea */}
          <path d="M0,1300 L1080,1300 L1080,1920 L0,1920 Z" fill="#3a3550" stroke={INK} strokeWidth={SW} />
          <rect x={0} y={1260} width={1080} height={60} fill="#4a4462" stroke={INK} strokeWidth={SW} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1={i * 220} y1={1320} x2={i * 220 - 120} y2={1920} stroke={INK} strokeWidth={4} opacity={0.3} />
          ))}
          {/* tanque de agua */}
          <g transform="translate(900,1300)">
            <rect x={-80} y={-200} width={160} height={200} rx={20} fill="#5a6c8a" stroke={INK} strokeWidth={SW} />
            <ellipse cx={0} cy={-200} rx={80} ry={20} fill="#6d80a0" stroke={INK} strokeWidth={SW} />
          </g>
          <Mattress x={520} y={1680} />
          <Vecino
            f={f}
            x={520}
            y={1700}
            scale={0.82}
            sitting
            sweat
            mouth={f >= qStart && ms < quote[quote.length - 1].endMs ? "talk" : "neutral"}
            brows="worried"
            armR={[-120, -60 + fan]}
            itemR={<rect x={-60} y={-45} width={120} height={90} rx={6} fill="#c9a26b" stroke={INK} strokeWidth={5} transform={`rotate(${fan})`} />}
            dim={0.15}
          />
        </Stage>
      </Camera>
      {/* globo de diálogo con la cita */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 330,
          transform: `scale(${bubble})`,
          transformOrigin: "50% 100%",
          background: "#fff",
          border: `7px solid ${INK}`,
          borderRadius: 40,
          padding: "30px 40px",
          boxShadow: "0 14px 0 rgba(0,0,0,0.35)",
          minHeight: 260,
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#d94b56", letterSpacing: 2 }}>TESTIMONIO · VECINO DE UN SOLAR</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1.15, color: INK }}>
          “
          {quote.map((w, i) => (
            <span key={i} style={{ opacity: ms >= w.startMs - 40 ? 1 : 0.12, color: w.highlight ? "#d94b56" : INK }}>
              {w.text}{" "}
            </span>
          ))}
          ”
        </div>
        <svg width="80" height="70" style={{ position: "absolute", left: 470, bottom: -66 }}>
          <path d="M6,0 L74,0 L20,64 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={0} y={-8} width={80} height={12} fill="#fff" />
        </svg>
      </div>
      <SourceTag text="Reuters · 13 jul 2026 (traducción)" delay={wf("reuters")} top={200} />
      <Grain seed={6} vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- 7. NBC ---------------- */
export const S7Nbc: React.FC<SceneProps> = ({ f, wf }) => {
  const ap = wf("apagones");
  const hrs = wf("30");
  const com = wf("comida");
  const coc = wf("cocinas");
  const panX = tw(f, [coc - 8, coc + 12], [560, 1600]);
  const open = tw(f, [com - 2, com + 12], [0, 1]);
  const hours = Math.round(tw(f, [ap, hrs + 8], [0, 30]));
  const clockSpin = f * (f < hrs + 8 ? 24 : 2);
  return (
    <AbsoluteFill style={{ background: "#2a2238" }}>
      <Camera zoom={1.0} x={panX} y={960} free>
        <Stage>
          <SharedDefs />
          {/* pared y piso (2160 px de ancho) */}
          <rect x={-200} y={0} width={2560} height={1480} fill="#5b6f7a" />
          <rect x={-200} y={0} width={2560} height={1480} fill="url(#tiles)" opacity={0.25} />
          <rect x={-200} y={1480} width={2560} height={440} fill="#6b5245" stroke={INK} strokeWidth={SW} />
          <defs>
            <pattern id="tiles" width="90" height="90" patternUnits="userSpaceOnUse">
              <rect width="90" height="90" fill="none" stroke="#2a3540" strokeWidth={4} />
            </pattern>
          </defs>
          {/* reloj de pared */}
          <g transform="translate(300,520)">
            <circle r={150} fill="#fff7e6" stroke={INK} strokeWidth={SW} />
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1={0} y1={-125} x2={0} y2={-105} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-95} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${clockSpin})`} />
            <line x1={0} y1={0} x2={0} y2={-65} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${clockSpin / 12})`} />
            <circle r={12} fill={INK} />
          </g>
          {f >= ap - 2 && (
            <g transform="translate(300,800)">
              <rect x={-170} y={-70} width={340} height={130} rx={30} fill="#141020" stroke={INK} strokeWidth={SW} />
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill="#ff6b6b">
                {hours} h
              </text>
            </g>
          )}
          {/* encimera + vela */}
          <rect x={780} y={1180} width={360} height={300} fill="#8a6a50" stroke={INK} strokeWidth={SW} />
          <rect x={760} y={1160} width={400} height={30} rx={8} fill="#b08a68" stroke={INK} strokeWidth={SW} />
          <Candle x={960} y={1160} f={f} s={1.1} />
          <Fridge x={560} y={1500} open={open} f={f} />
          {/* ventana nocturna */}
          <g transform="translate(1400,520)">
            <rect x={-200} y={-200} width={400} height={360} rx={16} fill="#101632" stroke={INK} strokeWidth={SW} />
            <circle cx={90} cy={-100} r={34} fill="#f4f0dc" />
            <line x1={0} y1={-200} x2={0} y2={160} stroke={INK} strokeWidth={SW} />
            <line x1={-200} y1={-20} x2={200} y2={-20} stroke={INK} strokeWidth={SW} />
          </g>
          <Stove x={1520} y={1700} f={f} />
          <Shadow cx={1880} cy={1890} rx={120} />
          <Vecina
            f={f}
            x={1880}
            y={1890}
            scale={0.85}
            flip
            mouth="sad"
            brows="worried"
            armR={[-70, -60 + wob(f, 7, 25)]}
            itemR={<path d="M0,0 L-50,-80 Q0,-110 50,-80 Z" fill="#e8c27a" stroke={INK} strokeWidth={5} />}
            lookX={-1}
            dim={0.1}
          />
        </Stage>
      </Camera>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 30%, rgba(5,3,15,0.55) 100%)" }} />
      <SourceTag text="NBC News · mar 2026" delay={6} />
      <Grain seed={7} vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ---------------- 8. ÉXODO ---------------- */
export const S8Exodo: React.FC<SceneProps> = ({ f, wf }) => {
  const est = wf("estima");
  const pct = wf("24");
  const card = tw(f, [est - 6, est + 8], [0, 1], Easing.out(Easing.back(1.4)));
  const gone = [3, 8, 11, 17, 19, 22];
  return (
    <AbsoluteFill>
      <Stage>
        <SharedDefs />
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b2d6e" />
            <stop offset="0.55" stopColor="#c45f8a" />
            <stop offset="1" stopColor="#ffb36b" />
          </linearGradient>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5d4f9a" />
            <stop offset="1" stopColor="#24305e" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1160} fill="url(#dusk)" />
        <circle cx={540} cy={1160} r={150} fill="#ffd27a" stroke={INK} strokeWidth={SW} />
        <circle cx={540} cy={1160} r={320} fill="#ffcf8a" opacity={0.3} filter="url(#softblur)" />
        <rect y={1160} width={1080} height={320} fill="url(#sea)" stroke={INK} strokeWidth={SW} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${-100 + ((f * 2 + i * 240) % 1300)},${1200 + i * 55} q30,-14 60,0`} stroke="#f3c6a0" strokeWidth={5} fill="none" opacity={0.6} />
        ))}
        <Plane x={-150 + f * 7} y={900 - f * 3.2} s={1.1} r={-18} />
        {/* Malecón */}
        <rect y={1450} width={1080} height={110} fill="#c9b7a2" stroke={INK} strokeWidth={SW} />
        <rect y={1560} width={1080} height={360} fill="#9a8a8a" stroke={INK} strokeWidth={SW} />
        {/* gente que se va con maletas */}
        {[0, 1, 2, 3].map((i) => {
          const px = -120 + ((f * 4.2 + i * 300) % 1500);
          const bob = Math.abs(Math.sin((f + i * 10) * 0.35)) * 10;
          const col = ["#2a1f3a", "#33254a", "#271c35", "#3a2a52"][i];
          return (
            <g key={i} transform={`translate(${px},${1830 - bob}) scale(${1.3 + (i % 2) * 0.15})`}>
              <PersonIcon x={0} y={0} s={2.2} color={col} />
              <Suitcase x={70} y={bob / 1.3} s={0.7} color={["#d9772b", "#3fa3a0", "#c94f6d", "#e0b040"][i]} />
            </g>
          );
        })}
      </Stage>
      {card > 0 && (
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: 320,
            transform: `scale(${card})`,
            background: "rgba(18,12,28,0.88)",
            border: `7px solid ${INK}`,
            borderRadius: 40,
            padding: "26px 30px 30px",
            boxShadow: "0 14px 0 rgba(0,0,0,0.35)",
          }}
        >
          <svg viewBox="0 0 800 600" width="100%">
            {Array.from({ length: 25 }).map((_, i) => {
              const r = Math.floor(i / 5);
              const c = i % 5;
              const k = gone.indexOf(i);
              const fade = k >= 0 ? tw(f, [pct - 6 + k * 3, pct + 4 + k * 3], [0, 1]) : 0;
              return (
                <PersonIcon key={i} x={80 + c * 160} y={105 + r * 112 + fade * 30} s={0.78} color={k >= 0 && fade > 0.5 ? "#55506a" : "#ffd23f"} o={1 - fade * 0.75} />
              );
            })}
          </svg>
          <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 110, lineHeight: 1, color: "#ff6b6b", WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke fill", opacity: f >= pct ? 1 : 0.15 }}>
            −24 %
          </div>
          <div style={{ textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 38, color: "#fff" }}>población estimada, 2020 → 2024</div>
        </div>
      )}
      {f >= est - 6 && <SourceTag text="J. C. Albizu-Campos · estimación" delay={est} top={200} />}
      <Grain seed={8} />
    </AbsoluteFill>
  );
};

/* ---------------- 9. EL GIRO ---------------- */
export const S9Giro: React.FC<SceneProps> = ({ f, wf }) => {
  const out = wf("apagón");
  const misma = wf("misma");
  const zoom = interpolate(f, [0, out - 6, out + 30], [2.3, 2.3, 1.0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sign = tw(f, [misma - 4, misma + 8], [0, 1], Easing.out(Easing.back(2.2)));
  const glow = 0.5 + 0.5 * Math.sin(f * 0.2);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Camera zoom={zoom} x={interpolate(zoom, [1, 2.3], [540, 330])} y={interpolate(zoom, [1, 2.3], [960, 1130])}>
        <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 540px 0 0)" }}>
          <PostalArt f={f + 300} tourist={false} carX={2000} notes />
        </div>
        <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 0 0 540px)" }}>
          <StreetArt f={f} night />
        </div>
        <Stage>
          <SharedDefs />
          {/* Rey en su ventana a oscuras con vela */}
          <g>
            <Shadow cx={830} cy={1890} rx={120} />
            <Rey
              f={f}
              x={830}
              y={1890}
              scale={0.8}
              mouth="neutral"
              brows="worried"
              lookX={-1}
              armR={[-20, -120]}
              itemR={<Candle x={0} y={10} f={f} s={0.9} />}
              dim={0.35}
            />
          </g>
          {/* turista haciendo selfie */}
          <Shadow cx={300} cy={1890} rx={120} />
          <Tourist
            f={f}
            x={300}
            y={1890}
            scale={0.8}
            mouth="grin"
            headTilt={-6}
            armR={[-150, 30]}
            lookX={0.6}
            lookY={-0.4}
            itemR={
              <Phone x={0} y={-60} s={0.55} r={-10}>
                <circle cx={0} cy={-20} r={34} fill={C.touristSkin} stroke={INK} strokeWidth={4} />
                <path d="M-20,-10 Q0,10 20,-10" stroke={INK} strokeWidth={4} fill="none" />
                <rect x={-50} y={40} width={100} height={56} fill="#ffcf4d" />
              </Phone>
            }
          />
          {/* farola divisoria con cartel */}
          <rect x={528} y={700} width={24} height={1200} fill="#2a2a38" stroke={INK} strokeWidth={5} />
          <circle cx={540} cy={690} r={34} fill={`rgba(255,230,150,${0.3 + 0.2 * glow})`} stroke={INK} strokeWidth={5} />
          <g transform={`translate(540,960) scale(${sign}) rotate(-4)`}>
            <rect x={-230} y={-60} width={460} height={120} rx={14} fill="#2f6fb5" stroke={INK} strokeWidth={SW} />
            <rect x={-215} y={-46} width={430} height={92} rx={8} fill="none" stroke="#fff" strokeWidth={5} />
            <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={62} fill="#fff">
              LA MISMA CALLE
            </text>
          </g>
        </Stage>
      </Camera>
      <AbsoluteFill style={{ background: "#fff", opacity: tw(f, [-8, 2], [0.9, 0]) * (f < 2 ? 1 : 0) }} />
      <Grain seed={9} />
    </AbsoluteFill>
  );
};

/* ---------------- 10. FINAL ---------------- */
export const S10Final: React.FC<SceneProps> = ({ f, wf, dur }) => {
  const d = wf("detrás");
  const flip = tw(f, [d - 4, d + 18], [0, 1], Easing.inOut(Easing.cubic));
  const title = tw(f, [d + 14, d + 26], [0, 1], Easing.out(Easing.back(1.8)));
  const endCard = tw(f, [dur - 32, dur - 22], [0, 1]);
  return (
    <AbsoluteFill>
      <Table />
      <Postcard
        scale={0.7 + 0.02 * Math.sin(f / 30)}
        rotate={wob(f, 120, 3) - 2}
        flip={flip}
        front={<PostalArt f={f + 500} carX={500} touristRaise={1} />}
        back={<StreetArt f={f} night rey candle reyPose={{ mouth: "sad", brows: "worried", armR: [-20, -120], itemR: <Candle x={0} y={10} f={f} s={0.9} />, dim: 0.3 }} />}
      />
      <div
        style={{
          position: "absolute",
          top: 140,
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `scale(${title})`,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 92,
          lineHeight: 1.02,
          color: "#fff",
          WebkitTextStroke: `14px ${INK}`,
          paintOrder: "stroke fill",
        }}
      >
        Mira detrás
        <br />
        <span style={{ color: C.gold }}>de la postal.</span>
      </div>
      {endCard > 0 && (
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            bottom: 300,
            opacity: endCard,
            transform: `translateY(${(1 - endCard) * 40}px)`,
            background: "rgba(18,12,28,0.9)",
            border: `6px solid ${INK}`,
            borderRadius: 30,
            padding: "22px 30px",
            fontFamily: FONT,
            color: "#fff",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 36, color: C.gold }}>FUENTES</div>
          <div style={{ fontWeight: 600, fontSize: 29, lineHeight: 1.3 }}>
            ONEI, Salario medio en cifras 2025 · elTOQUE, tasa informal · France 24/AFP, 19 sep 2026 · Reuters, 13 jul 2026 · NBC News, mar 2026 · J. C. Albizu-Campos, estimación demográfica 2024
          </div>
          <div style={{ fontWeight: 600, fontSize: 24, opacity: 0.7, marginTop: 6 }}>Personajes y escenas ilustrativos.</div>
        </div>
      )}
      <Grain seed={10} />
    </AbsoluteFill>
  );
};
