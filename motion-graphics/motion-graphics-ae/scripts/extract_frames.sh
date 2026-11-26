#!/usr/bin/env bash
# Extract frames from a reference video + contact sheets for quick review.
# Usage: extract_frames.sh <video> <output_dir> [fps=10]
set -euo pipefail
VIDEO="$1"; OUT="$2"; FPS="${3:-10}"
command -v ffmpeg >/dev/null || { echo "ffmpeg not found (macOS: brew install ffmpeg)"; exit 1; }
mkdir -p "$OUT/frames" "$OUT/sheets"

# Individual frames, filename = time in frames at the chosen fps
ffmpeg -hide_banner -loglevel error -y -i "$VIDEO" -vf "fps=${FPS},scale=540:-2" -q:v 3 "$OUT/frames/f_%05d.jpg"

# Contact sheets: 1 frame per second, 5x4 grid = 20 s per sheet, timestamp burned in
ffmpeg -hide_banner -loglevel error -y -i "$VIDEO" \
  -vf "fps=1,scale=270:-2,drawtext=text='%{pts\:hms}':x=5:y=5:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=5x4" \
  -q:v 3 "$OUT/sheets/sheet_%03d.jpg" 2>/dev/null || \
ffmpeg -hide_banner -loglevel error -y -i "$VIDEO" -vf "fps=1,scale=270:-2,tile=5x4" -q:v 3 "$OUT/sheets/sheet_%03d.jpg"

# Scene-change list (where cuts/transitions happen)
ffmpeg -hide_banner -i "$VIDEO" -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 \
  | grep -o "pts_time:[0-9.]*" | cut -d: -f2 > "$OUT/scene_changes.txt" || true

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VIDEO")
INFO=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$VIDEO")
echo "video: $VIDEO" > "$OUT/info.txt"
echo "duration_s: $DUR" >> "$OUT/info.txt"
echo "width,height,fps: $INFO" >> "$OUT/info.txt"
echo "extracted_fps: $FPS (frame N = time (N-1)/$FPS s)" >> "$OUT/info.txt"
cat "$OUT/info.txt"
echo "frames: $(ls "$OUT/frames" | wc -l), sheets: $(ls "$OUT/sheets" | wc -l), scene changes: $(wc -l < "$OUT/scene_changes.txt")"
