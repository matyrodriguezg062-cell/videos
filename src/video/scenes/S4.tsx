import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog } from "../anim";
import { Beam, Cam, Motes, Stage, Stamp, Tag } from "../common";
import { General, Woman } from "../cast";
import { Gavel, Hall, Nameplate } from "../props";
import { INK, SW } from "../theme";
import { wordFrame } from "../timing";

const w = (i: number) => wordFrame("s4", i);

const Delegates: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[120, 300, 780, 960].map((x, i) => (
      <g key={i} transform={`translate(${x},${1130 + (i % 2) * 10})`} opacity={0.9}>
        <circle cx={0} cy={-150 + Math.sin(f * 0.05 + i) * 3} r={52} fill="#22284a" stroke={INK} strokeWidth={5} />
        <path d="M -80 0 Q -80 -90 0 -95 Q 80 -90 80 0 Z" fill="#22284a" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const exp = w(18);
  const fall = prog(f, exp + 6, exp + 22);
  const cs = kf(f, [[0, 1.0], [w(3), 1.0], [w(6), 1.3], [w(9), 1.05], [w(16), 1.2], [exp + 4, 1.3]]);
  const cy = kf(f, [[0, 760], [w(3), 900], [w(6), 1150], [w(9), 900], [w(16), 1150]]);
  const gavelRot = f < w(16) ? -70 : kf(f, [[w(16), -70], [exp - 2, -70], [exp, 10], [exp + 6, -20]]);
  const shock = f >= exp;
  return (
    <Stage>
      <Cam s={cs} cx={540} cy={cy} shake={f >= exp && f < exp + 8 ? 10 : 0}>
        <Hall screenTitle={["COMISIÓN DE LA CONDICIÓN", "DE LA MUJER"]} />
        <Beam x={540} y={-50} len={1500} w={700} o={0.3} />
        <Delegates f={f} />
        {/* the General's seat */}
        <g transform={`translate(0,${fall * 900}) rotate(${fall * 25} 540 1200)`}>
          <g transform={`translate(540,1300) scale(${f < w(3) ? 0 : pop(f, w(3))}) translate(-540,-1300)`}>
            <rect x={430} y={980} width={220} height={260} rx={30} fill="#8e1b2c" stroke={INK} strokeWidth={SW} />
            <General
              x={540}
              y={1450}
              s={0.62}
              expr={shock ? "shock" : "smug"}
              eyes={blink(f)}
              head={shock ? 0 : Math.sin(f * 0.06) * 4}
              armL={{ sh: shock ? 150 : 30, el: shock ? 20 : 70 }}
              armR={{ sh: shock ? 150 : 30, el: shock ? 20 : 70 }}
            />
          </g>
        </g>
        {/* front desk */}
        <path d="M 280 1260 L 800 1260 L 820 1420 L 260 1420 Z" fill="#7a5236" stroke={INK} strokeWidth={SW} />
        {f >= w(3) ? <Nameplate x={540} y={1260} text="IRÁN" s={pop(f, w(3) + 4)} /> : null}
        {/* trapdoor gap */}
        {fall > 0 ? <rect x={300} y={1240} width={480} height={30} fill="#000" opacity={fall} /> : null}
        <Gavel x={900} y={1180} rot={gavelRot} s={1.1} />
        <Motes n={20} seed={9} />
      </Cam>
      <Tag x={540} y={1240} text="ELEGIDO EN 2021" at={w(4)} bg="#fff" size={46} out={w(16)} />
      <Stamp x={540} y={820} at={exp} lines={["EXPULSADO", "DIC. 2022"]} size={86} />
      {/* protest inset */}
      {f >= w(20) ? (
        <g transform={`translate(830,1150) scale(${pop(f, w(20))})`}>
          <circle r={190} fill="#c2456b" stroke={INK} strokeWidth={SW} />
          <clipPath id="ins">
            <circle r={184} />
          </clipPath>
          <g clipPath="url(#ins)">
            <rect x={-200} y={-200} width={400} height={400} fill="#e98a5e" />
            {[-120, -40, 40, 120].map((x, i) => (
              <Woman key={i} v={i} x={x} y={220} s={0.32} expr="angry" armR={{ sh: 140 + Math.sin(f * 0.4 + i) * 20, el: 10, hand: "fist" }} armL={{ sh: 15, el: 5 }} />
            ))}
          </g>
          <circle r={190} fill="none" stroke="#fff" strokeWidth={10} />
        </g>
      ) : null}
    </Stage>
  );
};
