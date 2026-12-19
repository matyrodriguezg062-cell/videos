import React from "react";
import { INK, OUTLINE } from "../lib";

export type Expression =
  | "neutral"
  | "happy"
  | "sad"
  | "worried"
  | "surprised"
  | "determined";

export type PersonLook = {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  shoes: string;
  hairStyle: "short" | "curly" | "long" | "bun" | "bald";
  outfit?: "scrubs" | "shirt" | "coat" | "vest";
  accessory?: "none" | "glasses" | "stethoscope" | "helmet" | "book";
};

export const LUIS: PersonLook = {
  skin: "#c98b5e",
  hair: "#2a1a14",
  shirt: "#2fb7a8",
  pants: "#238f84",
  shoes: "#3b2a24",
  hairStyle: "short",
  outfit: "scrubs",
  accessory: "stethoscope",
};

type Props = {
  look: PersonLook;
  expression?: Expression;
  /** degrees, 0 = hanging down, positive = forward/up */
  armL?: number;
  armR?: number;
  /** walk cycle phase in radians; undefined = standing */
  walk?: number;
  /** 0..1 eyelid closure */
  blink?: number;
  /** head tilt in degrees */
  headTilt?: number;
  /** pupil offset -1..1 */
  look_x?: number;
  look_y?: number;
  bag?: "none" | "backpack" | "suitcase";
  /** mouth open 0..1 (talking) */
  mouth?: number;
};

const s = { stroke: INK, strokeWidth: OUTLINE, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
};

const Mouth: React.FC<{ e: Expression; open: number }> = ({ e, open }) => {
  if (open > 0.05 || e === "surprised") {
    const o = e === "surprised" ? Math.max(open, 0.8) : open;
    return (
      <g>
        <ellipse cx={0} cy={58} rx={16 + o * 4} ry={6 + o * 14} fill="#5a1f24" {...s} strokeWidth={5} />
        <ellipse cx={0} cy={64 + o * 6} rx={9} ry={4 + o * 3} fill="#e0707a" />
      </g>
    );
  }
  switch (e) {
    case "happy":
      return (
        <path d="M -30 46 Q 0 86 30 46 Q 0 62 -30 46 Z" fill="#5a1f24" {...s} strokeWidth={5} />
      );
    case "sad":
      return <path d="M -24 66 Q 0 46 24 66" fill="none" {...s} strokeWidth={6} />;
    case "worried":
      return <path d="M -24 62 Q -12 52 0 60 Q 12 68 24 56" fill="none" {...s} strokeWidth={6} />;
    case "determined":
      return <path d="M -22 58 L 22 54" fill="none" {...s} strokeWidth={6} />;
    default:
      return <path d="M -20 56 Q 0 66 20 56" fill="none" {...s} strokeWidth={6} />;
  }
};

const Brows: React.FC<{ e: Expression }> = ({ e }) => {
  const map: Record<Expression, [number, number]> = {
    neutral: [0, 0],
    happy: [-4, 6],
    sad: [16, 8],
    worried: [18, 4],
    surprised: [-6, -14],
    determined: [-16, 6],
  };
  const [tilt, lift] = map[e];
  return (
    <g fill="none" {...s} strokeWidth={8}>
      <path
        d={`M -58 ${-34 + lift - tilt * 0.4} L -18 ${-38 + lift + tilt * 0.6}`}
      />
      <path d={`M 18 ${-38 + lift + tilt * 0.6} L 58 ${-34 + lift - tilt * 0.4}`} />
    </g>
  );
};

const Hair: React.FC<{ style: PersonLook["hairStyle"]; color: string }> = ({ style, color }) => {
  const p = { fill: color, ...s };
  switch (style) {
    case "curly":
      return (
        <g>
          {[-80, -50, -15, 20, 55, 82].map((x, i) => (
            <circle key={i} cx={x} cy={-70 - Math.abs(x) * -0.12 - (i % 2) * 14} r={40} {...p} />
          ))}
        </g>
      );
    case "long":
      return (
        <path
          d="M -108 40 Q -122 -110 0 -112 Q 122 -110 108 40 L 110 120 Q 80 140 70 60 Q 72 -40 0 -46 Q -72 -40 -70 60 Q -80 140 -110 120 Z"
          {...p}
        />
      );
    case "bun":
      return (
        <g>
          <circle cx={0} cy={-122} r={40} {...p} />
          <path d="M -104 -10 Q -110 -110 0 -110 Q 110 -110 104 -10 Q 60 -64 0 -60 Q -60 -64 -104 -10 Z" {...p} />
        </g>
      );
    case "bald":
      return null;
    default:
      return (
        <path
          d="M -104 -4 Q -116 -112 -10 -116 Q 96 -122 108 -20 Q 100 -40 82 -56 Q 40 -40 -20 -62 Q -60 -44 -104 -4 Z"
          {...p}
        />
      );
  }
};

