#!/usr/bin/env bash
# Render a contact sheet of stills: scripts/stills.sh out.jpg frame1 frame2 ...
set -e
OUT=$1; shift
B=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
TMP=$(mktemp -d)
npx remotion bundle --log=error --out-dir "$TMP/bundle" >/dev/null 2>&1 || true
i=0; ARGS=()
for fr in "$@"; do
  npx remotion still "$TMP/bundle" ElSalvadorVsHaiti "$TMP/$i.jpg" --frame=$fr --scale=0.4 --browser-executable=$B --log=error
  ARGS+=(-i "$TMP/$i.jpg"); i=$((i+1))
done
ffmpeg -v error -y "${ARGS[@]}" -filter_complex hstack=$i "$OUT"
rm -rf "$TMP"
