import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Erik, Nils, Person, Shade, Teen, type HairKind } from "./characters";
import {
  Camera,
  DataRoom,
  Glow,
  Grade,
  Parliament,
  Rays,
  Stage,
  Suburb,
  SwedenTown,
  swedenPath,
} from "./env";
import { C, INK, OUT, W, appear, ip, pop, wob } from "./theme";
import { mouthAt, sceneStart, speechEnd, wf } from "./timing";
import { Card, Check, Counter, Cross, Pop, Sparks, T } from "./ui";

const useAbs = (id: string) => useCurrentFrame() + sceneStart(id);

/* ============================================================ 1 · HOOK */
export const SceneHook: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs("hook");
  const fSue = wf("hook", "Suecia");
  const fCopy = wf("hook", "copiar");
  const fShot = wf("hook", "disparos");
  const night = ip(f, [fShot - 2, fShot + 10], [0, 1]);
  const flash = ip(f, [fShot, fShot + 2, fShot + 8], [0, 0.9, 0]);
  const shock = f >= fShot;
  const badgeFall = ip(
    f,
    [fShot + 4, fShot + 24],
    [0, 1],
    Easing.in(Easing.quad),
  );
  const siren = shock
    ? Math.floor(f / 6) % 2 === 0
      ? C.danger
      : "#2E6BFF"
    : "transparent";
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.0, y: 0 }],
            [fShot, { s: 1.16, y: -120 }],
            [fShot + 30, { s: 1.24, y: -170 }],
          ]}
          shake={shock ? ip(f, [fShot, fShot + 20], [1, 0.1]) : 0}
        >
          <SwedenTown night={night} />
          {/* Gente paseando en calma */}
          <Person
            x={760}
            y={1600}
            s={0.7}
            top="#E8A33D"
            skin={C.skin1}
            hair="bun"
            hairColor="#E7C15A"
            mood={shock ? "shocked" : "smile"}
            seed={1}
          />
          <Person
            x={900}
            y={1640}
            s={0.62}
            top="#5BA05B"
            skin={C.skin3}
            hair="curly"
            hairColor="#1E1611"
            mood={shock ? "shocked" : "smile"}
            seed={2}
            wave={!shock && f > fSue ? 40 : 0}
          />
          <Erik
            x={380}
            y={1760}
            s={0.95}
            talk={mouthAt(abs)}
            mood={shock ? "shocked" : "smile"}
            look={shock ? 1 : 0.3}
            armR={
              shock
                ? [150, 10]
                : f > fSue
                  ? [140 + wob(f, 1.5, 10), 30]
                  : [14, -10]
            }
            armL={shock ? [150, 10] : [14, -10]}
          />
          {/* Insignia “modelo a seguir” */}
          <g
            transform={`translate(540 ${560 + badgeFall * 900}) rotate(${badgeFall * 40})`}
            opacity={1 - badgeFall * 0.6}
          >
            <Pop at={fCopy - 4} x={0} y={0}>
              <Glow
                cx={0}
                cy={0}
                r={260}
                color="#FFE7A0"
                o={0.6 * (1 - night)}
              />
              <path
                d="M 0 -150 L 40 -50 L 150 -46 L 64 22 L 94 130 L 0 66 L -94 130 L -64 22 L -150 -46 L -40 -50 Z"
                fill={C.swedenYellow}
                stroke={INK}
                strokeWidth={OUT}
              />
              <T x={0} y={240} size={78} color="#fff">
                MODELO A SEGUIR
              </T>
              {shock ? (
                <path
                  d="M -30 -140 L 10 -40 L -20 20 L 30 120"
                  stroke={INK}
                  strokeWidth={10}
                  fill="none"
                />
              ) : null}
            </Pop>
          </g>
          <Sparks at={fCopy - 2} x={540} y={560} />
        </Camera>
      </Stage>
      {/* luces de patrulla */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${f % 12 < 6 ? "0%" : "100%"} 30%, ${siren} 0%, transparent 60%)`,
          opacity: shock ? 0.45 : 0,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <Grade vignette={0.45 + night * 0.25} />
    </AbsoluteFill>
  );
};

/* ============================================================ 2 · MODELO */
const SchoolIcon = () => (
  <g>
    <path
      d="M -110 60 L -110 -40 L 0 -110 L 110 -40 L 110 60 Z"
      fill="#F2B84B"
      stroke={INK}
      strokeWidth={OUT}
    />
    <rect
      x={-26}
      y={0}
      width={52}
      height={60}
      fill="#7A4A2C"
      stroke={INK}
      strokeWidth={5}
    />
    <circle cy={-50} r={22} fill="#fff" stroke={INK} strokeWidth={5} />
    <path d="M 0 -50 L 0 -62 M 0 -50 L 10 -46" stroke={INK} strokeWidth={4} />
  </g>
);
const HospitalIcon = () => (
  <g>
    <rect
      x={-110}
      y={-100}
      width={220}
      height={160}
      rx={10}
      fill="#F4F7FB"
      stroke={INK}
      strokeWidth={OUT}
    />
    <rect
      x={-22}
      y={-80}
      width={44}
      height={110}
      fill={C.danger}
      stroke={INK}
      strokeWidth={4}
    />
    <rect
      x={-55}
      y={-47}
      width={110}
      height={44}
      fill={C.danger}
      stroke={INK}
      strokeWidth={4}
    />
  </g>
);
const StreetIcon: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect
      x={-120}
      y={30}
      width={240}
      height={30}
      fill="#9AA0A6"
      stroke={INK}
      strokeWidth={5}
    />
    <g transform={`translate(${((f * 2) % 160) - 80} 0)`}>
      <circle cx={-34} cy={8} r={22} fill="none" stroke={INK} strokeWidth={7} />
      <circle cx={34} cy={8} r={22} fill="none" stroke={INK} strokeWidth={7} />
      <path
        d="M -34 8 L 0 -26 L 34 8 M 0 -26 L -6 -44 M -14 -44 L 6 -44"
        stroke={C.swedenBlue}
        strokeWidth={7}
        fill="none"
      />
    </g>
    <ellipse
      cx={-80}
      cy={-60}
      rx={40}
      ry={46}
      fill="#8CC152"
      stroke={INK}
      strokeWidth={5}
    />
    <rect x={-86} y={-20} width={12} height={50} fill="#7A4A2C" />
  </g>
);

export const SceneModelo: React.FC = () => {
  const f = useCurrentFrame();
  const fSch = wf("modelo", "Escuelas");
  const fHos = wf("modelo", "hospitales");
  const fCal = wf("modelo", "calles");
  const fMod = wf("modelo", "modelo");
  const roof = ip(
    f,
    [fMod - 6, fMod + 8],
    [-500, 0],
    Easing.out(Easing.back(1.6)),
  );
  const family: {
    x: number;
    top: string;
    skin: string;
    hair: HairKind;
    hc: string;
  }[] = [
    { x: 330, top: "#E8A33D", skin: C.skin1, hair: "long", hc: "#E7C15A" },
    { x: 470, top: "#3E8ED0", skin: C.skin3, hair: "short", hc: "#1E1611" },
    { x: 610, top: "#D65A7A", skin: C.skin2, hair: "scarf", hc: "#6A4C93" },
    { x: 750, top: "#5BA05B", skin: C.skin1, hair: "cap", hc: "#3A2A20" },
  ];
  return (
    <AbsoluteFill>
      <Stage bg="#FCE7C8">
        <Camera
          keys={[
            [0, { s: 1.12, y: 220 }],
            [fCal + 10, { s: 1.12, y: 180 }],
            [fMod + 6, { s: 1.0, y: -40 }],
            [fMod + 60, { s: 1.04, y: -60 }],
          ]}
        >
          <defs>
            <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFE9C4" />
              <stop offset="1" stopColor="#F6B98A" />
            </linearGradient>
          </defs>
          <rect
            x={-200}
            y={-200}
            width={1480}
            height={2320}
            fill="url(#warm)"
          />
          <Rays cx={540} cy={200} color="#FFFFFF" o={0.3} n={14} />
          <T x={540} y={190} size={54} color={C.swedenYellow}>
            AÑOS 70 · 80 · 90
          </T>
          {/* tres pilares del bienestar */}
          <Pop at={fSch - 2} x={210} y={420}>
            <Card w={290} h={330}>
              <g transform="translate(0 -40)">
                <SchoolIcon />
              </g>
              <T x={0} y={120} size={46} color={C.ok}>
                GRATIS
              </T>
            </Card>
          </Pop>
          <Pop at={fHos - 2} x={540} y={420}>
            <Card w={290} h={330}>
              <g transform="translate(0 -30)">
                <HospitalIcon />
              </g>
              <T x={0} y={120} size={46} color={C.swedenBlue}>
                PÚBLICOS
              </T>
            </Card>
          </Pop>
          <Pop at={fCal - 2} x={870} y={420}>
            <Card w={290} h={330}>
              <g transform="translate(0 -30)">
                <StreetIcon f={f} />
              </g>
              <T x={0} y={120} size={46} color="#E07A2D">
                SEGURAS
              </T>
            </Card>
          </Pop>
          {/* casa del pueblo */}
          <g opacity={appear(f, fMod - 8, 8)}>
            <rect
              x={230}
              y={940}
              width={620}
              height={480}
              fill="#FFF4DD"
              stroke={INK}
              strokeWidth={OUT}
            />
            <Glow cx={540} cy={1150} r={360} color="#FFE7A0" o={0.5} />
          </g>
          <g
            transform={`translate(0 ${roof})`}
            opacity={appear(f, fMod - 6, 4)}
          >
            <path
              d="M 160 960 L 540 700 L 920 960 Z"
              fill={C.falu}
              stroke={INK}
              strokeWidth={OUT}
            />
            <T x={540} y={900} size={50} color="#fff">
              FOLKHEMMET
            </T>
          </g>
          {family.map((p, i) => (
            <g key={i} opacity={appear(f, fMod - 4 + i * 2, 6)}>
              <Person
                x={p.x}
                y={1420}
                s={0.72}
                top={p.top}
                skin={p.skin}
                hair={p.hair}
                hairColor={p.hc}
                wave={i % 2 ? 50 : 0}
                seed={i + 4}
              />
            </g>
          ))}
          <Pop at={fMod + 4} x={540} y={1290 - 760}>
            <g transform="translate(0 760)">
              <T x={0} y={-640} size={64} color={C.hi}>
                MODELO
              </T>
              <T x={0} y={-570} size={64} color={C.hi}>
                SOCIALDEMÓCRATA
              </T>
            </g>
          </Pop>
        </Camera>
      </Stage>
      <Grade vignette={0.35} tint="#FFB870" tintO={0.12} />
    </AbsoluteFill>
  );
};

/* ============================================================ 3 · ASILO */
export const SceneAsilo: React.FC = () => {
  const f = useCurrentFrame();
  const f2015 = wf("asilo", "2015");
  const f163 = wf("asilo", "163");
  const fHoy = wf("asilo", "Hoy");
  const f5 = wf("asilo", "cinco");
  const toPeople = ip(f, [fHoy - 4, fHoy + 12], [0, 1]);
  const streams = [
    { sx: -120, sy: 1500, ex: 470, ey: 980 },
    { sx: 1200, sy: 1350, ex: 560, ey: 1000 },
    { sx: 1200, sy: 700, ex: 640, ey: 780 },
    { sx: -150, sy: 900, ex: 420, ey: 860 },
  ];
  const people: { top: string; skin: string; hair: HairKind; hc: string }[] = [
    { top: "#3E8ED0", skin: C.skin1, hair: "short", hc: "#E7C15A" },
    { top: "#E8A33D", skin: C.skin1, hair: "long", hc: "#8A5A3B" },
    { top: "#5BA05B", skin: C.skin2, hair: "bun", hc: "#3A2A20" },
    { top: "#9A6BD0", skin: C.skin1, hair: "cap", hc: "#3A2A20" },
    { top: "#E0605A", skin: C.skin3, hair: "curly", hc: "#1E1611" },
  ];
  return (
    <AbsoluteFill>
      <Stage bg="#0E2A4D">
        <Camera
          keys={[
            [0, { s: 1.15, y: 120 }],
            [f163 + 20, { s: 1.0, y: 0 }],
            [fHoy + 12, { s: 1.0, y: -40 }],
            [f5 + 30, { s: 1.08, y: -40 }],
          ]}
        >
          <defs>
            <radialGradient id="sea" cx="50%" cy="40%" r="70%">
              <stop offset="0" stopColor="#2C6BB0" />
              <stop offset="1" stopColor="#0B1E3B" />
            </radialGradient>
          </defs>
          <rect x={-200} y={-200} width={1480} height={2320} fill="url(#sea)" />
          {/* olas */}
          {Array.from({ length: 12 }).map((_, i) => (
            <path
              key={i}
              d={`M ${((i * 230 + f * 1.5) % 1400) - 200} ${200 + i * 140} q 20 -14 40 0 t 40 0`}
              stroke="#5FA0E0"
              strokeWidth={5}
              fill="none"
              opacity={0.4}
            />
          ))}
          <g
            opacity={1 - toPeople * 0.75}
            transform={`translate(0 ${-toPeople * 80})`}
          >
            <path
              d={swedenPath(330, 140, 62)}
              fill="#F7D77A"
              stroke={INK}
              strokeWidth={OUT}
              strokeLinejoin="round"
            />
            <path
              d={swedenPath(330, 140, 62)}
              fill="none"
              stroke="#fff"
              strokeWidth={3}
              opacity={0.5}
              transform="translate(-6 -6)"
            />
            <circle
              cx={330 + (18.06 - 11) * 62 * 0.47}
              cy={140 + (69.2 - 59.33) * 62}
              r={14}
              fill={C.danger}
              stroke={INK}
              strokeWidth={5}
            />
            <T
              x={330 + (18.06 - 11) * 62 * 0.47 + 26}
              y={140 + (69.2 - 59.33) * 62 + 12}
              size={34}
              anchor="start"
            >
              Estocolmo
            </T>
            {/* flujos de llegada */}
            {streams.map((st, si) =>
              Array.from({ length: 7 }).map((_, k) => {
                const p = ((f - f2015 + k * 9 + si * 5) % 60) / 60;
                if (f < f2015 - 4) return null;
                const x = st.sx + (st.ex - st.sx) * p;
                const y = st.sy + (st.ey - st.sy) * p;
                return (
                  <g
                    key={`${si}-${k}`}
                    transform={`translate(${x} ${y})`}
                    opacity={Math.sin(p * Math.PI)}
                  >
                    <circle
                      r={13}
                      cy={-30}
                      fill="#fff"
                      stroke={INK}
                      strokeWidth={4}
                    />
                    <rect
                      x={-12}
                      y={-18}
                      width={24}
                      height={34}
                      rx={10}
                      fill="#fff"
                      stroke={INK}
                      strokeWidth={4}
                    />
                  </g>
                );
              }),
            )}
          </g>
          <Pop at={f2015 - 2} x={540} y={200}>
            <rect
              x={-150}
              y={-70}
              width={300}
              height={110}
              rx={30}
              fill={C.danger}
              stroke={INK}
              strokeWidth={OUT}
            />
            <T x={0} y={14} size={80}>
              2015
            </T>
          </Pop>
          {/* contador */}
          <g opacity={appear(f, f163 - 4, 6) * (1 - toPeople)}>
            <Counter
              at={f163 - 2}
              dur={26}
              to={162877}
              x={540}
              y={1300}
              size={150}
              color={C.hi}
            />
            <T x={540} y={1380} size={56}>
              solicitudes de asilo
            </T>
          </g>
          {/* 1 de cada 5 */}
          <g opacity={toPeople}>
            {people.map((p, i) => {
              const x = 160 + i * 190;
              const isFive = i === 4;
              const lit = isFive && f >= f5;
              return (
                <g key={i}>
                  {lit ? (
                    <Glow cx={x} cy={1150} r={200} color={C.hi} o={0.8} />
                  ) : null}
                  <g opacity={ip(f, [fHoy + i * 3, fHoy + i * 3 + 6], [0, 1])}>
                    <Person
                      x={x}
                      y={1330}
                      s={0.62 * (lit ? pop(f, f5, 12) * 0.12 + 1 : 1)}
                      top={p.top}
                      skin={p.skin}
                      hair={p.hair}
                      hairColor={p.hc}
                      seed={i}
                      mood="smile"
                      wave={lit ? 50 : 0}
                    />
                  </g>
                </g>
              );
            })}
            <Pop at={f5 + 2} x={540} y={760}>
              <T x={0} y={0} size={150} color={C.hi}>
                1 de cada 5
              </T>
              <T x={0} y={80} size={52}>
                nació en el extranjero (~20%)
              </T>
              <T x={0} y={140} size={40} color="#BFD3F2">
                en 2000 era ~11%
              </T>
            </Pop>
          </g>
        </Camera>
      </Stage>
      <Grade vignette={0.5} />
    </AbsoluteFill>
  );
};

/* ============================================================ 4 · BARRIOS */
const Puzzle: React.FC<{ color: string; flip?: boolean }> = ({
  color,
  flip,
}) => (
  <path
    transform={flip ? "scale(-1 1)" : undefined}
    d="M -80 -80 L 0 -80 Q -10 -110 20 -110 Q 50 -110 40 -80 L 80 -80 L 80 -10 Q 110 -20 110 10 Q 110 40 80 30 L 80 80 L -80 80 Z"
    fill={color}
    stroke={INK}
    strokeWidth={OUT}
  />
);

export const SceneBarrios: React.FC = () => {
  const f = useCurrentFrame();
  const fSeg = wf("barrios", "segregados");
  const fInt = wf("barrios", "integración");
  const fFail = wf("barrios", "falló");
  const fBan = wf("barrios", "bandas");
  const fAdo = wf("barrios", "adolescentes");
  const fCel = wf("barrios", "celular");
  const join = ip(f, [fInt, fFail], [0, 1], Easing.in(Easing.quad));
  const bounce = ip(f, [fFail, fFail + 14], [0, 1], Easing.out(Easing.back(2)));
  const gx = 170 - join * 90 + bounce * 60;
  const shades = ip(f, [fBan - 4, fBan + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.0, y: 0 }],
            [fBan, { s: 1.05, y: -40 }],
            [fAdo + 4, { s: 1.45, x: 150, y: -520 }],
            [fCel + 40, { s: 1.6, x: 120, y: -620 }],
          ]}
        >
          <Suburb dark={ip(f, [0, fBan + 10], [0.45, 0.85])} />
          <Pop at={fSeg - 2} x={540} y={230}>
            <rect
              x={-330}
              y={-72}
              width={660}
              height={110}
              rx={24}
              fill="#2A2F45"
              stroke={INK}
              strokeWidth={OUT}
            />
            <T x={0} y={8} size={64} color={C.hi}>
              BARRIOS SEGREGADOS
            </T>
          </Pop>
          {/* piezas de rompecabezas que no encajan */}
          <g
            transform="translate(540 520)"
            opacity={appear(f, fInt - 4, 6) * ip(f, [fBan, fBan + 8], [1, 0])}
          >
            <g transform={`translate(${-gx} 0) rotate(${-bounce * 14})`}>
              <Puzzle color="#4BA3E3" />
            </g>
            <g transform={`translate(${gx} 0) rotate(${bounce * 14})`}>
              <Puzzle color="#F2B84B" flip />
            </g>
            <T x={0} y={170} size={50}>
              INTEGRACIÓN
            </T>
            <Pop at={fFail} x={0} y={-150}>
              <Cross s={0.8} />
            </Pop>
          </g>
          {/* escalera del portal */}
          <rect
            x={200}
            y={1290}
            width={420}
            height={40}
            fill="#6B6F80"
            stroke={INK}
            strokeWidth={5}
          />
          <rect
            x={230}
            y={1250}
            width={360}
            height={40}
            fill="#7B7F90"
            stroke={INK}
            strokeWidth={5}
          />
          {/* sombras de la banda */}
          <Shade x={720} y={1300} s={0.75} o={shades * 0.95} glow={f > fCel} />
          <Shade x={860} y={1320} s={0.65} o={shades * 0.8} />
          <Teen
            x={360}
            y={1270}
            s={0.62}
            phoneGlow={f > fCel ? 1 : 0.4}
            mood={f > fCel ? "worried" : "think"}
            look={f > fBan ? 1 : 0.4}
          />
          {/* notificación */}
          <Pop at={fCel} x={560} y={780}>
            <rect
              x={-200}
              y={-70}
              width={400}
              height={120}
              rx={30}
              fill="#fff"
              stroke={INK}
              strokeWidth={OUT}
            />
            <path
              d="M -60 50 L -90 100 L -20 50 Z"
              fill="#fff"
              stroke={INK}
              strokeWidth={6}
            />
            <rect x={-56} y={44} width={44} height={14} fill="#fff" />
            <circle cx={-140} cy={-10} r={32} fill="#16131D" />
            <T x={30} y={-18} size={34} color={INK} stroke={0}>
              ¿Plata fácil?
            </T>
            <T x={30} y={26} size={30} color="#666" stroke={0} weight={800}>
              Te paso un trabajo…
            </T>
          </Pop>
        </Camera>
      </Stage>
      <Grade
        vignette={0.6}
        tint="#3B2B6B"
        tintO={ip(f, [fBan, fBan + 12], [0, 0.35])}
      />
    </AbsoluteFill>
  );
};

/* ============================================================ 5 · CIFRAS */
export const SceneCifras: React.FC = () => {
  const f = useCurrentFrame();
  const f2022 = wf("cifras", "2022");
  const f391 = wf("cifras", "391");
  const f62 = wf("cifras", "62");
  const fHom = wf("cifras", "Homicidios");
  const fDob = wf("cifras", "doble");
  const toChart = ip(f, [fHom - 4, fHom + 10], [0, 1]);
  const barMax = 620;
  const swe = ip(
    f,
    [fHom + 2, fHom + 26],
    [0, (4.0 / 4.0) * barMax],
    Easing.out(Easing.cubic),
  );
  const eu = ip(
    f,
    [fHom + 8, fHom + 30],
    [0, (1.6 / 4.0) * barMax],
    Easing.out(Easing.cubic),
  );
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.1 }],
            [fHom, { s: 1.0 }],
            [fDob + 30, { s: 1.06, y: -30 }],
          ]}
        >
          <DataRoom hue="#3A1630" />
          <Pop at={f2022 - 2} x={540} y={190}>
            <rect
              x={-150}
              y={-70}
              width={300}
              height={110}
              rx={30}
              fill={C.danger}
              stroke={INK}
              strokeWidth={OUT}
            />
            <T x={0} y={14} size={80}>
              2022
            </T>
          </Pop>
          {/* contadores */}
          <g opacity={1 - toChart} transform={`translate(0 ${-toChart * 100})`}>
            <g opacity={appear(f, f391 - 3, 5)}>
              <circle
                cx={540}
                cy={520}
                r={110}
                fill="none"
                stroke="#FF8A8A"
                strokeWidth={14}
              />
              <circle
                cx={540}
                cy={520}
                r={60}
                fill="none"
                stroke="#FF8A8A"
                strokeWidth={14}
              />
              <circle cx={540} cy={520} r={16} fill="#FF8A8A" />
              <Counter
                at={f391 - 2}
                dur={20}
                to={391}
                x={540}
                y={800}
                size={170}
                color="#fff"
              />
              <T x={540} y={880} size={60} color="#FFB4B4">
                TIROTEOS
              </T>
            </g>
            <g opacity={appear(f, f62 - 3, 5)}>
              <Counter
                at={f62 - 2}
                dur={14}
                to={62}
                x={540}
                y={1130}
                size={170}
                color={C.danger}
              />
              <T x={540} y={1210} size={60} color="#FFB4B4">
                MUERTOS
              </T>
            </g>
          </g>
          {/* comparación europea */}
          <g opacity={toChart}>
            <T x={540} y={330} size={50}>
              Muertes por arma de fuego
            </T>
            <T x={540} y={392} size={40} color="#C9B7D6">
              por millón de habitantes al año
            </T>
            <rect
              x={160}
              y={1180}
              width={760}
              height={8}
              fill="#fff"
              opacity={0.6}
            />
            <g transform="translate(330 1180)">
              <rect
                x={-110}
                y={-swe}
                width={220}
                height={swe}
                rx={18}
                fill={C.swedenBlue}
                stroke={INK}
                strokeWidth={OUT}
              />
              <rect
                x={-110}
                y={-swe}
                width={220}
                height={Math.min(40, swe)}
                rx={18}
                fill="#fff"
                opacity={0.2}
              />
              <rect
                x={-90}
                y={-swe + 10}
                width={30}
                height={Math.max(0, swe - 20)}
                rx={10}
                fill="#fff"
                opacity={0.15}
              />
              <T
                x={0}
                y={-swe - 30}
                size={90}
                color={C.hi}
                o={swe > 10 ? 1 : 0}
              >
                ~4
              </T>
              <g transform="translate(0 60)">
                <rect
                  x={-50}
                  y={-30}
                  width={100}
                  height={62}
                  fill={C.swedenBlue}
                  stroke={INK}
                  strokeWidth={4}
                />
                <rect
                  x={-22}
                  y={-30}
                  width={14}
                  height={62}
                  fill={C.swedenYellow}
                />
                <rect
                  x={-50}
                  y={-6}
                  width={100}
                  height={14}
                  fill={C.swedenYellow}
                />
              </g>
              <T x={0} y={150} size={52}>
                SUECIA
              </T>
            </g>
            <g transform="translate(750 1180)">
              <rect
                x={-110}
                y={-eu}
                width={220}
                height={eu}
                rx={18}
                fill="#6C7A96"
                stroke={INK}
                strokeWidth={OUT}
              />
              <T x={0} y={-eu - 30} size={90} o={eu > 10 ? 1 : 0}>
                1,6
              </T>
              <g transform="translate(0 60)">
                <rect
                  x={-50}
                  y={-30}
                  width={100}
                  height={62}
                  fill="#2A3F9C"
                  stroke={INK}
                  strokeWidth={4}
                />
                {Array.from({ length: 8 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={Math.cos((i / 8) * Math.PI * 2) * 18}
                    cy={Math.sin((i / 8) * Math.PI * 2) * 18}
                    r={4}
                    fill={C.swedenYellow}
                  />
                ))}
              </g>
              <T x={0} y={150} size={52}>
                EUROPA
              </T>
            </g>
            <Pop at={fDob - 2} x={540} y={620}>
              <rect
                x={-180}
                y={-80}
                width={360}
                height={130}
                rx={40}
                fill={C.hi}
                stroke={INK}
                strokeWidth={OUT}
              />
              <T x={0} y={18} size={84} color={INK} stroke={0}>
                × 2,5
              </T>
            </Pop>
            <T
              x={540}
              y={1440}
              size={30}
              color="#C9B7D6"
              stroke={0}
              weight={800}
            >
              Fuente: Brå, informe 2021:8
            </T>
          </g>
          <g opacity={ip(f, [fHom + 6, fHom + 14], [1, 0])}>
            <Nils
              x={210}
              y={1700}
              s={0.6}
              mood="worried"
              look={1}
              armR={[40, 60]}
            />
          </g>
        </Camera>
      </Stage>
      <Grade vignette={0.6} />
    </AbsoluteFill>
  );
};

/* ============================================================ 6 · MATIZ */
export const SceneMatiz: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs("matiz");
  const fOjo = wf("matiz", "Ojo");
  const fMay = wf("matiz", "mayoría");
  const fNo = wf("matiz", "no");
  const fBan = wf("matiz", "bandas");
  const fExc = wf("matiz", "exclusión");
  const crowd: { top: string; skin: string; hair: HairKind; hc: string }[] = [
    { top: "#3E8ED0", skin: C.skin2, hair: "short", hc: "#1E1611" },
    { top: "#F2B84B", skin: C.skin1, hair: "long", hc: "#E7C15A" },
    { top: "#D65A7A", skin: C.skin3, hair: "scarf", hc: "#2F6DB5" },
    { top: "#5BA05B", skin: C.skin4, hair: "curly", hc: "#1E1611" },
    { top: "#9A6BD0", skin: C.skin1, hair: "bun", hc: "#8A5A3B" },
    { top: "#E07A2D", skin: C.skin2, hair: "cap", hc: "#3A2A20" },
    { top: "#2FA3A0", skin: C.skin3, hair: "short", hc: "#1E1611" },
    { top: "#C94F4F", skin: C.skin1, hair: "bald", hc: "#1E1611" },
    { top: "#4E6E9A", skin: C.skin2, hair: "long", hc: "#3A2A20" },
  ];
  const panRight = ip(f, [fBan - 6, fBan + 12], [0, 1]);
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.55, x: 300, y: 520 }],
            [fMay - 4, { s: 1.55, x: 300, y: 520 }],
            [fMay + 10, { s: 1.0, x: 0, y: 0 }],
            [fBan - 6, { s: 1.0, x: 0, y: 0 }],
            [fBan + 12, { s: 1.0, x: -560, y: 0 }],
            [fExc + 30, { s: 1.08, x: -600, y: -20 }],
          ]}
        >
          <defs>
            <linearGradient id="mz" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FFE8C2" />
              <stop offset="0.45" stopColor="#F9D6A5" />
              <stop offset="0.62" stopColor="#5B4A78" />
              <stop offset="1" stopColor="#1B1530" />
            </linearGradient>
          </defs>
          <rect x={-300} y={-300} width={2400} height={2520} fill="url(#mz)" />
          <Rays cx={300} cy={200} color="#FFFFFF" o={0.25} />
          <rect
            x={-300}
            y={1350}
            width={2400}
            height={700}
            fill="#E2B77E"
            stroke={INK}
            strokeWidth={OUT}
          />
          {/* multitud diversa */}
          {crowd.map((p, i) => {
            const row = i < 5 ? 0 : 1;
            const x = row ? 230 + (i - 5) * 190 : 140 + i * 190;
            const y = row ? 1180 : 1420;
            return (
              <g key={i} opacity={appear(f, fMay - 6 + i, 6)}>
                <Person
                  x={x}
                  y={y}
                  s={row ? 0.6 : 0.7}
                  top={p.top}
                  skin={p.skin}
                  hair={p.hair}
                  hairColor={p.hc}
                  seed={i + 2}
                  mood="smile"
                  wave={f > fNo && i % 3 === 0 ? 40 : 0}
                />
              </g>
            );
          })}
          <Pop at={fMay} x={540} y={260}>
            <T x={0} y={0} size={96} color={C.hi}>
              LA GRAN MAYORÍA
            </T>
          </Pop>
          <Pop at={fNo - 2} x={540} y={470}>
            <Check s={1.2} />
            <T x={0} y={150} size={64}>
              NO DELINQUE
            </T>
          </Pop>
          {/* Erik en primer plano */}
          <g opacity={ip(f, [fMay + 4, fMay + 12], [1, 0])}>
            <Erik
              x={260}
              y={1900}
              s={1.0}
              talk={mouthAt(abs)}
              mood="serious"
              look={0.6}
              armR={f > fOjo ? [160, 40 + wob(f, 2, 6)] : [14, -10]}
            />
          </g>
          {/* exclusión: nube oscura con las bandas */}
          <g transform="translate(1100 0)" opacity={0.3 + panRight * 0.7}>
            <Glow cx={540} cy={900} r={520} color="#9B4DFF" o={0.35} />
            {[0, 1, 2, 3, 4].map((i) => (
              <circle
                key={i}
                cx={380 + i * 80 + wob(f, 0.3, 20, i)}
                cy={820 + (i % 2) * 70 + wob(f, 0.25, 14, i)}
                r={160 - (i % 3) * 20}
                fill="#2A1F45"
                opacity={0.85}
              />
            ))}
            <Shade x={430} y={1340} s={0.9} glow />
            <Shade x={640} y={1360} s={0.8} />
            <Pop at={fExc - 2} x={540} y={560}>
              <rect
                x={-290}
                y={-80}
                width={580}
                height={124}
                rx={30}
                fill="#2A1F45"
                stroke={C.hi}
                strokeWidth={6}
              />
              <T x={0} y={14} size={84} color={C.hi}>
                EXCLUSIÓN
              </T>
            </Pop>
            {/* un joven atraído hacia la nube */}
            <g
              transform={`translate(${ip(f, [fBan, fExc + 20], [-80, 60])} 0)`}
            >
              <Person
                x={180}
                y={1400}
                s={0.6}
                top="#4E7A63"
                skin={C.skin2}
                hair="cap"
                seed={9}
                mood="worried"
              />
            </g>
          </g>
        </Camera>
      </Stage>
      <Grade vignette={0.45} />
    </AbsoluteFill>
  );
};

/* ============================================================ 7 · GIRO */
const PolicyCard: React.FC<{
  at: number;
  y: number;
  icon: React.ReactNode;
  title: string;
  sub: string;
  color: string;
}> = ({ at, y, icon, title, sub, color }) => {
  const f = useCurrentFrame();
  const x = ip(f, [at - 2, at + 10], [1300, 540], Easing.out(Easing.back(1.4)));
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${ip(f, [at, at + 12], [8, -1.5])})`}
    >
      <Card w={900} h={230} fill="#FFFDF6">
        <rect x={-450} y={-115} width={34} height={230} rx={0} fill={color} />
        <g transform="translate(-300 0)">{icon}</g>
        <T x={-170} y={-12} size={66} color={color} anchor="start" stroke={10}>
          {title}
        </T>
        <T
          x={-170}
          y={60}
          size={40}
          color={INK}
          anchor="start"
          stroke={0}
          weight={800}
        >
          {sub}
        </T>
      </Card>
    </g>
  );
};

