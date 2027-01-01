#!/usr/bin/env python3
"""Run on the Air only, after tools/add_photos.sh. It puts the photos of assets/img into the two pages.

Usage: tools/place_photos.py <alts.json>
alts.json: {"portrait": "...", "cutout": "...", "travel-1": "...", ..., "low": ["portrait", "travel-2"],
            "where": {"travel-1": ["City, Country", "Month Year"], ...}}
(one sentence for each photo: what it shows; "low" names the photos with the subject in the lower half;
"where" gives the place and the date: a photo with an entry opens in the viewer on a click)
"""
import html, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = ROOT / "assets/img"
alts = json.loads(pathlib.Path(sys.argv[1]).read_text())


def size(path):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)], capture_output=True, text=True).stdout
    return re.search(r"pixelWidth: (\d+)", out).group(1), re.search(r"pixelHeight: (\d+)", out).group(1)


def img(name, cls, ext="jpg", lazy=True):
    w, h = size(IMG / f"{name}.{ext}")
    alt = alts[name].replace('"', "&quot;")
    if name in alts.get("low", []):
        cls += " low"  # the subject is in the lower half of the photo
    more = ""
    if name in alts.get("where", {}):
        place, date = (html.escape(v, quote=True) for v in alts["where"][name])
        more = f' data-place="{place}" data-date="{date}" tabindex="0" role="button" aria-haspopup="dialog"'
    return f'<img class="{cls}" src="/assets/img/{name}.{ext}" alt="{alt}" width="{w}" height="{h}"{more}' + (' loading="lazy">' if lazy else ">")


home = ROOT / "index.html"
text = home.read_text()
# A cutout of the portrait (portrait-cut.png) goes into the pop-out frame; without it the full photo goes there.
cut = (IMG / "portrait-cut.png").exists()
if cut:
    alts.setdefault("portrait-cut", alts["portrait"])
shot = img("portrait-cut", "portrait cut", ext="png", lazy=False) if cut else img("portrait", "portrait", lazy=False)
text, n = re.subn(r'<div class="portrait" role="img" aria-label="[^"]*"></div>', lambda m: shot, text)
assert n == 1, "portrait place not found"
home.write_text(text)

page = ROOT / "creator/index.html"
text = page.read_text()
travel = sorted(p.stem for p in IMG.glob("travel-*.jpg"))
places = re.findall(r'<div class="photo" role="img" aria-label="[^"]*"></div>', text)
assert travel and places, "no travel photo or no place"
for i, place in enumerate(places):
    text = text.replace(place, img(travel[i % len(travel)], "photo"), 1)
text, n = re.subn(r'<div class="cutout" role="img" aria-label="[^"]*">.*?</div>', '<div class="cutout">' + img("cutout", "cutout-img", ext="png") + "</div>", text, flags=re.S)
assert n == 1, "cutout place not found"
page.write_text(text)
print(f"placed: portrait, cutout, {len(places)} photo places from {len(travel)} travel photos")
