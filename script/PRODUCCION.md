# Venezuela y la migración: el termómetro que no miente

Short animado 2D · 9:16 · 1080×1920 · 30 fps · 60 s · narración en español latino.

## Escaleta (tiempos = `src/timeline.json`)

| # | Tiempo | Narración | Visual |
|---|--------|-----------|--------|
| 1 | 0:00 | Hook: "un termómetro que ningún gobierno puede maquillar: las maletas" | Termómetro con bulbo de maleta, mercurio sube; zoom out revela maletas |
| 2 | 0:04 | ~8 millones, más de 1 de cada 5, mayor éxodo reciente | Mapa con flujos a 7 destinos, contador 7,9 M, panel "1 de cada 5" |
| 3 | 0:11 | ¿País con más petróleo del planeta? | Balancines en el lago, "?" gigante, chip de reservas |
| 4 | 0:14 | Modelo chavista: controles, expropiaciones, gasto sin ahorro | Tubería petróleo → palacio → monedas; 3 tarjetas |
| 5 | 0:21 | 2014: el precio se desploma; producción 3 M → < 0,5 M b/d | Gráfico del barril que cae; barriles que desaparecen, balancín oxidado |
| 6 | 0:28 | PIB −3/4; inflación 2018 > 130.000 % | Torta que pierde 3 cuartos; Luis en el abasto, billetes cayendo |
| 7 | 0:35 | Las sanciones agravaron, pero el derrumbe ya había empezado | Tormenta "Sanciones 2017–2019" sobre casa ya agrietada |
| 8 | 0:39 | Luis, enfermero, hace cuentas y cruza a pie | Luis de noche con calculadora → puente fronterizo al atardecer |
| 9 | 0:43 | Se van médicos, maestros, ingenieros | Profesionales con maletas; el pueblo se apaga |
| 10 | 0:47 | 2026: tras la caída de Maduro regresan más de los que se van, pero poco a poco | Barras "se van / regresan", termómetro baja un poco, caracol con maleta |
| 11 | 0:55 | Se vuelve cuando hay futuro | Luis llega a casa, la puerta se abre con luz; cierre "El termómetro no miente" |

## Fuentes de los datos

- ~7,9 millones de venezolanos fuera del país: ACNUR, situación de Venezuela.
- Retornos superan a salidas por primera vez en una década (ene–sep 2026): OIM, 30-nov-2026.
- Captura de Maduro en enero de 2026; Delcy Rodríguez, presidenta encargada: prensa internacional.
- Producción ~3 M b/d (1998) y mínimos < 500 mil b/d (2020): fuentes secundarias de la OPEP.
- Inflación 2018 de 130.060 %: Banco Central de Venezuela.
- Contracción del PIB de ~75 % entre 2013 y 2021: estimaciones de consenso (FMI, CEPAL, ANOVA).
- Sanciones financieras (2017) y petroleras (2019) de EE. UU.

## Cómo regenerar

1. Voz: edge-tts `es-MX-JorgeNeural`, +20 %, luego `atempo=1.05` → `public/audio/voz.wav`; tiempos por palabra en `src/words.json`.
2. Banda sonora: `python3 script/audio_mix.py public/audio/voz.wav` → `public/audio/mix.wav`. Música y efectos sintetizados, sin licencias de terceros.
3. Render: `npx remotion render Venezuela out/venezuela-termometro.mp4 --crf=20`.

Fuente tipográfica: Nunito (SIL OFL), alojada en `public/fonts`.
