import React from "react";
import { Person, PersonProps } from "./Person";
import { C } from "./theme";

type Pose = Omit<PersonProps, "skin" | "top" | "bottom" | "hair">;

/** Leila: young woman, protagonist of the women's side */
export const Leila: React.FC<Pose & { slip?: number }> = ({ slip = 0.15, ...p }) => (
  <Person
    skin={C.skinA}
    top="#f4efe6"
    topDark="#c9bfae"
    bottom="#3a3f63"
    shoes="#5a2a2a"
    hair={{ style: "long", color: "#2b1a14" }}
    scarf={{ color: C.green, slip, pattern: "#bff0d6" }}
    {...p}
  />
);

/** Don Discurso: the politician with the purple pin */
export const Politico: React.FC<Pose & { tieColor?: string }> = ({ tieColor = C.purple, ...p }) => (
  <Person
    skin={C.skinB}
    top={C.navy}
    topDark="#16264a"
    bottom="#1d2c52"
    shoes="#111"
    suit
    tie={tieColor}
    pin
    hair={{ style: "slick", color: "#9aa0ad" }}
    {...p}
  />
);

/** El General: the authoritarian regime, generic and uniformed */
export const General: React.FC<Pose> = (p) => (
  <Person
    skin={C.skinC}
    top={C.olive}
    topDark={C.oliveDark}
    bottom={C.oliveDark}
    shoes="#111"
    military
    cap
    sunglasses
    mustache="#1d1410"
    hair={{ style: "short", color: "#1d1410" }}
    {...p}
  />
);

/** El Delegado: generic diplomat in grey suit */
export const Delegado: React.FC<Pose> = (p) => (
  <Person
    skin={C.skinD}
    top="#5c6273"
    topDark="#3c4150"
    bottom="#3c4150"
    shoes="#111"
    suit
    tie="#2e3a4f"
    sunglasses
    mustache="#1d1410"
    hair={{ style: "short", color: "#1d1410" }}
    {...p}
  />
);

/** El Presidente: latin american leader with sash */
export const Presidente: React.FC<Pose> = (p) => (
  <Person
    skin={C.skinC}
    top="#2b2f3a"
    topDark="#171a22"
    bottom="#1d2028"
    suit
    tie="#7a1b2b"
    sash={["#f6c445", "#3f6fd8", "#e2384d"]}
    mustache="#2a1d16"
    hair={{ style: "short", color: "#2a1d16" }}
    {...p}
  />
);

const CROWD = [
  { skin: C.skinA, top: "#e2384d", hair: "#2b1a14", style: "long" as const },
  { skin: C.skinC, top: "#f6c445", hair: "#1a120e", style: "curly" as const },
  { skin: C.skinB, top: "#1f8a99", hair: "#6b3a1e", style: "long" as const },
  { skin: C.skinD, top: "#8b4fd6", hair: "#120c0a", style: "bun" as const },
  { skin: C.skinA, top: "#f08a3c", hair: "#3b2416", style: "long" as const },
  { skin: C.skinC, top: "#2fae76", hair: "#1a120e", style: "curly" as const },
];

export const Woman: React.FC<Pose & { v: number }> = ({ v, ...p }) => {
  const c = CROWD[v % CROWD.length];
  return <Person skin={c.skin} top={c.top} bottom="#2d2f48" hair={{ style: c.style, color: c.hair }} {...p} />;
};
