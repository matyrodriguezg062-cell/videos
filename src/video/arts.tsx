import React from "react";
import { C, INK, SW, Stage, SharedDefs, LightRays, wob, Shadow } from "./lib";
import { Building, Car, Palm, Cloud, Bird, Stars, Candle } from "./props";
import { Rey, Tourist } from "./characters";

/** Cúpula neoclásica genérica al fondo (perspectiva atmosférica) */
const Dome: React.FC<{ x: number; base: number; color: string }> = ({ x, base, color }) => (
  <g opacity={0.85}>
    <rect x={x - 260} y={base - 120} width={520} height={120} fill={color} stroke={INK} strokeWidth={5} />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={x - 240 + i * 58} y={base - 110} width={18} height={100} fill="#d6e6f2" stroke={INK} strokeWidth={3} />
    ))}
    <rect x={x - 90} y={base - 220} width={180} height={100} fill={color} stroke={INK} strokeWidth={5} />
    <path d={`M${x - 80},${base - 220} Q${x - 80},${base - 360} ${x},${base - 370} Q${x + 80},${base - 360} ${x + 80},${base - 220} Z`} fill="#cfe2ee" stroke={INK} strokeWidth={5} />
    <rect x={x - 8} y={base - 410} width={16} height={42} fill="#cfe2ee" stroke={INK} strokeWidth={4} />
  </g>
);

/** La Habana de postal: soleada, colorida, con música. */
export const PostalArt: React.FC<{ f: number; carX?: number; tourist?: boolean; touristRaise?: number; notes?: boolean }> = ({
  f, carX, tourist = true, touristRaise = 0, notes = true,
}) => {
  const cx = carX ?? -320 + f * 9;
  return (
    <Stage>
      <SharedDefs />
      <defs>
        <linearGradient id="skyP" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fb2ec" />
          <stop offset="0.7" stopColor="#bfeaff" />
          <stop offset="1" stopColor="#ffe9c4" />
        </linearGradient>
        <linearGradient id="roadP" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a8290" />
          <stop offset="1" stopColor="#6c6474" />
        </linearGradient>
        <radialGradient id="sunGlow">
          <stop offset="0" stopColor="#fff7c2" stopOpacity={1} />
          <stop offset="1" stopColor="#fff7c2" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1400} fill="url(#skyP)" />
      <circle cx={840} cy={330} r={330} fill="url(#sunGlow)" opacity={0.8} />
      <circle cx={840} cy={330} r={95} fill={C.sun} stroke={INK} strokeWidth={SW} />
      <Cloud x={180 + ((f * 0.6) % 1300) - 100} y={380} s={0.9} />
      <Cloud x={700 + ((f * 0.35) % 1300) - 400} y={600} s={0.6} o={0.9} />
      <Bird x={300 + f * 2.2} y={520 - wob(f, 80, 20)} f={f} s={1} />
      <Bird x={250 + f * 2.2} y={560 - wob(f, 80, 20, 1)} f={f + 6} s={0.8} />
      <Dome x={540} base={1010} color="#c9dbe8" />
      <Building id="p1" x={-40} base={1300} w={390} h={720} color={C.pink} floors={3} cols={3} />
      <Building id="p2" x={340} base={1300} w={400} h={820} color={C.turquoise} floors={4} cols={3} />
      <Building id="p3" x={730} base={1300} w={390} h={700} color={C.yellow} floors={3} cols={3} />
      <LightRays x={840} y={330} f={f} opacity={0.22} />
      {/* notas musicales saliendo del soportal */}
      {notes &&
        [0, 1, 2, 3].map((i) => {
          const t = ((f + i * 22) % 88) / 88;
          return (
            <text
              key={i}
              x={520 + wob(f + i * 30, 40, 40) + i * 20}
              y={1220 - t * 420}
              fontSize={70}
              fill={["#ff5a7a", "#ffd23f", "#fff", "#7ae0ff"][i]}
              stroke={INK}
              strokeWidth={4}
              opacity={Math.sin(t * Math.PI)}
              fontWeight={900}
            >
              {i % 2 ? "♪" : "♫"}
            </text>
          );
        })}
      {/* acera y calle */}
      <rect x={0} y={1300} width={1080} height={60} fill="#e8d6b8" stroke={INK} strokeWidth={SW} />
      <rect x={0} y={1360} width={1080} height={260} fill="url(#roadP)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={i * 260 - ((f * 4) % 260) + 40} y={1484} width={130} height={14} rx={7} fill="#f3eecf" opacity={0.8} />
      ))}
      <Palm x={110} y={1330} scale={1.05} f={f} />
      <Car x={cx} y={1560} f={f} color="#ff4f5e" />
      <rect x={0} y={1620} width={1080} height={300} fill="#f1e2c6" stroke={INK} strokeWidth={SW} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={i * 200} y1={1620} x2={i * 200 - 60} y2={1920} stroke={INK} strokeWidth={4} opacity={0.25} />
      ))}
      {tourist && (
        <g>
          <Shadow cx={860} cy={1890} rx={130} />
          <Tourist
            f={f}
            x={860}
            y={1890}
            scale={0.82}
            mouth="grin"
            armR={[-12 - 148 * touristRaise, 8 - 108 * touristRaise]}
            armL={[12 + 148 * touristRaise, -8 + 108 * touristRaise]}
            headTilt={-4}
            lookX={-1}
            itemR={
              <g>
                <rect x={-40} y={-30} width={80} height={56} rx={10} fill="#2b2b38" stroke={INK} strokeWidth={5} />
                <circle cx={0} cy={-2} r={18} fill="#6aa9e8" stroke={INK} strokeWidth={4} />
              </g>
            }
          />
        </g>
      )}
    </Stage>
  );
};

