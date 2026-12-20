import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Globe } from "../components/Globe";
import { CREAM, INK, STROKE, YELLOW } from "../components/palette";
import { Badge, Battery, Chip, Factory, Glass, Lens, Mine, PhoneBack, Ship } from "../components/Props";
import { Sfx } from "../components/Sfx";
import { easeInOut, easeOut, lerp, pop } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

const POCKET_Y = 3900;

const Blueprint: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <defs>
      <pattern id="bp-grid" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M60 0 H0 V60" fill="none" stroke="#8fb4ff" strokeOpacity={0.18} strokeWidth={2} />
      </pattern>
      <radialGradient id="bp-glow" cx="0.5" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#3b5fb8" />
        <stop offset="1" stopColor="#141d45" />
      </radialGradient>
    </defs>
    <rect x={-1200} y={-1200} width={3480} height={5200} fill="url(#bp-glow)" />
    <rect x={-1200} y={-1200} width={3480} height={5200} fill="url(#bp-grid)" transform={`translate(${(frame * 0.5) % 60} 0)`} />
  </g>
);

const Label: React.FC<{ text: string }> = ({ text }) => (
  <g>
    <rect x={-text.length * 15 - 20} y={-28} width={text.length * 30 + 40} height={56} rx={28} fill={CREAM} stroke={INK} strokeWidth={5} />
    <text y={12} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={34} fill={INK}>
      {text}
    </text>
  </g>
);

