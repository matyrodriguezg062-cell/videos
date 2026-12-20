import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Camera, Stage } from "../components/Camera";
import { Leo } from "../components/Leo";
import { INK, RED, STROKE } from "../components/palette";
import { Avatar, Gavel } from "../components/Props";
import { Sfx } from "../components/Sfx";
import { easeIn, lerp, pop, shake } from "../lib/anim";
import { ROUNDED } from "../lib/fonts";
import { wordFrames } from "../lib/narration";

export const COMMENTS: Array<{ user: string; text: string; color: string; mood: "angry" | "laugh" }> = [
  { user: "@realista_99", text: "¿Y el teléfono, qué? jaja", color: "#ffb347", mood: "laugh" },
  { user: "@donpragmatico", text: "Anticapitalista con café de 6 dólares", color: "#7fd3ff", mood: "angry" },
  { user: "@la_ironia", text: "La ironía se escribe sola", color: "#c3b5ff", mood: "laugh" },
  { user: "@sinfiltro", text: "Primero suelta el celular", color: "#9be29b", mood: "angry" },
  { user: "@troll_mx", text: "Revolución patrocinada", color: "#ff8fa3", mood: "laugh" },
  { user: "@opina_todo", text: "Hipócrita", color: "#ffd23f", mood: "angry" },
];

export const CommentCard: React.FC<{ c: (typeof COMMENTS)[number]; likes: number }> = ({ c, likes }) => (
  <g>
    <rect x={-430} y={-82} width={860} height={164} rx={34} fill={INK} transform="translate(8 10)" />
    <rect x={-430} y={-82} width={860} height={164} rx={34} fill="#fff" stroke={INK} strokeWidth={STROKE} />
    <g transform="translate(-350 0)">
      <Avatar color={c.color} r={46} mood={c.mood} />
    </g>
    <text x={-280} y={-22} fontFamily={ROUNDED} fontWeight={600} fontSize={30} fill="#6b6b80">
      {c.user}
    </text>
    <text x={-280} y={30} fontFamily={ROUNDED} fontWeight={700} fontSize={c.text.length > 28 ? 34 : 42} fill={INK}>
      {c.text}
    </text>
    <text x={400} y={56} textAnchor="end" fontFamily={ROUNDED} fontWeight={700} fontSize={26} fill={RED}>
      ♥ {likes}
    </text>
  </g>
);

export const Hater: React.FC = () => {
  const frame = useCurrentFrame();
  const w = wordFrames("hater");
  const netAt = w[2];
  const gavelAt = w[5];
  const hitAt = w[6];

  const gavelRot = frame < gavelAt - 6 ? 30 : lerp(frame, gavelAt - 6, gavelAt + 1, 30, -75, easeIn);
  const gavelIn = pop(frame, gavelAt - 12);
  const sh1 = shake(frame, gavelAt + 1, 10, 26);
  const sh2 = shake(frame, hitAt, 16, 34);
  const sh = { x: sh1.x + sh2.x, y: sh1.y + sh2.y, r: sh1.r + sh2.r };
  const word = pop(frame, hitAt, { damping: 7, mass: 0.6, stiffness: 160 });

  const feedScroll = lerp(frame, 0, 108, 0, -260);

  return (
    <AbsoluteFill>
      <Camera
        offset={sh}
        keys={[
          { f: 0, x: 540, y: 980, z: 1.05 },
          { f: gavelAt - 6, x: 540, y: 900, z: 1.0 },
          { f: hitAt, x: 540, y: 960, z: 1.12, r: -2 },
          { f: 108, x: 540, y: 960, z: 1.2, r: -2 },
        ]}
      >
        <Stage>
          <defs>
            <linearGradient id="hat-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b1b47" />
              <stop offset="1" stopColor="#5b1f3f" />
            </linearGradient>
          </defs>
          <rect x={-600} y={-400} width={2280} height={2720} fill="url(#hat-bg)" />
          {/* floating notification icons in background */}
          {new Array(14).fill(0).map((_, i) => {
            const y = ((i * 173 + frame * (3 + (i % 3))) % 2200) - 200;
            return (
              <g key={i} transform={`translate(${(i * 211) % 1080} ${1900 - y}) rotate(${i * 20})`} opacity={0.25}>
                <circle r={34} fill={RED} />
                <text y={14} textAnchor="middle" fontFamily={ROUNDED} fontWeight={700} fontSize={40} fill="#fff">
                  {(i % 9) + 1}
                </text>
              </g>
            );
          })}
          {/* feed */}
          <g transform={`translate(540 ${360 + feedScroll})`}>
            {COMMENTS.map((c, i) => {
              const at = netAt - 6 + i * 6;
              const p = pop(frame, at, { damping: 12 });
              return (
                <g key={i} transform={`translate(${(1 - p) * (i % 2 ? 900 : -900)} ${i * 200}) rotate(${(i % 2 ? 1 : -1) * 1.5})`}>
                  <CommentCard c={c} likes={Math.floor(200 + Math.max(0, frame - at) * (13 + i * 7))} />
                </g>
              );
            })}
          </g>

          {/* gavel */}
          <g transform={`translate(840 700) scale(${gavelIn})`}>
            <g transform={`rotate(${gavelRot} 0 352)`}>
              <Gavel s={2.2} />
            </g>
            {frame >= gavelAt + 1 ? (
              <g opacity={lerp(frame, gavelAt + 1, gavelAt + 12, 1, 0)}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <path key={i} d="M0 0 L 0 -50" stroke="#fff" strokeWidth={10} strokeLinecap="round" transform={`translate(-340 260) rotate(${-150 + i * 30}) translate(0 -70)`} />
                ))}
              </g>
            ) : null}
          </g>

          {/* tiny Leo, shrinking under the pressure */}
          <g transform={`translate(540 ${1760}) scale(${lerp(frame, hitAt - 4, hitAt + 10, 0.62, 0.48)})`}>
            <Leo frame={frame} id="hat-leo" expr={frame >= hitAt ? "worried" : "shock"} sweat={frame >= hitAt ? 0.8 : 0.3} armL={30} armR={30} elbowL={-140} elbowR={-140} lookY={-1} />
          </g>

          {/* HIPÓCRITA slam */}
          {frame >= hitAt ? (
            <g transform={`translate(540 1060) rotate(-8) scale(${word})`}>
              <text textAnchor="middle" y={40} fontFamily={ROUNDED} fontWeight={700} fontSize={168} fill={INK} transform="translate(10 14)">
                ¡HIPÓCRITA!
              </text>
              <text textAnchor="middle" y={40} fontFamily={ROUNDED} fontWeight={700} fontSize={168} fill={RED} stroke={INK} strokeWidth={14} paintOrder="stroke">
                ¡HIPÓCRITA!
              </text>
            </g>
          ) : null}
        </Stage>
      </Camera>
      {COMMENTS.map((_, i) => (
        <Sfx key={i} name="notif" at={netAt - 6 + i * 6} volume={0.3} rate={1 + (i % 3) * 0.08} />
      ))}
      <Sfx name="whoosh" at={gavelAt - 6} volume={0.3} rate={1.4} />
      <Sfx name="stamp" at={gavelAt + 1} volume={0.8} rate={0.9} />
      <Sfx name="impact" at={hitAt} volume={0.5} />
      <Sfx name="boing" at={hitAt + 2} volume={0.45} />
    </AbsoluteFill>
  );
};
