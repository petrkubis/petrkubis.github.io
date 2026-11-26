#!/usr/bin/env bash
# Join rendered scenes in name order and lay the voiceover under them → PROJECT/renders/preview.mp4
# Usage: preview_mix.sh <PROJECT dir>
set -euo pipefail
P="$(cd "$1" && pwd)"
R="$P/renders"
VO=$(ls "$P"/voiceover/* 2>/dev/null | head -1 || true)
LIST="$R/.concat.txt"
: > "$LIST"
for f in $(ls "$R"/Scene_*.mov 2>/dev/null | sort); do echo "file '$f'" >> "$LIST"; done
[ -s "$LIST" ] || { echo "No renders/Scene_*.mov found"; exit 1; }

if [ -n "$VO" ]; then
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$LIST" -i "$VO" \
    -map 0:v -map 1:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest "$R/preview.mp4"
else
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$LIST" \
    -c:v libx264 -crf 20 -pix_fmt yuv420p "$R/preview.mp4"
fi
rm -f "$LIST"
echo "OK: $R/preview.mp4"