export const SceneGiro: React.FC = () => {
  const f = useCurrentFrame();
  const fGiro = wf("giro", "giró");
  const fMenos = wf("giro", "menos");
  const fMas = wf("giro", "policías");
  const f350 = wf("giro", "350");
  const spin = ip(
    f,
    [fGiro - 4, fGiro + 18],
    [0, 180],
    Easing.out(Easing.back(1.2)),
  );
  const dim = ip(f, [fMenos - 6, fMenos + 4], [0, 0.55]);
  const coins = ip(f, [f350, f350 + 20], [0, 1]);
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.08, y: 60 }],
            [fGiro + 10, { s: 1.0, y: 0 }],
            [f350 + 50, { s: 1.04, y: -20 }],
          ]}
        >
          <Parliament />
          <rect
            x={-200}
            y={-200}
            width={1480}
            height={2320}
            fill="#0A1230"
            opacity={dim}
          />
          {/* flecha de giro */}
          <g
            transform={`translate(540 ${ip(f, [fMenos - 4, fMenos + 8], [700, 250])}) scale(${ip(f, [fMenos - 4, fMenos + 8], [1, 0.55])})`}
          >
            <Pop at={fGiro - 6} x={0} y={0}>
              <g transform={`rotate(${spin})`}>
                <circle
                  r={190}
                  fill={C.swedenBlue}
                  stroke={INK}
                  strokeWidth={OUT}
                />
                <path
                  d="M -110 30 A 110 110 0 1 1 30 108"
                  stroke="#fff"
                  strokeWidth={30}
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M -150 10 L -110 70 L -60 20 Z"
                  fill="#fff"
                  stroke={INK}
                  strokeWidth={5}
                />
              </g>
              <T x={0} y={290} size={90} color={C.hi}>
                GIRO 2022
              </T>
            </Pop>
          </g>
          <PolicyCard
            at={fMenos}
            y={620}
            color="#C0392B"
            title="Menos asilo"
            sub="reglas y permisos más duros"
            icon={
              <g>
                <rect
                  x={-80}
                  y={-70}
                  width={160}
                  height={140}
                  rx={8}
                  fill="#B9C3D3"
                  stroke={INK}
                  strokeWidth={6}
                />
                {[-50, -17, 17, 50].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    y1={-70}
                    x2={x}
                    y2={70}
                    stroke={INK}
                    strokeWidth={8}
                  />
                ))}
                <circle
                  cx={0}
                  cy={0}
                  r={20}
                  fill={C.hi}
                  stroke={INK}
                  strokeWidth={5}
                />
              </g>
            }
          />
          <PolicyCard
            at={fMas}
            y={890}
            color={C.police}
            title="+ Policías y penas"
            sub="más agentes, penas a bandas"
            icon={
              <g>
                <path
                  d="M 0 -80 L 70 -50 L 60 30 Q 40 70 0 86 Q -40 70 -60 30 L -70 -50 Z"
                  fill={C.police}
                  stroke={INK}
                  strokeWidth={6}
                />
                <circle
                  r={26}
                  cy={-2}
                  fill={C.hi}
                  stroke={INK}
                  strokeWidth={5}
                />
              </g>
            }
          />
          <PolicyCard
            at={f350 - 2}
            y={1160}
            color="#1E8C5A"
            title="350.000 SEK"
            sub="retorno voluntario (2026)"
            icon={
              <g>
                {[0, 1, 2, 3].map((i) => (
                  <g
                    key={i}
                    transform={`translate(0 ${40 - i * 26 - (coins < 1 ? (1 - coins) * 60 * (i / 3) : 0)})`}
                  >
                    <ellipse
                      rx={62}
                      ry={22}
                      fill="#E9C43B"
                      stroke={INK}
                      strokeWidth={5}
                    />
                    <rect
                      x={-62}
                      y={-14}
                      width={124}
                      height={14}
                      fill="#E9C43B"
                    />
                    <ellipse
                      cy={-14}
                      rx={62}
                      ry={22}
                      fill="#F7DA6A"
                      stroke={INK}
                      strokeWidth={5}
                    />
                  </g>
                ))}
              </g>
            }
          />
          <g opacity={appear(f, fMas - 2, 8)}>
            <Nils
              x={880}
              y={1700}
              s={0.55}
              mood="smile"
              armR={f > fMas ? [150, 70] : [10, -8]}
              look={-0.5}
            />
          </g>
        </Camera>
      </Stage>
      <Grade vignette={0.45} />
    </AbsoluteFill>
  );
};

