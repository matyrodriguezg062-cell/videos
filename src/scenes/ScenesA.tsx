import React from "react";
import { useCurrentFrame } from "remotion";
import { Barrel, Pumpjack, Suitcase, Thermometer } from "../art/props";
import { DriftClouds, Hills, Motes, Rays, Sky, Stage, Sun } from "../art/env";
import { BigText, Chip, FlowArrow } from "../art/ui";
import { Person, PersonLook, blinkAt } from "../art/Person";
import { at, easeOut, INK, OUTLINE, pop, tween, wobble, W, rand } from "../lib";

const s = { stroke: INK, strokeWidth: OUTLINE, strokeLinejoin: "round" as const };

/* ------------------------------------------------------------------ */
/* 1. HOOK — the thermometer made of a suitcase                         */
/* ------------------------------------------------------------------ */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const level = tween(f, 4, 84, 0.12, 0.93, easeOut);
  const zoom = tween(f, 40, 92, 1.75, 1.0);
  const camY = tween(f, 40, 92, 520, 900);
  const shake = level > 0.85 ? wobble(f, 6, 1.4) : 0;
  const red = Math.round(tween(f, 0, 80, 0, 1) * 100);
  const color = `hsl(${30 - red * 0.25}, 85%, 55%)`;
  const bagsAt = at("hook", 2.85);

  return (
    <Stage
      camera={{ zoom, x: 540, y: camY }}
      bg={
        <>
          <Sky id="hookSky" top="#24264f" bottom="#e9765b" />
          <Sun x={820} y={1050} r={150} color="#ffb35c" />
          <Rays x={820} y={1000} opacity={0.6} />
        </>
      }
    >
      <DriftClouds y={260} color="#f6c7b6" speed={0.4} />
      {/* city skyline */}
      <g opacity={0.9}>
        {Array.from({ length: 12 }).map((_, i) => {
          const h = 160 + rand(i + 3) * 320;
          return (
            <rect
              key={i}
              x={-200 + i * 130}
              y={1260 - h}
              width={110}
              height={h + 20}
              fill="#3a2f55"
              {...s}
              strokeWidth={5}
            />
          );
        })}
        {Array.from({ length: 30 }).map((_, i) => (
          <rect
            key={i}
            x={-170 + (i % 12) * 130 + (i % 3) * 22}
            y={1080 - Math.floor(i / 12) * 70 - rand(i) * 40}
            width={16}
            height={22}
            fill="#ffd36e"
            opacity={0.5 + 0.5 * Math.sin(f / 9 + i)}
          />
        ))}
      </g>
      <Hills y={1250} color="#5a3f63" amp={20} seed={2} />
      <rect x={-600} y={1300} width={2400} height={1200} fill="#3d2a48" />
      <g transform="translate(540 1150) scale(1.05)">
        <Thermometer level={level} color={color} shake={shake} />
      </g>
      {[
        [200, 1260, 0.8, "#4e8fd6"],
        [880, 1270, 0.9, "#59b36a"],
        [330, 1300, 0.7, "#e2a23b"],
        [760, 1310, 0.75, "#b45ad1"],
        [110, 1330, 0.6, "#e05d5d"],
        [970, 1340, 0.62, "#3ab0a5"],
      ].map(([x, y, sc, c], i) => {
        const p = pop(f, bagsAt + i * 3, 9);
        return (
          <g key={i} transform={`translate(${x} ${(y as number) + (1 - p) * 60}) scale(${(sc as number) * p})`}>
            <Suitcase color={c as string} />
          </g>
        );
      })}
      <Motes />
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 2. EXODO — map + flows + 1 in 5                                      */
/* ------------------------------------------------------------------ */
const CONTINENT =
  "M 300 560 Q 340 500 380 500 L 470 520 L 560 500 L 650 520 L 740 540 L 800 580 L 860 620 Q 940 700 960 760 Q 1020 850 980 960 L 900 1060 L 860 1180 L 780 1260 L 720 1340 L 660 1420 L 620 1520 L 580 1620 L 560 1720 L 540 1780 L 510 1740 L 500 1600 L 480 1450 L 470 1300 L 440 1180 L 380 1060 L 320 960 L 290 880 L 270 800 L 290 700 Z";
const VENEZUELA = "M 440 525 L 560 500 L 650 518 L 745 545 L 720 610 L 680 680 L 600 700 L 540 660 L 470 640 L 445 590 Z";
const ORIGIN: [number, number] = [590, 590];

const DESTS: { name: string; to: [number, number]; c: [number, number]; lx: number; ly: number }[] = [
  { name: "COLOMBIA", to: [370, 680], c: [460, 560], lx: 250, ly: 720 },
  { name: "ECUADOR", to: [300, 820], c: [380, 680], lx: 190, ly: 850 },
  { name: "PERÚ", to: [390, 1020], c: [380, 780], lx: 300, ly: 1080 },
  { name: "CHILE", to: [500, 1460], c: [380, 1100], lx: 390, ly: 1510 },
  { name: "BRASIL", to: [800, 900], c: [760, 700], lx: 840, ly: 960 },
  { name: "EE. UU.", to: [190, 170], c: [300, 380], lx: 200, ly: 110 },
  { name: "ESPAÑA", to: [960, 170], c: [860, 300], lx: 940, ly: 110 },
];

const qp = (t: number, p0: [number, number], c: [number, number], p1: [number, number]) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
};

