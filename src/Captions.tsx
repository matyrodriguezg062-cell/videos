import React from "react";
import { clamp, INK, line, LineId, pop } from "./lib/anim";

/**
 * Subtítulos por página ("|"). `*` = palabra clave, `!` = alerta,
 * `{n}` = el token abarca n palabras habladas (p. ej. "79" = "setenta y nueve").
 */
const PAGES: Record<string, string> = {
  hook: "En este país|!mataban a una persona|cada *79{3} *minutos",
  origen: "Y sus pandillas|!no nacieron aquí.|Nacieron en *Los *Ángeles.",
  guerra: "Años 80: *guerra *civil.|!75{3} !mil !muertos.",
  exilio: "Miles huyen a *California.|Allí nace la *Mara *Salvatrucha|y crece el *Barrio *18.",
  deporta: "Acaba la guerra|y Estados Unidos los !deporta.",
  maras: "Las maras !toman|barrios enteros.|*2015:{3}|!6,656{6} !homicidios.",
  plan: "*2019:{3} Bukele lanza|el *Plan *Control *Territorial.|*Soldados a la calle.|Los homicidios,|que *ya *bajaban,|siguen cayendo.",
  pacto: "Estados Unidos !acusa|a su gobierno de|!pactar con pandillas.|Él lo *niega.",
  excepcion: "*2022:{3}|!87{3} !asesinatos|en un *fin *de *semana.|Respuesta:|*régimen *de *excepción,|más de *90{1} *mil *detenidos.",
  resultado: "¿Resultado?|*82{3} *homicidios...|en *todo *2025.{3}",
  costo: "¿El costo?|Denuncias de !inocentes !presos|y !cientos de !muertes|bajo custodia.",
  cta: "¿Seguridad a|*cualquier *precio?|*Comenta.|Pero recuerda que...",
};

type Tok = { text: string; c: string; s: number };
const pages = Object.entries(PAGES).flatMap(([id, src]) => {
  const L = line(id as LineId);
  let i = 0;
  const out = src.split("|").map((p) => ({
    toks: p.split(" ").map((raw): Tok => {
      const m = raw.match(/^([*!]?)(.*?)(?:\{(\d)\})?$/)!;
      const tok = { text: m[2], c: m[1] === "*" ? "#ffd21f" : m[1] === "!" ? "#ff4a5c" : "#ffffff", s: L.words[i].s };
      i += Number(m[3] ?? 1);
      return tok;
    }),
  }));
  if (i !== L.words.length) throw new Error(`Subtítulos de "${id}": ${i} palabras de ${L.words.length}`);
  return out.map((p, k) => ({ ...p, start: id === "hook" && k === 0 ? -1 : p.toks[0].s, end: k < out.length - 1 ? out[k + 1].toks[0].s : L.end + 0.06 }));
});

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const page = pages.find((p) => t >= p.start - 0.03 && t < p.end - 0.03);
  if (!page) return null;
  const active = page.toks.reduce((a, k, i) => (t >= k.s - 0.03 ? i : a), 0);
  const long = page.toks.map((k) => k.text).join(" ").length;
  const size = long > 24 ? 84 : 96;
  const intro = pop(t, page.start - 0.05, 1.5);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1430, height: 220, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", columnGap: size * 0.36, transform: `scale(${0.86 + 0.14 * intro})`, fontFamily: "'Baloo 2'", fontWeight: 800, fontSize: size, lineHeight: 1.02 }}>
      {page.toks.map((k, i) => {
        const on = i === active;
        const said = t >= k.s - 0.03;
        return (
          <span key={i} style={{ color: said ? k.c : "#b9afcb", transform: `translateY(${on ? -5 : 0}px) scale(${on ? 1 + 0.09 * clamp(pop(t, k.s - 0.03, 1.6), 0, 1.3) : 1})`, WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", filter: `drop-shadow(0 7px 0 ${INK})`, display: "inline-block" }}>
            {k.text}
          </span>
        );
      })}
    </div>
  );
};
