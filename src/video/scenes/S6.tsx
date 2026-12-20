import React from "react";
import { useCurrentFrame } from "remotion";
import { blink, kf, pop, prog, talk } from "../anim";
import { Beam, Cam, Motes, Stage, Stamp, Tag } from "../common";
import { General, Politico, Presidente } from "../cast";
import { Ship, Txt, VenusIcon } from "../props";
import { FREDOKA } from "../fonts";
import { C, INK, SW } from "../theme";
import { scene, wordFrame } from "../timing";

const w = (i: number) => wordFrame("s6", i);

const Pen: React.FC = () => (
  <g transform="rotate(200)">
    <rect x={-8} y={-10} width={16} height={110} rx={6} fill="#c9a24a" stroke={INK} strokeWidth={4} />
    <path d="M -8 100 L 0 125 L 8 100 Z" fill={INK} />
  </g>
);

const Office: React.FC<{ f: number }> = ({ f }) => {
  const sign = prog(f, w(7), w(9));
  return (
    <g>
      <rect x={-300} y={-300} width={1700} height={2600} fill="#3b2a4f" />
      <rect x={-300} y={-300} width={1700} height={2600} fill="url(#off)" />
      <defs>
        <radialGradient id="off" cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#8a6bc7" stopOpacity="0.7" />
          <stop offset="1" stopColor="#120a1d" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      {/* window */}
      <rect x={140} y={260} width={800} height={520} rx={20} fill="#9fc8ee" stroke={INK} strokeWidth={SW} />
      <path d="M 150 780 L 150 600 L 230 600 L 230 520 L 320 520 L 320 640 L 400 640 L 400 470 L 470 470 L 470 600 L 600 600 L 600 540 L 700 540 L 700 650 L 780 650 L 780 500 L 860 500 L 860 620 L 930 620 L 930 780 Z" fill="#6f9ac8" />
      <path d="M 540 260 V 780 M 140 520 H 940" stroke={INK} strokeWidth={SW} />
      <rect x={140} y={260} width={800} height={520} rx={20} fill="#fff" opacity={0.15} />
      {/* desk flag (red-yellow-red stripes) */}
      <g transform="translate(860,1230)">
        <line x1={0} y1={0} x2={0} y2={-260} stroke="#c9a24a" strokeWidth={10} />
        <g transform={`skewY(${Math.sin(f * 0.1) * 4})`}>
          <rect x={0} y={-260} width={170} height={30} fill="#c8102e" stroke={INK} strokeWidth={4} />
          <rect x={0} y={-230} width={170} height={60} fill="#f6c445" stroke={INK} strokeWidth={4} />
          <rect x={0} y={-170} width={170} height={30} fill="#c8102e" stroke={INK} strokeWidth={4} />
        </g>
      </g>
      <Politico
        x={540}
        y={1700}
        s={0.95}
        expr={f < w(7) ? "happy" : "smug"}
        eyes={blink(f)}
        mouth={talk(f, f < w(6))}
        gaze={[f > w(7) ? -0.2 : 0, f > w(7) ? 0.8 : 0]}
        armL={{ sh: 30, el: 70 }}
        armR={{ sh: 30 + Math.sin(f * 1.2) * 6 * (sign > 0 && sign < 1 ? 1 : 0), el: 80, hand: "fist" }}
        holdR={<Pen />}
      />
      {/* desk */}
      <rect x={-100} y={1240} width={1280} height={700} fill="#5b3a26" stroke={INK} strokeWidth={SW} />
      <rect x={-100} y={1240} width={1280} height={40} fill="#7a5236" stroke={INK} strokeWidth={SW} />
      {/* folder */}
      <g transform={`translate(270,1240) scale(${pop(f, w(4))})`}>
        <rect x={-150} y={-260} width={300} height={240} rx={14} fill={C.purple} stroke={INK} strokeWidth={SW} />
        <VenusIcon x={0} y={-150} r={60} w={10} />
        <Txt x={0} y={-50} size={30} fill="#fff">
          POLÍTICA EXTERIOR
        </Txt>
      </g>
      {/* contract */}
      <g transform={`translate(640,1330) rotate(-6) scale(${pop(f, w(7) - 6)})`}>
        <rect x={-170} y={-80} width={340} height={220} rx={8} fill="#fffdf4" stroke={INK} strokeWidth={SW} />
        <Txt x={0} y={-24} size={34}>
          CONTRATO
        </Txt>
        <Txt x={0} y={20} size={26} fill={C.redDark}>
          BUQUES DE GUERRA
        </Txt>
        <path d={`M -120 90 ${Array.from({ length: Math.floor(sign * 12) }).map((_, i) => `q 10 ${i % 2 ? -26 : 26} 20 0`).join(" ")}`} stroke="#1f3fae" strokeWidth={6} fill="none" />
      </g>
    </g>
  );
};