/** La calle de al lado: fachadas deterioradas, cables, charcos. night = de noche, sin luz. */
export const StreetArt: React.FC<{ f: number; night?: boolean; rey?: boolean; reyPose?: Partial<React.ComponentProps<typeof Rey>>; candle?: boolean }> = ({
  f, night, rey, reyPose, candle,
}) => (
  <Stage>
    <SharedDefs />
    <defs>
      <linearGradient id={night ? "skyN" : "skyS"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={night ? C.night1 : "#8fa3b5"} />
        <stop offset="1" stopColor={night ? C.night2 : "#d4d2cc"} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1400} fill={`url(#${night ? "skyN" : "skyS"})`} />
    {night && <Stars f={f} />}
    {night && <circle cx={820} cy={260} r={60} fill="#f4f0dc" stroke={INK} strokeWidth={5} />}
    {!night && <Cloud x={300 + f * 0.3} y={330} s={1.2} color="#c9ccd2" />}
    {!night && <Cloud x={850 - f * 0.2} y={480} s={0.9} color="#bfc3ca" />}
    <Building id={night ? "s1n" : "s1"} x={-40} base={1320} w={420} h={900} color="#d1a3ad" faded night={night} floors={4} cols={3} laundry={!night} f={f} />
    <Building id={night ? "s2n" : "s2"} x={370} base={1320} w={370} h={800} color="#9fc6bb" faded night={night} lit={night ? [4] : []} floors={4} cols={3} f={f} />
    <Building id={night ? "s3n" : "s3"} x={730} base={1320} w={390} h={960} color="#ddc58a" faded night={night} floors={4} cols={3} f={f} />
    {/* puntal de madera sosteniendo fachada */}
    <path d="M760,1320 L960,760" stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d="M760,1320 L960,760" stroke={night ? "#4a3a30" : "#9a6a3e"} strokeWidth={22} strokeLinecap="round" />
    {/* cables enredados */}
    <g fill="none" stroke={INK} strokeWidth={4}>
      <path d={`M0,560 Q300,${640 + wob(f, 120, 6)} 560,600 Q800,560 1080,640`} />
      <path d={`M0,620 Q260,${700 + wob(f, 110, 6)} 540,650 Q820,610 1080,700`} />
      <path d="M520,600 q20,30 -6,52 q-24,20 10,40" />
    </g>
    {/* calle rota */}
    <rect x={0} y={1320} width={1080} height={60} fill={night ? "#3b3a48" : "#bfb19a"} stroke={INK} strokeWidth={SW} />
    <rect x={0} y={1380} width={1080} height={540} fill={night ? "#262537" : "#8d8580"} />
    <path d="M120,1500 q60,-30 140,0 q40,30 -20,50 q-80,20 -120,-50 Z" fill={night ? "#1a1a29" : "#6a6366"} stroke={INK} strokeWidth={5} />
    <ellipse cx={640} cy={1700} rx={230} ry={46} fill={night ? "#3a4a7a" : "#a9c2d6"} stroke={INK} strokeWidth={5} opacity={0.9} />
    <path d="M520,1690 q60,-10 120,4" stroke="#fff" strokeWidth={6} opacity={0.5} fill="none" />
    {/* cubo de agua */}
    <g transform="translate(160,1640)">
      <path d="M-50,-90 L50,-90 L40,0 L-40,0 Z" fill="#4d8fc4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-50,-90 Q0,-150 50,-90" fill="none" stroke={INK} strokeWidth={5} />
    </g>
    {rey && (
      <g>
        <Shadow cx={560} cy={1880} rx={150} />
        <Rey f={f} x={560} y={1880} scale={1} dim={night ? 0.5 : 0} {...reyPose} />
      </g>
    )}
    {candle && <Candle x={480} y={1180} f={f} s={1.2} />}
    {night && <rect width={1080} height={1920} fill="#0a0d24" opacity={0.25} />}
  </Stage>
);
