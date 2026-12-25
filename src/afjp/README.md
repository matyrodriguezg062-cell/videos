# AFJP 2008: short animado (9:16, 45 s)

Animación 2D vectorial hecha por código en Remotion. Composición `AFJP`, 1080x1920, 30 fps.

| Archivo | Qué hace |
|---|---|
| `scripts/voz.py` | Guion y narración (edge-tts, es-MX). Genera `voz.wav` y `voz.json` con el tiempo de cada palabra |
| `scripts/audio.py <efectos>` | Música original sintetizada, efectos y mezcla a -14 LUFS |
| `src/afjp/base.tsx` | Rig de personajes, utilería, cámara y easing |
| `src/afjp/escenas.tsx` | Las 12 escenas, ancladas a palabras de `voz.json` |
| `src/afjp/Video.tsx` | Montaje, transiciones, subtítulos y loop |

Render: `npx remotion render AFJP out/afjp-2008.mp4 --crf=16`

Los efectos de sonido son de Epidemic Sound; los originales no se versionan (solo la mezcla). Si se cambia
el guion hay que correr `voz.py` y después `audio.py`: la animación se reacomoda sola.

## Fuentes de los datos

| Dato en pantalla | Fuente |
|---|---|
| Ley 26.425, noviembre de 2008; garantía de "iguales o mejores prestaciones" (art. 2) | Texto oficial de la ley |
| La Corte Suprema ratificó su validez ("fue legal") | La Nación |
| Casi 1 de cada 3 pesos en comisiones (promedio 1994-2006) | Wikipedia, art. AFJP; Página/12 (2011) |
| Más de US$ 23.000 millones | Cálculo propio: $80.209 M informados por ANSES a un dólar de ~$3,4. Otras valuaciones van de $85.000 M a $98.224 M |
| 59% de la cartera ya en títulos públicos (59,5%, dic. 2008) | Razón y Revolución |
| Hoy 78% (77,7%, junio 2026) | Informe estadístico mensual del FGS, ANSES |
| Préstamos al Tesoro | iProfesional (2009), más del 60% del fondo |
| Rutas (Sisvial II) y central nuclear (Atucha II) | La Nación (2010), "El fondo que la Anses tomó de las ex AFJP" |
| Asignación por Hijo financiada con rendimientos del FGS | Decreto 1602/2009, CIFRA DT 7 |
