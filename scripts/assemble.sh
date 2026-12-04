#!/usr/bin/env bash
# scripts/assemble.sh <frames-dir> <fps> <out.mp4>
# JPEG frames (f00000.jpg ...) + procedural SFX (tools/make_sfx.py) -> final H.264/AAC mp4, loudness-normalised.
set -euo pipefail
FRAMES=${1:?frames dir}; FPS=${2:-30}; OUT=${3:-out/budi-maju-ke-depan.mp4}
cd "$(dirname "$0")/.."
mkdir -p "$(dirname "$OUT")" out
N=$(ls "$FRAMES"/f*.jpg | wc -l); echo "frames found: $N"
python3 tools/make_sfx.py out/sfx.wav
ffmpeg -v error -y -framerate "$FPS" -i "$FRAMES/f%05d.jpg" -i out/sfx.wav \
  -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
  -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
echo "done -> $OUT"
