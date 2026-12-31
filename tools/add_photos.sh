#!/bin/bash
# Run on the Air only. No personal photo comes to the work Mac.
# Usage: tools/add_photos.sh <folder>
# The folder can hold: portrait.*, travel-1.* ... travel-N.*, and country-<code>.* (one for each country card,
# code = in de be pl at fr si dk se hu cz nl gr es hr sk ch it va bg gb).
set -euo pipefail
command -v exiftool >/dev/null || { echo "exiftool is missing. Stop: a photo with GPS data must not go public."; exit 1; }
src="$1"; root="$(cd "$(dirname "$0")/.." && pwd)"; out="$root/assets/img"; mkdir -p "$out"
shopt -s nullglob
codes=""
for f in "$src"/portrait.* "$src"/travel-*.* "$src"/country-*.*; do
  name="$(basename "${f%.*}")"
  size=1600; case "$name" in country-*) size=480; codes="$codes${codes:+,}${name#country-}";; esac
  sips -s format jpeg -s formatOptions 82 -Z "$size" "$f" --out "$out/$name.jpg" >/dev/null
  exiftool -overwrite_original -all= "$out/$name.jpg" >/dev/null   # removes GPS and device data
done
# Tell the globe card which countries have a photo
sed -i '' "s/class=\"stamp\" data-photos=\"[^\"]*\"/class=\"stamp\" data-photos=\"$codes\"/" "$root/creator/index.html"
ls -la "$out"
echo "Check: exiftool -GPS:all -Model $out/*.jpg must print no GPS line and no Model line."
