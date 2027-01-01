"""Checks for shubhamkumar27.github.io. Run: python3 -m unittest tests/test_site.py -v"""
import hashlib
import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["index.html", "creator/index.html", "404.html", "privacy/index.html"]
PROTECTED = {
    "askshubham/index.html": "0fb1df1ccbe0944ea506882eb62a7bdc49d414735bb76d89033d6e839b1a2a0c",
    "askshubham/privacy.html": "f69b817c494792195975875239195f33ee7df5413b1d22955ff7da4188fb2828",
}
FLUTTER_LEFTOVERS = ["main.dart.js", "main.dart.js.map", "manifest.json", "icons",
                     "assets/assets", "assets/fonts/MaterialIcons-Regular.ttf", "assets/packages",
                     "assets/AssetManifest.json", "assets/FontManifest.json"]
ALLOWED_HOSTS = {"topmate.io", "www.linkedin.com", "www.instagram.com", "www.youtube.com"}
TEXT_FILES = [p for p in ROOT.rglob("*")
              if p.is_file() and ".git" not in p.parts and "vendor" not in p.parts
              and p.suffix in {".html", ".css", ".js", ".json", ".md", ".txt"}]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.imgs_without_alt = [], 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for key in ("href", "src"):
            if a.get(key):
                self.refs.append(a[key])
        if tag == "img" and not a.get("alt"):
            self.imgs_without_alt += 1


def parse(page):
    p = Links()
    p.feed((ROOT / page).read_text(encoding="utf-8"))
    return p


class SiteTest(unittest.TestCase):
    def test_pages_exist(self):
        for page in PAGES:
            self.assertTrue((ROOT / page).is_file(), page)

    def test_protected_pages_are_unchanged(self):
        for path, want in PROTECTED.items():
            got = hashlib.sha256((ROOT / path).read_bytes()).hexdigest()
            self.assertEqual(got, want, path)

    def test_flutter_app_is_gone(self):
        for path in FLUTTER_LEFTOVERS:
            self.assertFalse((ROOT / path).exists(), path)

    def test_old_service_worker_removes_itself(self):
        text = (ROOT / "flutter_service_worker.js").read_text()
        self.assertIn("registration.unregister()", text)
        self.assertIn("caches.delete", text)

    def test_local_links_resolve(self):
        for page in PAGES:
            base = (ROOT / page).parent
            for ref in parse(page).refs:
                if re.match(r"^(https?:|mailto:|#)", ref):
                    continue
                target = (ROOT / ref.lstrip("/")) if ref.startswith("/") else (base / ref)
                target = Path(str(target).split("#")[0].split("?")[0])
                if target.is_dir():
                    target = target / "index.html"
                self.assertTrue(target.is_file(), f"{page}: {ref}")

    def test_external_links_go_only_to_known_hosts(self):
        for page in PAGES:
            for ref in parse(page).refs:
                m = re.match(r"^https?://([^/]+)", ref)
                if m:
                    self.assertIn(m.group(1), ALLOWED_HOSTS, f"{page}: {ref}")

    def test_no_external_scripts_or_fonts(self):
        for page in PAGES:
            html = (ROOT / page).read_text()
            self.assertIsNone(re.search(r'<(script|link)[^>]+(src|href)="https?://', html), page)

    def test_images_have_alt_text(self):
        for page in PAGES:
            self.assertEqual(parse(page).imgs_without_alt, 0, page)

    def test_no_phone_number_and_no_open_gate(self):
        for path in TEXT_FILES:
            if path.name == "test_site.py":
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            self.assertIsNone(re.search(r"\+\d[\d ]{8,}", text), f"phone number in {path}")
            self.assertNotIn("gmail.com", text, f"private mail in {path}")
            if path.suffix == ".html":
                self.assertNotIn("TODO(", text, f"open gate in {path}")

    def test_pages_have_title_description_and_viewport(self):
        for page in PAGES[:2]:
            html = (ROOT / page).read_text()
            for needle in ("<title>", 'name="description"', 'name="viewport"', 'property="og:title"'):
                self.assertIn(needle, html, f"{page}: {needle}")

    def test_stats_file_has_both_pages_and_a_date(self):
        data = json.loads((ROOT / "data/stats.json").read_text())
        self.assertRegex(data["as_of"], r"^\d{4}-\d{2}-\d{2}$")
        for key in ("askshubham", "whatsnext"):
            for field in ("handle", "followers", "reach_30d"):
                self.assertIn(field, data[key], f"{key}.{field}")

    def test_motion_obeys_reduce_motion(self):
        js = (ROOT / "assets/site.js").read_text()
        self.assertIn("prefers-reduced-motion", js)


if __name__ == "__main__":
    unittest.main()
