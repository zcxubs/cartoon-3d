#!/usr/bin/env bash
# scripts/assemble-ulangan.sh <frames-dir> <fps> <out.mp4>
# Frame JPEG (f00000.jpg ...) + SFX prosedural (tools/make_sfx_ulangan.py) -> mp4 H.264/AAC.
set -euo pipefail
FRAMES=${1:?frames dir}; FPS=${2:-30}; OUT=${3:-out/ulangan-mendadak.mp4}
cd "$(dirname "$0")/.."
mkdir -p "$(dirname "$OUT")" out
N=$(ls "$FRAMES"/f*.jpg | wc -l); echo "frames found: $N"
python3 tools/make_sfx_ulangan.py out/sfx-ulangan.wav
ffmpeg -v error -y -framerate "$FPS" -i "$FRAMES/f%05d.jpg" -i out/sfx-ulangan.wav \
  -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
  -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
echo "done -> $OUT"
