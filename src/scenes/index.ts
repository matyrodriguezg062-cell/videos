import React from "react";
import { S1Hook } from "./S1Hook";
import { S2Salvador2015 } from "./S2Salvador2015";
import { S3Excepcion } from "./S3Excepcion";
import { S4Resultados } from "./S4Resultados";
import { S5Haiti } from "./S5Haiti";
import { S6Crisis } from "./S6Crisis";
import { S7Giro } from "./S7Giro";
import { S8Metafora } from "./S8Metafora";
import { S9Cierre } from "./S9Cierre";

export const SCENES: Record<string, React.FC> = {
  hook: S1Hook,
  salvador2015: S2Salvador2015,
  excepcion: S3Excepcion,
  resultados: S4Resultados,
  haiti: S5Haiti,
  crisis: S6Crisis,
  giro: S7Giro,
  metafora: S8Metafora,
  cierre: S9Cierre,
};