/* ============================================================ 8 · RESULTADO */
const LineChart: React.FC<{
  at: number;
  y: number;
  values: number[];
  labels: string[];
  max: number;
  color: string;
  title: string;
  hiAt: number;
  flatLast?: boolean;
}> = ({ at, y, values, labels, max, color, title, hiAt, flatLast }) => {
  const f = useCurrentFrame();
  const w = 760;
  const h = 230;
  const x0 = 180;
  const pts = values.map(
    (v, i) =>
      [x0 + (i / (values.length - 1)) * w, y + h - (v / max) * h] as const,
  );
  const prog = ip(f, [at, at + 24], [0, 1]);
  const len = pts.reduce(
    (a, p, i) =>
      i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0,
    0,
  );
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <g opacity={appear(f, at - 6, 6)}>
      <rect
        x={60}
        y={y - 110}
        width={960}
        height={h + 200}
        rx={34}
        fill="#0E1D33"
        stroke="#2C4A75"
        strokeWidth={4}
        opacity={0.85}
      />
      <T x={100} y={y - 40} size={52} anchor="start" color={color}>
        {title}
      </T>
      <path
        d={d}
        stroke={color}
        strokeWidth={14}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - prog)}
      />
      {pts.map((p, i) => {
        const vis = prog >= i / (values.length - 1) - 0.001;
        return (
          <g key={i} opacity={vis ? 1 : 0}>
            <circle
              cx={p[0]}
              cy={p[1]}
              r={14}
              fill="#fff"
              stroke={INK}
              strokeWidth={5}
            />
            <T x={p[0]} y={p[1] - 28} size={38}>
              {values[i]}
            </T>
            <T
              x={p[0]}
              y={y + h + 60}
              size={32}
              color="#9FB7DA"
              stroke={0}
              weight={800}
            >
              {labels[i]}
            </T>
          </g>
        );
      })}
      <Pop at={hiAt} x={last[0]} y={last[1]}>
        <circle r={46} fill="none" stroke={C.hi} strokeWidth={8} />
      </Pop>
      {flatLast ? (
        <Pop at={hiAt + 4} x={(pts[2][0] + last[0]) / 2} y={last[1] + 70}>
          <rect
            x={-150}
            y={-36}
            width={300}
            height={60}
            rx={20}
            fill="#E0A126"
            stroke={INK}
            strokeWidth={5}
          />
          <T x={0} y={8} size={34} color={INK} stroke={0}>
            casi sin cambio
          </T>
        </Pop>
      ) : null}
    </g>
  );
};

