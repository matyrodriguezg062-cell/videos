import React from "react";
import { INK, SW, blink, wob, C } from "./lib";

type Arm = [number, number]; // [hombro, codo] en grados; 0 = colgando

export type PersonProps = {
  f: number;
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  skin: string;
  skinShade: string;
  shirt: string;
  shirtShade: string;
  pattern?: "pleats" | "flowers" | "tank" | "apron";
  pants: string;
  hair: "curlyGray" | "bunGray" | "shortBlack" | "none";
  hat?: "straw";
  glasses?: "round" | "sun";
  mustache?: boolean;
  female?: boolean;
  mouth?: "smile" | "neutral" | "sad" | "talk" | "open" | "grin";
  brows?: "normal" | "worried" | "up";
  armL?: Arm;
  armR?: Arm;
  itemR?: React.ReactNode;
  itemL?: React.ReactNode;
  headTilt?: number;
  lookX?: number;
  lookY?: number;
  sitting?: boolean;
  sweat?: boolean;
  breathe?: boolean;
  blinkOffset?: number;
  dim?: number; // 0..1 oscurece al personaje (escenas nocturnas)
};

const ArmG: React.FC<{
  side: 1 | -1;
  a: Arm;
  skin: string;
  sleeve: string;
  sleeveLen: number;
  item?: React.ReactNode;
}> = ({ side, a, skin, sleeve, sleeveLen, item }) => {
  const [a1, a2] = a;
  return (
    <g transform={`translate(${side * 118},-585) rotate(${a1})`}>
      <rect x={-21} y={-10} width={42} height={145} rx={21} fill={skin} stroke={INK} strokeWidth={SW} />
      {sleeveLen > 0 && (
        <path d={`M-30,-22 Q0,-38 30,-22 L28,${sleeveLen} L-28,${sleeveLen} Z`} fill={sleeve} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      )}
      <g transform={`translate(0,130) rotate(${a2})`}>
        <rect x={-18} y={-8} width={36} height={128} rx={18} fill={skin} stroke={INK} strokeWidth={SW} />
        <circle cx={0} cy={128} r={27} fill={skin} stroke={INK} strokeWidth={SW} />
        <path d={`M${-side * 14},116 q${-side * 16},10 ${-side * 6},26`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {item && <g transform={`translate(0,128) rotate(${-(a1 + a2)})`}>{item}</g>}
      </g>
    </g>
  );
};

/** Oscurece y desatura un color hex hacia azul noche (sin filtros CSS: render estable). */
const nightify = (hex: string, d: number) => {
  if (!d || !hex.startsWith("#")) return hex;
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const grey = (rgb[0] + rgb[1] + rgb[2]) / 3;
  const night = [22, 26, 60];
  const out = rgb.map((c, i) => {
    const desat = c + (grey - c) * d * 0.4;
    return Math.round(desat * (1 - d * 0.6) + night[i] * d * 0.25);
  });
  return `rgb(${out.join(",")})`;
};

export const Person: React.FC<PersonProps> = (p) => {
  const dimV = p.dim ?? 0;
  const {
    f, x, y, scale = 1, flip, pattern = "pleats", hair,
    hat, glasses, mustache, female, mouth = "neutral", brows = "normal",
    armL = [12, -8], armR = [-12, 8], itemR, itemL, headTilt = 0, lookX = 0, lookY = 0,
    sitting, sweat, breathe = true, blinkOffset = 0,
  } = p;
  const skin = nightify(p.skin, dimV);
  const skinShade = nightify(p.skinShade, dimV);
  const shirt = nightify(p.shirt, dimV);
  const shirtShade = nightify(p.shirtShade, dimV);
  const pants = nightify(p.pants, dimV);
  const br = breathe ? wob(f, 70, 1) : 0;
  const by = sitting ? 250 : 0;
  const eyeS = blink(f, 97, blinkOffset);
  const talkOpen = mouth === "talk" ? 0.35 + 0.65 * Math.abs(Math.sin(f * 0.9)) * Math.abs(Math.sin(f * 0.37 + 1)) : 1;

  const mouthPath = () => {
    switch (mouth) {
      case "smile":
        return <path d="M-30,-655 Q0,-628 30,-655" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case "grin":
        return <path d="M-34,-660 Q0,-615 34,-660 Z" fill="#7a1f2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
      case "sad":
        return <path d="M-26,-642 Q0,-662 26,-642" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      case "open":
        return <ellipse cx={0} cy={-648} rx={16} ry={20} fill="#7a1f2b" stroke={INK} strokeWidth={6} />;
      case "talk":
        return <ellipse cx={0} cy={-650} rx={20} ry={4 + 14 * talkOpen} fill="#7a1f2b" stroke={INK} strokeWidth={6} />;
      default:
        return <path d="M-22,-650 L22,-650" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    }
  };

  const browY = brows === "up" ? -790 : -778;
  const browRot = brows === "worried" ? 14 : brows === "up" ? -4 : 0;

  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -scale : scale},${scale})`}>
      {/* piernas */}
      {sitting ? (
        <g>
          <path d="M-150,-40 Q-160,-120 -40,-120 L150,-110 Q190,-60 150,-20 L-120,-10 Z" fill={pants} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d="M-10,-115 Q60,-60 150,-60" fill="none" stroke={INK} strokeWidth={5} opacity={0.6} />
          <ellipse cx={-150} cy={-28} rx={40} ry={24} fill="#3a2a25" stroke={INK} strokeWidth={SW} />
          <ellipse cx={165} cy={-40} rx={40} ry={24} fill="#3a2a25" stroke={INK} strokeWidth={SW} />
        </g>
      ) : (
        <g>
          <rect x={-78} y={-340} width={66} height={330} rx={22} fill={pants} stroke={INK} strokeWidth={SW} />
          <rect x={12} y={-340} width={66} height={330} rx={22} fill={pants} stroke={INK} strokeWidth={SW} />
          <ellipse cx={-50} cy={-12} rx={48} ry={22} fill="#3a2a25" stroke={INK} strokeWidth={SW} />
          <ellipse cx={50} cy={-12} rx={48} ry={22} fill="#3a2a25" stroke={INK} strokeWidth={SW} />
        </g>
      )}

      <g transform={`translate(0,${by + br})`}>
        {/* brazo trasero (izquierdo) */}
        <ArmG side={-1} a={armL} skin={skin} sleeve={shirt} sleeveLen={pattern === "tank" ? 0 : 70} item={itemL} />

        {/* torso */}
        <path
          d="M-125,-600 Q0,-628 125,-600 Q140,-460 118,-318 Q0,-300 -118,-318 Q-140,-460 -125,-600 Z"
          fill={shirt}
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        {/* sombra lateral del torso */}
        <path d="M60,-600 Q135,-560 118,-318 Q90,-312 70,-312 Q100,-450 60,-600 Z" fill={shirtShade} opacity={0.7} />
        {pattern === "pleats" && (
          <g stroke={INK} strokeWidth={4} opacity={0.55} fill="none">
            <path d="M-58,-585 L-62,-330" />
            <path d="M58,-585 L62,-330" />
            <rect x={-100} y={-470} width={44} height={40} rx={6} />
            <rect x={56} y={-470} width={44} height={40} rx={6} />
            <circle cx={0} cy={-540} r={4} fill={INK} />
            <circle cx={0} cy={-470} r={4} fill={INK} />
            <circle cx={0} cy={-400} r={4} fill={INK} />
          </g>
        )}
        {pattern === "flowers" && (
          <g>
            {[[-70, -540], [40, -560], [-20, -470], [80, -430], [-85, -400], [20, -370]].map(([fx, fy], i) => (
              <g key={i} transform={`translate(${fx},${fy})`}>
                {[0, 72, 144, 216, 288].map((r) => (
                  <ellipse key={r} cx={0} cy={-11} rx={8} ry={12} fill="#fff3a8" transform={`rotate(${r})`} />
                ))}
                <circle r={6} fill="#ff9a2e" />
              </g>
            ))}
          </g>
        )}
        {pattern === "tank" && (
          <path d="M-60,-604 Q0,-540 60,-604" fill={skin} stroke={INK} strokeWidth={SW} />
        )}
        {pattern === "apron" && (
          <g>
            <path d="M-80,-560 L80,-560 L95,-318 L-95,-318 Z" fill="#f3efe6" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <rect x={-40} y={-440} width={80} height={50} rx={8} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
          </g>
        )}
        {/* cuello */}
        <rect x={-30} y={-650} width={60} height={50} fill={skinShade} stroke={INK} strokeWidth={SW} />
        {pattern === "pleats" && <path d="M-45,-612 L0,-585 L45,-612" fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />}

        {/* cabeza */}
        <g transform={`rotate(${headTilt},0,-650)`}>
          <circle cx={-84} cy={-712} r={20} fill={skin} stroke={INK} strokeWidth={SW} />
          <circle cx={84} cy={-712} r={20} fill={skin} stroke={INK} strokeWidth={SW} />
          {hair === "bunGray" && <circle cx={0} cy={-830} r={42} fill="#cfcad6" stroke={INK} strokeWidth={SW} />}
          <ellipse cx={0} cy={-715} rx={84} ry={96} fill={skin} stroke={INK} strokeWidth={SW} />
          <path d="M40,-790 Q92,-730 60,-640 Q75,-700 40,-790 Z" fill={skinShade} opacity={0.45} />
          {/* pelo */}
          {hair === "curlyGray" && (
            <path
              d="M-80,-735 Q-95,-790 -60,-805 Q-50,-835 -15,-830 Q5,-850 35,-830 Q70,-835 75,-800 Q100,-785 82,-735 Q70,-775 40,-785 Q0,-770 -40,-785 Q-70,-775 -80,-735 Z"
              fill="#3b3438"
              stroke={INK}
              strokeWidth={SW}
              strokeLinejoin="round"
            />
          )}
          {hair === "curlyGray" && <path d="M-50,-810 q10,-8 20,0 M10,-822 q10,-8 20,0 M45,-805 q8,-6 16,2" stroke="#9a929c" strokeWidth={5} fill="none" strokeLinecap="round" />}
          {hair === "bunGray" && (
            <path d="M-84,-720 Q-90,-810 0,-815 Q90,-810 84,-720 Q70,-780 0,-785 Q-70,-780 -84,-720 Z" fill="#cfcad6" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          )}
          {hair === "shortBlack" && (
            <path d="M-82,-740 Q-85,-815 0,-818 Q85,-815 82,-740 Q60,-790 0,-792 Q-60,-790 -82,-740 Z" fill="#231a1c" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          )}
          {/* cejas */}
          <g stroke={INK} strokeWidth={9} strokeLinecap="round">
            <line x1={-52} y1={browY} x2={-18} y2={browY + 2} transform={`rotate(${browRot},-35,${browY})`} />
            <line x1={18} y1={browY + 2} x2={52} y2={browY} transform={`rotate(${-browRot},35,${browY})`} />
          </g>
          {/* ojos */}
          <g transform={`translate(0,-735) scale(1,${eyeS}) translate(0,735)`}>
            <ellipse cx={-34} cy={-735} rx={15} ry={18} fill="#fff" stroke={INK} strokeWidth={4} />
            <ellipse cx={34} cy={-735} rx={15} ry={18} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={-34 + lookX * 6} cy={-733 + lookY * 6} r={8} fill={INK} />
            <circle cx={34 + lookX * 6} cy={-733 + lookY * 6} r={8} fill={INK} />
            <circle cx={-31 + lookX * 6} cy={-737 + lookY * 6} r={3} fill="#fff" />
            <circle cx={37 + lookX * 6} cy={-737 + lookY * 6} r={3} fill="#fff" />
            {female && (
              <g stroke={INK} strokeWidth={4} strokeLinecap="round">
                <line x1={-48} y1={-748} x2={-56} y2={-756} />
                <line x1={48} y1={-748} x2={56} y2={-756} />
              </g>
            )}
          </g>
          {glasses === "round" && (
            <g fill="none" stroke={INK} strokeWidth={5}>
              <circle cx={-34} cy={-733} r={27} />
              <circle cx={34} cy={-733} r={27} />
              <path d="M-7,-736 Q0,-742 7,-736" />
              <line x1={-61} y1={-738} x2={-82} y2={-726} />
              <line x1={61} y1={-738} x2={82} y2={-726} />
            </g>
          )}
          {glasses === "sun" && (
            <g stroke={INK} strokeWidth={5}>
              <path d="M-66,-750 L-8,-750 Q-8,-712 -38,-710 Q-66,-712 -66,-750 Z" fill="#20283a" />
              <path d="M66,-750 L8,-750 Q8,-712 38,-710 Q66,-712 66,-750 Z" fill="#20283a" />
              <line x1={-8} y1={-746} x2={8} y2={-746} />
              <path d="M-56,-742 l14,-4" stroke="#7fa6d6" strokeWidth={4} />
              <path d="M18,-742 l14,-4" stroke="#7fa6d6" strokeWidth={4} />
            </g>
          )}
          {/* nariz */}
          <path d="M-4,-720 Q-18,-690 0,-686 Q12,-686 14,-694" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          {/* mejillas */}
          <ellipse cx={-55} cy={-690} rx={14} ry={8} fill="#ff6f6f" opacity={female ? 0.35 : 0.18} />
          <ellipse cx={55} cy={-690} rx={14} ry={8} fill="#ff6f6f" opacity={female ? 0.35 : 0.18} />
          {mouthPath()}
          {mustache && (
            <path
              d="M-48,-664 Q-30,-692 0,-676 Q30,-692 48,-664 Q30,-670 0,-664 Q-30,-670 -48,-664 Z"
              fill="#3b3438"
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          )}
          {sweat && (
            <path d={`M70,${-790 + ((f * 2) % 60)} q10,18 0,26 q-10,-8 0,-26 Z`} fill="#8fd3ff" stroke={INK} strokeWidth={3} opacity={0.9} />
          )}
          {hat === "straw" && (
            <g>
              <ellipse cx={0} cy={-790} rx={150} ry={34} fill="#f2d48a" stroke={INK} strokeWidth={SW} />
              <path d="M-80,-792 Q-80,-880 0,-882 Q80,-880 80,-792 Z" fill="#f2d48a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M-80,-806 Q0,-790 80,-806 L80,-828 Q0,-812 -80,-828 Z" fill={C.coral} stroke={INK} strokeWidth={5} />
            </g>
          )}
        </g>

        {/* brazo delantero (derecho) */}
        <ArmG side={1} a={armR} skin={skin} sleeve={shirt} sleeveLen={pattern === "tank" ? 0 : 70} item={itemR} />
      </g>
    </g>
  );
};

/* ---------- Reparto (personajes originales y consistentes) ---------- */

type Pose = Omit<PersonProps, "skin" | "skinShade" | "shirt" | "shirtShade" | "pants" | "hair">;

/** Rey: trabajador estatal habanero, ~45 años. Guayabera azul, bigote, lentes redondos. */
export const Rey: React.FC<Pose> = (p) => (
  <Person
    skin={C.skin}
    skinShade={C.skinShade}
    shirt="#8cc7ec"
    shirtShade="#5d9ccc"
    pattern="pleats"
    pants="#c9b48e"
    hair="curlyGray"
    glasses="round"
    mustache
    {...p}
  />
);

/** El turista: sombrero de paja, gafas de sol, camisa floreada. */
export const Tourist: React.FC<Pose> = (p) => (
  <Person
    skin={C.touristSkin}
    skinShade="#e08f72"
    shirt="#ff6b6b"
    shirtShade="#d94b56"
    pattern="flowers"
    pants="#f2e6c9"
    hair="none"
    hat="straw"
    glasses="sun"
    {...p}
  />
);

/** Vecino del solar (testimonio Reuters) — figura anónima ilustrativa. */
export const Vecino: React.FC<Pose> = (p) => (
  <Person
    skin="#7a4a2e"
    skinShade="#5e3720"
    shirt="#e9e4da"
    shirtShade="#bdb6a8"
    pattern="tank"
    pants="#3f5675"
    hair="shortBlack"
    {...p}
  />
);

/** Vecina (testimonios NBC) — figura anónima ilustrativa. */
export const Vecina: React.FC<Pose> = (p) => (
  <Person
    skin="#c98b62"
    skinShade="#a56c47"
    shirt="#c76b9e"
    shirtShade="#9c4c7a"
    pattern="apron"
    pants="#5b4a6b"
    hair="bunGray"
    female
    {...p}
  />
);
