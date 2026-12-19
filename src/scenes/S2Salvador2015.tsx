import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Stage } from "../components/fx";
import { ANA, Character } from "../components/Character";
import { Gangster, SvgText } from "../components/props";
import { SalvadorBG } from "../components/backgrounds";
import { pop, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("salvador2015");

const Globe: React.FC<{ s: number; f: number }> = ({ s, f }) => (
  <g transform={`translate(800 470) scale(${s}) rotate(${Math.sin(f * 0.05) * 4})`}>
    <circle r={120} fill="#3fa9e8" stroke={INK} strokeWidth={9} />
    <g clipPath="url(#globeclip)">
      <g transform={`translate(${((f * 2) % 240) - 120} 0)`}>
        {[-240, 0, 240].map((dx) => (
          <path key={dx} transform={`translate(${dx} 0)`} d="M-80 -90 Q-20 -110 0 -60 Q-30 -20 -10 20 Q-40 60 -30 100 Q-80 60 -90 0Z M30 -40 Q80 -60 100 -10 Q70 30 40 10Z" fill="#7cc576" stroke={INK} strokeWidth={6} />
        ))}
      </g>
    </g>
    <defs>
      <clipPath id="globeclip">
        <circle r={118} />
      </clipPath>
    </defs>
    <path d="M-80 -60 Q-60 -100 -20 -110" fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={14} strokeLinecap="round" />
    {/* medal */}
    <g transform="translate(-110 90) rotate(-12)">
      <path d="M-30 -80 L-10 -20 L10 -20 L30 -80Z" fill="#e8463a" stroke={INK} strokeWidth={6} />
      <circle r={62} fill="#ffd23f" stroke={INK} strokeWidth={8} />
      <SvgText x={0} y={22} size={64} fill={INK} sw={0}>
        #1
      </SvgText>
    </g>
  </g>
);

export const S2Salvador2015: React.FC = () => {
  const f = useF();
  const yr = pop(f, W("2015"));
  const yrMove = tween(f, [W("El") - 2, W("El") + 14], [0, 1]);
  const gang = pop(f, W("era"), 30, 12);
  const globe = pop(f, W("violento"));
  const counterIn = pop(f, W("103") - 2, 30, 10, 200);
  const count = Math.round(tween(f, [W("103"), W("103") + 26], [0, 103]));
  const sub = pop(f, W("100 mil"));
  const walkX = tween(f, [-8, W("violento")], [180, 430]);
  const stopped = f > W("violento");
  const scared = f > W("era") + 6;

  return (
    <AbsoluteFill>
      <Camera
        keys={[
          { f: -8, s: 1.35, x: 120, y: -40 },
          { f: W("era"), s: 1.05, x: 0, y: 0 },
          { f: W("103") - 4, s: 1.0, y: 0 },
          { f: W("103") + 10, s: 1.12, y: 120 },
          { f: 200, s: 1.16, y: 140 },
        ]}
      >
        <Stage>
          <SalvadorBG night={1} id="s2" />
          {/* alley shadow on the right */}
          <rect x={720} y={900} width={260} height={380} fill="#05040a" opacity={0.55} />
          <Gangster x={760} y={1300} scale={0.85 * gang} seed={11} flip />
          <Gangster x={920} y={1280} scale={0.8 * gang} seed={12} flip />
          <Gangster x={1060} y={1310} scale={0.85 * gang} seed={13} flip />
          <Character
            look={ANA}
            x={walkX}
            y={1330}
            scale={0.9}
            walk={stopped ? undefined : f}
            expression={stopped ? "scared" : scared ? "worried" : "neutral"}
            lookX={scared ? 1 : 0.3}
            headTilt={stopped ? 6 : 0}
            armR={stopped ? 40 : 6}
            elbowR={stopped ? 110 : -8}
            armL={stopped ? 30 : 6}
            elbowL={stopped ? 100 : -8}
            bodyLean={stopped ? -6 : 3}
            seed={1}
          />
          {/* year stamp */}
          <g transform={`translate(${540 - yrMove * 380} ${360 - yrMove * 200}) scale(${yr * (1 - yrMove * 0.55)}) rotate(-6)`}>
            <rect x={-230} y={-100} width={460} height={190} rx={30} fill="#ffd23f" stroke={INK} strokeWidth={10} />
            <SvgText x={0} y={48} size={150} fill={INK} sw={0}>
              2015
            </SvgText>
          </g>
          {globe > 0.01 && <Globe s={globe * (1 - counterIn * 0.35)} f={f} />}
          {/* homicide counter */}
          {counterIn > 0.01 && (
            <g transform={`translate(470 560) scale(${counterIn})`}>
              <rect x={-330} y={-200} width={660} height={360} rx={44} fill="#16121c" opacity={0.8} stroke="#e8463a" strokeWidth={10} />
              <SvgText x={0} y={40} size={230} fill="#ff5a4e" sw={16}>
                {String(count)}
              </SvgText>
              <SvgText x={0} y={120} size={58} sw={10}>
                HOMICIDIOS
              </SvgText>
              <g transform={`scale(${sub})`} opacity={sub}>
                <SvgText x={0} y={-130} size={48} fill="#ffd23f" sw={10}>
                  por cada 100.000 hab.
                </SvgText>
              </g>
            </g>
          )}
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
