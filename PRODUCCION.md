# Libertad de expresión en Europa: ¿multas por publicaciones?

Short animado 2D · 1080×1920 · 30 fps · 59,3 s · voz es-MX · -14 LUFS

## Guion (hook → problema → giros → debate)
| # | Escena | Narración | Visual |
|---|---|---|---|
| 1 | Hook | Amanece en Baviera. La policía toca la puerta de un jubilado. ¿Su delito? Un meme. | Pueblo alpino al amanecer → patrulla → policías golpean la puerta → teléfono con el meme |
| 2 | Niehoff | Stefan Niehoff compartió una imagen que llamaba «tonto» al ministro Habeck. Resultado: registro de su casa. | Sala de estar, el post sale volando del teléfono, traducción «Schwachkopf = tonto», policías se llevan cajas |
| 3 | Giro 1 | Ese cargo se archivó. Pero en sus posteos hallaron símbolos nazis satíricos. Multa: 825 €. | Sello ARCHIVADO → lupa sobre el feed (símbolo pixelado, no se dibuja) → monedas + mazo |
| 4 | Bendels | Otro caso: un periodista publicó una foto trucada de la ministra del Interior. Condena en Bamberg: siete meses de prisión en suspenso. | Redacción nocturna, el cartel de la foto cambia de «WE REMEMBER» a «ODIO LA LIBERTAD DE OPINIÓN», sello 7 MESES |
| 5 | Giro 2 | Pero en enero de 2026, otro tribunal lo absolvió: era sátira, protegida por la libertad de expresión. | Calendario hasta ENE 2026, tribunal superior, sello ABSUELTO, máscara de la sátira |
| 6 | Connolly | En Reino Unido, Lucy Connolly pidió en X incendiar hoteles con solicitantes de asilo. 31 meses de cárcel por incitar al odio racial. | Calle londinense lluviosa, cocina, post y hotel en llamas, barrotes que caen |
| 7 | Debate | Insultar. Burlarse. Incitar. ¿Dónde termina la opinión y empieza el delito? | Medidor de opinión a delito, los tres personajes, balanza que oscila |
| 8 | Cierre | Y tú, ¿dónde pondrías el límite? Te leo en comentarios. | Teléfono con comentarios a favor y en contra |

## Verificación de hechos
- **Niehoff**: registro de su casa en nov. 2024 por el meme «Schwachkopf» de Habeck; ese cargo se archivó. El Juzgado de Haßfurt lo multó con 825 € (jun. 2025) por otras publicaciones con simbología nazi en tono satírico. Anunció apelación.
- **Bendels** (Deutschland-Kurier): 7 meses en suspenso, Juzgado de Bamberg, abr. 2025, por una foto manipulada de Nancy Faeser. El Tribunal Regional de Bamberg lo absolvió el 14 ene. 2026.
- **Connolly**: condenada a 31 meses por incitación al odio racial (oct. 2024) por un post tras los ataques de Southport (jul. 2024). Quedó en libertad en ago. 2025.

## Cómo regenerarlo
```bash
npm ci && pip install edge-tts numpy
SSL_CERT_FILE=<ca opcional> python3 scripts/tts.py   # voz + tiempos por palabra
python3 scripts/captions.py                          # subtítulos alineados
python3 scripts/synth_audio.py                       # música y efectos (sintetizados, originales)
npx remotion render LibertadExpresionEuropa out/libertad-expresion-europa.mp4 --crf=18
```
Todo el arte es SVG vectorial original (`src/components`) y se anima en Remotion. Los personajes son de diseño propio y no buscan parecerse a las personas reales.
Fuente: Nunito (OFL).
