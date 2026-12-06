#!/usr/bin/env bash
# scripts/assemble-upacara.sh <frames-dir> <fps> <out.mp4>
# JPEG frames + voice (Finn+Naya mp3 interleaved by tools/build_upacara.py) + subtle SFX -> H.264/AAC mp4.
set -euo pipefail
FRAMES=${1:?frames dir}; FPS=${2:-30}; OUT=${3:-out/senin-paling-sial-part1.mp4}
cd "$(dirname "$0")/.."
mkdir -p "$(dirname "$OUT")" out
N=$(ls "$FRAMES"/f*.jpg | wc -l); echo "frames found: $N"
python3 tools/build_upacara.py out/upacara-voice.wav
python3 tools/make_sfx_upacara.py engine/film/upacara-timeline.json out/sfx-upacara.wav
SFXV=${SFX_VOLUME:-0.4}
ffmpeg -v error -y -framerate "$FPS" -i "$FRAMES/f%05d.jpg" -i out/upacara-voice.wav -i out/sfx-upacara.wav \
  -filter_complex "[1:a]aresample=44100,volume=1.0[v];[2:a]volume=${SFXV}[s];[v][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.97[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
echo "done -> $OUT"