export const SceneResultado: React.FC = () => {
  const f = useCurrentFrame();
  const fAsi = wf("resultado", "asilo");
  const fMin = wf("resultado", "mínimo");
  const fTir = wf("resultado", "tiroteos");
  const f158 = wf("resultado", "158");
  const fMue = wf("resultado", "muertes");
  const f44 = wf("resultado", "44");
  const barA = ip(f, [fAsi, fAsi + 16], [0, 560], Easing.out(Easing.cubic));
  const barB = ip(
    f,
    [fMin - 4, fMin + 12],
    [0, (6737 / 162877) * 560],
    Easing.out(Easing.cubic),
  );
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.12, y: 300 }],
            [fTir - 4, { s: 1.12, y: 300 }],
            [fTir + 10, { s: 1.0, y: 0 }],
            [fMue - 4, { s: 1.0, y: 0 }],
            [fMue + 10, { s: 1.1, y: -260 }],
          ]}
        >
          <DataRoom hue="#123A3A" />
          <Pop at={2} x={540} y={140}>
            <rect
              x={-150}
              y={-70}
              width={300}
              height={110}
              rx={30}
              fill={C.ok}
              stroke={INK}
              strokeWidth={OUT}
            />
            <T x={0} y={14} size={80}>
              2025
            </T>
          </Pop>
          {/* asilo: barras horizontales 2015 vs 2025 */}
          <g opacity={appear(f, fAsi - 6, 6)}>
            <rect
              x={60}
              y={250}
              width={960}
              height={330}
              rx={34}
              fill="#0E1D33"
              stroke="#2C4A75"
              strokeWidth={4}
              opacity={0.85}
            />
            <T x={100} y={318} size={52} anchor="start" color="#8FD3FF">
              Solicitudes de asilo
            </T>
            <T x={100} y={420} size={40} anchor="start">
              2015
            </T>
            <rect
              x={230}
              y={380}
              width={barA}
              height={56}
              rx={14}
              fill="#8FD3FF"
              stroke={INK}
              strokeWidth={5}
            />
            <T
              x={240 + barA}
              y={424}
              size={40}
              anchor="start"
              o={barA > 20 ? 1 : 0}
            >
              162.877
            </T>
            <T x={100} y={520} size={40} anchor="start">
              2025
            </T>
            <rect
              x={230}
              y={480}
              width={Math.max(barB, 1)}
              height={56}
              rx={10}
              fill={C.hi}
              stroke={INK}
              strokeWidth={5}
            />
            <T
              x={250 + barB}
              y={524}
              size={40}
              anchor="start"
              color={C.hi}
              o={barB > 2 ? 1 : 0}
            >
              6.737
            </T>
            <Pop at={fMin + 4} x={800} y={520}>
              <rect
                x={-170}
                y={-40}
                width={340}
                height={64}
                rx={20}
                fill={C.ok}
                stroke={INK}
                strokeWidth={5}
              />
              <T x={0} y={6} size={32} color="#fff" stroke={6}>
                mínimo desde 1985
              </T>
            </Pop>
          </g>
          <g transform="translate(0 60)">
            <LineChart
              at={fTir - 2}
              y={760}
              values={[391, 363, 296, 158]}
              labels={["2022", "2023", "2024", "2025"]}
              max={420}
              color="#7CE0A3"
              title="Tiroteos"
              hiAt={f158}
            />
          </g>
          <g transform="translate(0 110)">
            <LineChart
              at={fMue - 4}
              y={1230}
              values={[62, 53, 44, 44]}
              labels={["2022", "2023", "2024", "2025"]}
              max={70}
              color="#FF9F6B"
              title="Muertos por disparos"
              hiAt={f44}
              flatLast
            />
          </g>
          <T
            x={540}
            y={1800}
            size={28}
            color="#9FB7DA"
            stroke={0}
            weight={800}
            o={appear(f, fMue, 8)}
          >
            Fuentes: Policía sueca, Migrationsverket
          </T>
        </Camera>
      </Stage>
      <Grade vignette={0.55} />
    </AbsoluteFill>
  );
};

