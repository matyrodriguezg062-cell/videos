#!/bin/bash
# Hoja de contactos: scripts/hoja.sh <paso_frames> <salida_dir> [rango]
set -e
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
rm -rf "$2"; mkdir -p "$2"
npx remotion render src/index.ts Hiperinflacion1989 "$2" --sequence --image-format=jpeg --every-nth-frame=$1 --scale=0.4 --props='{"audio":false}' --browser-executable=$B --concurrency=4 ${3:+--frames=$3} --log=error
