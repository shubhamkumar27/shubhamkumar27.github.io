#!/bin/bash
# Run on the Air only. No personal photo comes to the work Mac.
# Usage: tools/add_photos.sh <folder>
# The folder holds: portrait.*, travel-1.* ... travel-N.* and cutout.png (him, with a clear background); optional portrait-cut.png for the pop-out frame of the home page
set -euo pipefail
# If swift fails with "redefinition of module 'SwiftBridging'" (old Command Line Tools), give SWIFT_FLAGS with a VFS overlay
# that hides /Library/Developer/CommandLineTools/usr/include/swift/module.modulemap.
command -v exiftool >/dev/null || { echo "exiftool is missing. Stop: a photo with GPS data must not go public."; exit 1; }
src="$1"; root="$(cd "$(dirname "$0")/.." && pwd)"; out="$root/assets/img"; mkdir -p "$out"
shopt -s nullglob
for f in "$src"/portrait.* "$src"/travel-*.*; do
  name="$(basename "${f%.*}")"
  size=900; case "$name" in travel-*) size=720;; esac   # the places on the pages are small
  swift ${SWIFT_FLAGS:-} "$root/tools/prep_photo.swift" "$f" "$out/$name.jpg" "$size"   # upright, small, new file
  exiftool -overwrite_original -all= "$out/$name.jpg" >/dev/null   # removes GPS and device data
done
# The cutout keeps its clear background, so it stays a PNG.
for f in "$src"/cutout.png "$src"/portrait-cut.png; do
  sips -Z 900 "$f" --out "$out/$(basename "$f")" >/dev/null
  exiftool -overwrite_original -all= "$out/$(basename "$f")" >/dev/null
done
ls -la "$out"
echo "Check: exiftool -GPS:all -Model $out/*.jpg must print no GPS line and no Model line."
