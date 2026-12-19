import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Stage } from "../components/fx";
import { ANA, Character, NEIGHBOR } from "../components/Character";
import { Chip, Soldier, SvgText } from "../components/props";
import { SalvadorBG } from "../components/backgrounds";
import { pop, tween, wob } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("giro");

export const S7Giro: React.FC = () => {
  const f = useF();
  const desat = tween(f, [-8, W("costo") + 6], [1, 0.3]);
  const tag = pop(f, W("costo") - 4, 30, 8);
  const tagOut = tween(f, [W("detenciones") - 6, W("detenciones") + 4], [1, 0]);
  const c1 = pop(f, W("detenciones"));
  const c2 = pop(f, W("juicios"));
  const c3 = pop(f, W("muertes"));
  const src = pop(f, W("según"));
  const escort = tween(f, [W("detenciones") - 10, 240], [0, 1], (t) => t);
  const ex = 460 + escort * 520;
  const swing = wob(f, 2, 6);

  return (
    <AbsoluteFill style={{ background: "#0d1030" }}>
      <Camera
        keys={[
          { f: -8, s: 1.1, y: 60 },
          { f: W("costo"), s: 1.0, y: 0 },
          { f: W("muertes"), s: 1.04, y: 0 },
          { f: 230, s: 1.1, x: 90, y: -20 },
        ]}
      >
        <Stage style={{ filter: `saturate(${desat}) brightness(${0.7 + desat * 0.3})` }}>
          <SalvadorBG night={0.75} id="s7" showStreetLamp={false} />
          <rect x={-600} y={-600} width={2280} height={3120} fill="#1a2a5a" opacity={(1 - desat) * 0.35} style={{ mixBlendMode: "multiply" }} />
          {/* escorted neighbour */}
          <Soldier x={ex - 190} y={1360} scale={0.8} walk={f} seed={4} armR={40} />
          <Character look={NEIGHBOR} x={ex} y={1360} scale={0.82} walk={f + 4} expression="scared" armL={-10} armR={-10} elbowL={-60} elbowR={-60} lookX={-1} headTilt={10} seed={7} bodyLean={4} />
          <Soldier x={ex + 190} y={1360} scale={0.8} walk={f + 8} seed={5} armR={20} />
          <Character
            look={ANA}
            x={190}
            y={1400}
            scale={0.92}
            expression="worried"
            lookX={1}
            armR={70}
            elbowR={120}
            armL={8}
            headTilt={6}
            seed={1}
          />
        </Stage>
        <Stage>
          {/* price tag */}
          {tagOut > 0 && (
            <g transform={`translate(540 ${-60 + tag * 420}) rotate(${swing + (1 - tag) * 30})`} opacity={tagOut}>
              <line x1={0} y1={-500} x2={0} y2={-120} stroke={INK} strokeWidth={6} />
              <path d="M-200 -120 L200 -120 L250 40 L200 200 L-200 200 L-250 40Z" fill="#ffd23f" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
              <circle cx={0} cy={-80} r={20} fill="#fffaf0" stroke={INK} strokeWidth={6} />
              <SvgText x={0} y={80} size={120} fill={INK} sw={0}>
                COSTO
              </SvgText>
            </g>
          )}
          <Chip x={540} y={250} w={960} size={50} text="Detenciones sin orden judicial" color="#2f6fdb" icon="1" scale={c1} />
          <Chip x={540} y={390} w={720} size={54} text="Juicios masivos" color="#6a52b8" icon="2" scale={c2} />
          <Chip x={540} y={530} w={900} size={54} text="Muertes bajo custodia" color="#d12f24" icon="3" scale={c3} />
          <g transform={`translate(540 650) scale(${src})`} opacity={src}>
            <rect x={-440} y={-40} width={880} height={76} rx={38} fill="#16121c" opacity={0.75} />
            <SvgText x={0} y={12} size={34} fill="#d9d6e3" sw={0} weight={600}>
              Fuentes: Amnistía Internacional · HRW · Cristosal
            </SvgText>
          </g>
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
