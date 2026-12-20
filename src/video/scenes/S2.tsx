import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog } from "../anim";
import { Beam, Cam, Motes, Rain, Stage, Stamp, Tag } from "../common";
import { Leila } from "../cast";
import { Candle, Skyline, Txt } from "../props";
import { INK, SW } from "../theme";
import { wordFrame } from "../timing";

const w = (i: number) => wordFrame("s2", i);

const NightSky: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="ns" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a0f2c" />
        <stop offset="0.6" stopColor="#24306b" />
        <stop offset="1" stopColor="#4a3a6e" />
      </linearGradient>
    </defs>
    <rect x={-600} y={-400} width={2300} height={2800} fill="url(#ns)" />
    {Array.from({ length: 50 }).map((_, i) => (
      <circle key={i} cx={(i * 211) % 1900 - 400} cy={(i * 137) % 900} r={i % 3 ? 2 : 3.5} fill="#fff" opacity={0.6} />
    ))}
    <circle cx={820} cy={300} r={90} fill="#f4f1d8" stroke={INK} strokeWidth={SW} />
    <circle cx={850} cy={280} r={80} fill="#24306b" opacity={0.0} />
    <circle cx={820} cy={300} r={260} fill="#f4f1d8" opacity={0.12} filter="url(#soft)" />
    {/* mountains */}
    <path d="M -600 1000 L -200 620 L 100 860 L 420 560 L 760 880 L 1050 600 L 1700 1000 Z" fill="#33407a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -200 620 L -120 700 L -60 660 L 0 720 L 100 860 Z M 420 560 L 500 650 L 560 620 L 640 700 Z M 1050 600 L 1120 680 L 1180 650 L 1260 720 Z" fill="#e8ecf8" opacity={0.85} />
  </g>
);

