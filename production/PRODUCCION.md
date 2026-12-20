# ¿Feminismo y aliados de regímenes que oprimen a las mujeres?

Short animado 2D · 9:16 · 1080×1920 · 30 fps · 59,6 s · narración en español latino neutro (es-US-AlonsoNeural, +16 %).

## Personajes (originales, fijos durante todo el video)
| Personaje | Rol | Rasgos fijos |
|---|---|---|
| **Leila** | las mujeres de a pie | velo verde con puntos claros, cabello oscuro largo, blusa crema |
| **Don Discurso** | el político del doble discurso | traje azul marino, corbata y pin ♀ morados, cabello gris engominado |
| **El General** | los regímenes autoritarios | uniforme oliva, gorra con banda roja, lentes oscuros, bigote |
| **El Delegado** | delegado en la ONU | traje gris, lentes oscuros |
| **El Presidente** | gobiernos latinoamericanos | banda presidencial tricolor, bigote |

## Guion y escenas
| # | Tiempo | Narración | Lo que se ve | Cámara |
|---|---|---|---|---|
| 1 Hook | 0:00–0:05 | ¿Se puede defender a las mujeres… y darle la mano a quien las encarcela por mostrar su cabello? | Don Discurso en el atril con el estandarte «IGUALDAD» → paneo detrás del telón: le da la mano al General; aparecen rejas con mujeres → primer plano del apretón: «¿DOBLE DISCURSO?» | push-in, paneo y zoom out, corte a primer plano |
| 2 Problema | 0:05–0:15 | Irán, 2022. Mahsa Amini, de veintidós años, muere bajo custodia policial. ¿Su falta? Llevar mal el velo. | ciudad de noche con lluvia («IRÁN · 2022» tecleado) → memorial con silueta, velas y placa → furgón policial con sirenas → primer plano de Leila, sello «FALTA: VELO MAL PUESTO» | plano general → plano medio → primer plano |
| 3 Desarrollo | 0:15–0:19 | Miles de mujeres salen a las calles gritando: ¡Mujer, vida, libertad! | multitud que levanta los puños y agita velos; Leila se quita el velo; MUJER / VIDA / LIBERTAD aparecen palabra por palabra | contrapicado, zoom out |
| 4 Giro | 0:19–0:26 | Pero ese mismo régimen tenía un asiento en la Comisión de la Mujer de la ONU. Solo lo expulsaron tras las protestas. | sala de la comisión; el General con la placa «IRÁN», «ELEGIDO EN 2021» → mazazo, sello «EXPULSADO · DIC. 2022», cae por una trampilla; recuadro con las protestas | zoom in/out al asiento |
| 5 Giro | 0:26–0:34 | Y en 2025, Arabia Saudita, donde las mujeres no podían manejar hasta 2018, presidió esa misma comisión. | el Delegado en la presidencia → carretera en el desierto: señal de prohibido, el calendario pasa de 1990 a 2018 y la señal cae → mazazo y sello «PRESIDENCIA» | cortes con barrido |
| 6 Desarrollo | 0:34–0:45 | Mientras, España, con su política exterior feminista, le vende buques de guerra a Riad. Y gobiernos latinoamericanos que celebran el ocho de marzo firman pactos con Teherán. | despacho: carpeta ♀ y firma del contrato → buque de guerra «→ RIAD» con €€€ → el Presidente con pancarta 8M y confeti → apretón de manos con el General ante un globo (arco América Latina–Irán), sello «PACTO» | 4 planos |
| 7 Revelación | 0:45–0:52 | El problema no es el feminismo. Es usarlo como bandera… y guardarla cuando hay petróleo, armas o votos en juego. | estandarte «FEMINISMO» radiante → Don Discurso ondea la bandera y la enrolla → balanza: «DERECHOS» vs. petróleo, armas y votos que caen y la inclinan | zoom lento |
| 8 Cierre | 0:52–0:58 | Porque los derechos de las mujeres no dependen de quién es tu aliado. O son universales… o no son derechos. | Leila al amanecer en una azotea, velo al viento → globo rodeado de mujeres tomadas de la mano + frase final | zoom out revelador |
| Cierre | 0:58–0:59,6 | — | «¿COHERENCIA O CONVENIENCIA?» · «Te leo en los comentarios» | — |

## Datos verificables usados (comprobar antes de publicar)
- **Mahsa Amini** (22 años) murió el 16-sep-2022 bajo custodia de la policía de la moral de Irán, detenida por presuntamente llevar mal el hiyab.
- **Irán** fue elegido por ECOSOC en abril de 2021 para la Comisión de la Condición Jurídica y Social de la Mujer (CSW, mandato 2022-2026) y fue **expulsado el 14-dic-2022** (29 votos a favor, 8 en contra, 16 abstenciones).
- **Arabia Saudita**: las mujeres no pudieron conducir hasta el **24-jun-2018**. En marzo de 2025 su embajador, Abdulaziz Alwasil, fue elegido **presidente de la 69.ª sesión de la CSW**.
- **España** adoptó una «Política Exterior Feminista» en 2021. Navantia construye y entrega **cinco corbetas** a la Marina saudí (contrato de 2018, entregas 2022-2024), y siguen otras exportaciones de armamento.
- **América Latina–Irán**: Venezuela firmó con Irán un **plan de cooperación a 20 años** (jun-2022); Bolivia firmó un memorando de defensa con Irán (jul-2023); Nicaragua y Cuba mantienen acuerdos con Teherán.

## Texto para publicar
**Título:** ¿Feminismo… con aliados que oprimen a las mujeres?
**Descripción:** Irán en la Comisión de la Mujer de la ONU. Arabia Saudita presidiéndola. Gobiernos «feministas» que les venden armas o firman pactos con ellos. ¿Coherencia o conveniencia? Fuentes en el primer comentario.
**Hashtags:** #DerechosHumanos #MujerVidaLibertad #Irán #ONU #Geopolítica #Feminismo #Shorts

## Técnica
- Animación: Remotion (React + SVG); personajes articulados (`src/video/Person.tsx`, `cast.tsx`).
- Sincronía: los tiempos de cada palabra de la narración (`src/narration.json`) controlan los cortes, las animaciones, los efectos de sonido y los subtítulos.
- Audio: voz edge-tts (`production/tts.py`); música y efectos sintetizados (`production/sfx_music.py`), sin licencias de terceros.
- Fuente: Fredoka (OFL), alojada localmente.
- Re-render: `npx remotion render Main out/feminismo-y-aliados.mp4 --concurrency=4`
