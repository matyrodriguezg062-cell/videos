import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog, talk } from "../anim";
import { Beam, Cam, Motes, Stage, Tag } from "../common";
import { General, Politico } from "../cast";
import { Banner, Handshake, Podium, Txt } from "../props";
import { C, INK, SW } from "../theme";
import { scene, wordFrame } from "../timing";

const w = (i: number) => wordFrame("s1", i);

const Curtain: React.FC<{ x: number }> = ({ x }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 5 }).map((_, i) => (
        <path
          key={i}
          d={`M ${x + i * 46} -100 Q ${x + i * 46 + 30 + Math.sin(f * 0.05 + i) * 6} 900 ${x + i * 46 + 10} 2100 L ${x + i * 46 + 56} 2100 Q ${x + i * 46 + 60} 900 ${x + i * 46 + 50} -100 Z`}
          fill={i % 2 ? "#8e1b2c" : "#b0243a"}
          stroke={INK}
          strokeWidth={5}
        />
      ))}
    </g>
  );
};

const Audience: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 9 }).map((_, i) => {
        const x = 40 + i * 130;
        const bob = Math.sin(f * 0.1 + i) * 6;
        const flash = (f + i * 23) % 41 < 3;
        return (
          <g key={i} transform={`translate(${x},${1820 + bob})`}>
            <circle cx={0} cy={-120} r={70} fill="#0d0b14" />
            <rect x={-95} y={-60} width={190} height={200} rx={60} fill="#0d0b14" />
            {i % 2 === 0 ? (
              <g transform={`translate(${30},-230) rotate(${10})`}>
                <rect x={-32} y={-50} width={64} height={100} rx={10} fill="#222" stroke="#000" strokeWidth={4} />
                {flash ? <circle r={90} fill="#fff" opacity={0.8} filter="url(#soft)" /> : <rect x={-24} y={-40} width={48} height={74} rx={6} fill="#5b7cc4" />}
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

const Bars: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g transform={`translate(${x},${y})`} opacity={o}>
    <rect x={-220} y={-360} width={440} height={420} fill="#2a0d14" stroke={INK} strokeWidth={SW} />
    {[-130, -40, 40, 130].map((cx, i) => (
      <g key={i}>
        <circle cx={cx} cy={-150} r={40} fill="#5e2434" />
        <path d={`M ${cx - 46} -60 Q ${cx} -130 ${cx + 46} -60 L ${cx + 50} 60 L ${cx - 50} 60 Z`} fill="#5e2434" />
        <path d={`M ${cx - 40} -170 Q ${cx - 60} -100 ${cx - 50} -70`} stroke="#3a1720" strokeWidth={16} fill="none" />
      </g>
    ))}
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={-210 + i * 52} y={-360} width={14} height={420} fill="#9aa0ad" stroke={INK} strokeWidth={4} />
    ))}
    <rect x={-220} y={-200} width={440} height={16} fill="#9aa0ad" stroke={INK} strokeWidth={4} />
  </g>
);

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const dur = scene("s1").durationInFrames;
  const close = w(14) - 2; // cut to handshake close-up
  const reach = prog(f, w(6), w(9));
  const fistUp = prog(f, w(2) - 4, w(2) + 6) * (1 - prog(f, w(6) - 6, w(6) + 2));
  const cs = kf(f, [
    [0, 1.25],
    [w(5), 1.12],
    [w(7), 0.82],
    [w(13), 0.9],
  ]);
  const cx = kf(f, [
    [0, 720],
    [w(5), 760],
    [w(7), 1120],
    [w(13), 1180],
  ]);
  const cy = kf(f, [
    [0, 780],
    [w(7), 1060],
  ]);
  const bars = prog(f, w(13) - 2, w(13) + 6);
  const redLight = prog(f, w(7), w(9));
  if (f >= close) {
    const t = f - close;
    const s = kf(t, [
      [0, 1.35],
      [dur - close, 1.6],
    ]);
    return (
      <Stage bg="#1a0710">
        <rect width={1080} height={1920} fill="url(#hs)" />
        <defs>
          <radialGradient id="hs" cx="50%" cy="45%" r="70%">
            <stop offset="0" stopColor="#7a2134" />
            <stop offset="0.5" stopColor="#3a1022" />
            <stop offset="1" stopColor="#12050a" />
          </radialGradient>
        </defs>
        <Beam x={540} y={-40} len={1400} w={900} color="#ffd9a0" o={0.35} />
        <g transform={`translate(540,960) scale(${s}) translate(-540,-960)`}>
          <Handshake x={540} y={920} s={1.0} leftSleeve={C.navy} rightSleeve={C.olive} leftSkin={C.skinB} rightSkin={C.skinC} shake={Math.sin(t * 0.6) * 8} />
          {/* purple pin on left cuff, medal on right */}
          <g transform="translate(-30,960)">
            <circle cx={300} cy={0} r={22} fill={C.purple} stroke={INK} strokeWidth={5} />
          </g>
        </g>
        <Motes n={26} color="#ffcf9a" seed={4} />
        <g transform={`translate(540,520) scale(${pop(t, 2)})`}>
          <Txt x={0} y={0} size={112} fill="#fff">
            ¿DOBLE
          </Txt>
          <Txt x={0} y={120} size={112} fill={C.gold}>
            DISCURSO?
          </Txt>
        </g>
      </Stage>
    );
  }
  return (
    <Stage bg="#10081c">
      <Cam s={cs} cx={cx} cy={cy}>
        {/* stage side */}
        <rect x={-400} y={-200} width={1500} height={2300} fill="#2a1450" />
        <rect x={-400} y={-200} width={1500} height={2300} fill="url(#st)" />
        <defs>
          <radialGradient id="st" cx="40%" cy="30%" r="60%">
            <stop offset="0" stopColor="#7c4fc9" stopOpacity="0.9" />
            <stop offset="1" stopColor="#120822" stopOpacity="1" />
          </radialGradient>
          <radialGradient id="bk" cx="60%" cy="45%" r="60%">
            <stop offset="0" stopColor="#7a1a2a" />
            <stop offset="1" stopColor="#13060b" />
          </radialGradient>
        </defs>
        <Banner x={600} y={160} w={640} h={540} text="IGUALDAD" />
        <rect x={-400} y={1640} width={1500} height={500} fill="#3b2163" stroke={INK} strokeWidth={SW} />
        {/* backstage side */}
        <rect x={1100} y={-200} width={1300} height={2300} fill="url(#bk)" />
        <g opacity={0.35 + redLight * 0.65}>
          <Bars x={1560} y={1010} o={0.25 + bars * 0.75} />
        </g>
        <rect x={1100} y={1640} width={1300} height={500} fill="#1d0a10" stroke={INK} strokeWidth={SW} />
        <General
          x={1500}
          y={1640}
          s={1.0}
          expr="smug"
          head={-6 + Math.sin(f * 0.07) * 2}
          armL={{ sh: kf(f, [[w(6), 10], [w(9), 84]]), el: kf(f, [[w(6), 6], [w(9), 4]]) }}
          armR={{ sh: 14, el: 30 }}
        />
        <Beam x={1500} y={-40} len={1500} w={700} color="#ff6a6a" o={0.15 + redLight * 0.25} />
        <Curtain x={1080} />
        {/* politician */}
        <Politico
          x={760}
          y={1640}
          s={1.0}
          expr={f < w(6) ? "happy" : "smug"}
          mouth={talk(f, f < w(6))}
          eyes={blink(f)}
          gaze={[reach * 0.9, 0]}
          head={reach * 8}
          armL={{ sh: 20 + fistUp * 140, el: 10 + fistUp * 20, hand: fistUp > 0.4 ? "fist" : "open" }}
          armR={{ sh: 12 + reach * 76, el: 8 - reach * 4 }}
        />
        <Podium x={640} y={1650} label="x" />
        <Beam x={560} y={-80} len={1700} w={800} o={0.45} />
        <Beam x={180} y={-80} len={1700} w={500} angle={-14} o={0.25} color="#d4b8ff" />
        <Motes n={30} seed={2} area={[-200, 0, 1300, 1700]} />
        <Audience />
      </Cam>
      <Tag x={540} y={210} text="EL DISCURSO" at={w(1)} bg={C.purple} fg="#fff" size={58} out={w(7)} />
      <Tag x={760} y={300} text="LA REALIDAD" at={w(9)} bg={C.red} fg="#fff" size={58} rot={4} />
    </Stage>
  );
};
