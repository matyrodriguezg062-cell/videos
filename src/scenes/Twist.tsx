import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Leo } from "../components/Leo";
import { CREAM, INK, RED, STROKE, YELLOW } from "../components/palette";
import { Avatar, Megaphone, Phone, Sign } from "../components/Props";
import { LightRays, Skyline, SkyGradient } from "../components/Scenery";
import { Sfx } from "../components/Sfx";
import { easeIn, lerp, pop, shake } from "../lib/anim";
import { MARKER, ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const B = { x: 540, y: 3200 };
const C = { x: 2100, y: 3200 };
const D = { x: 3700, y: 3200 };

/** Small Leo head for the car window. */
const LeoHead: React.FC<{ expr?: "happy" | "worried" }> = ({ expr = "happy" }) => (
  <g>
    <circle r={70} fill="#c98b5e" stroke={INK} strokeWidth={6} />
    <path d="M-74 -18 Q-72 -92 0 -94 Q72 -92 74 -18 Z" fill="#ef4b3f" stroke={INK} strokeWidth={6} />
    <rect x={-78} y={-34} width={156} height={28} rx={12} fill="#c9312c" stroke={INK} strokeWidth={6} />
    <circle cy={-100} r={16} fill="#fff4e8" stroke={INK} strokeWidth={5} />
    <circle cx={-28} cy={12} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={28} cy={12} r={22} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={-26} cy={14} r={7} fill={INK} />
    <circle cx={30} cy={14} r={7} fill={INK} />
    {expr === "happy" ? (
      <path d="M-24 40 q 24 26 48 0 z" fill="#5a1a1f" stroke={INK} strokeWidth={5} />
    ) : (
      <path d="M-22 46 q 8 -8 15 0 t 15 0 t 15 0" stroke={INK} strokeWidth={5} fill="none" />
    )}
  </g>
);

const Car: React.FC<{ color: string; driver?: React.ReactNode; frame: number; bounce?: number }> = ({ color, driver, frame, bounce = 0 }) => (
  <g transform={`translate(0 ${Math.sin(frame / 3 + bounce) * 2})`}>
    <path d="M-210 20 Q-210 -40 -150 -50 L -110 -130 Q -90 -150 -40 -150 L 90 -150 Q 130 -150 150 -110 L 180 -50 Q 220 -40 220 20 L 220 50 L -210 50 Z" fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
    <path d="M-94 -56 L -70 -126 L -10 -126 L -10 -56 Z" fill="#bfe6ff" stroke={INK} strokeWidth={6} />
    <path d="M10 -56 L 10 -126 L 100 -126 Q 118 -126 128 -100 L 146 -56 Z" fill="#bfe6ff" stroke={INK} strokeWidth={6} />
    {driver ? <g transform="translate(-40 -86) scale(0.42)">{driver}</g> : null}
    <rect x={196} y={-20} width={26} height={18} rx={6} fill={YELLOW} stroke={INK} strokeWidth={4} />
    <rect x={-214} y={-14} width={20} height={16} rx={5} fill={RED} stroke={INK} strokeWidth={4} />
    {[-120, 130].map((x) => (
      <g key={x} transform={`translate(${x} 50)`}>
        <circle r={44} fill="#2b2b38" stroke={INK} strokeWidth={STROKE} />
        <circle r={18} fill="#9aa3b8" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

const Bubble: React.FC<{ text: string; w: number; tail?: "left" | "right" | "down"; size?: number; color?: string }> = ({
  text,
  w,
  tail = "down",
  size = 46,
  color = "#fff",
}) => (
  <g>
    <rect x={-w / 2} y={-60} width={w} height={120} rx={40} fill={color} stroke={INK} strokeWidth={STROKE} />
    {tail === "down" ? <path d="M-30 56 L 0 110 L 30 56" fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" /> : null}
    {tail === "left" ? <path d={`M${-w / 2 + 50} 56 L ${-w / 2 + 10} 120 L ${-w / 2 + 100} 56`} fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" /> : null}
    {tail === "right" ? <path d={`M${w / 2 - 50} 56 L ${w / 2 - 10} 120 L ${w / 2 - 100} 56`} fill={color} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" /> : null}
    <rect x={-w / 2 + 6} y={50} width={w - 12} height={10} fill={color} />
    <text y={size * 0.36} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={size} fill={INK}>
      {text}
    </text>
  </g>
);

export const Twist: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("twist");
  const waitAt = w[1];
  const useAt = w[2];
  const banAt = w[6];
  const nameAt = w[8];
  const fallacyAt = w[11];
  const likeAt = w[14];
  const trafficAt = w[21];
  const driveAt = w[23];

  // A: frozen frame
  const rewind = lerp(frame, waitAt, useAt, 0, 1, easeIn);

  // B: prohibition sign that breaks
  const ban = pop(frame, banAt, { damping: 9 });
  const crack = lerp(frame, nameAt, nameAt + 16, 0, 1, easeIn);

  // C: card
  const card = pop(frame, fallacyAt - 6, { damping: 13 });
  const line2 = pop(frame, fallacyAt + 22);

  // D: traffic
  const signUp = pop(frame, trafficAt - 10);
  const point = pop(frame, driveAt);
  const sh = shake(frame, driveAt, 10, 12);

  return (
    <AbsoluteFill>
      <Camera
        offset={sh}
        keys={[
          { f: 0, x: 540, y: 960, z: 1.12, r: -2 },
          { f: waitAt, x: 540, y: 960, z: 1.12, r: -2 },
          { f: useAt - 3, x: 540, y: 1300, z: 1.0 },
          { f: useAt + 8, x: B.x, y: B.y - 60, z: 1.0 },
          { f: banAt, x: B.x, y: B.y - 200, z: 1.25 },
          { f: nameAt + 10, x: B.x, y: B.y - 120, z: 1.05 },
          { f: fallacyAt - 8, x: B.x + 60, y: B.y - 100, z: 1.05 },
          { f: fallacyAt + 2, x: C.x, y: C.y, z: 1.0 },
          { f: likeAt - 4, x: C.x, y: C.y, z: 1.06 },
          { f: likeAt + 8, x: D.x, y: D.y + 80, z: 0.95 },
          { f: trafficAt, x: D.x, y: D.y + 110, z: 1.05 },
          { f: driveAt + 4, x: D.x - 60, y: D.y + 120, z: 1.15, r: 1 },
          { f: 323, x: D.x - 60, y: D.y + 120, z: 1.2, r: 1 },
        ]}
      >
        <Stage>
          {/* ===== A: frozen "hipócrita" frame ===== */}
          <defs>
            <filter id="tw-gray">
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <g filter="url(#tw-gray)">
            <rect x={-600} y={-400} width={2280} height={2400} fill="#3a2a4a" />
            <g transform="translate(540 1760) scale(0.48)">
              <Leo frame={0} id="tw-leo-a" expr="worried" sweat={0.8} armL={30} armR={30} elbowL={-140} elbowR={-140} idle={false} />
            </g>
            <g transform={`translate(${540 + rewind * 1400} 1060) rotate(${-8 + rewind * 30})`}>
              <text textAnchor="middle" y={40} fontFamily={ROUNDED} fontWeight={700} fontSize={168} fill={RED} stroke={INK} strokeWidth={14} paintOrder="stroke">
                ¡HIPÓCRITA!
              </text>
            </g>
          </g>
          {/* VHS lines + pause */}
          <g opacity={frame < useAt ? 1 : 0}>
            {new Array(8).fill(0).map((_, i) => (
              <rect key={i} x={-600} y={((i * 260 + frame * 23) % 2000) - 40} width={2280} height={8 + (i % 3) * 6} fill="#fff" opacity={0.12} />
            ))}
            <g transform="translate(540 600)">
              <circle r={110} fill="rgba(0,0,0,0.55)" stroke="#fff" strokeWidth={8} />
              {frame < waitAt + 4 ? (
                <g fill="#fff">
                  <rect x={-40} y={-50} width={26} height={100} rx={6} />
                  <rect x={14} y={-50} width={26} height={100} rx={6} />
                </g>
              ) : (
                <g fill="#fff">
                  <path d="M-6 -46 L -56 0 L -6 46 Z" />
                  <path d="M50 -46 L 0 0 L 50 46 Z" />
                </g>
              )}
            </g>
          </g>

          {/* ===== B: does using the system forbid criticising it? ===== */}
          <g>
            <SkyGradient id="tw-b-sky" stops={["#2f2a6b", "#6b4fb3", "#e88fb0"]} y={B.y - 900} h={1400} />
            <LightRays id="tw-b-rays" x={B.x} y={B.y - 1000} frame={frame} rot={90} spread={50} count={6} opacity={0.35} />
            <g opacity={0.5}>
              <Skyline seed="twb" baseY={B.y + 500} colors={["#4a3f8a", "#5a4a9a"]} minH={300} maxH={700} outline={false} windowOn={0.35} x0={-400} x1={1500} frame={frame} />
            </g>
            <rect x={-600} y={B.y + 480} width={2280} height={700} fill="#3a2f6b" stroke={INK} strokeWidth={STROKE} />
            {/* "system" pedestal: a giant phone lying down */}
            <g transform={`translate(${B.x} ${B.y + 470}) rotate(90)`}>
              <Phone id="tw-ped" w={220} h={760} screen="#bfe6ff" />
            </g>
            <g transform={`translate(${B.x} ${B.y + 360}) scale(1.0)`}>
              <Leo
                frame={frame}
                id="tw-leo-b"
                expr={crack > 0.3 ? "smug" : frame >= banAt ? "shock" : "think"}
                armL={62}
                elbowL={-190}
                holdL={
                  <g transform="translate(-20 -60) rotate(-12)">
                    <g transform="scale(-1 1)">
                      <Megaphone scale={1.1} />
                    </g>
                  </g>
                }
                armR={20}
                elbowR={40}
                holdR={
                  <g transform="translate(0 40)">
                    <Phone id="tw-b-phone" w={70} h={130} />
                  </g>
                }
                lookX={-0.5}
                lookY={-0.6}
              />
            </g>
            {/* question mark */}
            <g transform={`translate(${B.x + 280} ${B.y - 560}) rotate(${Math.sin(frame / 6) * 8}) scale(${pop(frame, useAt + 4)})`}>
              <text textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={260} fill={YELLOW} stroke={INK} strokeWidth={12} paintOrder="stroke">
                ?
              </text>
            </g>
            {/* prohibition sign over the megaphone, then cracks apart */}
            {frame >= banAt ? (
              <g transform={`translate(${B.x - 200} ${B.y - 140}) scale(${ban * 1.05})`}>
                <g transform={`translate(${-crack * 120} ${crack * crack * 900}) rotate(${-crack * 40})`} opacity={1 - crack * 0.6}>
                  <path d="M0 -150 A 150 150 0 0 0 0 150" fill="none" stroke={RED} strokeWidth={34} />
                  <path d="M-106 -106 L 0 0" stroke={RED} strokeWidth={34} />
                </g>
                <g transform={`translate(${crack * 120} ${crack * crack * 900}) rotate(${crack * 40})`} opacity={1 - crack * 0.6}>
                  <path d="M0 -150 A 150 150 0 0 1 0 150" fill="none" stroke={RED} strokeWidth={34} />
                  <path d="M0 0 L 106 106" stroke={RED} strokeWidth={34} />
                </g>
                {crack > 0 && crack < 0.4 ? <path d="M-10 -170 L 10 -60 L -12 20 L 8 170" stroke="#fff" strokeWidth={10} fill="none" /> : null}
              </g>
            ) : null}
          </g>

          {/* ===== C: fallacy card ===== */}
          <g transform={`translate(${C.x} ${C.y})`}>
            <rect x={-900} y={-1200} width={1800} height={2400} fill="#1f3b33" />
            <g opacity={0.15}>
              {new Array(12).fill(0).map((_, i) => (
                <path key={i} d={`M-900 ${-1100 + i * 200} q 450 -40 900 0 t 900 0`} stroke="#fff" strokeWidth={3} fill="none" />
              ))}
            </g>
            <g transform={`scale(${card}) rotate(${(1 - card) * -10 - 1.5})`}>
              <rect x={-440} y={-560} width={880} height={1060} rx={30} fill={INK} transform="translate(14 18)" />
              <rect x={-440} y={-560} width={880} height={1060} rx={30} fill={CREAM} stroke={INK} strokeWidth={STROKE} />
              <rect x={-440} y={-560} width={880} height={110} rx={30} fill={RED} stroke={INK} strokeWidth={STROKE} />
              <text y={-484} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={52} fill="#fff">
                FALACIA
              </text>
              <text y={-300} textAnchor="middle" fontFamily={MARKER} fontSize={140} fill={INK}>
                Tu quoque
              </text>
              <text y={-200} textAnchor="middle" fontFamily={ROUNDED} fontWeight={600} fontSize={46} fill="#6b6b80">
                (latín: «tú también»)
              </text>
              {/* mini diagram */}
              <g transform="translate(-230 40)">
                <LeoHead />
                <g transform="translate(40 -170)">
                  <Bubble text="Esto es injusto" w={360} size={38} tail="left" />
                </g>
              </g>
              <g transform="translate(250 80)">
                <Avatar color="#ffb347" r={70} mood="laugh" />
                <g transform={`translate(-40 150) scale(${line2})`}>
                  <Bubble text="¡Pero tú también!" w={380} size={38} tail="right" color="#ffe0e0" />
                </g>
              </g>
              <g transform={`translate(0 400) scale(${pop(frame, likeAt - 18)})`}>
                <text textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={44} fill={INK}>
                  Atacar a la persona
                </text>
                <text y={56} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={44} fill={RED}>
                  no refuta su argumento
                </text>
              </g>
            </g>
          </g>

          {/* ===== D: traffic analogy ===== */}
          <g transform={`translate(${D.x} ${D.y})`}>
            <SkyGradient id="tw-d-sky" stops={["#ffb36b", "#ffd59e", "#ffe9c7"]} y={-1100} h={1300} />
            <LightRays id="tw-d-rays" x={-300} y={-700} frame={frame} rot={50} spread={60} count={6} opacity={0.3} />
            <g transform="translate(-540 0)">
              <Skyline seed="twd" baseY={-40} colors={["#e89a6a", "#f2b880", "#d98a6a"]} minH={300} maxH={700} windowOn={0.3} x0={-400} x1={1500} frame={frame} />
            </g>
            <rect x={-900} y={-60} width={1800} height={1400} fill="#55586b" stroke={INK} strokeWidth={STROKE} />
            {[150, 520].map((y) => (
              <g key={y}>
                {new Array(9).fill(0).map((_, i) => (
                  <rect key={i} x={-880 + i * 200} y={y} width={110} height={16} rx={8} fill="#f5f1e8" />
                ))}
              </g>
            ))}
            {/* back lane */}
            {[-640, -180, 280, 740].map((x, i) => (
              <g key={x} transform={`translate(${x} 60) scale(0.85)`}>
                <Car color={["#3d7bd9", "#a55eea", "#3fae74", "#ef4b3f"][i]} frame={frame} bounce={i} driver={<Avatar color={["#ffb347", "#7fd3ff", "#9be29b", "#ff8fa3"][i]} r={70} mood={frame >= driveAt ? "laugh" : "neutral"} />} />
              </g>
            ))}
            {/* front lane with Leo */}
            {[-560, 560].map((x, i) => (
              <g key={x} transform={`translate(${x} 430)`}>
                <Car color={["#ff8f5a", "#5bc0be"][i]} frame={frame} bounce={i + 2} driver={<Avatar color={["#c3b5ff", "#ffd23f"][i]} r={70} mood={frame >= driveAt ? "laugh" : "angry"} />} />
              </g>
            ))}
            <g transform="translate(0 430)">
              <g transform={`translate(-30 -120) scale(${signUp})`}>
                <Sign lines={["¡MENOS", "TRÁFICO!"]} w={300} h={190} rot={-6} />
              </g>
              <Car color={YELLOW} frame={frame} bounce={5} driver={<LeoHead expr={frame >= driveAt ? "worried" : "happy"} />} />
            </g>
            {/* honk marks */}
            {frame >= trafficAt
              ? [-560, 560].map((x, i) => (
                  <g key={x} transform={`translate(${x + (i ? -250 : 250)} 380) scale(${pop(frame, trafficAt + i * 4)})`}>
                    <path d="M0 -30 l 20 30 l -20 30" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" transform={i ? "scale(-1 1)" : undefined} />
                  </g>
                ))
              : null}
            {/* "but you drive!" */}
            <g transform={`translate(-250 -230) scale(${point})`}>
              <Bubble text="¡Pero tú manejas!" w={520} size={52} tail="right" color="#fff" />
            </g>
          </g>
        </Stage>
      </Camera>
      <Sfx name="scratch" at={0} volume={0.65} />
      <Sfx name="whoosh" at={waitAt + 2} volume={0.4} rate={0.7} />
      <Sfx name="pop" at={useAt + 4} volume={0.35} />
      <Sfx name="stamp" at={banAt + 2} volume={0.5} rate={1.2} />
      <Sfx name="impact" at={nameAt} volume={0.3} rate={1.4} />
      <Sfx name="whoosh" at={fallacyAt - 6} volume={0.4} />
      <Sfx name="pop" at={fallacyAt + 22} volume={0.3} rate={1.1} />
      <Sfx name="whoosh" at={likeAt} volume={0.4} rate={1.2} />
      <Sfx name="horns" at={trafficAt} volume={0.35} />
      <Sfx name="pop" at={driveAt} volume={0.4} rate={0.9} />
      <Sfx name="horns" at={driveAt + 6} volume={0.25} rate={1.1} />
    </AbsoluteFill>
  );
};

