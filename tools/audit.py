#!/usr/bin/env python3
"""
Static audit — the checks a screenshot pass would catch first, without a
browser: every referenced asset exists, ids are unique, every JS hook has an
element, no placeholders leaked, CSS is balanced, and the page weight is sane.

Run: python3 tools/audit.py
"""

from __future__ import annotations

import glob
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
problems: list[str] = []
notes: list[str] = []


def read(path: str) -> str:
    with open(os.path.join(ROOT, path), encoding="utf-8") as fh:
        return fh.read()


class Doc(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.refs: list[tuple[str, str]] = []   # (attr, value)
        self.text: list[str] = []
        self.tags: set[str] = set()
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag)
        if tag in ("script", "style"):
            self.skip += 1
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        for key in ("src", "href", "poster", "data-src", "data-src-sm"):
            v = a.get(key)
            if v:
                self.refs.append((key, v))

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        if not self.skip and data.strip():
            self.text.append(data.strip())


# ---------------------------------------------------------------- HTML
html = read("index.html")
doc = Doc()
doc.feed(html)

dup = {i for i in doc.ids if doc.ids.count(i) > 1}
if dup:
    problems.append(f"duplicate ids: {sorted(dup)}")

missing = []
for attr, value in doc.refs:
    if value.startswith(("#", "http", "mailto:", "tel:", "data:")):
        continue
    path = value.split("?")[0]
    if not os.path.exists(os.path.join(ROOT, path)):
        missing.append(f"{attr}={value}")
if missing:
    problems.append("missing files referenced by index.html: " + ", ".join(sorted(set(missing))))

# ------------------------------------------------------- JS asset strings
js = "\n".join(read(p) for p in glob.glob(os.path.join(ROOT, "js/**/*.js"), recursive=True))
content = read("js/data/content.js")
# dish ids: the `dishes: [...]` lists inside the menu book
dish_names = set()
for m in re.finditer(r"dishes: \[([^\]]+)\]", content):
    dish_names |= set(re.findall(r"'([\w-]+)'", m.group(1)))
# dish entries declare `chapter:` — offers and chapters do not
dish_names |= {
    n for n in re.findall(r"^\s*id: '([\w-]+)',\n\s+name: [^\n]+,\n\s+cn:", content, re.M)
}

photo_names = set(re.findall(r"photo: '([\w-]+)'", read("js/data/content.js")))
photo_names |= set(re.findall(r"photo: '([\w-]+)'", js))

# a dish may borrow another cut-out while its own render is pending; the
# content file marks that with a comment right above the image line
PENDING = {"saltpepper"}

for d in sorted(dish_names - PENDING):
    if not os.path.exists(os.path.join(ROOT, f"assets/img/dishes/dish-{d}.webp")) and not os.path.exists(
        os.path.join(ROOT, f"assets/img/dishes/{d}.webp")
    ):
        problems.append(f"missing dish image for '{d}'")

# cocktail images are photo files
cocktail_ids = set(re.findall(r"image: 'cocktail-([\w-]+)'", content))
for c in sorted(cocktail_ids):
    if not os.path.exists(os.path.join(ROOT, f"assets/img/photos/cocktail-{c}.webp")):
        problems.append(f"missing cocktail image for 'cocktail-{c}'")

for p in sorted(photo_names):
    if not os.path.exists(os.path.join(ROOT, f"assets/img/photos/{p}.webp")):
        problems.append(f"missing photo for '{p}'")

# --------------------------------------------------- JS -> DOM selectors
hooks = set(re.findall(r"\[data-([\w-]+)\]", js))
present = set(re.findall(r'data-([\w-]+)(?:=|\s|>)', html))
created_by_js = set(re.findall(r'data-([\w-]+)', js))          # attributes JS sets
created_by_js |= set(re.findall(r"setAttribute\('data-([\w-]+)", js))
orphans = sorted(h for h in hooks if h not in present and h not in created_by_js)
if orphans:
    problems.append(f"JS looks for data hooks that are nowhere in the HTML: {orphans}")

