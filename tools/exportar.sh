#!/usr/bin/env bash
# Une la animación (sin audio) con cada mezcla.  Uso: tools/exportar.sh [video_mudo.mp4]
# Sin argumento, primero renderiza la animación.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
V="${1:-out/_mudo.mp4}"
[ $# -gt 0 ] || npx remotion render src/index.ts PeterFechter "$V" --muted --crf=17 --jpeg-quality=95
ffmpeg -v error -y -i "$V" -c:v libx264 -preset fast -crf 24 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -an out/_v.mp4
for m in mezcla mezcla_sin_musica; do
  ffmpeg -v error -y -i out/_v.mp4 -i "public/audio/$m.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "out/fechter_$m.mp4"
done
rm out/_v.mp4