/* ============================================================ 9 · FINAL */
export const SceneFinal: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs("final");
  const fBien = wf("final", "bienestar");
  const fSeg = wf("final", "seguridad");
  const fQ = wf("final", "Funcionará");
  const end = speechEnd("final");
  const tilt =
    ip(
      f,
      [fBien - 4, fBien + 10, fSeg - 4, fSeg + 12, fQ, fQ + 40],
      [0, -10, -10, 12, 12, 0],
    ) + (f > fQ ? wob(f, 0.8, 6) : 0);
  const qScale = pop(f, fQ - 2, 14);
  return (
    <AbsoluteFill>
      <Stage>
        <Camera
          keys={[
            [0, { s: 1.0, y: 0 }],
            [fQ, { s: 1.08, y: -40 }],
            [end + 40, { s: 1.18, y: -80 }],
          ]}
        >
          <SwedenTown night={1} aurora={ip(f, [0, 40], [0.2, 1])} />
          {/* balanza */}
          <g transform="translate(540 430)">
            <rect
              x={-12}
              y={0}
              width={24}
              height={360}
              fill="#C9A227"
              stroke={INK}
              strokeWidth={5}
            />
            <path
              d="M -110 380 L 110 380 L 60 340 L -60 340 Z"
              fill="#C9A227"
              stroke={INK}
              strokeWidth={5}
            />
            <g transform={`rotate(${tilt})`}>
              <rect
                x={-330}
                y={-10}
                width={660}
                height={20}
                rx={10}
                fill="#E9C43B"
                stroke={INK}
                strokeWidth={5}
              />
              <circle r={26} fill="#E9C43B" stroke={INK} strokeWidth={5} />
              {[-1, 1].map((side) => {
                const isB = side === -1;
                return (
                  <g
                    key={side}
                    transform={`translate(${side * 310} 0) rotate(${-tilt})`}
                  >
                    <line
                      x1={-80}
                      y1={180}
                      x2={0}
                      y2={0}
                      stroke="#E9C43B"
                      strokeWidth={5}
                    />
                    <line
                      x1={80}
                      y1={180}
                      x2={0}
                      y2={0}
                      stroke="#E9C43B"
                      strokeWidth={5}
                    />
                    <path
                      d="M -110 180 L 110 180 Q 90 240 0 240 Q -90 240 -110 180 Z"
                      fill="#E9C43B"
                      stroke={INK}
                      strokeWidth={5}
                    />
                    <Pop at={isB ? fBien - 2 : fSeg - 2} x={0} y={110}>
                      {isB ? (
                        <g>
                          <path
                            d="M 0 60 C -90 0 -60 -70 0 -30 C 60 -70 90 0 0 60 Z"
                            fill={C.danger}
                            stroke={INK}
                            strokeWidth={6}
                          />
                        </g>
                      ) : (
                        <g>
                          <path
                            d="M 0 -70 L 60 -44 L 52 20 Q 34 56 0 70 Q -34 56 -52 20 L -60 -44 Z"
                            fill={C.swedenBlue}
                            stroke={INK}
                            strokeWidth={6}
                          />
                          <path
                            d="M -22 0 L -4 18 L 26 -18"
                            stroke="#fff"
                            strokeWidth={10}
                            fill="none"
                            strokeLinecap="round"
                          />
                        </g>
                      )}
                      <T
                        x={0}
                        y={-90}
                        size={46}
                        color={isB ? "#FFB4B4" : "#B4D2FF"}
                      >
                        {isB ? "BIENESTAR" : "SEGURIDAD"}
                      </T>
                    </Pop>
                  </g>
                );
              })}
            </g>
          </g>
          <Erik
            x={540}
            y={1800}
            s={0.85}
            talk={mouthAt(abs)}
            mood={f > fQ ? "think" : "serious"}
            look={f > fQ ? 0 : -0.4}
            armR={f > fQ ? [150, 110] : [14, -10]}
          />
          <g
            transform={`translate(540 1000) scale(${qScale})`}
            opacity={qScale > 0 ? 1 : 0}
          >
            <T x={0} y={0} size={120} color={C.hi}>
              ¿FUNCIONARÁ?
            </T>
          </g>
        </Camera>
      </Stage>
      <Grade vignette={0.6} />
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          opacity: appear(f, end + 6, 10),
        }}
      >
        <svg width={W} height={140} style={{ marginTop: 60 }}>
          <T x={W / 2} y={60} size={32} color="#DDE6FF" stroke={6} weight={800}>
            Fuentes: Brå · Policía sueca · Migrationsverket · SCB
          </T>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const SCENE_COMPONENTS: Record<string, React.FC> = {
  hook: SceneHook,
  modelo: SceneModelo,
  asilo: SceneAsilo,
  barrios: SceneBarrios,
  cifras: SceneCifras,
  matiz: SceneMatiz,
  giro: SceneGiro,
  resultado: SceneResultado,
  final: SceneFinal,
};
