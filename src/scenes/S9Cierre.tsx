import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Camera, LightRays, Particles, Stage } from "../components/fx";
import { ANA, Character, JEAN } from "../components/Character";
import { Chip, Scale, SvgText } from "../components/props";
import { clamp, pop, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("cierre");

const Shield: React.FC = () => (
  <g transform="translate(0 -110)">
    <path d="M0 -110 L100 -70 Q100 60 0 110 Q-100 60 -100 -70Z" fill="#2f6fdb" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M0 -80 L70 -52 Q70 40 0 78Z" fill="#fff" opacity={0.2} />
    <path d="M-36 0 L-8 28 L40 -26" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    <SvgText x={0} y={170} size={46} sw={9}>
      SEGURIDAD
    </SvgText>
  </g>
);

const RightsBook: React.FC = () => (
  <g transform="translate(0 -100)">
    <rect x={-100} y={-90} width={200} height={170} rx={14} fill="#c0392b" stroke={INK} strokeWidth={9} />
    <rect x={-80} y={-70} width={160} height={130} rx={8} fill="none" stroke="#ffd23f" strokeWidth={5} />
    <path d="M-40 -30 L40 -30 M-40 0 L40 0 M-40 30 L20 30" stroke="#ffd23f" strokeWidth={8} strokeLinecap="round" />
    <SvgText x={0} y={170} size={46} sw={9}>
      DERECHOS
    </SvgText>
  </g>
);

export const S9Cierre: React.FC = () => {
  const f = useF();
  const sinEstado = pop(f, W("Sin"));
  const shield = tween(f, [W("seguridad") - 8, W("seguridad")], [-700, 0], (t) => t * t);
  const book = tween(f, [W("derecho") - 8, W("derecho")], [-700, 0], (t) => t * t);
  const bookOn = f > W("derecho") - 9;
  // scale tilt: shield lands -> tilts left; book lands -> wobbles to balance
  const tLand1 = W("seguridad");
  const tLand2 = W("derecho");
  let tilt = 0;
  if (f > tLand1) tilt = -14 + Math.sin((f - tLand1) * 0.35) * 6 * Math.exp(-(f - tLand1) * 0.05);
  if (f > tLand2) tilt = Math.sin((f - tLand2) * 0.3) * 14 * Math.exp(-(f - tLand2) * 0.04) - 14 * Math.exp(-(f - tLand2) * 0.12);
  const state = tween(f, [W("quién") - 6, W("Estado", 2) + 6], [0, 1]);
  const kids = pop(f, W("Tú") - 4);
  const q = pop(f, W("elegirías"));
  const comment = pop(f, W("elegirías") + 22);
  const dim = interpolate(f, [W("quién"), W("Estado", 2)], [0, 0.4], clamp) * (1 - kids * 0.7);
  const eyes = interpolate(f, [W("protege"), W("protege") + 6], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: "#120f1e" }}>
      <Camera
        keys={[
          { f: -8, s: 1.1 },
          { f: W("seguridad"), s: 1.0 },
          { f: W("derecho"), s: 1.0 },
          { f: W("Estado", 2), s: 1.15, y: 160 },
          { f: W("Tú") - 4, s: 1.15, y: 160 },
          { f: W("Tú") + 10, s: 1.0, y: 0 },
          { f: 260, s: 1.04 },
        ]}
      >
        <Stage>
          <defs>
            <radialGradient id="s9bg" cx="50%" cy="40%" r="75%">
              <stop offset="0" stopColor="#3b2f6e" />
              <stop offset="1" stopColor="#120f1e" />
            </radialGradient>
          </defs>
          <rect x={-600} y={-600} width={2280} height={3120} fill="url(#s9bg)" />
          <LightRays x={540} y={-200} opacity={0.22} count={9} spread={40} />
          <Particles n={40} color="#ffd23f" size={3} rise={0.5} opacity={0.35} />
          {/* The looming State */}
          <g transform={`translate(540 ${1100 - state * 520}) scale(${0.8 + state * 0.6})`} opacity={state * (1 - kids)}>
            <path d="M-500 0 L-500 -380 L-200 -380 L-200 -560 Q0 -820 200 -560 L200 -380 L500 -380 L500 0Z" fill="#07060d" stroke="#000" strokeWidth={10} />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={-460 + i * 120} y={-320} width={50} height={140} rx={20} fill="#ff3b30" opacity={0.15 + eyes * 0.2} />
            ))}
            <ellipse cx={-80} cy={-560} rx={46} ry={eyes * 26 + 1} fill="#ff3b30" />
            <ellipse cx={80} cy={-560} rx={46} ry={eyes * 26 + 1} fill="#ff3b30" />
            <ellipse cx={0} cy={-560} rx={220} ry={80} fill="#ff3b30" opacity={eyes * 0.25} style={{ filter: "blur(20px)" }} />
          </g>
          <rect x={-600} y={-600} width={2280} height={3120} fill="#000" opacity={dim} />
          <Scale
            x={540}
            y={760}
            scale={0.95}
            tilt={tilt}
            left={<g transform={`translate(0 ${shield})`}>{f > W("seguridad") - 9 && <Shield />}</g>}
            right={<g transform={`translate(0 ${book})`}>{bookOn && <RightsBook />}</g>}
          />
          {/* "SIN ESTADO" header */}
          <g transform={`translate(540 270) scale(${sinEstado * (1 - state)})`}>
            <Chip x={0} y={0} w={620} text="SIN ESTADO" color="#e8463a" size={70} />
          </g>
          {/* characters & final question */}
          <Character look={ANA} x={190} y={1560} scale={0.85 * kids} expression="worried" lookY={-0.2} seed={1} armR={30} elbowR={100} headTilt={-6} />
          <Character look={JEAN} x={890} y={1560} scale={0.85 * kids} flip expression="worried" lookY={-0.2} seed={2} armR={30} elbowR={100} headTilt={-6} />
          <g transform={`translate(540 250) scale(${q}) rotate(-3)`}>
            <rect x={-470} y={-110} width={940} height={190} rx={40} fill="#ffd23f" stroke={INK} strokeWidth={10} />
            <SvgText x={0} y={30} size={96} fill={INK} sw={0}>
              ¿TÚ QUÉ ELEGIRÍAS?
            </SvgText>
          </g>
          <g transform={`translate(540 420) scale(${comment})`}>
            <Chip x={0} y={0} w={560} text="COMENTA ABAJO" color="#e8463a" size={58} />
          </g>
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
