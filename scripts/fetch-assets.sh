#!/usr/bin/env bash
# Downloads the third-party files this repo does not ship (their own licences apply):
#  - Xbot.glb  (Mixamo rig from the three.js examples)  -> the skeleton every character is built on   [required]
#  - Anton + Inter Black fonts (SIL OFL)                -> subtitles and board text                     [optional: falls back to sans-serif]
set -uo pipefail
cd "$(dirname "$0")/../engine"
mkdir -p assets/rigs film
TJ=https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/gltf
dl() { curl -fsSL --retry 4 --retry-delay 3 -o "$1" "$2"; }
dl assets/rigs/Xbot.glb "$TJ/Xbot.glb" || { echo "FATAL: could not download Xbot.glb"; exit 1; }
dl film/Anton.ttf "https://github.com/google/fonts/raw/main/ofl/anton/Anton-Regular.ttf" || echo "warn: Anton font missing (fallback font will be used)"
dl film/Inter-Black.otf "https://github.com/rsms/inter/raw/v3.19/docs/font-files/Inter-Black.otf" || echo "warn: Inter font missing (fallback font will be used)"
echo "assets ok"
ls -la assets/rigs film | sed 's/^/  /'
