/** Sound-effect cue sheet: each cue is anchored to a narrated word (or scene start) */
export type Cue = { scene: string; word?: string; nth?: number; offset?: number; file: string; vol?: number };

export const SFX: Cue[] = [
  // hook
  { scene: "hook", word: "países", offset: -2, file: "pop", vol: 0.5 },
  { scene: "hook", word: "países", offset: 8, file: "pop", vol: 0.5 },
  { scene: "hook", word: "mismo", file: "whoosh", vol: 0.35 },
  { scene: "hook", word: "Hace", offset: -10, file: "whoosh_down", vol: 0.5 },
  { scene: "hook", word: "pandillas", offset: -4, file: "heartbeat", vol: 0.7 },
  { scene: "hook", word: "Hoy", file: "ding", vol: 0.35 },
  { scene: "hook", word: "seguros", file: "pop", vol: 0.45 },
  { scene: "hook", word: "El", offset: -4, file: "whoosh", vol: 0.35 },
  { scene: "hook", word: "gobierno", file: "stamp", vol: 0.7 },
  // salvador 2015
  { scene: "salvador2015", offset: -6, file: "whoosh", vol: 0.4 },
  { scene: "salvador2015", word: "2015", file: "stamp", vol: 0.5 },
  { scene: "salvador2015", word: "violento", file: "siren", vol: 0.25 },
  { scene: "salvador2015", word: "103", file: "impact", vol: 0.6 },
  // excepcion
  { scene: "excepcion", offset: -6, file: "whoosh", vol: 0.4 },
  { scene: "excepcion", word: "62", file: "heartbeat", vol: 0.7 },
  { scene: "excepcion", word: "Bukele", offset: -4, file: "whoosh_down", vol: 0.4 },
  { scene: "excepcion", word: "régimen", file: "gavel", vol: 0.6 },
  { scene: "excepcion", word: "excepción", file: "impact", vol: 0.75 },
  // resultados
  { scene: "resultados", offset: -6, file: "whoosh", vol: 0.4 },
  { scene: "resultados", word: "85", file: "pop", vol: 0.5 },
  { scene: "resultados", word: "megacárcel", file: "clank", vol: 0.55 },
  { scene: "resultados", word: "40", file: "stamp", vol: 0.45 },
  { scene: "resultados", word: "desplomaron", file: "whoosh_down", vol: 0.55 },
  { scene: "resultados", word: "desplomaron", offset: 14, file: "ding", vol: 0.35 },
  // haiti
  { scene: "haiti", offset: -6, file: "whoosh", vol: 0.4 },
  { scene: "haiti", word: "asesinado", file: "impact", vol: 0.55 },
  { scene: "haiti", word: "pandillas", file: "heartbeat", vol: 0.6 },
  { scene: "haiti", word: "90%", file: "stamp", vol: 0.6 },
  { scene: "haiti", word: "controlan", file: "fire", vol: 0.3 },
  // crisis
  { scene: "crisis", offset: -6, file: "whoosh", vol: 0.4 },
  { scene: "crisis", word: "2024", file: "fire", vol: 0.35 },
  { scene: "crisis", word: "5 mil", file: "impact", vol: 0.5 },
  { scene: "crisis", word: "millón", file: "pop", vol: 0.45 },
  // giro (twist: music riser + drop live in the score)
  { scene: "giro", word: "detenciones", file: "pop", vol: 0.5 },
  { scene: "giro", word: "juicios", file: "pop", vol: 0.5 },
  { scene: "giro", word: "muertes", file: "pop", vol: 0.5 },
  { scene: "giro", word: "custodia", offset: 6, file: "heartbeat", vol: 0.5 },
  // metafora
  { scene: "metafora", offset: -6, file: "whoosh", vol: 0.45 },
  { scene: "metafora", word: "conductor", file: "skid", vol: 0.5 },
  { scene: "metafora", word: "El", offset: -10, file: "whoosh", vol: 0.45 },
  { scene: "metafora", word: "frenos", file: "skid", vol: 0.45 },
  // cierre
  { scene: "cierre", offset: -6, file: "whoosh_down", vol: 0.4 },
  { scene: "cierre", word: "seguridad", file: "pop", vol: 0.45 },
  { scene: "cierre", word: "derecho", file: "gavel", vol: 0.6 },
  { scene: "cierre", word: "protege", file: "heartbeat", vol: 0.5 },
  { scene: "cierre", word: "Tú", file: "ding", vol: 0.4 },
];
