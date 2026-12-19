import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { House, Suitcase, Thermometer } from "../art/props";
import { DriftClouds, Hills, Motes, Rays, Sky, Stage, Sun } from "../art/env";
import { BigText, Bubble, Chip } from "../art/ui";
import { LUIS, Person, PersonLook, blinkAt } from "../art/Person";
import { at, clamp, ease, easeOut, INK, OUTLINE, pop, tween, W, wobble } from "../lib";

const s = { stroke: INK, strokeWidth: OUTLINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const WALKERS: PersonLook[] = [
  { skin: "#e2b48a", hair: "#4a2d1c", shirt: "#4e8fd6", pants: "#2f4e7a", shoes: "#2b2b2b", hairStyle: "long" },
  { skin: "#8d5b3c", hair: "#1c1410", shirt: "#e2a23b", pants: "#5b4a3a", shoes: "#2b2b2b", hairStyle: "curly" },
  { skin: "#f0c9a0", hair: "#6b4a2b", shirt: "#59b36a", pants: "#34573c", shoes: "#2b2b2b", hairStyle: "short" },
  { skin: "#b98258", hair: "#2a1a14", shirt: "#b45ad1", pants: "#4d2e5a", shoes: "#2b2b2b", hairStyle: "bun" },
  { skin: "#c48a62", hair: "#3a2418", shirt: "#e05d5d", pants: "#3b3b4f", shoes: "#2b2b2b", hairStyle: "short" },
];

/* ------------------------------------------------------------------ */
/* 8. LUIS — doing the maths, then crossing on foot                     */
/* ------------------------------------------------------------------ */
export const Luis: React.FC = () => {
  const f = useCurrentFrame();
  const name = at("luis", 39.2);
  const cuentas = at("luis", 41.1);
  const cruz = at("luis", 41.75);
  const swap = tween(f, cruz - 6, cruz + 6, 0, 1);

  return (
    <>
      {swap < 1 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - swap }}>
          <Stage
            camera={{ zoom: tween(f, 0, cruz, 1.15, 1.35), x: 540, y: 960 }}
            bg={<Sky id="roomSky" top="#2b2742" bottom="#4a3d5c" />}
          >
            {/* room: window with night, lamp glow */}
            <rect x={640} y={300} width={300} height={380} rx={10} fill="#1b2a4a" {...s} />
            <path d="M 790 300 L 790 680 M 640 490 L 940 490" {...s} strokeWidth={6} />
            <circle cx={720} cy={380} r={30} fill="#f6f0c8" />
            <circle cx={260} cy={560} r={260} fill="#ffcf7a" opacity={0.22} />
            <path d="M 200 460 L 320 460 L 290 380 L 230 380 Z" fill="#ffcf7a" {...s} />
            <path d="M 260 460 L 260 1000" {...s} strokeWidth={8} />
            {/* table */}
            <rect x={60} y={1180} width={960} height={50} rx={12} fill="#8a5a36" {...s} />
            <rect x={-100} y={1230} width={1300} height={800} fill="#3d3050" />
            <g transform="translate(540 1720) scale(1.05)">
              <Person
                look={LUIS}
                expression={f > cuentas ? "sad" : "worried"}
                armL={150 + wobble(f, 0.7, 4)}
                armR={30 + (f > cuentas - 10 ? 0 : wobble(f, 3, 6))}
                blink={blinkAt(f, 4)}
                look_y={f > cuentas ? -0.8 : 0.8}
                headTilt={f > cuentas ? -4 : 6}
              />
            </g>
            {/* notebook + calculator on the table */}
            <g transform="translate(700 1150) rotate(-6)">
              <rect x={-110} y={-50} width={220} height={80} rx={10} fill="#fff" {...s} />
              <path d="M -80 -20 L 60 -20 M -80 4 L 30 4" stroke="#7a87a8" strokeWidth={6} />
            </g>
            <g transform="translate(330 1150) rotate(8)">
              <rect x={-60} y={-80} width={120} height={110} rx={14} fill="#4b5263" {...s} />
              <rect x={-44} y={-66} width={88} height={30} rx={4} fill="#b9e5a5" />
            </g>
            {/* floating numbers */}
            {f < cuentas + 10 &&
              ["$3", "−", "Bs", "÷", "%", "$"].map((t, i) => (
                <text
                  key={i}
                  x={200 + i * 130 + wobble(f, 0.3, 18, i)}
                  y={560 - ((f * 2 + i * 50) % 260)}
                  textAnchor="middle"
                  fontFamily="Nunito, sans-serif"
                  fontWeight={900}
                  fontSize={60}
                  fill="#ffd84a"
                  opacity={0.65}
                  stroke={INK}
                  strokeWidth={8}
                  paintOrder="stroke"
                >
                  {t}
                </text>
              ))}
            {f > cuentas - 4 && (
              <g transform={`translate(560 520) scale(${pop(f, cuentas - 4) / 1.3})`}>
                <Bubble w={620} h={250}>
                  <text textAnchor="middle" y={-10} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={64} fill={INK}>
                    SUELDO {"<"} COMIDA
                  </text>
                  <text textAnchor="middle" y={64} fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={40} fill="#e8433a">
                    NO ALCANZA
                  </text>
                </Bubble>
              </g>
            )}
          </Stage>
          <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(540 210) scale(${pop(f, name)})`}>
              <Chip text="LUIS · ENFERMERO" size={64} bg="#2fb7a8" color="#fff" />
            </g>
          </svg>
        </div>
      )}

      {swap > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: swap }}>
          <Stage
            camera={{ zoom: tween(f, cruz, cruz + 60, 1.25, 1.0), x: 540, y: 900 }}
            bg={
              <>
                <Sky id="bridgeSky" top="#5a3d78" bottom="#ff9a6a" />
                <Sun x={540} y={980} r={170} color="#ffcf7a" />
                <Rays x={540} y={960} opacity={0.8} count={9} />
              </>
            }
          >
            <DriftClouds y={300} color="#ffd1b8" speed={0.5} />
            <Hills y={1000} color="#6b4a7a" amp={50} seed={3} />
            {/* river */}
            <rect x={-600} y={1080} width={2400} height={600} fill="#4a6fa5" />
            {/* bridge */}
            <rect x={-600} y={1150} width={2400} height={60} fill="#b8a48a" {...s} />
            {Array.from({ length: 14 }).map((_, i) => (
              <rect key={i} x={-300 + i * 140} y={1060} width={18} height={92} fill="#8a7a66" {...s} strokeWidth={4} />
            ))}
            <rect x={-600} y={1052} width={2400} height={16} fill="#8a7a66" {...s} strokeWidth={4} />
            {/* border sign */}
            <g transform="translate(900 900)">
              <rect x={-8} y={0} width={16} height={160} fill="#555" />
              <rect x={-130} y={-70} width={260} height={90} rx={12} fill="#2f6fd1" {...s} />
              <text textAnchor="middle" y={4} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={42} fill="#fff">
                FRONTERA
              </text>
            </g>
            {WALKERS.map((look, i) => {
              const x = ((f - cruz) * 3.2 + i * 230) % 1500 - 300;
              return (
                <g key={i} transform={`translate(${x} ${1170 - (i % 2) * 14}) scale(${0.34 + (i % 2) * 0.02})`}>
                  <Person look={look} walk={f * 0.33 + i} blink={blinkAt(f, i)} bag={i % 2 ? "suitcase" : "backpack"} look_x={1} expression="sad" armR={10} />
                </g>
              );
            })}
            <g transform={`translate(${380 + (f - cruz) * 2.4} 1200) scale(0.45)`}>
              <Person look={LUIS} walk={f * 0.33} blink={blinkAt(f, 9)} bag="backpack" look_x={1} expression="determined" />
            </g>
            <Motes />
          </Stage>
        </div>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 9. TALENTO — doctors, teachers, engineers walk away                  */
/* ------------------------------------------------------------------ */
const PROS: { look: PersonLook; label: string; t: number; color: string }[] = [
  {
    look: { skin: "#e2b48a", hair: "#3a2418", shirt: "#7fb2e0", pants: "#3a4a66", shoes: "#2b2b2b", hairStyle: "bun", outfit: "coat", accessory: "glasses" },
    label: "MÉDICOS",
    t: 44.1,
    color: "#3d6fd1",
  },
  {
    look: { skin: "#8d5b3c", hair: "#1c1410", shirt: "#e2a23b", pants: "#5b4a3a", shoes: "#2b2b2b", hairStyle: "curly", outfit: "shirt", accessory: "book" },
    label: "MAESTROS",
    t: 44.75,
    color: "#e2a23b",
  },
  {
    look: { skin: "#f0c9a0", hair: "#6b4a2b", shirt: "#59b36a", pants: "#34573c", shoes: "#2b2b2b", hairStyle: "short", outfit: "vest", accessory: "helmet" },
    label: "INGENIEROS",
    t: 45.45,
    color: "#f28c28",
  },
];

export const Talento: React.FC = () => {
  const f = useCurrentFrame();
  const fut = at("talento", 46.2);
  const zoom = tween(f, fut - 4, fut + 30, 1.0, 0.82);
  const dim = tween(f, fut, fut + 30, 0, 0.55);

  return (
    <Stage
      camera={{ zoom, x: 540, y: 960 }}
      bg={
        <>
          <Sky id="talSky" top="#7ab8d9" bottom="#f3d9a8" />
          <Sun x={880} y={520} r={110} />
          <Rays x={880} y={480} opacity={0.6} />
        </>
      }
    >
      <DriftClouds y={330} />
      {/* home town on the left */}
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${-60 + i * 230} ${1180 - (i % 2) * 20}) scale(${0.55 + (i % 2) * 0.1})`}>
            <House light={tween(f, fut, fut + 30, 0.8, 0)} />
          </g>
        ))}
        <rect x={-600} y={300} width={1100} height={1000} fill="#1d2238" opacity={dim} />
      </g>
      <Hills y={1180} color="#8cc57a" amp={30} seed={5} />
      <rect x={-600} y={1230} width={2400} height={900} fill="#c9a77a" {...s} />
      <path d="M -600 1320 L 2000 1320" stroke="#fff" strokeWidth={10} strokeDasharray="60 50" strokeDashoffset={-f * 6} />
      {PROS.map((p, i) => {
        const start = at("talento", p.t) - 14;
        const x = interpolate(f, [start, start + 140], [-150, 1250], clamp);
        const appear = f > start;
        return (
          <g key={i} transform={`translate(${x} ${1300 + i * 10}) scale(0.48)`} opacity={appear ? 1 : 0}>
            <Person look={p.look} walk={f * 0.34 + i} blink={blinkAt(f, i)} bag="suitcase" look_x={1} expression="sad" armR={8} />
            <g transform={`translate(0 ${-860 - i * 190}) scale(${2.2 * pop(f, start + 12)})`}>
              <Chip text={p.label} size={40} bg={p.color} color="#fff" />
            </g>
          </g>
        );
      })}
      {/* kid waving goodbye */}
      <g transform="translate(330 1290) scale(0.26)">
        <Person
          look={{ skin: "#c98b5e", hair: "#2a1a14", shirt: "#ffd84a", pants: "#3b5ba5", shoes: "#2b2b2b", hairStyle: "short" }}
          armR={150 + wobble(f, 2, 25)}
          blink={blinkAt(f, 7)}
          look_x={1}
          expression="sad"
        />
      </g>
      {f > fut && (
        <g transform={`translate(540 560) scale(${pop(f, fut) / 0.82})`}>
          <Chip text="SE VA EL FUTURO DEL PAÍS" size={52} bg="#2b2f3a" color="#ffd84a" />
        </g>
      )}
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 10. RETORNO — 2026, returns overtake departures (slowly)             */
/* ------------------------------------------------------------------ */
export const Retorno: React.FC = () => {
  const f = useCurrentFrame();
  const caida = at("retorno", 49.1);
  const regresan = at("retorno", 51.6);
  const poco = at("retorno", 53.6);
  const year = f < 14 ? "2025" : "2026";
  const flip = f < 14 ? tween(f, 6, 14, 1, 0) : tween(f, 14, 22, 0, 1);
  const out = tween(f, caida, regresan + 10, 0.85, 0.45, ease);
  const inn = tween(f, caida, regresan + 10, 0.2, 0.6, ease);
  const level = tween(f, regresan - 10, poco + 40, 0.93, 0.78, ease);
  const snailX = tween(f, poco, poco + 80, 160, 420);

  return (
    <Stage
      camera={{ zoom: tween(f, 0, 215, 1.0, 1.06), x: 540, y: 960 }}
      bg={<Sky id="retSky" top="#1f3d5e" bottom="#3f8f8a" />}
    >
      <g transform="translate(540 250)">
        <g transform={`scale(1 ${Math.max(0.02, flip)})`}>
          <BigText text={year} size={200} fill="#ffd84a" />
        </g>
      </g>
      {f > caida && (
        <g transform={`translate(540 400) scale(${pop(f, caida)})`}>
          <Chip text="ENERO 2026: CAE MADURO" size={50} bg="#ffffff" />
        </g>
      )}
      {/* thermometer cooling a little */}
      <g transform="translate(220 1240) scale(0.62)">
        <Thermometer level={level} color={`hsl(${tween(f, regresan, poco + 40, 5, 25)}, 85%, 55%)`} />
      </g>
      {/* bars */}
      <g transform="translate(400 580)">
        {[
          { label: "SE VAN", v: out, color: "#e8433a", dir: "→" },
          { label: "REGRESAN", v: inn, color: "#3fbf7f", dir: "←" },
        ].map((b, i) => (
          <g key={b.label} transform={`translate(0 ${i * 200})`}>
            <text x={0} y={-24} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={46} fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke">
              {b.label} {b.dir}
            </text>
            <rect x={0} y={0} width={600} height={90} rx={45} fill="rgba(0,0,0,0.25)" {...s} />
            <rect x={0} y={0} width={Math.max(90, 600 * b.v)} height={90} rx={45} fill={b.color} {...s} />
          </g>
        ))}
      </g>
      {f > regresan && (
        <g transform={`translate(700 960) scale(${pop(f, regresan)})`}>
          <Chip text="1ª VEZ EN 10 AÑOS · OIM" size={40} bg="#3fbf7f" color="#fff" />
        </g>
      )}
      {/* "poco a poco": a snail carrying a suitcase */}
      {f > poco - 4 && (
        <g transform={`translate(${snailX + 300} 1270) scale(${0.8 * pop(f, poco - 4)})`}>
          <ellipse cx={0} cy={0} rx={150} ry={30} fill="#d8b38a" {...s} />
          <path d="M 100 -10 Q 150 -60 130 -110" fill="none" {...s} strokeWidth={10} />
          <circle cx={130} cy={-114} r={10} fill={INK} />
          <circle cx={-20} cy={-80} r={80} fill="#c4553b" {...s} />
          <path d="M -20 -80 m -40 0 a 40 40 0 1 1 80 0 a 22 22 0 1 1 -44 0" fill="none" {...s} strokeWidth={6} />
          <g transform={`translate(-20 -175) rotate(${wobble(f, 1, 4)}) scale(0.5)`}>
            <Suitcase color="#4e8fd6" />
          </g>
        </g>
      )}
      {f > poco + 8 && (
        <g transform={`translate(720 1045) scale(${pop(f, poco + 8)})`}>
          <Chip text="RETORNO GRADUAL" size={44} bg="#ffd84a" />
        </g>
      )}
      <Motes />
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 11. FINAL — coming home when there is a future                       */
/* ------------------------------------------------------------------ */
export const Final: React.FC = () => {
  const f = useCurrentFrame();
  const vuelve = at("final", 57.3);
  const title = at("final", 58.5);
  const door = tween(f, vuelve - 4, vuelve + 16, 0, 1, easeOut);
  const luisX = tween(f, 0, vuelve + 10, 120, 560, ease);
  const walking = f < vuelve + 10;
  const zoom = interpolate(f, [0, vuelve, title], [1.15, 1.0, 1.0], { ...clamp, easing: ease });

  return (
    <>
      <Stage
        camera={{ zoom, x: 560, y: 980 }}
        bg={
          <>
            <Sky id="dawnSky" top="#7fb8e6" bottom="#ffd9a0" />
            <Sun x={300} y={900} r={140} color="#fff0b0" />
            <Rays x={300} y={860} opacity={0.6} count={9} />
          </>
        }
      >
        <DriftClouds y={330} speed={0.4} />
        <Hills y={1080} color="#9ad37f" amp={40} seed={8} />
        <rect x={-600} y={1180} width={2400} height={900} fill="#86c06d" />
        <path d="M -200 1300 Q 400 1260 760 1250" fill="none" stroke="#d9c39a" strokeWidth={70} strokeLinecap="round" />
        <g transform="translate(800 1240) scale(0.95)">
          <House light={door} door={door} />
        </g>
        {door > 0.1 && (
          <g opacity={door}>
            <Rays x={895} y={1150} opacity={0.9} count={5} />
          </g>
        )}
        <g transform={`translate(${luisX} 1300) scale(0.5)`}>
          <Person
            look={LUIS}
            walk={walking ? f * 0.3 : undefined}
            blink={blinkAt(f, 3)}
            bag="backpack"
            look_x={1}
            expression={f > vuelve ? "happy" : "neutral"}
            armR={f > vuelve + 12 ? 140 + wobble(f, 2, 14) : 10}
          />
        </g>
        {Array.from({ length: 6 }).map((_, i) => (
          <path
            key={i}
            d={`M ${120 + i * 160} ${1230 + (i % 2) * 40} q -10 -40 0 -60 q 10 20 0 60`}
            fill="#5fae5d"
            stroke={INK}
            strokeWidth={4}
            transform={`rotate(${wobble(f, 0.6, 6, i)} ${120 + i * 160} ${1230 + (i % 2) * 40})`}
          />
        ))}
        <Motes />
      </Stage>
      {f > title - 6 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(16,14,30,${tween(f, title - 6, title + 6, 0, 0.72)})`,
          }}
        >
          <svg width={W} height={1920}>
            <g transform={`translate(540 760) scale(${pop(f, title - 2, 9)})`}>
              <BigText text="EL TERMÓMETRO" size={118} fill="#ffd84a" />
              <g transform="translate(0 140)">
                <BigText text="NO MIENTE" size={150} />
              </g>
            </g>
            <g transform={`translate(540 1130) scale(${pop(f, title + 8)})`}>
              <Chip text="¿TÚ VOLVERÍAS?" size={58} bg="#ff6b4a" color="#fff" />
            </g>
          </svg>
        </div>
      )}
    </>
  );
};
