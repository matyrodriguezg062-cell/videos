// Alquiler: mediana de 2 ambientes por barrio, Mob (septiembre 2026).
// Expensas y "lo básico" (súper, servicios, celular, SUBE): estimaciones redondeadas.
export const BASICO = 600_000;

export type Barrio = {
  id: "almagro" | "caballito" | "palermo" | "belgrano";
  name: string;
  img: string;
  alquiler: number;
  expensas: number;
  extra?: { label: string; value: number };
  total: number;
  color: string;
};

export const BARRIOS: Barrio[] = [
  {
    id: "almagro",
    name: "Almagro",
    img: "img/3_almagro.jpg",
    alquiler: 700_000,
    expensas: 110_000,
    total: 1_410_000,
    color: "#3E7C7B",
  },
  {
    id: "caballito",
    name: "Caballito",
    img: "img/4_caballito.jpg",
    alquiler: 800_000,
    expensas: 140_000,
    total: 1_540_000,
    color: "#6B8F4E",
  },
  {
    id: "palermo",
    name: "Palermo",
    img: "img/5_palermo.jpg",
    alquiler: 850_000,
    expensas: 200_000,
    extra: { label: "Cafés con avena", value: 100_000 },
    total: 1_750_000,
    color: "#C9643B",
  },
  {
    id: "belgrano",
    name: "Belgrano",
    img: "img/6_belgrano.jpg",
    alquiler: 900_000,
    expensas: 180_000,
    total: 1_680_000,
    color: "#7A5C99",
  },
];
