#!/usr/bin/env python3
"""
Build a tiny CJK web font containing only the characters the site uses.

Noto Serif SC ships as ~100 unicode-range subsets. Rather than link them all,
this script finds which subsets contain the ~90 characters in js/data/content.js
plus the fixed labels in index.html, and merges those subsets into one woff2.

Run: python3 tools/build-cjk.py
"""

from __future__ import annotations

import glob
import json
import os
import re
import sys

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = "/tmp/cjk/fontsource-noto-serif-sc-5.3.1/package"
OUT = os.path.join(ROOT, "assets/fonts/noto-serif-sc-subset.woff2")


def wanted_chars() -> set[str]:
    chars: set[str] = set()
    for path in glob.glob(os.path.join(ROOT, "js/data/*.js")) + [os.path.join(ROOT, "index.html")]:
        with open(path, encoding="utf-8") as fh:
            text = fh.read()
        for ch in text:
            if "\u3400" <= ch <= "\u9fff" or "\uf900" <= ch <= "\ufaff":
                chars.add(ch)
    return chars


def parse_ranges(spec: str) -> list[tuple[int, int]]:
    out = []
    for part in spec.split(","):
        part = part.strip().replace("U+", "")
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-")
            out.append((int(a, 16), int(b, 16)))
        else:
            out.append((int(part, 16), int(part, 16)))
    return out


def main() -> int:
    chars = wanted_chars()
    if not chars:
        print("no CJK characters found in the content")
        return 1
    codepoints = {ord(c) for c in chars}
    print(f"{len(chars)} characters: {''.join(sorted(chars))[:60]}…")

    css = open(os.path.join(SRC, "index.css"), encoding="utf-8").read()
    blocks = re.findall(r"/\* ([\w\[\]-]+) \*/\s*@font-face \{(.*?)\}", css, re.S)
    chosen: list[str] = []
    for name, body in blocks:
        if "400-normal" not in name:
            continue
        m = re.search(r"unicode-range: ([^;]+);", body)
        src = re.search(r"url\(\./files/([^)]+\.woff2)\)", body)
        if not (m and src):
            continue
        covered = set()
        for a, b in parse_ranges(m.group(1)):
            covered.update(range(a, b + 1))
        hit = codepoints & covered
        if hit:
            chosen.append(os.path.join(SRC, "files", src.group(1)))

    chosen = sorted(set(chosen))
    # drop any file that only covers non-CJK blocks we do not need
    print(f"using {len(chosen)} unicode-range files")

    if len(chosen) == 1:
        merged = TTFont(chosen[0])
    else:
        merger = Merger()
        merged = merger.merge([TTFont(p) for p in chosen])

    merged["name"].setName("The Wok CJK", 1, 3, 1, 0x409)
    merged["name"].setName("Regular", 2, 3, 1, 0x409)

    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG"]
    sub = subset.Subsetter(options=opts)
    sub.populate(text="".join(sorted(chars)))
    sub.subset(merged)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    merged.flavor = "woff2"
    merged.save(OUT)
    print(f"wrote {OUT} ({os.path.getsize(OUT) / 1024:.1f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
