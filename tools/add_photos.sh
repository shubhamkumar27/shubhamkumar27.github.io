#!/bin/bash
# Run on the Air only. No personal photo comes to the work Mac.
# Usage: tools/add_photos.sh <folder>
# The folder holds: portrait.*, travel-1.* ... travel-N.* and cutout.png (him, with a clear background)
set -euo pipefail
command -v exiftool >/dev/null || { echo "exiftool is missing. Stop: a photo with GPS data must not go public."; exit 1; }
src="$1"; root="$(cd "$(dirname "$0")/.." && pwd)"; out="$root/assets/img"; mkdir -p "$out"
shopt -s nullglob
for f in "$src"/portrait.* "$src"/travel-*.*; do
  name="$(basename "${f%.*}")"
  size=900; case "$name" in travel-*) size=720;; esac   # the places on the pages are small
  swift "$root/tools/prep_photo.swift" "$f" "$out/$name.jpg" "$size"   # upright, small, new file
  exiftool -overwrite_original -all= "$out/$name.jpg" >/dev/null   # removes GPS and device data
done
# The cutout keeps its clear background, so it stays a PNG.
for f in "$src"/cutout.png; do
  sips -Z 1200 "$f" --out "$out/cutout.png" >/dev/null
  exiftool -overwrite_original -all= "$out/cutout.png" >/dev/null
done
ls -la "$out"
echo "Check: exiftool -GPS:all -Model $out/*.jpg must print no GPS line and no Model line."
