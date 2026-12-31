#!/bin/bash
# Run on the Air only. No personal photo comes to the work Mac.
# Usage: tools/add_photos.sh <folder>
# The folder holds: portrait.* and travel-1.* ... travel-N.*
set -euo pipefail
command -v exiftool >/dev/null || { echo "exiftool is missing. Stop: a photo with GPS data must not go public."; exit 1; }
src="$1"; root="$(cd "$(dirname "$0")/.." && pwd)"; out="$root/assets/img"; mkdir -p "$out"
shopt -s nullglob
for f in "$src"/portrait.* "$src"/travel-*.*; do
  name="$(basename "${f%.*}")"
  sips -s format jpeg -s formatOptions 82 -Z 1600 "$f" --out "$out/$name.jpg" >/dev/null
  exiftool -overwrite_original -all= "$out/$name.jpg" >/dev/null   # removes GPS and device data
done
ls -la "$out"
echo "Check: exiftool -GPS:all -Model $out/*.jpg must print no GPS line and no Model line."
