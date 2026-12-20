import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Leo } from "../components/Leo";
import { INK, RED, STROKE, YELLOW } from "../components/palette";
import { Megaphone, Phone } from "../components/Props";
import { Crowd, LightRays, Skyline } from "../components/Scenery";
import { Sfx } from "../components/Sfx";
import { easeInOut, easeOut, lerp, pop } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const DOME = { x: 540, y: 1200, r: 640 };
const BENCH = { x: 2400, y: 1500 };

const Stars: React.FC<{ frame: number; x0: number; w: number }> = ({ frame, x0, w }) => (
  <g>
    {new Array(60).fill(0).map((_, i) => {
      const x = x0 + ((i * 167) % w);
      const y = -300 + ((i * 97) % 1100);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 15 + i));
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3)} fill="#fff" opacity={tw} />;
    })}
  </g>
);

/** Network of people icons lighting up on the phone screen. */
const Organize: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const nodes = [
    [0, -70],
    [-55, -10],
    [55, -10],
    [-40, 70],
    [40, 70],
  ];
  return (
    <g>
      {nodes.map(([x, y], i) =>
        nodes.slice(i + 1).map(([x2, y2], j) => (
          <path key={`${i}-${j}`} d={`M${x} ${y} L ${x2} ${y2}`} stroke={YELLOW} strokeWidth={4} opacity={t * 0.8} />
        )),
      )}
      {nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1, Math.max(0, t * 5 - i))})`}>
          <circle r={20} fill={["#ffb347", "#7fd3ff", "#9be29b", "#ff8fa3", "#c3b5ff"][i]} stroke={INK} strokeWidth={4} />
          <circle r={26 + ((frame + i * 6) % 20)} fill="none" stroke={YELLOW} strokeWidth={3} opacity={1 - ((frame + i * 6) % 20) / 20} />
        </g>
      ))}
    </g>
  );
};

export const Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("ending");
  const bonkAt = w[5];
  const marketAt = w[7];
  const soAt = w[8];
  const questionAt = w[11];
  const phoneQ = w[14];
  const butAt = w[17];
  const doAt = w[19];
  const finalAt = w[21];
  const endCardAt = finalAt + 14;

  // tiny walker trying to leave the dome
  const walkX = lerp(frame, w[1], bonkAt, DOME.x + 120, DOME.x + DOME.r - 70, easeInOut);
  const bounced = frame > bonkAt ? lerp(frame, bonkAt, bonkAt + 10, 0, -60, easeOut) : 0;
  const tag = pop(frame, marketAt - 4);

  const raise = lerp(frame, butAt, doAt, 0, 1, easeInOut);
  const burst = lerp(frame, finalAt - 2, finalAt + 10, 0, 1, easeOut);
  const card = pop(frame, endCardAt, { damping: 12 });

  return (
    <AbsoluteFill>
      <Camera
        keys={[
          { f: 0, x: 540, y: 1000, z: 0.92 },
          { f: bonkAt - 6, x: 880, y: 1560, z: 1.35 },
          { f: marketAt + 4, x: 560, y: 980, z: 0.86 },
          { f: soAt + 4, x: 620, y: 1000, z: 0.9 },
          { f: questionAt + 6, x: BENCH.x, y: BENCH.y - 520, z: 1.25 },
          { f: phoneQ + 4, x: BENCH.x + 60, y: BENCH.y - 600, z: 1.55 },
          { f: butAt + 4, x: BENCH.x + 40, y: BENCH.y - 640, z: 1.45 },
          { f: finalAt + 4, x: BENCH.x, y: BENCH.y - 620, z: 1.1 },
          { f: 246, x: BENCH.x, y: BENCH.y - 640, z: 1.0 },
        ]}
      >
        <Stage>
          <defs>
            <linearGradient id="end-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d0b2b" />
              <stop offset="0.6" stopColor="#2a1f5c" />
              <stop offset="1" stopColor="#5b3a7a" />
            </linearGradient>
            <radialGradient id="end-dome" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#bfe6ff" stopOpacity={0.22} />
              <stop offset="1" stopColor="#bfe6ff" stopOpacity={0.05} />
            </radialGradient>
            <radialGradient id="end-moon">
              <stop offset="0" stopColor="#fff8dc" />
              <stop offset="1" stopColor="#fff8dc" stopOpacity={0} />
            </radialGradient>
            <clipPath id="end-dome-clip">
              <circle cx={DOME.x} cy={DOME.y} r={DOME.r} />
            </clipPath>
          </defs>
          <rect x={-1000} y={-600} width={4600} height={3200} fill="url(#end-sky)" />
          <Stars frame={frame} x0={-800} w={4200} />
          <circle cx={880} cy={260} r={220} fill="url(#end-moon)" opacity={0.6} />
          <circle cx={880} cy={260} r={70} fill="#fff4d6" stroke={INK} strokeWidth={6} />
          <rect x={-1000} y={1830} width={4600} height={800} fill="#1c1535" stroke={INK} strokeWidth={STROKE} />

          {/* ===== the market dome ===== */}
          <g>
            <g clipPath="url(#end-dome-clip)">
              <Skyline seed="enddome" baseY={1740} colors={["#3b2f6e", "#463a80", "#33285e"]} minH={260} maxH={760} windowColor="#ffd98a" windowOn={0.55} x0={-120} x1={1200} frame={frame} />
              <rect x={-200} y={1720} width={1500} height={200} fill="#2a2150" />
              <Crowd frame={frame} y={1840} seed="endcrowd" colors={["#4a3f73", "#5c3d7a", "#3f3566"]} count={9} s={0.55} x0={0} x1={1080} phones />
              {/* walker */}
              <g transform={`translate(${walkX + bounced} ${1760}) scale(0.42)`}>
                <Leo frame={frame} id="end-walker" expr={frame > bonkAt ? "shock" : "neutral"} armL={frame > bonkAt ? 40 : 10 + Math.sin(frame / 4) * 12} armR={frame > bonkAt ? 40 : 10 - Math.sin(frame / 4) * 12} />
              </g>
            </g>
            <circle cx={DOME.x} cy={DOME.y} r={DOME.r} fill="url(#end-dome)" stroke="#d7f0ff" strokeWidth={10} />
            <path d={`M${DOME.x - 420} ${DOME.y - 330} q 140 -170 360 -200`} stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.35} />
            {frame > bonkAt ? (
              <g transform={`translate(${DOME.x + DOME.r - 40} 1620)`} opacity={lerp(frame, bonkAt, bonkAt + 16, 1, 0)}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} d="M0 0 L 0 -40" stroke={YELLOW} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-150 + i * 30}) translate(0 -30)`} />
                ))}
              </g>
            ) : null}
            {/* base + price tag */}
            <rect x={DOME.x - 680} y={1800} width={1360} height={70} rx={20} fill="#6b5a3a" stroke={INK} strokeWidth={STROKE} />
            <g transform={`translate(${DOME.x - 140} 440) rotate(${-8 + Math.sin(frame / 10) * 4}) scale(${tag})`}>
              <path d="M140 -110 L 140 0" stroke={INK} strokeWidth={6} />
              <path d="M0 0 L 40 -50 L 300 -50 L 300 50 L 40 50 Z" fill={YELLOW} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
              <text x={170} y={20} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={52} fill={INK}>
                MERCADO
              </text>
            </g>
          </g>

          {/* ===== bench at night ===== */}
          <g>
            <g transform={`translate(${BENCH.x - 1100} 0)`}>
              <Skyline seed="endcity" baseY={1600} colors={["#2a2150", "#33285e", "#251d48"]} minH={400} maxH={1100} windowColor="#ffd98a" windowOn={0.4} outline={false} x0={0} x1={2400} frame={frame} />
            </g>
            <rect x={BENCH.x - 1100} y={1580} width={2400} height={500} fill="#2a2150" stroke={INK} strokeWidth={STROKE} />
            {/* streetlight */}
            <g transform={`translate(${BENCH.x - 380} 1600)`}>
              <rect x={-14} y={-900} width={28} height={900} fill="#3a3346" stroke={INK} strokeWidth={6} />
              <path d="M-14 -900 q 0 -60 90 -60 h 60" stroke="#3a3346" strokeWidth={24} fill="none" />
              <path d="M110 -980 h 80 l 20 40 h -120 z" fill="#3a3346" stroke={INK} strokeWidth={6} />
              <ellipse cx={150} cy={-930} rx={40} ry={14} fill="#ffe9a8" />
            </g>
            <LightRays id="end-lamp" x={BENCH.x - 230} y={670} frame={frame} rot={80} spread={40} count={5} opacity={0.28} len={1000} color="#ffe9a8" />
            {/* bench */}
            <g transform={`translate(${BENCH.x} ${BENCH.y})`}>
              <rect x={-300} y={-260} width={600} height={40} rx={10} fill="#a0612f" stroke={INK} strokeWidth={STROKE} />
              <rect x={-300} y={-190} width={600} height={40} rx={10} fill="#a0612f" stroke={INK} strokeWidth={STROKE} />
              <rect x={-320} y={-130} width={640} height={44} rx={10} fill="#b8743a" stroke={INK} strokeWidth={STROKE} />
              <rect x={-280} y={-90} width={24} height={110} fill="#3a3346" stroke={INK} strokeWidth={6} />
              <rect x={256} y={-90} width={24} height={110} fill="#3a3346" stroke={INK} strokeWidth={6} />
            </g>
            {/* Leo standing in front of the bench */}
            <g transform={`translate(${BENCH.x - 60} ${BENCH.y + 70}) scale(1)`}>
              <Leo
                frame={frame}
                id="end-leo"
                expr={raise > 0.5 ? "happy" : frame >= phoneQ ? "think" : "neutral"}
                armL={14}
                elbowL={-100}
                armR={lerp(raise, 0, 1, 20, 120)}
                elbowR={lerp(raise, 0, 1, 110, 30)}
                holdR={
                  <g transform={`translate(0 -60) rotate(${-4})`}>
                    <Phone id="end-phone" w={130} h={240} glow={0.5 + raise * 0.6} screen="#1b2140">
                      {frame >= phoneQ && frame < butAt ? (
                        <g transform={`scale(${pop(frame, phoneQ)})`}>
                          <text y={30} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={110} fill="#7fd3ff">
                            ?
                          </text>
                        </g>
                      ) : null}
                      {frame >= butAt ? <Organize t={lerp(frame, doAt - 4, finalAt + 6, 0, 1)} frame={frame} /> : null}
                    </Phone>
                    {/* light burst from the phone */}
                    {burst > 0 ? (
                      <g opacity={burst * (1 - lerp(frame, finalAt + 20, endCardAt + 30, 0, 0.6))}>
                        {new Array(12).fill(0).map((_, i) => (
                          <path key={i} d="M0 0 L 900 -60 L 900 60 Z" fill="#fff2b0" opacity={0.25} transform={`rotate(${i * 30 + frame * 0.6}) scale(${burst})`} />
                        ))}
                      </g>
                    ) : null}
                  </g>
                }
                lookX={0.8}
                lookY={-0.8}
                headTilt={6}
                blush={raise * 0.5}
              />
            </g>
            {/* megaphone resting on the bench (callback) */}
            <g transform={`translate(${BENCH.x + 210} ${BENCH.y - 175}) rotate(-15) scale(0.8)`}>
              <Megaphone />
            </g>
          </g>

          {/* ===== end card ===== */}
          {frame >= endCardAt ? (
            <g transform={`translate(${BENCH.x} ${BENCH.y - 1300}) scale(${card})`}>
              <rect x={-470} y={-130} width={940} height={260} rx={50} fill={INK} transform="translate(12 14)" />
              <rect x={-470} y={-130} width={940} height={260} rx={50} fill="#fff" stroke={INK} strokeWidth={STROKE} />
              <text y={-20} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={64} fill={INK}>
                ¿Y tú, qué haces
              </text>
              <text y={62} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={64} fill={RED}>
                con el tuyo?
              </text>
            </g>
          ) : null}
        </Stage>
      </Camera>
      <Sfx name="click" at={w[1]} volume={0.15} />
      <Sfx name="boing" at={bonkAt} volume={0.45} />
      <Sfx name="pop" at={marketAt - 4} volume={0.35} />
      <Sfx name="whoosh" at={soAt + 2} volume={0.4} rate={0.8} />
      <Sfx name="pop" at={phoneQ} volume={0.3} />
      <Sfx name="riser" at={butAt - 4} volume={0.4} />
      <Sfx name="impact" at={finalAt} volume={0.55} />
      <Sfx name="pop" at={endCardAt} volume={0.4} />
    </AbsoluteFill>
  );
};
