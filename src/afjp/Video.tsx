import React from "react";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import voz from "./voz.json";
import { C, DUR, FONT, FPS, Moneda, clamp, ini, inn, out, pop, seg, w } from "./base";
import { Aporta, Comision, Congreso, Crisis, Cta, Dormitorio, Espejo, Giro, Promesa, Sello, Traspaso, Usos } from "./escenas";

if (typeof document !== "undefined") {
  const h = delayRender("fuente");
  new FontFace(FONT, `url(${staticFile("afjp/baloo2-800.woff2")})`, { weight: "800" }).load().then((f) => { document.fonts.add(f); continueRender(h); });
}

type Tr = "corte" | "zoom" | "moneda" | "barras" | "iris";
const A = 0.07; // la imagen se adelanta apenas a la voz
const VUELTA = w("cta", "Y") + 0.02; // empalme hacia el primer cuadro
const ESC: { c: React.FC<{ T: number }>; t: number; tr: Tr }[] = [
  { c: Dormitorio, t: 0, tr: "corte" },
  { c: Sello, t: ini("legal") - A, tr: "corte" },
  { c: Aporta, t: ini("raul") - A, tr: "barras" },
  { c: Comision, t: ini("comision") - A, tr: "zoom" },
  { c: Crisis, t: ini("crisis") - A, tr: "corte" },
  { c: Congreso, t: ini("congreso") - A, tr: "barras" },
  { c: Traspaso, t: ini("traspaso") - A, tr: "zoom" },
  { c: Promesa, t: ini("promesa") - A, tr: "moneda" },
  { c: Usos, t: ini("usos") - A, tr: "zoom" },
  { c: Giro, t: ini("giro") - A, tr: "moneda" },
  { c: Espejo, t: ini("espejo") - A, tr: "zoom" },
  { c: Cta, t: ini("cta") - A, tr: "barras" },
  { c: ({ T }) => <Dormitorio T={T - DUR} />, t: VUELTA, tr: "iris" },
];

const Overlay: React.FC<{ T: number }> = ({ T }) => (
  <>
    {ESC.map((e, i) => {
      if (e.tr === "barras" && Math.abs(T - e.t) < 0.3)
        return <g key={i}>{[C.oro, C.cel, C.noche].map((f, j) => { const k = -180 + ((T - e.t) / 0.17 - j * 0.12 + 0.12) * 1750; return <path key={j} d={`M${k} -50H${k + 1750 - j * 60}L${k + 1450 - j * 60} 1970H${k - 300}Z`} fill={f} stroke={C.ink} strokeWidth={14} />; })}</g>;
      if (e.tr === "moneda" && Math.abs(T - e.t) < 0.26) {
        const k = T < e.t ? inn(clamp((T - e.t + 0.26) / 0.24)) : 1, s = seg(T, e.t, e.t + 0.2, (x) => x * x);
        return <Moneda key={i} x={540 + s * 2600} y={960 - (1 - k) * 200} r={1 + k * 1180} rot={(T - e.t) * 500} />;
      }
      return null;
    })}
  </>
);

const Escenas: React.FC<{ T: number }> = ({ T }) => (
  <>
    {ESC.map((e, i) => {
      const sig = ESC[i + 1], finT = sig ? sig.t + (sig.tr === "iris" ? 0.5 : 0) : DUR + 1;
      if (T < e.t || T >= finT) return null;
      const ent = e.tr === "zoom" ? 1 - out(clamp((T - e.t) / 0.22)) : 0, sal = sig?.tr === "zoom" ? inn(clamp((T - sig.t + 0.16) / 0.16)) : 0, z = 1 + ent * 0.45 + sal * 0.7;
      const r = e.tr === "iris" ? seg(T, e.t, e.t + 0.5) * 1250 : 0;
      return (
        <g key={i} transform={`translate(540 960) rotate(${ent * -5 + sal * 5}) scale(${z}) translate(-540 -960)`}>
          {e.tr === "iris" ? <><clipPath id="iris"><circle cx={540} cy={900} r={r} /></clipPath><g clipPath="url(#iris)"><e.c T={T} /></g><circle cx={540} cy={900} r={r} fill="none" stroke={C.ink} strokeWidth={r < 1240 ? 26 : 0} /></> : <e.c T={T} />}
        </g>
      );
    })}
  </>
);

