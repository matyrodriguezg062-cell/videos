import voz from "./voz.json";
type W = [string, number, number];
export const LINES = voz.lines as unknown as { id: string; text: string; start: number; end: number; words: W[] }[];
export const TOTAL = voz.total;
export const T = (id: string) => LINES.find((l) => l.id === id)!.start;
/** inicio (s) de la palabra n-ésima que coincide dentro de una línea */
export const Wd = (id: string, w: string, n = 0) => LINES.find((l) => l.id === id)!.words.filter((q) => q[0].toLowerCase() === w.toLowerCase())[n][1];
