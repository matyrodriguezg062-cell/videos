import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character, CAST } from "../components/Character";
import { Stage as StageBg } from "../components/Backgrounds";
import { Phone } from "../components/Props";
import { BigText, Camera, Stage } from "../components/Frame";
import { Sfx } from "../components/Sfx";
import { blink, ease, pop, wave } from "../lib/anim";
import { wordAt } from "../lib/timeline";

const ID = "cierre" as const;

const Comment: React.FC<{ y: number; text: string; color: string; likes: number; p: number }> = ({ y, text, color, likes, p }) => (
  <g transform={`translate(0 ${y}) scale(${p})`} opacity={Math.min(1, p)}>
    <circle cx={12} cy={8} r={6} fill={color} />
    <rect x={22} y={1} width={70} height={16} rx={5} fill="#eef0f6" />
    <text x={26} y={12} fontSize={6.4} fontWeight={900} fill="#1d1d28" fontFamily="Nunito">{text}</text>
    <text x={88} y={23} fontSize={5} fontWeight={800} textAnchor="end" fill="#e0456a" fontFamily="Nunito">♥ {likes}</text>
  </g>
);

export const S8Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const limite = wordAt(ID, 5);
  const leo = wordAt(ID, 6);
  const comments = [
    { text: "Es opinión, punto.", color: "#47c78a" },
    { text: "Incitar sí es delito.", color: "#e0453a" },
    { text: "La sátira se protege", color: "#ffc53d" },
    { text: "Depende del contexto", color: "#4a7bd6" },
  ];
  const typed = "¿Y tú qué opinas?".slice(0, Math.max(0, Math.floor((f - leo) / 1.5)));
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: 0, s: 1.15, x: 540, y: 900 }, { f: limite, s: 1.0, x: 540, y: 960 }]}>
        <Stage>
          <StageBg f={f} />
          <Character d={CAST.jubilado} x={150} y={1520} s={0.75} face={1} expr="happy" blinkY={blink(f, 3)} look={1} headTilt={8}
            armR={{ sh: 140 + wave(f, 12, 15), el: 20 }} />
          <Character d={CAST.mujer} x={800} y={1360} s={0.55} face={-1} expr="happy" blinkY={blink(f, 9)} look={1} opacity={ease(f, 10, 20)}
            armR={{ sh: 150 + wave(f, 10, 12, 2), el: 20 }} />
          <Character d={CAST.periodista} x={930} y={1520} s={0.75} face={-1} expr="smug" blinkY={blink(f, 7)} look={1} headTilt={-8}
            armR={{ sh: 120, el: 60 + wave(f, 14, 10) }} />
          
          <g transform={`translate(540 ${880 + wave(f, 50, 10)}) scale(${0.9 + pop(f, 0) * 0.1})`}>
            <Phone w={520} h={920} glow={0.8}>
              <rect width={100} height={170} fill="#f7f8fc" />
              <rect width={100} height={12} fill="#1d1d28" />
              <text x={50} y={26} fontSize={7.5} fontWeight={1000} textAnchor="middle" fill="#1d1d28" fontFamily="Nunito">COMENTARIOS</text>
              {comments.map((c, i) => (
                <Comment key={i} y={36 + i * 26} text={c.text} color={c.color} likes={120 + i * 87 + Math.max(0, Math.floor((f - leo) * (3 + i)))}
                  p={pop(f, leo + 4 + i * 5)} />
              ))}
              <rect x={6} y={146} width={88} height={16} rx={8} fill="#fff" stroke="#d5d7e0" strokeWidth={1} />
              <text x={12} y={157} fontSize={6.5} fontWeight={800} fill="#444" fontFamily="Nunito">{typed}{Math.floor(f / 8) % 2 ? "|" : ""}</text>
            </Phone>
          </g>
          {f > limite - 4 ? <BigText x={540} y={300} text="¿OPINIÓN O DELITO?" size={88} color="#ffd23f" p={pop(f, limite - 4)} rot={-3} /> : null}
        </Stage>
      </Camera>
      <Sfx at={limite - 2} name="impact" volume={0.4} />
      {comments.map((_, i) => <Sfx key={i} at={leo + 4 + i * 5} name="pop" volume={0.35} />)}
    </AbsoluteFill>
  );
};
