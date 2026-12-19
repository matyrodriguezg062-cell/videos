# El Salvador vs. Haití: mismo continente, resultados opuestos

Short animado 2D · 9:16 · 1080×1920 · 30 fps · ~60 s · español latino neutro

## Cómo regenerar

```bash
npm i && pip install edge-tts numpy scipy
SSL_CERT_FILE=/ruta/ca.crt python3 scripts/tts.py   # narración + tiempos por palabra -> src/data/timeline.json
python3 scripts/audio_synth.py                      # música original + SFX (sintetizados, sin licencias de terceros)
npx remotion studio                                 # vista previa
npx remotion render ElSalvadorVsHaiti out/el-salvador-vs-haiti.mp4
```

El guion vive en `scripts/narration.json`. Al cambiarlo, toda la animación se re-sincroniza sola:
cada escena ancla sus eventos a palabras de la narración (`words("escena")("palabra")`) y los SFX a `src/sfx.ts`.

## Guion y dirección

| # | Tiempo | Narración | Visual / cámara | SFX |
|---|---|---|---|---|
| 1 Hook | 0–10 s | "Dos países, mismo continente. Hace diez años, ambos sufrían por las pandillas. Hoy, uno es de los más seguros de América. El otro casi no tiene gobierno." | Mapa ilustrado, pines que rebotan, arco "MISMO CONTINENTE" → pantalla dividida (arriba El Salvador / abajo Haití), pandilleros aparecen en ambos lados → arriba amanece (zoom in), abajo se oscurece con humo y sello "¿GOBIERNO?" | pops, whoosh, latido, ding, sello |
| 2 | 10–16 s | "En 2015, El Salvador era el país más violento del mundo: 103 homicidios por cada 100 mil habitantes." | Calle nocturna de San Salvador, Ana camina y se asusta, pandilleros en el callejón, globo con medalla #1, contador 0→103 | sello, sirena, impacto |
| 3 | 16–22 s | "En 2022, tras 62 asesinatos en un solo día, Bukele declaró un régimen de excepción." | Calendario 26 MARZO 2022, 62 marcas rojas, reloj de 24 h → paneo látigo al podio, flashes, sello "RÉGIMEN DE EXCEPCIÓN" + temblor de cámara | latido, mazo, impacto |
| 4 | 22–28 s | "Más de 85 mil detenidos, una megacárcel para 40 mil presos, y los homicidios se desplomaron." | Filas de detenidos (zoom out) con contador → megacárcel con reflectores → gráfica 103 → 1,9 sobre calle de día | pop, rejas, whoosh, ding |
| 5 | 28–35 s | "En Haití, el presidente fue asesinado en 2021. Hoy, las pandillas controlan casi el 90% de la capital." | Silla presidencial bajo foco, la luz parpadea y cae la banda, "7 JULIO 2021" → ladera de Puerto Príncipe, pandilleros en techos, mapa que se tiñe de rojo hasta 90% | impacto, latido, fuego, sello |
| 6 | 35–40 s | "En 2024 hubo más de 5 mil asesinatos, y más de un millón de desplazados." | Calles en llamas, contador de asesinatos, Jean y su familia huyen con bultos, corriente de personas, contador de desplazados | fuego, impacto, pop |
| 7 Giro | 40–47 s | "Pero hay un costo: detenciones sin orden judicial, juicios masivos y cientos de muertes bajo custodia, según grupos de derechos humanos." | Vuelta a El Salvador desaturado, etiqueta "COSTO", vecino escoltado por soldados, Ana preocupada, 3 chips numerados + fuentes | riser + caída musical, pops, latido |
| 8 Metáfora | 47–52 s | "Haití es un auto sin conductor. El Salvador, un auto sin frenos." | Auto rojo zigzagueando vacío ("?") → paneo → auto azul a toda velocidad con líneas de velocidad, pedal de freno tachado | derrapes, whoosh |
| 9 Cierre | 52–60 s | "Sin Estado, no hay seguridad. Pero sin Estado de derecho, ¿quién te protege del Estado? ¿Tú qué elegirías?" | Balanza: cae el escudo SEGURIDAD, luego el libro DERECHOS y se equilibra; el "Estado" gigante con ojos rojos se alza; Ana y Jean miran a cámara, "¿TÚ QUÉ ELEGIRÍAS?" + "COMENTA ABAJO" | pop, mazo, latido, ding |

## Personajes (originales, consistentes)

- **Ana** (El Salvador): piel canela, moño con listón blanco, blusa azul con cuello blanco.
- **Jean** (Haití): piel oscura, cabello rizado, camiseta roja, pantalón azul.
- **El presidente**: figura genérica de traje, barba corta y corbata azul (no es una caricatura de rasgos reales).
- **Pandilleros**: siluetas encapuchadas con ojos rojos (sin violencia explícita).
- **Soldados**: casco, pasamontañas y chaleco.

## Datos y fuentes (verificar antes de publicar)

- Homicidios El Salvador 2015: ~103 por 100.000 hab. (cifras oficiales, la tasa más alta del mundo ese año).
- 26 de marzo de 2022: 62 asesinatos en un día; régimen de excepción aprobado el 27/03/2022.
- Más de 85.000 detenidos bajo el régimen (cifras del gobierno, 2024–2025). CECOT: capacidad anunciada de 40.000.
- 2024: 1,9 homicidios por 100.000 hab. según el gobierno (cifra oficial; organizaciones cuestionan la metodología).
- Haití: Jovenel Moïse asesinado el 7 de julio de 2021. ONU: pandillas controlan cerca del 85–90% de Puerto Príncipe.
- 2024: más de 5.600 asesinatos (ONU); más de 1 millón de desplazados internos (OIM).
- Detenciones arbitrarias, juicios masivos y cientos de muertes bajo custodia: Amnistía Internacional, Human Rights Watch, Cristosal.

Sugerencia: poner las fuentes en la descripción o un comentario fijado.
