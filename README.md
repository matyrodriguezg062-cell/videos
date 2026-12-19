# Suecia: de modelo socialdemócrata a alerta de seguridad

Short animado 2D (9:16, 1080×1920, 30 fps, ~56 s) hecho con [Remotion](https://remotion.dev).
Todo es original y está dibujado en código: los personajes y escenarios en SVG, la narración generada con TTS,
la música instrumental y los efectos de sonido sintetizados con numpy.

## Pipeline

```console
npm ci
pip install edge-tts numpy

# 1) Narración + tiempos por palabra  → public/voice/*.mp3, src/data/narration.json
python3 scripts/tts.py            # detrás de un proxy TLS: SSL_CERT_FILE=/ruta/ca.crt python3 scripts/tts.py

# 2) Música y SFX originales          → public/music.wav, public/sfx/*.wav
python3 scripts/audio.py

# 3) Vista previa / render
npm run dev
npx remotion render SueciaShort out/suecia_short.mp4 --crf=18
# Si no se puede descargar Chrome: REMOTION_CHROME=/ruta/a/chrome-headless-shell npx remotion render ...
```

Para editar el texto, cambia `scripts/script.json` y vuelve a correr los pasos 1 y 2. Cada animación está anclada
a una **palabra** de la narración (`wf("escena", "palabra")` en `src/video/timing.ts`), así que la sincronía se
mantiene sola aunque cambie la duración de la voz.

## Guion (voz: es-MX-JorgeNeural)

| # | Escena | Narración | Visual |
|---|--------|-----------|--------|
| 1 | Hook | Suecia era el país que todos querían copiar. Hasta que empezaron los disparos. | Pueblo sueco al atardecer, Erik saluda, estrella "MODELO A SEGUIR"; en "disparos": flash, cae la noche, sirenas, la estrella se rompe y cae. |
| 2 | Modelo | Escuelas gratis, hospitales públicos, calles tranquilas: el modelo socialdemócrata. | Tres tarjetas aparecen con cada palabra; zoom out al "Folkhemmet" (casa del pueblo) con una familia diversa. |
| 3 | Asilo | En 2015 pidieron asilo casi 163 mil personas. Hoy, uno de cada cinco habitantes nació fuera. | Mapa de Suecia con flujos de llegada y contador 0 → 162.877; luego cinco personas, la quinta se ilumina: "1 de cada 5 (~20 %)". |
| 4 | Barrios | En barrios segregados la integración falló, y las bandas reclutaron adolescentes por el celular. | Bloques de viviendas; dos piezas de rompecabezas que rebotan (✗); aparecen sombras; zoom a Leo y notificación "¿Plata fácil?". |
| 5 | Cifras | En 2022: 391 tiroteos y 62 muertos. Homicidios con armas: más del doble del promedio europeo. | Contadores animados; gráfico de barras Suecia ~4 vs. Europa 1,6 por millón, sello "× 2,5". Nils, el policía, preocupado. |
| 6 | Matiz | Ojo: la gran mayoría de los migrantes no delinque. Las bandas viven de la exclusión. | Erik en primer plano levanta el dedo; zoom out a una multitud diversa ✓; paneo hacia la nube "EXCLUSIÓN" donde esperan las bandas. |
| 7 | Giro | Entonces Suecia giró: menos asilo, más policías y penas, y hasta 350 mil coronas por volver a tu país. | Flecha "GIRO 2022" que gira; tres tarjetas de medidas que entran con cada frase; Nils saluda. |
| 8 | Resultado | En 2025, el asilo tocó su mínimo en 40 años y los tiroteos bajaron a 158. Pero las muertes casi no bajaron: 44. | Barras de asilo 2015 vs. 2025; líneas de tiroteos 2022–2025 y de muertes, con "casi sin cambio". |
| 9 | Final | Suecia ya no es solo un modelo de bienestar. Es un experimento de seguridad. ¿Funcionará? | Noche con aurora boreal; balanza bienestar/seguridad que se inclina; "¿FUNCIONARÁ?". |

**Personajes recurrentes:** Erik (narrador, periodista de gafas y bufanda amarilla), Nils (policía), Leo (adolescente con sudadera).
Las bandas son siluetas sin rasgos a propósito: muestran una estructura, no un grupo de origen.

## Cifras y fuentes

| Dato | Valor | Fuente |
|------|-------|--------|
| Solicitudes de asilo 2015 | 162.877 | Migrationsverket |
| Solicitudes de asilo por primera vez, 2024 → 2025 | 9.634 → 6.737 (mínimo desde 1985) | Migrationsverket / EUAA; gobierno sueco, ene. 2026 |
| Población nacida en el extranjero | ~20 % (≈11 % en 2000) | SCB |
| Tiroteos 2022 / 2023 / 2024 / 2025 | 391 / 363 / 296 / 158 | Policía sueca (Polisen) |
| Muertos por disparos 2022 / 2023 / 2024 / 2025 | 62 / 53 / 44 / 44 | Policía sueca (Brå contabiliza 42 en 2025) |
| Homicidio con arma de fuego | ~4 por millón en Suecia vs. ~1,6 de media europea | Brå, informe 2021:8 |
| Subsidio de retorno voluntario | hasta 350.000 SEK por adulto desde el 1 ene. 2026 | Migrationsverket |
| Sospechosos registrados | ~3,6 % de los nacidos en el extranjero al año (2,5 veces más que los nacidos en Suecia de padres suecos; la edad explica parte de la diferencia) | Brå, informe 2021:9 |

La fuente Nunito se distribuye bajo SIL Open Font License (`public/fonts/OFL.txt`).
