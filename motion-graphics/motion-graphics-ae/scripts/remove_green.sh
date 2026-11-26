#!/usr/bin/env bash
# Remove a flat #00FF00 background from a generated asset → transparent PNG.
# Usage: remove_green.sh <input.png> [output.png] [similarity=0.25]
set -euo pipefail
IN="$1"; OUT="${2:-${1%.*}_alpha.png}"; SIM="${3:-0.25}"
ffmpeg -hide_banner -loglevel error -y -i "$IN" \
  -vf "colorkey=0x00FF00:${SIM}:0.08,despill=type=green,format=rgba" "$OUT"
echo "OK: $OUT"
