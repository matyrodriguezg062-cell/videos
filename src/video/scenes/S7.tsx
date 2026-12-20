import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, prog, talk } from "../anim";
import { Beam, Cam, Motes, Stage, Tag } from "../common";
import { Leila, Politico } from "../cast";
import { ArmsCrate, Banner, BallotBox, OilBarrel, Scale, VenusIcon } from "../props";
import { C, INK, SW } from "../theme";
import { scene, wordFrame } from "../timing";

const w = (i: number) => wordFrame("s7", i);

const Flag: React.FC<{ f: number; roll: number }> = ({ f, roll }) => {
  const a = Math.sin(f * 0.25) * 30;
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={420} stroke="#c9a24a" strokeWidth={16} strokeLinecap="round" />
      <g transform={`translate(0,240) scale(${1 - roll * 0.92},1) translate(0,-240)`}>
        <path
          d={`M 0 400 Q 120 ${420 + a} 260 ${400 - a * 0.5} Q 340 ${380 + a} 400 ${400 - a} L 400 ${180 - a} Q 300 ${200 + a} 200 ${180 - a * 0.5} Q 100 ${170} 0 200 Z`}
          fill={C.purple}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <g transform="translate(200,300) rotate(180)">
          <VenusIcon x={0} y={0} r={70} w={12} />
        </g>
      </g>
    </g>
  );
};

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const dur = scene("s7").durationInFrames;
  const bS = w(6) - 4;
  const cS = w(12) - 4;
  if (f < bS) {
    return (
      <Stage>
        <Cam s={kf(f, [[0, 0.9], [bS, 1.05]])} cx={540} cy={900}>
          <rect x={-300} y={-300} width={1700} height={2600} fill="#2a1650" />
          <circle cx={540} cy={800} r={700} fill="#b98af0" opacity={0.45} filter="url(#soft)" />
          <g opacity={0.35}>
            {Array.from({ length: 14 }).map((_, i) => (
              <path key={i} d="M -30 0 L 30 0 L 120 1400 L -120 1400 Z" fill="#fff" transform={`translate(540,800) rotate(${i * 25.7 + f * 0.4})`} filter="url(#soft6)" />
            ))}
          </g>
          <Banner x={540} y={420} w={700} h={760} text="FEMINISMO" />
          {[220, 420, 660, 860].map((x, i) => (
            <Leila key={i} x={x} y={1900} s={0.62} slip={1} expr="happy" eyes={blink(f, i * 13)} armR={{ sh: 150 + Math.sin(f * 0.2 + i) * 10, el: 10, hand: "fist" }} armL={{ sh: 15, el: 10 }} wind={0.4} />
          ))}
          <Motes n={40} seed={31} />
        </Cam>
        <Tag x={540} y={1340} text="LA IDEA: IGUALDAD" at={w(4)} bg="#fff" size={56} />
      </Stage>
    );
  }
  if (f < cS) {
    const roll = prog(f, w(11) - 2, w(11) + 8);
    const hide = prog(f, w(11) + 8, cS - 2);
    return (
      <Stage>
        <Cam s={kf(f, [[bS, 1.1], [cS, 1.25]])} cx={540} cy={1000}>
          <rect x={-300} y={-300} width={1700} height={2600} fill="#3b2163" />
          <circle cx={540} cy={800} r={620} fill="#8b4fd6" opacity={0.5} filter="url(#soft)" />
          <rect x={-300} y={1640} width={1700} height={600} fill="#24123d" stroke={INK} strokeWidth={SW} />
          <Politico
            x={540}
            y={1700}
            s={1.0}
            expr={roll > 0.3 ? "smug" : "happy"}
            eyes={blink(f)}
            mouth={talk(f, roll < 0.3) * 0.7}
            gaze={[roll > 0.3 ? 0.8 : 0, 0]}
            armR={{ sh: kf(hide, [[0, 150 + Math.sin(f * 0.25) * 12 * (1 - roll)], [1, -30]]), el: kf(hide, [[0, 10], [1, 30]]) }}
            armL={{ sh: 30, el: 40 }}
            holdR={<Flag f={f} roll={roll} />}
          />
          <Beam x={540} y={-80} len={1700} w={800} o={0.4} />
        </Cam>
        <Tag x={540} y={260} text="COMO BANDERA..." at={w(9)} bg={C.purple} fg="#fff" size={60} out={w(11)} />
        <Tag x={540} y={260} text="...Y A GUARDARLA" at={w(11)} bg={C.red} fg="#fff" size={60} />
      </Stage>
    );
  }
  const t = f - cS;
  const items = [w(14), w(15), w(17)];
  const fallY = (at: number) => kf(f, [[at - 6, -900], [at, 0]]);
  const n = items.filter((a) => f >= a).length;
  const tilt = kf(f, [[items[0], 0], [items[0] + 6, 8], [items[1] + 6, 15], [items[2] + 6, 22]]) + Math.sin(f * 0.3) * (f > items[0] ? 1 : 0);
  return (
    <Stage>
      <Cam s={kf(t, [[0, 1.0], [dur - cS, 1.08]])} cx={540} cy={1000} shake={items.some((a) => f >= a && f < a + 5) ? 7 : 0}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#1d1430" />
        <circle cx={540} cy={900} r={700} fill="#5a3a8a" opacity={0.5} filter="url(#soft)" />
        <rect x={-300} y={1500} width={1700} height={700} fill="#120c1f" />
        <g transform="translate(540,840) scale(1.08) translate(-540,-900)">
        <Scale
          x={540}
          y={900}
          tilt={-tilt}
          left={
            <g>
              <Leila x={0} y={0} s={0.3} slip={1} expr={n >= 2 ? "sad" : "neutral"} eyes={blink(f)} shadow={false} />
            </g>
          }
          right={
            <g>
              {f >= items[0] - 6 ? <OilBarrel x={-70} y={fallY(items[0])} s={0.6} /> : null}
              {f >= items[1] - 6 ? <ArmsCrate x={60} y={fallY(items[1])} s={0.55} /> : null}
              {f >= items[2] - 6 ? (
                <g transform="translate(0,-100)">
                  <BallotBox x={0} y={fallY(items[2])} s={0.5} />
                </g>
              ) : null}
            </g>
          }
        />
        </g>
        <Beam x={540} y={-80} len={1500} w={600} o={0.3} />
        <Motes n={18} seed={33} />
      </Cam>
      <Tag x={250} y={420} text="DERECHOS" at={cS + 4} bg="#fff" size={50} />
      <Tag x={790} y={420} text="PETRÓLEO" at={items[0]} bg="#222" fg="#fff" size={50} />
      <Tag x={790} y={520} text="ARMAS" at={items[1]} bg={C.olive} fg="#fff" size={50} />
      <Tag x={790} y={620} text="VOTOS" at={items[2]} bg="#4a7fd8" fg="#fff" size={50} />
    </Stage>
  );
};