export const PhoneChain: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("phone");
  const phoneAt = w[2];
  const explodeAt = w[3];
  const suppliersAt = w[6];
  const countriesAt = w[10];
  const minesAt = w[13];
  const factAt = w[14];
  const shipAt = w[15];
  const wholeAt = w[16];
  const pocketAt = w[19];
  const inPocketAt = w[21];

  const ex = lerp(frame, explodeAt - 2, explodeAt + 16, 0, 1, easeOut);
  const parts = [
    { el: <Glass s={1.1} />, label: "pantalla", dx: -300, dy: -330 },
    { el: <Chip s={1.4} />, label: "chip", dx: 300, dy: -320 },
    { el: <Battery s={1.1} />, label: "batería", dx: -310, dy: 250 },
    { el: <Lens s={1.3} />, label: "cámara", dx: 300, dy: 260 },
  ];
  // supplier factories (grid that fills in)
  const factories = new Array(24).fill(0).map((_, i) => {
    const p = pop(frame, suppliersAt + i * 1.2, { damping: 12 });
    const col = i % 6;
    const row = Math.floor(i / 6);
    return (
      <g key={i} transform={`translate(${150 + col * 156} ${1480 + row * 120}) scale(${p * 0.55})`}>
        <Factory frame={frame + i * 7} color={["#9aa3b8", "#b8a3c9", "#a3c9b8"][i % 3]} />
      </g>
    );
  });

  // globe stage
  const globeIn = pop(frame, countriesAt - 4, { damping: 13 });
  const pins = [
    [-150, -80],
    [120, -150],
    [180, 60],
    [-60, 120],
    [20, -10],
    [-200, 40],
    [90, 170],
  ];
  const routes = [
    [0, 4],
    [4, 1],
    [4, 2],
    [3, 4],
    [5, 3],
    [2, 6],
  ];
  const routeT = lerp(frame, countriesAt, countriesAt + 24, 0, 1);

  const shrink = lerp(frame, wholeAt, pocketAt + 2, 1, 0.12, easeInOut);
  const shipX = lerp(frame, shipAt, shipAt + 70, -160, 160);

  const slide = lerp(frame, pocketAt + 4, inPocketAt + 4, 0, 1, easeInOut);

  return (
    <AbsoluteFill>
      <Camera
        keys={[
          { f: 0, x: 540, y: 820, z: 1.35 },
          { f: phoneAt + 4, x: 540, y: 860, z: 1.2 },
          { f: explodeAt + 10, x: 540, y: 900, z: 1.0 },
          { f: suppliersAt + 6, x: 540, y: 1200, z: 0.98 },
          { f: countriesAt - 4, x: 540, y: 1250, z: 0.95 },
          { f: countriesAt + 10, x: 540, y: 2150, z: 1.0 },
          { f: wholeAt, x: 540, y: 2150, z: 1.05 },
          { f: pocketAt + 4, x: 540, y: POCKET_Y - 40, z: 1.0 },
          { f: 283, x: 540, y: POCKET_Y, z: 1.12 },
        ]}
      >
        <Stage>
          <Blueprint frame={frame} />
          <text x={540} y={250} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={64} fill="#cfe0ff" opacity={lerp(frame, 0, 10, 0, 0.9)}>
            DENTRO DE UN TELÉFONO
          </text>

          {/* exploded phone */}
          <g transform="translate(540 860)">
            <g transform={`rotate(${Math.sin(frame / 20) * 4}) scale(${1 - ex * 0.25})`}>
              <PhoneBack id="pc-back" w={300} h={570} />
            </g>
            {parts.map((p, i) => (
              <g key={i} transform={`translate(${p.dx * ex} ${p.dy * ex + Math.sin(frame / 12 + i) * 8 * ex}) rotate(${(1 - ex) * 40}) scale(${0.3 + ex * 0.7})`} opacity={ex}>
                <path d={`M0 0 L ${-p.dx * 0.45} ${-p.dy * 0.45}`} stroke="#cfe0ff" strokeWidth={4} strokeDasharray="12 10" />
                {p.el}
                <g transform="translate(0 120)" opacity={lerp(frame, explodeAt + 10, explodeAt + 16, 0, 1)}>
                  <Label text={p.label} />
                </g>
              </g>
            ))}
          </g>

          {factories}
          <g transform={`translate(540 1385) scale(${pop(frame, suppliersAt + 10)})`}>
            <Badge text="CIENTOS DE PROVEEDORES" size={44} fill={YELLOW} />
          </g>

          {/* globe + logistics, shrinking into the pocket at the end */}
          <g transform={`translate(540 2150) scale(${globeIn * shrink})`} opacity={lerp(frame, pocketAt - 4, pocketAt + 4, 1, 0)}>
            <Globe id="pc-globe" r={330} spin={frame * 1.5}>
              {routes.map(([a, b], i) => {
                const [x1, y1] = pins[a];
                const [x2, y2] = pins[b];
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 - 90;
                const len = 600;
                return (
                  <path
                    key={i}
                    d={`M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                    fill="none"
                    stroke={YELLOW}
                    strokeWidth={7}
                    strokeDasharray={`${len}`}
                    strokeDashoffset={len * (1 - routeT)}
                    strokeLinecap="round"
                  />
                );
              })}
              {pins.map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y}) scale(${pop(frame, countriesAt + i * 2)})`}>
                  <circle r={16} fill="#ef4b3f" stroke={INK} strokeWidth={5} />
                  <circle r={30 + ((frame + i * 9) % 30)} fill="none" stroke="#ef4b3f" strokeWidth={4} opacity={1 - ((frame + i * 9) % 30) / 30} />
                </g>
              ))}
            </Globe>
            <g transform={`translate(-330 -330) scale(${pop(frame, minesAt)})`}>
              <Mine s={1.2} />
              <g transform="translate(0 120)">
                <Label text="minas" />
              </g>
            </g>
            <g transform={`translate(330 -310) scale(${pop(frame, factAt)})`}>
              <Factory s={1.25} frame={frame} />
              <g transform="translate(0 120)">
                <Label text="fábricas" />
              </g>
            </g>
            <g transform={`translate(${shipX} 460) scale(${pop(frame, shipAt)})`}>
              <path d={`M-260 40 q 30 -18 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} stroke="#9fe0ff" strokeWidth={8} fill="none" transform={`translate(${-((frame * 2) % 60)} 0)`} />
              <Ship s={1.3} />
              <g transform="translate(0 110)">
                <Label text="barcos" />
              </g>
            </g>
          </g>

          {/* jeans pocket close-up */}
          <g transform={`translate(540 ${POCKET_Y})`}>
            <defs>
              <pattern id="denim" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="16" height="16" fill="#35558f" />
                <path d="M0 0 V16" stroke="#2a4374" strokeWidth={6} />
              </pattern>
            </defs>
            <rect x={-900} y={-700} width={1800} height={2400} fill="url(#denim)" />
            {/* phone going into pocket (behind the pocket front) */}
            <g transform={`translate(0 ${-330 + slide * 330}) rotate(${(1 - slide) * -8})`}>
              <PhoneBack id="pc-pocket-phone" w={230} h={430} />
            </g>
            <path d="M-300 -120 L 300 -120 L 270 380 Q 0 470 -270 380 Z" fill="url(#denim)" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            <path d="M-300 -120 L 300 -120 L 270 380 Q 0 470 -270 380 Z" fill="#000" opacity={0.12} />
            <path d="M-276 -96 L 276 -96" stroke="#f0b35a" strokeWidth={5} strokeDasharray="16 12" />
            <path d="M-262 -96 L -240 360 Q 0 440 240 360 L 262 -96" stroke="#f0b35a" strokeWidth={5} strokeDasharray="16 12" fill="none" />
            <circle cx={-310} cy={-130} r={16} fill="#c9a25a" stroke={INK} strokeWidth={5} />
            <circle cx={310} cy={-130} r={16} fill="#c9a25a" stroke={INK} strokeWidth={5} />
            {frame > inPocketAt
              ? [0, 1, 2, 3].map((i) => {
                  const s = Math.max(0, Math.sin((frame - inPocketAt) / 4 + i * 1.6));
                  return (
                    <path
                      key={i}
                      transform={`translate(${-200 + i * 140} ${-240 - (i % 2) * 70}) scale(${s * 1.3})`}
                      d="M0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z"
                      fill={YELLOW}
                      stroke={INK}
                      strokeWidth={4}
                    />
                  );
                })
              : null}
          </g>
        </Stage>
      </Camera>
      <Sfx name="whoosh" at={explodeAt - 2} volume={0.45} />
      {[0, 2, 4, 6].map((d) => (
        <Sfx key={d} name="pop" at={explodeAt + 6 + d} volume={0.25} rate={1 + d / 12} />
      ))}
      {[0, 4, 8, 12, 16, 20].map((d) => (
        <Sfx key={`f${d}`} name="click" at={suppliersAt + d} volume={0.25} />
      ))}
      <Sfx name="whoosh" at={countriesAt - 4} volume={0.4} rate={0.9} />
      <Sfx name="pop" at={minesAt} volume={0.35} />
      <Sfx name="pop" at={factAt} volume={0.35} rate={1.15} />
      <Sfx name="pop" at={shipAt} volume={0.35} rate={1.3} />
      <Sfx name="whoosh" at={wholeAt + 4} volume={0.4} rate={1.3} />
      <Sfx name="pop" at={inPocketAt + 2} volume={0.45} rate={0.8} />
    </AbsoluteFill>
  );
};
