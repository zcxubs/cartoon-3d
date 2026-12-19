#!/usr/bin/env bash
# scripts/assemble-petir.sh <frames-dir> <fps> <out.mp4>
# Frame JPEG + suara ElevenLabs & SFX (tools/make_audio_petir.py) -> mp4 H.264/AAC.
set -euo pipefail
FRAMES=${1:?frames dir}; FPS=${2:-30}; OUT=${3:-out/petir-lapangan-upacara.mp4}
cd "$(dirname "$0")/.."
mkdir -p "$(dirname "$OUT")" out
echo "frames found: $(ls "$FRAMES"/f*.jpg | wc -l)"
python3 tools/make_audio_petir.py out/audio-petir.wav
ffmpeg -v error -y -framerate "$FPS" -i "$FRAMES/f%05d.jpg" -i out/audio-petir.wav \
  -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
  -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
echo "done -> $OUT"