const MiniPerson: React.FC<{ color: string; scale?: number }> = ({ color, scale = 1 }) => (
  <g transform={`scale(${scale})`}>
    <circle cy={-34} r={11} fill="#f0c9a0" stroke={INK} strokeWidth={4} />
    <path d="M -12 -20 L 12 -20 L 10 4 L -10 4 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

const CROWD: PersonLook[] = [
  { skin: "#e2b48a", hair: "#4a2d1c", shirt: "#4e8fd6", pants: "#2f4e7a", shoes: "#2b2b2b", hairStyle: "long" },
  { skin: "#8d5b3c", hair: "#1c1410", shirt: "#e2a23b", pants: "#5b4a3a", shoes: "#2b2b2b", hairStyle: "curly" },
  { skin: "#f0c9a0", hair: "#6b4a2b", shirt: "#59b36a", pants: "#34573c", shoes: "#2b2b2b", hairStyle: "short" },
  { skin: "#b98258", hair: "#2a1a14", shirt: "#b45ad1", pants: "#4d2e5a", shoes: "#2b2b2b", hairStyle: "bun" },
  { skin: "#c98b5e", hair: "#2a1a14", shirt: "#e8433a", pants: "#7a2a22", shoes: "#2b2b2b", hairStyle: "short" },
];

export const Exodo: React.FC = () => {
  const f = useCurrentFrame();
  const oneIn5 = at("exodo", 6.6);
  const biggest = at("exodo", 9.1);
  const zoomA = tween(f, 0, 55, 2.1, 1.0);
  const zoomC = tween(f, biggest - 6, biggest + 30, 1.0, 0.86);
  const zoom = f < biggest - 6 ? zoomA : zoomC;
  const camX = tween(f, 0, 55, ORIGIN[0], 560);
  const camY = tween(f, 0, 55, ORIGIN[1], 860);
  const count = tween(f, 10, 70, 0, 7.9, easeOut);
  const panel = tween(f, oneIn5 - 6, oneIn5 + 8, 0, 1) - tween(f, biggest - 8, biggest + 4, 0, 1);
  const pulse = f > biggest ? 1 + 0.08 * Math.sin(f / 4) : 1;

  return (
    <>
      <Stage
        camera={{ zoom, x: camX, y: camY }}
        bg={<Sky id="sea" top="#1f6fa8" bottom="#123f6b" />}
      >
        {/* sea waves */}
        {Array.from({ length: 14 }).map((_, i) => (
          <path
            key={i}
            d={`M ${-200 + (i % 4) * 400 + wobble(f, 0.15, 30, i)} ${100 + i * 140} q 30 -20 60 0 t 60 0`}
            fill="none"
            stroke="#5fa8dc"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.6}
          />
        ))}
        <path d={CONTINENT} fill="#7cc576" {...s} />
        <path d={CONTINENT} fill="#5aa35a" transform="translate(10 18)" opacity={0.0} />
        <path d="M 860 620 Q 940 700 960 760 Q 1020 850 980 960 L 900 1060 L 860 1180 L 780 1260 L 720 1340 Q 780 1100 860 620 Z" fill="#5fae5d" opacity={0.6} />
        <path d={VENEZUELA} fill="#ffb347" {...s} />
        <g transform={`translate(${ORIGIN[0] + 20} ${ORIGIN[1] - 70})`}>
          <text textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={30} fill={INK}>
            VENEZUELA
          </text>
        </g>
        {DESTS.map((d, i) => {
          const start = 14 + i * 7;
          const p = tween(f, start, start + 40, 0, 1, easeOut);
          const path = `M ${ORIGIN[0]} ${ORIGIN[1]} Q ${d.c[0]} ${d.c[1]} ${d.to[0]} ${d.to[1]}`;
          return (
            <g key={d.name}>
              <g transform={`translate(0 0)`}>
                <FlowArrow d={path} progress={p} width={14 * (f > biggest ? pulse * 1.4 : 1)} color="#ff6b4a" />
              </g>
              {/* little travellers */}
              {Array.from({ length: 4 }).map((_, k) => {
                const t = ((f - start - 10) / 70 + k / 4) % 1;
                if (f < start + 10 || t < 0) return null;
                const [x, y] = qp(t, ORIGIN, d.c, d.to);
                return (
                  <g key={k} transform={`translate(${x} ${y})`}>
                    <MiniPerson color={["#ffd84a", "#fff", "#ffb347", "#9fe0ff"][k]} scale={0.9} />
                  </g>
                );
              })}
              <g transform={`translate(${d.lx} ${d.ly}) scale(${pop(f, start + 30)})`}>
                <Chip text={d.name} size={30} bg="#ffffff" />
              </g>
            </g>
          );
        })}
      </Stage>

      {/* HUD layer */}
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 ${230}) scale(${pop(f, 6)})`} opacity={1 - panel}>
          <BigText text={`${count.toFixed(1).replace(".", ",")} MILLONES`} size={120} fill="#ffd84a" />
          <g transform="translate(0 70)">
            <BigText text="SE FUERON" size={60} />
          </g>
        </g>
        {f > biggest - 4 && (
          <g transform={`translate(540 1180) scale(${pop(f, biggest + 2)})`}>
            <Chip text="EL MAYOR ÉXODO DE AMÉRICA LATINA" size={44} bg="#ff6b4a" color="#fff" />
          </g>
        )}
        {/* 1 in 5 panel */}
        {panel > 0.01 && (
          <g opacity={panel}>
            <rect width={W} height={1920} fill="#10233d" opacity={0.86} />
            <g transform="translate(540 330)">
              <BigText text="+ DE 1 DE CADA 5" size={110} fill="#ffd84a" />
              <g transform="translate(0 80)">
                <BigText text="VENEZOLANOS" size={64} />
              </g>
            </g>
            {CROWD.map((look, i) => {
              const leaving = i === 4;
              const go = leaving ? tween(f, oneIn5 + 22, oneIn5 + 70, 0, 1) : 0;
              const x = 140 + i * 200 + go * 420;
              const p = pop(f, oneIn5 + i * 3, 10);
              return (
                <g key={i} transform={`translate(${x} ${1150}) scale(${0.42 * p})`}>
                  <Person
                    look={look}
                    expression={leaving ? "sad" : i === 3 ? "worried" : "neutral"}
                    blink={blinkAt(f, i)}
                    walk={leaving && go > 0 && go < 1 ? f * 0.35 : undefined}
                    look_x={leaving ? 0 : 1}
                    bag={leaving ? "suitcase" : "none"}
                    armR={leaving ? 6 : 8 + wobble(f, 0.5, 4, i)}
                    headTilt={wobble(f, 0.4, 3, i)}
                  />
                </g>
              );
            })}
            {Array.from({ length: 4 }).map((_, i) => (
              <path key={i} d={`M ${60 + i * 200} 1170 L ${220 + i * 200} 1170`} stroke="#fff" strokeOpacity={0.1} />
            ))}
          </g>
        )}
      </svg>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3. PETRÓLEO — the oil country question                               */
/* ------------------------------------------------------------------ */
export const Petroleo: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = tween(f, 0, 100, 1.0, 1.18);
  const reserves = at("petroleo", 13.1);
  return (
    <Stage
      camera={{ zoom, x: 540, y: 900 }}
      bg={
        <>
          <Sky id="oilSky" top="#ff9a4d" bottom="#ffd98a" />
          <Sun x={260} y={760} r={130} color="#fff1b8" />
          <Rays x={260} y={700} opacity={0.7} />
        </>
      }
    >
      <DriftClouds y={300} color="#ffe2c2" speed={0.5} />
      <Hills y={980} color="#d7884a" amp={40} seed={4} />
      {/* lake */}
      <rect x={-600} y={1020} width={2400} height={400} fill="#3c7fb0" {...s} />
      {Array.from({ length: 10 }).map((_, i) => (
        <path
          key={i}
          d={`M ${(i * 160 + f * 2) % 1400 - 200} ${1060 + (i % 4) * 70} q 25 -14 50 0 t 50 0`}
          fill="none"
          stroke="#9fd0f0"
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}
      <rect x={-600} y={1240} width={2400} height={900} fill="#6b4a2f" {...s} />
      <g transform="translate(220 1040) scale(0.45)">
        <Pumpjack phase={f * 0.18 + 1} />
      </g>
      <g transform="translate(860 1060) scale(0.55)">
        <Pumpjack phase={f * 0.18 + 2.4} />
      </g>
      <g transform="translate(560 1250) scale(0.95)">
        <Pumpjack phase={f * 0.18} />
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${120 + i * 130} 1250) scale(${pop(f, 10 + i * 4)})`}>
          <Barrel />
        </g>
      ))}
      <g transform={`translate(${900} 1250) scale(${pop(f, 22)})`}>
        <Barrel />
      </g>
      <g transform={`translate(540 ${460 + wobble(f, 1, 12)}) scale(${pop(f, 4, 8)}) rotate(${wobble(f, 0.7, 6)})`}>
        <BigText text="?" size={420} fill="#ffd84a" stroke={30} />
      </g>
      <g transform={`translate(540 700) scale(${pop(f, reserves)})`}>
        <Chip text="MAYORES RESERVAS DEL MUNDO" size={44} bg="#2b2f3a" color="#ffd84a" />
      </g>
    </Stage>
  );
};
