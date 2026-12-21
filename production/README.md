# Impuestos a los ricos: ¿qué pasó donde se aplicó al máximo?

Short animado 2D · 1080×1920 · 30 fps · ~55 s · español latino neutro.

## Cómo regenerarlo

```bash
npm i
pip install edge-tts numpy scipy
python scripts/tts.py          # voz + tiempos por palabra -> public/audio/narracion.wav, src/timeline.json
python scripts/audio_fx.py     # música instrumental y efectos (sintetizados, sin samples)
npx remotion render ImpuestosRicos out/render.mp4 --codec=h264 --crf=18
# loudness para redes (-14 LUFS)
ffmpeg -i out/render.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -movflags +faststart out/impuestos-a-los-ricos.mp4
```

Detrás de un proxy con CA propia: `EDGE_TTS_CA=/ruta/ca.crt python scripts/tts.py`.
Si Remotion no puede descargar Chrome: `--browser-executable=/ruta/a/chrome-headless-shell`.

Para cambiar el texto, edita `production/guion.json` y vuelve a correr los tres pasos:
toda la animación, los subtítulos y los efectos se anclan a los tiempos de cada palabra.

## Personajes (originales)

| Personaje | Rol | Rasgos fijos |
|---|---|---|
| **Don Fortunato** | el millonario | cuerpo de pera, traje morado, moño dorado, gafas redondas, bigote canoso |
| **Fisco** | el recaudador | alto y delgado, chaleco verde (rojo en Suiza, bufanda en Noruega), visera de contador, lápiz en la oreja |
| **La maleta** | el capital | maleta de cuero con "€", le salen piernas cuando el dinero se va |

## Guion y planos

| # | Tiempo | Narración | Visual / cámara | SFX |
|---|---|---|---|---|
| 1 Hook | 0:00 | ¿Qué pasa cuando un país le cobra a sus ricos… el 75%? | Bóveda de oro; Fortunato juega con una moneda. Zoom in → sello rojo "75%" golpea, temblor, monedas vuelan | moneda, sello |
| 2 | 0:04 | Francia lo probó en 2012, con quienes ganaban más de un millón de euros. | Calle parisina, bandera, Fisco entra con el cartel "+1 millón €/año → 75%". Paneo | pops, ding |
| 3 | 0:08 | Prometía una lluvia de dinero. Recaudó apenas 420 millones en dos años… y lo eliminaron. | Burbuja con lluvia de monedas → estalla; caen 3 monedas al balde; contador 0→420 M€; X roja sobre el 75% | ticks, sello, trombón triste |
| 4 | 0:14 | Y su impuesto a la fortuna ya empujaba a cientos de ricos cada año hacia Bélgica, Suiza o Londres. | Mapa estilizado, zoom out; maletas con piernas caminan por rutas; pines en cada destino | pasos, dings |
| 5 | 0:19 | En 2018, lo redujo a un impuesto solo a los inmuebles. | Panel "Impuesto a la fortuna": acciones, oro y yate salen volando; queda la casa | whoosh, ding |
| 6 | 0:23 | Noruega subió su impuesto al patrimonio en 2022. Ese año, más de 30 de sus mayores fortunas se fueron a Suiza: más que en los 13 años anteriores juntos. | Fiordo con aurora; termómetro sube. Paneo → fila de Fortunatos y maletas hacia la señal "Suiza"; contador +30; gráfico de barras | riser, pasos, ticks |
| 7 | 0:32 | En 1990, 12 países de la OCDE gravaban la riqueza. Hoy quedan muy pocos. | Pizarra: 12 banderines aparecen; con "Hoy" caen casi todos | ticks, boings |
| 8 Giro | 0:38 | Lo curioso: Suiza, a donde todos se mudan, también cobra impuesto a la riqueza. | La música se corta. Fortunato con gafas de sol en los Alpes; zoom in; Fisco suizo asoma con "Impuesto a la riqueza ✓" | boing |
| 9 | 0:43 | Pero con tasas bajas, base amplia y casi sin gravar las ganancias de capital. | Tres tarjetas con check entran una por palabra; los dos personajes se dan la mano | pops |
| 10 | 0:47 | La lección: a los ricos se les puede cobrar… pero el dinero tiene pies, y el talento, pasaporte. | Fortunato paga a Fisco; a la maleta le salen piernas y se va; pasaporte con alas sale volando | moneda, pasos, whoosh |
| 11 CTA | 0:52 | ¿Tú cómo lo diseñarías? | Fondo oscuro con foco; pregunta palabra por palabra; "¡Te leo en comentarios!" | ding |

## Datos y fuentes (para la descripción del video o un comentario fijado)

- **Francia, tasa del 75 % (2013–2014)** sobre la parte de los salarios por encima de 1 M€, a cargo de las empresas. Recaudó ≈ 260 M€ + 160 M€ ≈ 420 M€; se eliminó en 2015.
- **ISF francés:** los datos del Ministerio de Finanzas muestran que cientos de contribuyentes del ISF se iban del país cada año durante los 2000. Desde el 1/1/2018 se sustituyó por el IFI, que grava solo el patrimonio inmobiliario.
- **Noruega 2022:** la tasa máxima del impuesto al patrimonio subió al 1,1 %. Medios noruegos (E24) e internacionales informaron que más de 30 multimillonarios y grandes fortunas se mudaron, casi todos a Suiza, más que en los 13 años anteriores juntos.
- **OCDE:** 12 países tenían impuesto al patrimonio neto en 1990 y 4 en 2017 (OCDE, *The Role and Design of Net Wealth Taxes in the OECD*, 2018). Hoy siguen Noruega, España, Suiza y Colombia, entre pocos más.
- **Suiza:** impuesto cantonal a la riqueza con tasas bajas y base amplia (≈ 3–4 % de la recaudación total), y en general no grava las ganancias de capital privadas.

> Antes de publicar, revisa las cifras con las fuentes originales. Las de Noruega vienen de reportes de prensa, no de estadística oficial.

## Copy sugerido

**Título:** Le cobraron 75 % a los ricos… y esto pasó
**Descripción:** Francia, Noruega y Suiza: tres formas de cobrarle a la riqueza, con resultados muy distintos. #economía #impuestos #finanzas #shorts