const Van: React.FC<{ x: number; door: number; f: number }> = ({ x, door, f }) => {
  const red = Math.floor(f / 6) % 2 === 0;
  return (
    <g transform={`translate(${x},1420)`}>
      <circle cx={-120} cy={-330} r={160} fill={red ? "#ff3b3b" : "#3b6bff"} opacity={0.35} filter="url(#soft)" />
      <path d="M -420 0 L -420 -280 Q -420 -320 -380 -320 L 180 -320 L 300 -180 L 360 -170 Q 400 -160 400 -120 L 400 0 Z" fill="#f2f2ec" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={-420} y={-130} width={820} height={44} fill="#2f8a5a" stroke={INK} strokeWidth={5} />
      <path d="M 190 -300 L 280 -190 L 190 -190 Z" fill="#7fb6e8" stroke={INK} strokeWidth={5} />
      <rect x={-380} y={-290} width={240} height={130} fill="#1a1f33" stroke={INK} strokeWidth={5} />
      {/* rear door swinging */}
      <g transform={`translate(-420,-300) scale(${1 - door * 0.85},1)`}>
        <rect x={0} y={0} width={150} height={290} fill="#e6e6de" stroke={INK} strokeWidth={5} />
        <rect x={20} y={20} width={110} height={110} fill="#1a1f33" stroke={INK} strokeWidth={4} />
      </g>
      <rect x={-150} y={-350} width={120} height={32} rx={10} fill={red ? "#ff3b3b" : "#3b6bff"} stroke={INK} strokeWidth={5} />
      <circle cx={-260} cy={0} r={62} fill="#1a1a1a" stroke={INK} strokeWidth={SW} />
      <circle cx={-260} cy={0} r={24} fill="#888" />
      <circle cx={250} cy={0} r={62} fill="#1a1a1a" stroke={INK} strokeWidth={SW} />
      <circle cx={250} cy={0} r={24} fill="#888" />
      <Beam x={400} y={-120} len={600} w={300} angle={-90} o={0.4} color="#fff7c0" />
    </g>
  );
};

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const bStart = w(2) - 4;
  const cStart = w(7) - 4;
  const dStart = w(11) - 4;
  // A: establishing
  if (f < bStart) {
    const s = kf(f, [[0, 1.0], [bStart, 1.18]]);
    const typed = "IRÁN · 2022".slice(0, Math.max(0, Math.floor((f - 6) / 2.2)));
    return (
      <Stage>
        <Cam s={s} cx={540} cy={1000}>
          <NightSky />
          <Skyline y={1500} color="#1b2350" seed={1.3} />
          <Skyline y={1750} color="#121833" seed={2.1} win="#ffcf70" />
          <rect x={-400} y={1700} width={1900} height={600} fill="#0c1024" />
          <Rain n={60} o={0.25} />
        </Cam>
        <g transform="translate(540,380)">
          <rect x={-300} y={-70} width={600} height={120} rx={20} fill="#000" opacity={0.45} />
          <Txt x={0} y={20} size={82} fill="#fff" ls={4}>
            {typed}
          </Txt>
        </g>
      </Stage>
    );
  }
  // B: memorial
  if (f < cStart) {
    const t = f - bStart;
    const s = kf(t, [[0, 1.0], [cStart - bStart, 1.12]]);
    return (
      <Stage bg="#120d18">
        <Cam s={s} cx={540} cy={980}>
          <rect x={-200} y={-200} width={1500} height={2400} fill="#1d1426" />
          <circle cx={540} cy={1000} r={700} fill="#ffb35c" opacity={0.12} filter="url(#soft)" />
          {/* frame */}
          <g transform={`translate(540,820) scale(${0.9 + pop(t, 0) * 0.1})`}>
            <rect x={-260} y={-330} width={520} height={640} rx={20} fill="#c9a24a" stroke={INK} strokeWidth={SW} />
            <rect x={-220} y={-290} width={440} height={560} rx={10} fill="#efe3c8" stroke={INK} strokeWidth={5} />
            {/* respectful silhouette */}
            <g fill="#3a2e3f">
              <path d="M -170 270 Q -170 80 0 70 Q 170 80 170 270 Z" />
              <path d="M -130 -40 Q -150 -230 0 -240 Q 150 -230 130 -40 Q 120 60 60 90 L -60 90 Q -120 60 -130 -40 Z" />
            </g>
            <path d="M -150 -60 Q -160 -250 0 -260 Q 160 -250 150 -60 Q 160 40 175 120 Q 120 70 115 -60 Q 100 -200 0 -205 Q -100 -200 -115 -60 Q -120 70 -175 120 Q -160 40 -150 -60 Z" fill="#2f7a55" opacity={0.85} />
            <path d="M 160 -330 L 260 -330 L 260 -230 Z" fill="#111" stroke={INK} strokeWidth={4} />
          </g>
          {/* plaque */}
          <g transform={`translate(540,1250) scale(${pop(t, 8)})`}>
            <rect x={-280} y={-70} width={560} height={170} rx={16} fill="#2a2030" stroke="#c9a24a" strokeWidth={6} />
            <Txt x={0} y={-4} size={64} fill="#fff">
              Mahsa Amini
            </Txt>
            <Txt x={0} y={70} size={48} fill="#f6c445">
              {f >= w(5) ? "22 años" : ""}
            </Txt>
          </g>
          <Candle x={300} y={1600} s={1.1} seed={1} />
          <Candle x={540} y={1660} s={1.3} seed={2} />
          <Candle x={780} y={1600} s={1.1} seed={3} />
          {[200, 380, 700, 880].map((fx, i) => (
            <g key={i} transform={`translate(${fx},${1640 + (i % 2) * 30})`}>
              <line x1={0} y1={0} x2={i % 2 ? 20 : -20} y2={-120} stroke="#2f7a55" strokeWidth={8} />
              <circle cx={i % 2 ? 20 : -20} cy={-130} r={26} fill={["#e2384d", "#fff", "#f6c445", "#e2384d"][i]} stroke={INK} strokeWidth={5} />
            </g>
          ))}
          <Motes n={22} color="#ffcf8a" seed={3} area={[100, 900, 880, 900]} />
        </Cam>
      </Stage>
    );
  }
  // C: police van
  if (f < dStart) {
    const t = f - cStart;
    const door = prog(t, 4, 14);
    const vx = kf(t, [[0, 560], [22, 560], [dStart - cStart, 760]]);
    const red = Math.floor(f / 6) % 2 === 0;
    return (
      <Stage>
        <Cam s={kf(t, [[0, 1.15], [dStart - cStart, 1.0]])} cx={540} cy={1150} shake={t > 14 && t < 22 ? 6 : 0}>
          <NightSky />
          <Skyline y={1300} color="#1b2350" seed={3.7} />
          <rect x={-400} y={1300} width={1900} height={900} fill="#151a30" />
          <rect x={-400} y={1440} width={1900} height={20} fill="#2a3150" />
          <Van x={vx} door={door} f={f} />
          <rect x={-400} y={0} width={1900} height={2000} fill={red ? "#ff2a2a" : "#2a5bff"} opacity={0.12} style={{ mixBlendMode: "screen" }} />
          <Rain n={80} o={0.35} />
        </Cam>
        <Tag x={540} y={420} text="BAJO CUSTODIA" at={w(9) - cStart + cStart} bg="#111" fg="#fff" size={64} />
        <Txt x={540} y={1760} size={40} fill="#c9d1ff">
          septiembre de 2022
        </Txt>
      </Stage>
    );
  }
  // D: close-up Leila: the "fault"
  const t = f - dStart;
  const s = kf(t, [[0, 2.0], [w(13) - dStart, 2.25], [w(16) - dStart, 2.6]]);
  const beamX = kf(t, [[0, 200], [30, 600]]);
  return (
    <Stage bg="#0b0e20">
      <Cam s={s} cx={540} cy={1120} shake={f >= w(16) && f < w(16) + 6 ? 8 : 0}>
        <NightSky />
        <rect x={-400} y={1200} width={1900} height={900} fill="#151a30" />
        <Leila x={540} y={1700} s={1} expr={t < 40 ? "shock" : "sad"} eyes={blink(f)} gaze={[0.6, -0.3]} slip={0.6} head={-4} armL={{ sh: 10, el: 40 }} armR={{ sh: 40, el: 100 }} />
        <circle cx={beamX} cy={1000} r={230} fill="#fff7c0" opacity={0.25} filter="url(#soft)" style={{ mixBlendMode: "screen" }} />
        <Rain n={40} o={0.25} />
      </Cam>
      <Beam x={1100} y={400} len={1200} w={360} angle={60 + (beamX - 400) * 0.02} o={0.35} color="#fff7c0" />
      <g transform={`translate(860,430) scale(${pop(f, w(11))})`}>
        <circle r={110} fill="#fff" stroke={INK} strokeWidth={SW} />
        <Txt x={0} y={40} size={130} fill="#e2384d">
          ?
        </Txt>
      </g>
      <Stamp x={540} y={1110} at={w(16)} lines={["FALTA:", "VELO MAL PUESTO"]} size={70} />
    </Stage>
  );
};
