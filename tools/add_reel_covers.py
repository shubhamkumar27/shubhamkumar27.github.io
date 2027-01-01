#!/usr/bin/env python3
"""Run on the Air only, after tools/place_photos.py. This tool gets the reel covers and places them itself.

It reads the public embed page of each reel in creator/index.html (no login, no token), takes the cover picture,
makes a small clean JPEG (assets/img/reel-<code>.jpg) and puts it into the reel card.
The travel covers show him, so they are personal media: they do not come to the work Mac.

Usage: tools/add_reel_covers.py        (SWIFT_FLAGS as for tools/add_photos.sh)
"""
import html, os, pathlib, re, shlex, subprocess, tempfile, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG = ROOT / "assets/img"
AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=30).read()


page = ROOT / "creator/index.html"
text = page.read_text()
codes = sorted(set(re.findall(r'href="https://www\.instagram\.com/reel/([\w-]+)/"', text)))
IMG.mkdir(exist_ok=True)
done = 0
for code in codes:
    out = IMG / f"reel-{code}.jpg"
    found = re.search(r'class="EmbeddedMediaImage"[^>]*?src="([^"]+)"', get(f"https://www.instagram.com/reel/{code}/embed/captioned/").decode("utf-8", "replace"))
    if not found:
        print(f"no cover found for {code}; the card keeps its plain look")
        continue
    with tempfile.NamedTemporaryFile(suffix=".jpg") as raw:
        raw.write(get(html.unescape(found.group(1)))); raw.flush()
        subprocess.run(["swift", *shlex.split(os.environ.get("SWIFT_FLAGS", "")), str(ROOT / "tools/prep_photo.swift"), raw.name, str(out), "760"], check=True, capture_output=True)
    subprocess.run(["exiftool", "-overwrite_original", "-all=", str(out)], check=True, capture_output=True)
    size = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(out)], capture_output=True, text=True).stdout
    w, h = re.search(r"pixelWidth: (\d+)", size).group(1), re.search(r"pixelHeight: (\d+)", size).group(1)
    tag = f'<img class="cover-img" src="/assets/img/reel-{code}.jpg" alt="Cover of the reel" width="{w}" height="{h}" loading="lazy">'
    # Each card of this reel: the picture goes in as the first part of .cover.
    text, n = re.subn(r'(href="https://www\.instagram\.com/reel/' + re.escape(code) + r'/"[^>]*><span class="print-in"><span class="photo cover">)(?!<img)', lambda m: m.group(1) + tag, text)
    done += n
page.write_text(text)
print(f"placed: {done} reel covers from {len(codes)} reels")
