import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Barrel, Bill, Bolt, Cloud, Coin, House, Lock, Palace, PriceTag, Pumpjack } from "../art/props";
import { DriftClouds, Hills, Motes, Rays, Sky, Stage, Sun } from "../art/env";
import { BigText, Chip } from "../art/ui";
import { LUIS, Person, PersonLook, blinkAt } from "../art/Person";
import { at, clamp, ease, easeOut, INK, OUTLINE, pop, rand, tween, W, wobble } from "../lib";

const s = { stroke: INK, strokeWidth: OUTLINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/* ------------------------------------------------------------------ */
/* 4. MODELO — oil money pays for everything                            */
/* ------------------------------------------------------------------ */
const TOWN: PersonLook[] = [
  { skin: "#e2b48a", hair: "#4a2d1c", shirt: "#4e8fd6", pants: "#2f4e7a", shoes: "#2b2b2b", hairStyle: "long" },
  { skin: "#8d5b3c", hair: "#1c1410", shirt: "#e2a23b", pants: "#5b4a3a", shoes: "#2b2b2b", hairStyle: "curly" },
  { skin: "#f0c9a0", hair: "#6b4a2b", shirt: "#59b36a", pants: "#34573c", shoes: "#2b2b2b", hairStyle: "short" },
  { skin: "#b98258", hair: "#2a1a14", shirt: "#b45ad1", pants: "#4d2e5a", shoes: "#2b2b2b", hairStyle: "bun" },
];

export const Modelo: React.FC = () => {
  const f = useCurrentFrame();
  const caro = at("modelo", 15.3);
  const chav = at("modelo", 15.9);
  const ctrl = at("modelo", 17.95);
  const expr = at("modelo", 19.05);
  const gasto = at("modelo", 19.85);
  const camX = interpolate(f, [0, chav, chav + 30], [330, 600, 540], { ...clamp, easing: ease });
  const camY = interpolate(f, [0, chav, chav + 30], [950, 900, 960], { ...clamp, easing: ease });
  const zoom = interpolate(f, [0, chav, chav + 30, ctrl - 6, ctrl + 10], [1.35, 1.2, 1.0, 1.0, 0.92], {
    ...clamp,
    easing: ease,
  });
  const PIPE = "M 250 830 Q 420 700 560 760 Q 640 790 680 860";
  const pipePt = (t: number) => {
    // two quadratic halves
    const q = (a: number[], b: number[], c: number[], u: number) => [
      (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0],
      (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1],
    ];
    return t < 0.5 ? q([250, 830], [420, 700], [560, 760], t * 2) : q([560, 760], [640, 790], [680, 860], (t - 0.5) * 2);
  };
  const cards = [
    { t: ctrl, label: "CONTROL DE PRECIOS", x: 190 },
    { t: expr, label: "EXPROPIACIONES", x: 540 },
    { t: gasto, label: "GASTO SIN AHORRO", x: 890 },
  ];

  return (
    <>
      <Stage
        camera={{ zoom, x: camX, y: camY }}
        bg={
          <>
            <Sky id="modelSky" top="#6ec3f0" bottom="#d8f1ff" />
            <Sun x={900} y={300} r={100} />
            <Rays x={900} y={260} opacity={0.5} />
          </>
        }
      >
        <DriftClouds y={420} />
        <Hills y={1000} color="#8fd07c" amp={50} seed={1} />
        <rect x={-600} y={1080} width={2400} height={1200} fill="#76b865" />
        <g transform="translate(200 1080) scale(0.6)">
          <Pumpjack phase={f * 0.22} />
        </g>
        {/* pipe */}
        <path d={PIPE} fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
        <path d={PIPE} fill="none" stroke="#9aa3b5" strokeWidth={32} strokeLinecap="round" />
        {Array.from({ length: 6 }).map((_, i) => {
          const t = ((f / 40 + i / 6) % 1);
          const [x, y] = pipePt(t);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <Coin r={16} />
            </g>
          );
        })}
        <g transform={`translate(760 1070) scale(${0.62 * (0.9 + 0.1 * pop(f, chav, 8))})`}>
          <Palace />
        </g>
        {/* coins spraying out over the town */}
        {f > chav + 10 &&
          Array.from({ length: 16 }).map((_, i) => {
            const life = 50;
            const t = ((f - chav - 10 + i * (life / 16)) % life) / life;
            const dir = rand(i) * 2 - 1;
            const x = 760 + dir * 420 * t;
            const y = 700 - 260 * t + 620 * t * t;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${f * 8 + i * 40})`} opacity={1 - t * 0.4}>
                <Coin r={20} />
              </g>
            );
          })}
        {TOWN.map((look, i) => (
          <g key={i} transform={`translate(${380 + i * 170} 1330) scale(0.36)`}>
            <Person
              look={look}
              expression={f > ctrl + 40 ? "worried" : "happy"}
              armL={f > chav + 10 && f < ctrl ? 120 + wobble(f, 1.5, 15, i) : 10}
              armR={f > chav + 10 && f < ctrl ? 120 + wobble(f, 1.5, 15, i + 1) : 10}
              blink={blinkAt(f, i)}
              look_y={-0.8}
              headTilt={wobble(f, 0.5, 4, i)}
            />
          </g>
        ))}
        <Motes />
      </Stage>

      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 230) scale(${pop(f, caro) * (f > ctrl - 4 ? 1 - tween(f, ctrl - 4, ctrl + 4, 0, 1) : 1)})`}>
          <Chip text="BARRIL A MÁS DE $100" size={56} bg="#2b2f3a" color="#ffd84a" />
        </g>
        {cards.map((c, i) => {
          const p = pop(f, c.t, 10);
          if (f < c.t) return null;
          return (
            <g key={i} transform={`translate(${c.x} 330) scale(${p})`}>
              <rect x={-160} y={-170} width={320} height={300} rx={36} fill="#fff8e6" {...s} />
              {i === 0 && (
                <g>
                  <g transform="translate(-10 -50) rotate(-12) scale(0.8)">
                    <PriceTag text="$ ✕" />
                  </g>
                  <g transform={`translate(60 ${-10 - (1 - pop(f, c.t + 8)) * 80})`}>
                    <Lock />
                  </g>
                </g>
              )}
              {i === 1 && (
                <g transform={`translate(0 -50)`}>
                  <rect x={-110} y={-70} width={220} height={140} rx={10} fill="#e9d7b5" {...s} />
                  <path d="M -110 -70 L -90 -110 L 90 -110 L 110 -70 Z" fill="#d2463b" {...s} />
                  <g transform={`rotate(-14) scale(${1.6 - 0.6 * pop(f, c.t + 6, 7)})`} opacity={pop(f, c.t + 6)}>
                    <rect x={-120} y={-30} width={240} height={60} rx={8} fill="none" stroke="#d2232a" strokeWidth={8} />
                    <text textAnchor="middle" y={14} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={34} fill="#d2232a">
                      EXPROPIADO
                    </text>
                  </g>
                </g>
              )}
              {i === 2 && (
                <g transform="translate(0 -40)">
                  <path d="M -70 -80 L 70 -80 L 80 70 Q 0 96 -80 70 Z" fill="#dff3ff" opacity={0.9} {...s} />
                  <rect x={-80} y={-110} width={160} height={34} rx={10} fill="#c9a26b" {...s} />
                  <text textAnchor="middle" y={10} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={30} fill={INK}>
                    AHORRO
                  </text>
                  <g transform={`translate(${wobble(f, 0.6, 30)} ${50 + wobble(f, 1.2, 8)})`} opacity={0.8}>
                    <circle r={6} fill={INK} />
                    <ellipse cx={-6} cy={-8} rx={8} ry={5} fill="#fff" stroke={INK} strokeWidth={2} />
                  </g>
                </g>
              )}
              <text textAnchor="middle" y={100} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={i === 0 ? 26 : 30} fill={INK}>
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 5. DESPLOME — price crash + production collapse                      */
/* ------------------------------------------------------------------ */
// Rough Brent annual averages ($/bbl), 2004–2016 — illustrative shape.
const PRICES = [38, 55, 65, 72, 97, 62, 80, 111, 112, 109, 99, 52, 44];

export const Desplome: React.FC = () => {
  const f = useCurrentFrame();
  const crash = at("desplome", 22.7);
  const prod = at("desplome", 24.05);
  const fell = at("desplome", 26.3);
  const swap = tween(f, prod - 10, prod + 6, 0, 1);
  const shakeX = f > crash && f < crash + 14 ? wobble(f, 9, 10) : 0;

  const gx = (i: number) => 150 + i * 63;
  const gy = (v: number) => 1100 - v * 5.2;
  const drawn = tween(f, 0, crash + 12, 1, PRICES.length - 0.001, ease);
  const pts: string[] = [];
  for (let i = 0; i < Math.floor(drawn) + 1; i++) {
    const v = i === Math.floor(drawn) ? PRICES[i] + (PRICES[Math.min(i + 1, 12)] - PRICES[i]) * (drawn % 1) : PRICES[i];
    const x = i === Math.floor(drawn) ? gx(i) + 63 * (drawn % 1) : gx(i);
    pts.push(`${x},${gy(v)}`);
  }
  const head = pts[pts.length - 1].split(",").map(Number);
  const crashing = drawn > 10;

  const barrels = 6;
  const keep = f < fell ? barrels : 1;

  return (
    <>
      <Stage
        camera={{ zoom: 1, x: 540 - shakeX, y: 960 }}
        bg={<Sky id="crashSky" top={crashing ? "#3b2a4a" : "#27405f"} bottom={crashing ? "#a5404a" : "#4f7aa6"} />}
      >
        <g opacity={1 - swap} transform={`translate(0 ${-swap * 300})`}>
          <rect x={80} y={420} width={920} height={800} rx={40} fill="#fdf8ec" {...s} />
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M 140 ${gy(k * 40)} L 980 ${gy(k * 40)}`} stroke="#d9cfb8" strokeWidth={4} />
          ))}
          {[0, 40, 80, 120].map((v) => (
            <text key={v} x={130} y={gy(v) + 12} textAnchor="end" fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={30} fill="#8a7f6a">
              {v === 0 ? "" : `$${v}`}
            </text>
          ))}
          {["2004", "2008", "2012", "2016"].map((y, k) => (
            <text key={y} x={gx(k * 4)} y={1170} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={32} fill="#5c5446">
              {y}
            </text>
          ))}
          <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={pts.join(" ")} fill="none" stroke={crashing ? "#e8433a" : "#2f9e6a"} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
          <g transform={`translate(${head[0]} ${head[1]})`}>
            <Coin r={34} />
          </g>
          {f > crash && (
            <g transform={`translate(${gx(10.5)} 620) scale(${pop(f, crash)})`}>
              <Chip text="2014: −70%" size={56} bg="#e8433a" color="#fff" />
            </g>
          )}
          <g transform="translate(540 520)">
            <text textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={44} fill={INK}>
              PRECIO DEL BARRIL
            </text>
          </g>
        </g>

        {swap > 0 && (
          <g opacity={swap} transform={`translate(0 ${(1 - swap) * 300})`}>
            <g transform="translate(540 380)">
              <BigText text="PRODUCCIÓN DE PETRÓLEO" size={62} fill="#ffd84a" />
            </g>
            <g transform="translate(540 1220) scale(0.7)">
              <Pumpjack phase={f < fell ? f * 0.2 : fell * 0.2 + Math.min((f - fell) * 0.05, 0.6)} rust={tween(f, fell - 10, fell + 20, 0, 1)} />
            </g>
            {Array.from({ length: barrels }).map((_, i) => {
              const gone = i >= keep;
              const fallT = gone ? tween(f, fell + i * 3, fell + i * 3 + 24, 0, 1, ease) : 0;
              const appear = pop(f, prod + i * 4, 10);
              return (
                <g
                  key={i}
                  transform={`translate(${200 + i * 136} ${860 + fallT * 700}) rotate(${fallT * 80 * (i % 2 ? 1 : -1)}) scale(${0.9 * appear})`}
                  opacity={1 - fallT}
                >
                  <Barrel />
                </g>
              );
            })}
            <g transform={`translate(540 ${f < fell ? 600 : 600})`}>
              {f < fell ? (
                <g transform={`scale(${pop(f, prod + 4)})`}>
                  <Chip text="1998: 3.000.000 BARRILES/DÍA" size={44} bg="#2f9e6a" color="#fff" />
                </g>
              ) : (
                <g transform={`scale(${pop(f, fell)})`}>
                  <Chip text="2020: < 500.000 BARRILES/DÍA" size={44} bg="#e8433a" color="#fff" />
                </g>
              )}
            </g>
          </g>
        )}
      </Stage>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6. INFLACIÓN — economy shrinks, prices explode                       */
/* ------------------------------------------------------------------ */
export const Inflacion: React.FC = () => {
  const f = useCurrentFrame();
  const quarters = at("inflacion", 28.9);
  const y2018 = at("inflacion", 31.05);
  const sup = at("inflacion", 32.7);
  const swap = tween(f, y2018 - 8, y2018 + 4, 0, 1);
  const pct = tween(f, sup, sup + 45, 0, 130060, easeOut);
  const price = Math.round(10 ** tween(f, y2018, y2018 + 110, 2, 7.5));

  const slice = (a0: number, a1: number, r: number) => {
    const p = (a: number) => [Math.cos((a - 90) * (Math.PI / 180)) * r, Math.sin((a - 90) * (Math.PI / 180)) * r];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M 0 0 L ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
  };

  return (
    <>
      {swap < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - swap }}>
          <Stage camera={{ zoom: tween(f, 0, 90, 1.08, 1), x: 540, y: 960 }} bg={<Sky id="pieSky" top="#2a2140" bottom="#5c3a5e" />}>
            <g transform="translate(540 230)">
              <BigText text="LA ECONOMÍA" size={96} fill="#ffd84a" />
            </g>
            <g transform="translate(540 760)">
              {/* remaining quarter */}
              <path d={slice(0, 90, 300)} fill="#f2b632" {...s} />
              {[0, 1, 2].map((k) => {
                const t = tween(f, quarters + k * 5, quarters + k * 5 + 40, 0, 1, ease);
                const dir = [1, 0.2, -1][k];
                return (
                  <g key={k} transform={`translate(${dir * 260 * t} ${t * t * 900}) rotate(${dir * 40 * t})`} opacity={1 - t}>
                    <path d={slice(90 + k * 90, 180 + k * 90, 300)} fill="#f2b632" {...s} />
                    {[0, 1, 2].map((j) => (
                      <circle
                        key={j}
                        cx={Math.cos(((135 + k * 90 - 90 + j * 20 - 20) * Math.PI) / 180) * (120 + j * 50)}
                        cy={Math.sin(((135 + k * 90 - 90 + j * 20 - 20) * Math.PI) / 180) * (120 + j * 50)}
                        r={14}
                        fill="#d98d1e"
                      />
                    ))}
                  </g>
                );
              })}
              <circle r={300} fill="none" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={6} strokeDasharray="20 18" />
            </g>
            {f > quarters + 10 && (
              <g transform={`translate(540 1170) scale(${pop(f, quarters + 10)})`}>
                <Chip text="PIB: −75% (2013–2021)" size={54} bg="#e8433a" color="#fff" />
              </g>
            )}
          </Stage>
        </div>
      )}

      {swap > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: swap }}>
          <Stage
            camera={{ zoom: tween(f, y2018, y2018 + 120, 1.0, 1.12), x: 540, y: 940 }}
            bg={<Sky id="shopSky" top="#f6e3c4" bottom="#e7c79a" />}
          >
            {/* shop wall + shelves */}
            <rect x={-200} y={1240} width={1500} height={900} fill="#b9875a" {...s} />
            {[560, 820].map((y) => (
              <g key={y}>
                <rect x={60} y={y} width={960} height={26} fill="#8a5a36" {...s} />
              </g>
            ))}
            {[120, 300, 760].map((x, i) => (
              <g key={x} transform={`translate(${x} 560)`}>
                <rect x={-50} y={-140} width={100} height={140} rx={10} fill={["#f4f1e6", "#e94f3d", "#f4f1e6"][i]} {...s} />
                <text y={-60} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={22} fill={INK}>
                  {["HARINA", "ARROZ", "HARINA"][i]}
                </text>
              </g>
            ))}
            <path d="M 420 820 L 450 790 M 600 820 L 640 800" {...s} strokeWidth={4} opacity={0.4} />
            {/* price tag flipping */}
            <g transform={`translate(540 ${460}) rotate(${wobble(f, 2, 3)})`}>
              <PriceTag text={`Bs ${price.toLocaleString("es-VE")}`} color="#fff1a8" />
            </g>
            {/* Luis */}
            <g transform={`translate(380 1500) scale(0.78)`}>
              <Person
                look={LUIS}
                expression={f > sup ? "surprised" : "worried"}
                armL={40 + wobble(f, 0.8, 4)}
                armR={30}
                blink={blinkAt(f, 2)}
                look_y={-0.9}
                look_x={0.6}
                headTilt={wobble(f, 0.5, 3)}
              />
            </g>
            {/* bills piling in his hands / raining */}
            {Array.from({ length: 14 }).map((_, i) => {
              const t = ((f - y2018 + i * 7) % 60) / 60;
              if (f < y2018) return null;
              return (
                <g key={i} transform={`translate(${120 + rand(i) * 840} ${-80 + t * 1500})`} opacity={0.95}>
                  <Bill rot={wobble(f, 0.8, 30, i)} />
                </g>
              );
            })}
          </Stage>
          <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform="translate(540 210)">
              <g transform={`scale(${pop(f, y2018)})`}>
                <Chip text="2018" size={70} bg="#2b2f3a" color="#ffd84a" />
              </g>
            </g>
            {f > sup - 2 && (
              <g transform={`translate(600 900) rotate(-6) scale(${pop(f, sup, 8)})`}>
                <BigText text={`+${Math.round(pct).toLocaleString("es-VE")}%`} size={120} fill="#ff5a4a" />
                <g transform="translate(0 70)">
                  <BigText text="INFLACIÓN" size={56} />
                </g>
              </g>
            )}
          </svg>
        </div>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7. SANCIONES — storm over an already cracked house                   */
/* ------------------------------------------------------------------ */
export const Sanciones: React.FC = () => {
  const f = useCurrentFrame();
  const agr = at("sanciones", 35.7);
  const pero = at("sanciones", 36.8);
  const cloudX = tween(f, 0, 22, 1500, 700, easeOut);
  const flash = (f > agr && f < agr + 4) || (f > agr + 14 && f < agr + 17);
  const zoom = tween(f, pero - 4, pero + 22, 1.0, 1.7);
  const camX = tween(f, pero - 4, pero + 22, 540, 540);
  const camY = tween(f, pero - 4, pero + 22, 980, 1240);

  return (
    <Stage
      camera={{ zoom, x: camX, y: camY }}
      bg={<Sky id="stormSky" top={flash ? "#c9c3ff" : "#2c2f45"} bottom={flash ? "#ffffff" : "#5b6078"} />}
    >
      <Hills y={1300} color="#47604a" amp={30} seed={6} />
      <rect x={-600} y={1360} width={2400} height={900} fill="#3b5240" />
      {/* rain */}
      {Array.from({ length: 50 }).map((_, i) => {
        const x = (i * 97) % 1300 - 100;
        const y = ((i * 211 + f * 38) % 1800) - 200;
        return <path key={i} d={`M ${x} ${y} l -14 50`} stroke="#b8c7e8" strokeWidth={4} opacity={0.5} strokeLinecap="round" />;
      })}
      <g transform="translate(540 1400) scale(1.25)">
        <House crack={0} />
        {/* old crack, already there before the storm */}
        <path
          d="M -150 0 L -130 -50 L -160 -100 L -120 -150 L -140 -190"
          fill="none"
          stroke={f > pero ? "#ffd84a" : INK}
          strokeWidth={f > pero ? 12 : 8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 180 0 L 160 -40 L 190 -80 L 170 -120"
          fill="none"
          stroke={f > pero ? "#ffd84a" : INK}
          strokeWidth={f > pero ? 12 : 8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* new crack from the storm */}
        <path
          d="M -20 -470 L 10 -390 L -30 -310 L 20 -240"
          fill="none"
          {...s}
          strokeWidth={8}
          strokeDasharray={300}
          strokeDashoffset={300 * (1 - tween(f, agr, agr + 16, 0, 1))}
        />
      </g>
      {f > agr && f < agr + 6 && (
        <g transform="translate(560 640) scale(1.4)">
          <Bolt />
        </g>
      )}
      {f > agr + 14 && f < agr + 19 && (
        <g transform="translate(360 640) scale(1.1)">
          <Bolt />
        </g>
      )}
      <g transform={`translate(${cloudX} ${470 + wobble(f, 0.5, 10)})`}>
        <Cloud dark scale={1.5} />
        <g transform="translate(0 0)">
          <text textAnchor="middle" y={-10} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} fill="#fff">
            SANCIONES
          </text>
          <text textAnchor="middle" y={44} fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={36} fill="#cfd5ea">
            2017 – 2019
          </text>
        </g>
      </g>
      {f > pero + 8 && (
        <g transform={`translate(540 1110) scale(${pop(f, pero + 8) / 1.7})`}>
          <Chip text="LA CRISIS VENÍA DESDE 2014" size={50} bg="#ffd84a" />
        </g>
      )}
    </Stage>
  );
};