export const Person: React.FC<Props> = ({
  look,
  expression = "neutral",
  armL = 8,
  armR = 8,
  walk,
  blink = 0,
  headTilt = 0,
  look_x = 0,
  look_y = 0,
  bag = "none",
  mouth = 0,
}) => {
  const walking = walk !== undefined;
  const legA = walking ? Math.sin(walk) * 26 : 0;
  const bob = walking ? Math.abs(Math.cos(walk)) * -10 : 0;
  const swingL = walking ? -Math.sin(walk) * 24 : 0;
  const swingR = walking ? Math.sin(walk) * 24 : 0;
  const shirtDark = shade(look.shirt, -36);

  const leg = (angle: number, x: number, key: string) => (
    <g key={key} transform={`translate(${x} -250) rotate(${angle})`}>
      <rect x={-30} y={0} width={60} height={228} rx={26} fill={look.pants} {...s} />
      <path d="M -36 216 Q -38 250 0 252 L 52 252 Q 64 236 40 214 Z" fill={look.shoes} {...s} />
    </g>
  );

  const arm = (angle: number, side: 1 | -1, key: string) => (
    <g key={key} transform={`translate(${side * 88} -436) rotate(${-side * angle})`}>
      <rect x={-24} y={-14} width={48} height={196} rx={24} fill={look.outfit === "scrubs" ? look.skin : look.shirt} {...s} />
      {look.outfit === "scrubs" && (
        <path d="M -24 -10 L -24 70 L 24 70 L 24 -10 Q 0 -24 -24 -10 Z" fill={look.shirt} {...s} />
      )}
      <circle cx={0} cy={192} r={28} fill={look.skin} {...s} />
    </g>
  );

  return (
    <g transform={`translate(0 ${bob})`}>
      {/* ground shadow */}
      <ellipse cx={0} cy={-bob + 6} rx={120} ry={18} fill="rgba(0,0,0,0.22)" />

      {bag === "backpack" && (
        <g transform="translate(-6 -470)">
          <rect x={-120} y={10} width={150} height={210} rx={40} fill="#c0563a" {...s} />
          <rect x={-104} y={110} width={100} height={80} rx={20} fill="#9a3f2a" {...s} />
        </g>
      )}

      {leg(legA, -42, "l1")}
      {leg(-legA, 42, "l2")}

      {arm(armL + swingL, -1, "aL")}

      {/* torso */}
      <path
        d="M -100 -440 Q -110 -470 -60 -478 L 60 -478 Q 110 -470 100 -440 L 96 -236 Q 0 -216 -96 -236 Z"
        fill={look.shirt}
        {...s}
      />
      <path d="M 40 -470 Q 96 -460 94 -420 L 90 -240 Q 60 -232 40 -230 Z" fill={shirtDark} opacity={0.55} />
      {look.outfit === "scrubs" && (
        <g>
          <path d="M -40 -478 L 0 -420 L 40 -478" fill={look.skin} {...s} strokeWidth={5} />
          <rect x={22} y={-400} width={52} height={44} rx={8} fill={shirtDark} {...s} strokeWidth={5} />
        </g>
      )}
      {look.outfit === "coat" && (
        <g>
          <path d="M -100 -440 L -96 -236 L -10 -226 L -10 -470 Z" fill="#f4f4f0" {...s} />
          <path d="M 100 -440 L 96 -236 L 10 -226 L 10 -470 Z" fill="#f4f4f0" {...s} />
        </g>
      )}
      {look.outfit === "vest" && (
        <g>
          <path d="M -100 -440 L -96 -236 L -26 -228 L -40 -474 Z" fill="#f28c28" {...s} />
          <path d="M 100 -440 L 96 -236 L 26 -228 L 40 -474 Z" fill="#f28c28" {...s} />
          <rect x={-92} y={-330} width={60} height={14} fill="#f6f1c8" />
          <rect x={32} y={-330} width={60} height={14} fill="#f6f1c8" />
        </g>
      )}
      {look.accessory === "stethoscope" && (
        <path d="M -44 -474 Q -60 -360 0 -350 Q 60 -360 44 -474 M 0 -350 L 0 -320" fill="none" stroke="#3a3f4a" strokeWidth={8} strokeLinecap="round" />
      )}
      {look.accessory === "stethoscope" && <circle cx={0} cy={-312} r={12} fill="#c9ccd4" {...s} strokeWidth={5} />}

      {arm(armR + swingR, 1, "aR")}

      {bag === "suitcase" && (
        <g transform={`translate(${88 + Math.sin(((armR + swingR) * Math.PI) / 180) * 190} ${-436 + Math.cos(((armR + swingR) * Math.PI) / 180) * 190})`}>
          <path d="M -24 0 L -24 -18 Q 0 -34 24 -18 L 24 0" fill="none" {...s} />
          <rect x={-70} y={0} width={140} height={110} rx={16} fill="#b5463a" {...s} />
          <rect x={-70} y={40} width={140} height={14} fill="#8f3329" />
        </g>
      )}

      {/* neck + head */}
      <rect x={-26} y={-510} width={52} height={50} fill={look.skin} {...s} />
      <g transform={`translate(0 -600) rotate(${headTilt})`}>
        <ellipse cx={-104} cy={10} rx={20} ry={26} fill={look.skin} {...s} />
        <ellipse cx={104} cy={10} rx={20} ry={26} fill={look.skin} {...s} />
        <path
          d="M -100 0 Q -104 -104 0 -106 Q 104 -104 100 0 Q 100 104 0 108 Q -100 104 -100 0 Z"
          fill={look.skin}
          {...s}
        />
        <path d="M 40 -98 Q 104 -80 100 0 Q 100 90 30 106 Q 84 40 40 -98 Z" fill="rgba(80,30,20,0.16)" />
        <Hair style={look.hairStyle} color={look.hair} />
        <ellipse cx={-62} cy={30} rx={16} ry={9} fill="#e46a6a" opacity={0.35} />
        <ellipse cx={62} cy={30} rx={16} ry={9} fill="#e46a6a" opacity={0.35} />
        {/* eyes */}
        {[-38, 38].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={-6} rx={20} ry={24 * (1 - blink * 0.92)} fill="#fff" {...s} strokeWidth={5} />
            {blink < 0.6 && (
              <circle cx={x + look_x * 7} cy={-4 + look_y * 7} r={10} fill={INK} />
            )}
            {blink < 0.6 && <circle cx={x + look_x * 7 + 4} cy={-9 + look_y * 7} r={3.5} fill="#fff" />}
          </g>
        ))}
        <Brows e={expression} />
        <path d="M -4 6 Q -14 30 2 32" fill="none" {...s} strokeWidth={5} />
        <Mouth e={expression} open={mouth} />
        {look.accessory === "glasses" && (
          <g fill="none" {...s} strokeWidth={6}>
            <circle cx={-38} cy={-6} r={30} />
            <circle cx={38} cy={-6} r={30} />
            <path d="M -8 -8 L 8 -8" />
          </g>
        )}
        {look.accessory === "helmet" && (
          <path d="M -112 -30 Q -112 -132 0 -134 Q 112 -132 112 -30 L 130 -26 L -130 -26 Z" fill="#f5c518" {...s} />
        )}
      </g>
      {look.accessory === "book" && (
        <g transform="translate(-110 -270) rotate(-10)">
          <rect x={-46} y={-60} width={92} height={120} rx={8} fill="#3d6fd1" {...s} />
          <path d="M -30 -30 L 30 -30 M -30 -10 L 20 -10" stroke="#fff" strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

/** Blink value for a given frame, periodic with jitter. */
export const blinkAt = (frame: number, seed = 0) => {
  const period = 96 + (seed % 5) * 11;
  const t = (frame + seed * 17) % period;
  if (t < 3) return t / 3;
  if (t < 6) return 1 - (t - 3) / 3;
  return 0;
};