// ---------- subtítulos ----------
const CLAVE = /^(2008|quedó|ahorros|legal|afjp|raúl|uno|tres|comisiones|crisis|hundió|congreso|votó|terminan|desapareció|23 mil|millones|dólares|no|igual|mejor|suya|tesoro|gastos|rutas|central|nuclear|ganancias|asignación|hijo|mitad|prestada|ocho|diez|debe|propio|rescate|manotazo|comenta|perdió|privada)$/i;
type Pal = (typeof voz.palabras)[number];
const GRUPOS: Pal[][] = (() => {
  const largo = (a: Pal[]) => a.reduce((n, p) => n + p.d.length + 1, -1);
  // 1) cláusulas según puntuación  2) cada cláusula se reparte en trozos parejos
  const cl: Pal[][] = [];
  let a: Pal[] = [];
  voz.palabras.forEach((p, i) => {
    a.push(p);
    const q = voz.palabras[i + 1];
    if (!q || q.e !== p.e || /[.?!]$/.test(p.d) || (/[,:;]$/.test(p.d) && largo(a) > 8)) { cl.push(a); a = []; }
  });
  return cl.flatMap((c) => {
    const n = Math.ceil(largo(c) / 25), r: Pal[][] = [];
    let resto = c;
    for (let k = n; k > 1; k--) {
      const meta = largo(resto) / k;
      let j = 1;
      while (j < resto.length - 1 && Math.abs(largo(resto.slice(0, j + 1)) - meta) <= Math.abs(largo(resto.slice(0, j)) - meta)) j++;
      r.push(resto.slice(0, j)); resto = resto.slice(j);
    }
    return [...r, resto];
  });
})();
const Subs: React.FC<{ T: number }> = ({ T }) => {
  const i = GRUPOS.findIndex((g, k) => T >= g[0].i - 0.05 && T < (GRUPOS[k + 1] ? Math.min(GRUPOS[k + 1][0].i - 0.05, g[g.length - 1].f + 0.5) : DUR));
  if (i < 0) return null;
  const g = GRUPOS[i], k = 0.86 + 0.14 * pop(T, g[0].i - 0.09, 0.2);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1390, height: 230, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 88, lineHeight: 1.08, textAlign: "center", textWrap: "balance", color: "#fff", WebkitTextStroke: `20px ${C.ink}`, paintOrder: "stroke fill", filter: "drop-shadow(0 7px 0 rgba(0,0,0,.45))" } as React.CSSProperties}>
        {g.map((p, j) => {
          const limpia = p.d.replace(/[¿?¡!.,:;]/g, ""), clave = CLAVE.test(limpia), dicho = T >= p.i - 0.05;
          return <React.Fragment key={j}><span style={{ display: "inline-block", margin: "0 0.055em", color: clave && dicho ? C.oro : "#fff", transform: `scale(${dicho ? 1 + 0.12 * Math.sin(clamp((T - p.i + 0.05) / 0.2) * Math.PI) : 1})` }}>{p.d}</span>{j < g.length - 1 ? " " : ""}</React.Fragment>;
        })}
      </div>
    </div>
  );
};

export const AfjpVideo: React.FC = () => {
  const f = useCurrentFrame(), T = f / FPS, g = Math.floor(f / 2);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Escenas T={T} />
        <radialGradient id="vin" cx="0.5" cy="0.46" r="0.78"><stop offset="0.55" stopColor="#0a0518" stopOpacity="0" /><stop offset="1" stopColor="#0a0518" stopOpacity="0.62" /></radialGradient>
        <linearGradient id="pie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0518" stopOpacity="0" /><stop offset="1" stopColor="#0a0518" stopOpacity="0.55" /></linearGradient>
        <rect width={1080} height={1920} fill="url(#vin)" /><rect y={1250} width={1080} height={670} fill="url(#pie)" />
        <Overlay T={T} />
      </svg>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: 0.13, mixBlendMode: "overlay" }}><div style={{ position: "absolute", left: -400, top: -400, width: 384 * 6, display: "flex", flexWrap: "wrap", transform: `translate(${(g * 137) % 380}px, ${(g * 91) % 380}px)` }}>{Array.from({ length: 42 }, (_, i) => <Img key={i} src={staticFile("afjp/grano.png")} style={{ width: 384, height: 384 }} />)}</div></div>
      <Subs T={T} />
      <Audio src={staticFile("afjp/mezcla.wav")} />
    </AbsoluteFill>
  );
};
