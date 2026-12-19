# Cuba: lo que no ven los turistas — Short animado 2D

**Formato:** 9:16 · 1080×1920 · 30 fps · 57,6 s · H.264 + AAC
**Composición Remotion:** `CubaLoQueNoVenLosTuristas`

## Comandos

```bash
npm i
pip install edge-tts numpy scipy
python3 scripts/narration.py      # voz (es-MX-JorgeNeural) + src/data/timeline.json
python3 scripts/music_sfx.py      # música y efectos sintetizados (sin samples de terceros)
npm run dev                       # previsualizar en Remotion Studio
npx remotion render CubaLoQueNoVenLosTuristas out/cuba-lo-que-no-ven-los-turistas.mp4 --crf=18
```

Si cambias el guion en `scripts/narration.py`, vuelve a ejecutar los dos scripts: la duración de cada escena,
los subtítulos palabra por palabra y los cambios de la música se recalculan a partir de la narración.

## Guion y dirección (10 escenas)

| # | Narración | Plano / animación | Fuente en pantalla |
|---|-----------|-------------------|--------------------|
| 1 | Autos clásicos, fachadas de colores y música en cada esquina. La Habana de postal. | Plano general soleado, zoom out, auto clásico cruzando, notas musicales. El turista dispara la foto: flash y la imagen se convierte en una postal. Título del hook. | — |
| 2 | Pero gira la cámara una sola calle… y todo cambia. | La postal gira en 3D y por detrás aparece la calle real (fachadas descascaradas, puntal, cables, charcos); el color se apaga. | — |
| 3 | Él es Rey. Gana el salario medio estatal: 6.930 pesos al mes. | Zoom in a Rey, que saluda; aparece su nombre; un contador sube hasta 6.930 y salen billetes. Rey cambia de expresión. | ONEI · Salario medio 2025 |
| 4 | En el mercado informal, eso son unos 13 dólares. Menos que la cena de un turista. | Los billetes se encogen hasta quedar en 3 monedas (≈ US$13). Una balanza: el mes de Rey contra una cena turística. | elTOQUE · ~525 CUP/USD |
| 5 | Y la luz… Hasta septiembre de 2026, la red eléctrica de todo el país colapsó 8 veces. | Bombillo que parpadea, luego zoom out al mapa nocturno de Cuba. 8 rayos se apagan uno a uno y la isla queda a oscuras. | France 24 / AFP · sep 2026 |
| 6 | Un vecino le contó a Reuters: “esta vez ni nos dimos cuenta de que todo el sistema había colapsado, porque ya estábamos en apagón”. | Azotea de noche: un vecino sobre un colchón se abanica sudando; la cita se escribe en un globo al ritmo de la voz. | Reuters · 13 jul 2026 (traducción) |
| 7 | Otros, a NBC News: apagones de hasta 30 horas, comida que se echa a perder y cocinas de carbón. | Cocina a oscuras: el reloj gira y llega a “30 h”, la nevera se abre sin luz y con comida dañada; paneo hasta la vecina cocinando con carbón. | NBC News · mar 2026 |
| 8 | Por eso tantos se van. Un demógrafo cubano estima que la población cayó casi un 24 % en 4 años. | Malecón al atardecer: gente con maletas, un avión que despega. Cuadrícula de 25 personas en la que se apagan 6 (−24 %). | J. C. Albizu-Campos · estimación |
| 9 | Y aquí el giro: la postal y el apagón no están en dos países distintos. Están en la misma calle. | Primer plano del selfie del turista y zoom out: la calle está partida entre el lado soleado y el lado a oscuras, donde está Rey con una vela. Cartel: “LA MISMA CALLE”. | — |
| 10 | La próxima vez que veas la foto perfecta… mira lo que queda detrás. | La postal gira y muestra la calle a oscuras con Rey. Rótulo “Mira detrás de la postal” y tarjeta de fuentes. | Tarjeta de fuentes |

## Verificación de datos

| Dato | Fuente | Nota |
|------|--------|------|
| Salario medio estatal 2025: 6.930 CUP/mes | ONEI, *Salario medio en cifras. Cuba 2025* (recogido por CiberCuba, Diario de Cuba y Cubanet, abr 2026) | En 2024 fue de 5.839 CUP. |
| ≈ US$13 al mes | Tasa informal de elTOQUE, ~525 CUP/USD (Diario de Cuba) | Según la tasa y la fecha, sale entre 12 y 16 USD (CiberCuba da ~15 USD con la tasa media de 2025). |
| 8 apagones nacionales en 2026 hasta septiembre | France 24 / AFP, 19 sep 2026: “Cuba sufre su octavo apagón nacional de 2026” | |
| Cita del vecino | Reuters, “Inside one Havana apartment building as Cuba went dark”, A. Naranjo y L. Gottesdiener, 13 jul 2026 | Original en inglés: “We didn't even realize this time that the whole grid had collapsed, because we were already in a blackout”. **El extracto no permitía atribuirla con certeza a un vecino concreto**, por eso el video dice “un vecino” y no da nombre. Antes de publicar, confirma la frase en el artículo completo. |
| Apagones de hasta 30 horas, comida que se echa a perder, cocinas de carbón | NBC News, C. Sesin y O. Matos, “Cubans say there is little food, power, fuel or relief amid worsening conditions”, mar 2026 | Se cuenta en estilo indirecto (resumen), no como cita literal. |
| −24 % de población en 4 años | Juan Carlos Albizu-Campos, preprint en ResearchGate (Bloomberg Línea / Primera Hora) | Es una **estimación**: unos 8,03 millones a fines de 2024. La ONEI da una cifra oficial de 9,75 millones. |
| “Menos que la cena de un turista” | Comparación ilustrativa | No tiene una fuente concreta: es la única afirmación sin cifra verificable. Puedes cambiarla por un precio documentado o quitarla. |

Los personajes (Rey, el turista, el vecino y la vecina) son ilustraciones originales y no retratan a las personas citadas.

## Técnica

- **Animación:** vectores SVG/React en Remotion (`src/video/`): personajes con articulaciones (hombro y codo), parpadeo, respiración, bocas que hablan, cámara virtual con zoom y paneo, transiciones (whip, giro 3D de postal, fundidos), rayos de luz volumétrica, grano y viñeta.
- **Voz:** Microsoft Neural `es-MX-JorgeNeural` (edge-tts) a +16 %, con marcas de tiempo por palabra para los subtítulos y para disparar las animaciones en palabras concretas.
- **Subtítulos:** Baloo 2 ExtraBold, blanco con contorno negro y palabras clave en amarillo. La palabra que suena se agranda. Máximo 2 líneas, en el tercio inferior.
- **Música:** son instrumental original sintetizado (clave, tumbao, tres pulsado). En el giro pasa de mayor a menor y la música baja automáticamente bajo la voz.
- **Efectos:** obturador, whoosh, monedas, apagón, ticks, golpes y giro de papel, todos sintetizados y sincronizados en `Main.tsx`.
