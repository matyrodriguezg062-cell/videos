import React from "react";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land50 from "world-atlas/land-50m.json";
import { OL, mix } from "./lib";

// Costa real (Natural Earth 1:50m), proyectada a un mundo de 1080x1920 centrado en Europa occidental
const topo = land50 as never as Parameters<typeof feature>[0];
const land = feature(topo, (topo as unknown as { objects: { land: never } }).objects.land);
const mk = (center: [number, number], scale: number, clip: [[number, number], [number, number]]) => {
  const pr = geoMercator().center(center).scale(scale).translate([540, 860]).clipExtent(clip);
  return { d: geoPath(pr).digits(1)(land as never) ?? "", at: (lo: number, la: number) => pr([lo, la]) as [number, number] };
};
export const west = mk([-1, 42.6], 3300, [[-700, -500], [1800, 2600]]);
export const europe = mk([11.5, 46.5], 1230, [[-300, 200], [1400, 1500]]);

export const Land: React.FC<{ d: string; c?: string }> = ({ d, c = "#ecd3a0" }) => (
  <g strokeLinejoin="round">
    <path d={d} fill="none" stroke="#fff" strokeOpacity={0.16} strokeWidth={70} />
    <path d={d} fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={36} />
    <path d={d} fill={mix(c, "#4a2a30", 0.6)} stroke={OL} strokeWidth={9} transform="translate(8 16)" />
    <path d={d} fill={c} stroke={OL} strokeWidth={8} />
  </g>
);