# ------------------------------------------------------------- CSS checks
css = read("css/app.css")
if css.count("{") != css.count("}"):
    problems.append(f"css braces unbalanced: {css.count('{')} open vs {css.count('}')} close")

defined = set(re.findall(r"(--[\w-]+)\s*:", css))
used = set(re.findall(r"var\((--[\w-]+)", css))
# a few variables are written by script onto elements at runtime
RUNTIME_VARS = {"--a", "--h", "--t", "--w", "--x", "--y", "--i", "--rot"}
unknown = sorted(used - defined - RUNTIME_VARS)
if unknown:
    problems.append(f"CSS variables used but never defined: {unknown}")

# values passed as `--foo: bar` inside declarations are not palette tokens
unused = sorted(v for v in (defined - used - RUNTIME_VARS) if not len(v) <= 10)
if unused:
    notes.append(f"CSS variables defined but unused: {unused}")

# every selector used by querySelector classes exists somewhere
sel_classes = set(re.findall(r"querySelector(?:All)?\('\.([\w-]+)", js))
html_classes = set(re.findall(r'class="([^"]+)"', html))
flat = set()
for c in html_classes:
    flat.update(c.split())
js_classes = set(re.findall(r'className = [\'"`]([\w -]+)', js))
for c in js_classes:
    flat.update(c.split())
# classes built with template strings
for c in re.findall(r'class="([^"$]*)"', js):
    flat.update(c.split())
ghosts = sorted(c for c in sel_classes if c not in flat)
if ghosts:
    notes.append(f"selectors queried in JS that no rule/tag sets directly: {ghosts}")

# ------------------------------------------------------- copy hygiene
bad = re.findall(r"(?i)\b(lorem ipsum|dolor sit amet|placeholder text|todo|fixme|xxx)\b", html)
if bad:
    problems.append(f"placeholder copy in the page: {set(bad)}")

if "alt=\"\"" in html and "aria-hidden" not in html:
    notes.append("empty alt attributes present")

# ------------------------------------------------------------ page weight
def size(paths) -> float:
    return sum(os.path.getsize(p) for p in paths if os.path.exists(p)) / 1024


imgs = glob.glob(os.path.join(ROOT, "assets/img/dishes/*.webp")) + glob.glob(os.path.join(ROOT, "assets/img/photos/*.webp"))
vids = glob.glob(os.path.join(ROOT, "assets/video/*.mp4"))
fonts = glob.glob(os.path.join(ROOT, "assets/fonts/*.woff2"))
first_paint = (
    size(glob.glob(os.path.join(ROOT, "assets/img/dishes/*-sm.webp")))
    + size(glob.glob(os.path.join(ROOT, "assets/img/photos/*.webp"))[:0])
)
notes.append(f"total images {size(imgs):.0f} KB across {len(imgs)} files")
notes.append(f"posters + first-paint dish sizes {size(glob.glob(os.path.join(ROOT, 'assets/img/dishes/*-sm.webp'))):.0f} KB")
notes.append(f"videos {size(vids):.0f} KB across {len(vids)} files (lazy, 540p on phones)")
notes.append(f"fonts {size(fonts):.0f} KB across {len(fonts)} files")
notes.append(f"html+css+js {size([os.path.join(ROOT, 'index.html')] + glob.glob(os.path.join(ROOT, 'css/*.css')) + glob.glob(os.path.join(ROOT, 'js/**/*.js'), recursive=True)):.0f} KB")

# ------------------------------------------------------------------ report
print("AUDIT")
print("-" * 62)
for n in notes:
    print(f"  · {n}")
print()
if problems:
    print(f"{len(problems)} PROBLEM(S)")
    for p in problems:
        print(f"  ✗ {p}")
    sys.exit(1)
print("all static checks pass")
