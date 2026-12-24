# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

## Video: La hiperinflación de 1989

Short vertical (1080x1920, 30 fps, 52 s) animado por código. Composición `Hiperinflacion1989`.

| Paso | Comando | Resultado |
| --- | --- | --- |
| Voz y tiempos por palabra | `python3 scripts/narracion.py` | `public/audio/voz.wav`, `src/hiper/timeline.json` |
| Música, efectos y mezcla | `python3 scripts/audio.py` | `public/audio/mix.m4a` |
| Revisión rápida en fotogramas | `scripts/hoja.sh 24 <carpeta>` | un JPG cada 24 fotogramas |
| Render final | `scripts/render.sh` | `out/hiperinflacion-1989.mp4` |

- `src/hiper/rig.tsx`: personajes articulados. `sets.tsx`: escenarios. `props.tsx`: objetos. `shots.tsx`: los 23 planos. `Video.tsx`: montaje.
- Los planos se anclan a palabras de la narración con `at("frase", nº de palabra)`: si cambia el guion hay que revisar esos índices.
- Los efectos de Epidemic Sound (`public/audio/sfx`) no se versionan por licencia; hacen falta solo para volver a mezclar.
