import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera, Fire, Particles, Stage } from "../components/fx";
import { Character, CharacterLook, JEAN } from "../components/Character";
import { PersonIcon, SvgText } from "../components/props";
import { HaitiBG } from "../components/backgrounds";
import { pop, rand, tween } from "../lib/anim";
import { INK } from "../lib/colors";
import { useF, words } from "../lib/timeline";

const W = words("crisis");

const MOM: CharacterLook = {
  skin: "#6e4128",
  shirt: "#2c9c8a",
  shirtDark: "#1e7466",
  pants: "#6b3a7a",
  shoes: "#2a1d18",
  hair: "bun",
  hairColor: "#140d0b",
  accent: "#ffd23f",
};
const KID: CharacterLook = { ...JEAN, shirt: "#ffd23f", shirtDark: "#d9a91f", pants: "#2c4d8a", hair: "curly" };

const Bundle: React.FC<{ color: string }> = ({ color }) => (
  <g transform="translate(0 -10)">
    <path d="M-70 -60 Q-80 40 0 50 Q80 40 70 -60 Q0 -90 -70 -60Z" fill={color} stroke={INK} strokeWidth={7} />
    <path d="M-20 -80 Q0 -110 20 -80" fill="none" stroke={INK} strokeWidth={7} />
    <path d="M-50 -20 L50 10 M-40 20 L40 -30" stroke="#000" strokeOpacity={0.2} strokeWidth={6} />
  </g>
);

export const S6Crisis: React.FC = () => {
  const f = useF();
  const yr = pop(f, W("2024") - 2);
  const killCount = Math.round(tween(f, [W("5 mil") - 2, W("asesinatos") + 8], [0, 5000]));
  const killIn = pop(f, W("5 mil") - 4);
  const famIn = W("y") - 6;
  const dispCount = Math.round(tween(f, [W("millón") - 4, W("desplazados") + 16], [0, 1000000]));
  const dispIn = pop(f, W("millón") - 6);
  const walk = tween(f, [famIn, 170], [0, 1], (t) => t);
  const fx = 1000 - walk * 620;
  const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return (
    <AbsoluteFill style={{ background: "#1a0f14" }}>
      <Camera
        keys={[
          { f: -8, s: 1.2, y: -120 },
          { f: W("5 mil"), s: 1.0, y: 0 },
          { f: famIn, s: 1.0, x: 0 },
          { f: famIn + 20, s: 1.08, x: -60, y: 40 },
          { f: 170, s: 1.14, x: 80, y: 60 },
        ]}
      >
        <Stage>
          <HaitiBG chaos={1} dusk={0.85} id="s6" />
          <Fire x={140} y={1230} scale={1.3} seed={1} />
          <Fire x={900} y={1210} scale={1.1} seed={4} />
          <Fire x={600} y={1200} scale={0.8} seed={7} />
          {/* stream of displaced people far behind */}
          {Array.from({ length: 70 }).map((_, i) => {
            const start = famIn + 6 + i * 0.8;
            const s = pop(f, start, 30, 14);
            const x = 1250 - ((f - start) * (2.4 + rand(i) * 1.2)) - rand(i + 2) * 200;
            const y = 1235 + rand(i * 3) * 50;
            if (s <= 0.01 || x < -150) return null;
            return <PersonIcon key={i} x={x} y={y} s={0.9 * s} color={["#e0533d", "#2c9c8a", "#ffd23f", "#4aa3df", "#b28dff"][i % 5]} />;
          })}
          {f > famIn - 10 && (
            <>
              <Character look={MOM} x={fx + 230} y={1420} scale={0.78} flip walk={f} expression="worried" seed={5} armR={150} elbowR={20} carry={<Bundle color="#e8b23a" />} lookX={-0.6} />
              <Character look={KID} x={fx + 400} y={1430} scale={0.5} flip walk={f + 5} expression="sad" seed={6} armR={60} lookX={-0.4} />
              <Character look={JEAN} x={fx} y={1410} scale={0.82} flip walk={f + 10} expression="sad" seed={2} armR={160} elbowR={10} carry={<Bundle color="#4aa3df" />} lookX={-0.8} headTilt={-4} />
            </>
          )}
          <Particles n={40} color="#ff9a3c" size={5} rise={3} seed={11} opacity={0.8} />
          <g transform={`translate(260 200) scale(${yr})`}>
            <circle r={110} fill="#ffd23f" stroke={INK} strokeWidth={10} />
            <SvgText x={0} y={26} size={78} fill={INK} sw={0}>
              2024
            </SvgText>
          </g>
          <g transform={`translate(620 430) scale(${killIn * (1 - dispIn * 0.25)}) translate(0 ${-dispIn * 200})`}>
            <rect x={-400} y={-120} width={800} height={240} rx={40} fill="#16121c" opacity={0.85} stroke="#e8463a" strokeWidth={10} />
            <SvgText x={0} y={20} size={140} fill="#ff5a4e" sw={14}>
              {`+${fmt(killCount)}`}
            </SvgText>
            <SvgText x={0} y={90} size={52} sw={10}>
              ASESINATOS
            </SvgText>
          </g>
          {dispIn > 0.01 && (
            <g transform={`translate(540 760) scale(${dispIn})`}>
              <rect x={-460} y={-120} width={920} height={240} rx={40} fill="#16121c" opacity={0.85} stroke="#ffd23f" strokeWidth={10} />
              <SvgText x={0} y={20} size={120} fill="#ffd23f" sw={14}>
                {`+${fmt(dispCount)}`}
              </SvgText>
              <SvgText x={0} y={90} size={52} sw={10}>
                DESPLAZADOS
              </SvgText>
            </g>
          )}
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