const Sea: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <g>
    <defs>
      <linearGradient id="sky6" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4fa3e0" />
        <stop offset="1" stopColor="#cfe9f7" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-300} width={1900} height={1500} fill="url(#sky6)" />
    <circle cx={200} cy={420} r={90} fill="#ffe08f" stroke={INK} strokeWidth={SW} />
    <path d="M 1000 1080 Q 1150 1000 1400 1050 L 1400 1200 L 1000 1200 Z" fill="#e0b86e" stroke={INK} strokeWidth={SW} />
    <rect x={-400} y={1150} width={1900} height={1200} fill="#1f6fb5" />
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M ${-400 + ((i * 260 + f * 4) % 1900)} ${1220 + i * 80} q 40 -24 80 0 q 40 24 80 0`} stroke="#bfe3ff" strokeWidth={8} fill="none" opacity={0.7} />
    ))}
    <Ship x={kf(t, [[0, -200], [70, 720]])} y={1170} s={1.05} />
    <path d={`M ${kf(t, [[0, -200], [70, 720]]) - 350} 1220 q -200 30 -400 0`} stroke="#fff" strokeWidth={14} fill="none" opacity={0.6} />
  </g>
);

const Confetti: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 50 }).map((_, i) => {
      const x = (i * 97) % 1100;
      const y = ((i * 211 + f * (6 + (i % 4))) % 2000) - 100;
      return <rect key={i} x={x + Math.sin(f * 0.1 + i) * 30} y={y} width={18} height={30} fill={[C.purple, C.gold, C.red, "#fff", C.green][i % 5]} transform={`rotate(${f * 5 + i * 40} ${x} ${y})`} />;
    })}
  </g>
);

const Globe: React.FC<{ f: number; draw: number }> = ({ draw }) => (
  <g>
    <circle cx={540} cy={640} r={420} fill="#2c6fb7" stroke={INK} strokeWidth={SW} />
    <path d="M 250 420 Q 330 380 380 470 Q 420 560 360 650 Q 330 760 380 880 Q 320 900 290 800 Q 240 660 250 520 Z" fill="#4caf6e" stroke={INK} strokeWidth={5} />
    <path d="M 600 420 Q 700 380 800 440 Q 860 520 820 600 Q 760 640 700 600 Q 640 560 600 420 Z" fill="#d9b25a" stroke={INK} strokeWidth={5} />
    <path d="M 640 640 Q 700 700 690 820 Q 650 850 620 760 Z" fill="#4caf6e" stroke={INK} strokeWidth={5} />
    <path d="M 330 600 Q 520 250 740 500" stroke={C.red} strokeWidth={12} fill="none" strokeDasharray="900" strokeDashoffset={900 * (1 - draw)} strokeLinecap="round" />
    <circle cx={330} cy={600} r={18} fill="#fff" stroke={INK} strokeWidth={5} />
    <circle cx={740} cy={500} r={18 * draw} fill="#fff" stroke={INK} strokeWidth={5} />
    <circle cx={540} cy={640} r={420} fill="url(#gl)" />
    <defs>
      <radialGradient id="gl" cx="35%" cy="30%" r="80%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#000" stopOpacity="0.25" />
      </radialGradient>
    </defs>
  </g>
);

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const dur = scene("s6").durationInFrames;
  const bS = w(9) - 4;
  const cS = w(14) - 3;
  const dS = w(23) - 4;
  if (f < bS) {
    return (
      <Stage>
        <Cam s={kf(f, [[0, 1.0], [w(7), 1.05], [bS, 1.35]])} cx={kf(f, [[w(7), 540], [bS, 640]])} cy={kf(f, [[0, 1000], [w(7), 1050], [bS, 1250]])}>
          <Office f={f} />
          <Beam x={300} y={200} len={1400} w={500} angle={-20} o={0.25} />
        </Cam>
        <Tag x={540} y={190} text="ESPAÑA" at={w(1)} bg="#fff" size={70} />
        <Tag x={540} y={330} text="POLÍTICA EXTERIOR FEMINISTA" at={w(6)} bg={C.purple} fg="#fff" size={44} rot={-3} />
      </Stage>
    );
  }
  if (f < cS) {
    const t = f - bS;
    return (
      <Stage>
        <Cam s={1.0} cx={540} cy={1000}>
          <Sea f={f} t={t} />
        </Cam>
        <Tag x={540} y={260} text="BUQUES DE GUERRA" at={bS + 4} bg="#fff" size={62} />
        <Tag x={760} y={420} text="→ RIAD" at={w(13)} bg={C.red} fg="#fff" size={70} rot={4} />
        {f >= w(13) + 4 ? (
          <g transform={`translate(260,${640 - (f - w(13)) * 3})`} opacity={1 - prog(f, w(13) + 10, w(13) + 30)}>
            <Txt x={0} y={0} size={100} fill={C.gold}>
              €€€
            </Txt>
          </g>
        ) : null}
      </Stage>
    );
  }
  if (f < dS) {
    const t = f - cS;
    return (
      <Stage>
        <Cam s={kf(t, [[0, 1.15], [dS - cS, 1.0]])} cx={540} cy={1050}>
          <rect x={-300} y={-300} width={1700} height={2600} fill="#3a1f5e" />
          <circle cx={540} cy={900} r={600} fill="#a064e6" opacity={0.45} filter="url(#soft)" />
          <rect x={-300} y={1600} width={1700} height={600} fill="#24123d" stroke={INK} strokeWidth={SW} />
          <Presidente
            x={540}
            y={1700}
            s={1.0}
            expr="happy"
            eyes={blink(f)}
            mouth={talk(f, true) * 0.6}
            armR={{ sh: 150 + Math.sin(f * 0.3) * 8, el: 10 }}
            armL={{ sh: 30, el: 20 }}
            holdR={
              <g>
                <line x1={0} y1={0} x2={0} y2={180} stroke="#6d4a33" strokeWidth={14} />
                <rect x={-140} y={150} width={280} height={170} rx={16} fill={C.purple} stroke={INK} strokeWidth={SW} />
                <text x={0} y={265} textAnchor="middle" fontSize={96} fontWeight={700} fill="#fff" transform="rotate(180 0 235)" fontFamily={FREDOKA}>
                  8M
                </text>
              </g>
            }
          />
          <Beam x={540} y={-80} len={1700} w={800} o={0.4} />
          <Confetti f={f} />
        </Cam>
        <Tag x={540} y={200} text="GOBIERNOS LATINOAMERICANOS" at={cS + 4} bg="#fff" size={44} />
      </Stage>
    );
  }
  const t = f - dS;
  const draw = prog(f, w(24), w(26) + 6);
  const meet = prog(t, 0, 14);
  return (
    <Stage>
      <Cam s={kf(t, [[0, 1.0], [dur - dS, 1.12]])} cx={540} cy={1000}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#14183a" />
        <Globe f={f} draw={draw} />
        <rect x={-300} y={1640} width={1700} height={600} fill="#0b0d22" />
        <Presidente x={kf(t, [[0, 180], [14, 310]])} y={1700} s={0.85} expr="happy" eyes={blink(f)} armR={{ sh: 20 + meet * 66, el: 0 }} armL={{ sh: 15, el: 10 }} />
        <General x={kf(t, [[0, 900], [14, 770]])} y={1700} s={0.85} expr="smug" eyes={blink(f)} armL={{ sh: 20 + meet * 66, el: 0 }} armR={{ sh: 15, el: 10 }} />
        <Beam x={540} y={-80} len={1800} w={700} o={0.3} color="#ffcf9a" />
        <Motes n={20} seed={21} />
      </Cam>
      <Stamp x={540} y={1260} at={w(24)} lines={["PACTO"]} size={96} rot={-8} />
      <Tag x={760} y={250} text="TEHERÁN" at={w(26)} bg={C.red} fg="#fff" size={64} />
      <Tag x={290} y={250} text="8M" at={dS + 2} bg={C.purple} fg="#fff" size={56} rot={-5} />
    </Stage>
  );
};
