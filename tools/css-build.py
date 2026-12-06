#!/usr/bin/env python3
"""
Concatenate the working stylesheets into the single file the page loads.

The site ships one small stylesheet instead of four requests; the sources
stay split by concern so they are easy to edit.

    css/base.css        tokens, reset, typography
    css/components.css  buttons, nav, chips, fields, modal, 3D venue
    css/sections.css    one block per page section
    css/responsive.css  tablet and phone layouts

Run: python3 tools/css-build.py      (add --watch to rebuild on change)
"""

from __future__ import annotations

import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARTS = ["base", "components", "sections", "responsive"]
OUT = os.path.join(ROOT, "css/app.css")


def build() -> int:
    chunks = []
    for name in PARTS:
        with open(os.path.join(ROOT, f"css/{name}.css"), encoding="utf-8") as fh:
            chunks.append(f"/* ===================== css/{name}.css ===================== */\n{fh.read()}")
    css = "\n\n".join(chunks)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(css)
    print(f"wrote css/app.css ({len(css) / 1024:.1f} KB from {len(PARTS)} parts)")
    return 0


def watch() -> int:
    stamps = {}
    print("watching css/*.css — ctrl-c to stop")
    while True:
        changed = False
        for name in PARTS:
            path = os.path.join(ROOT, f"css/{name}.css")
            m = os.path.getmtime(path)
            if stamps.get(name) != m:
                stamps[name] = m
                changed = True
        if changed:
            build()
        time.sleep(0.6)


if __name__ == "__main__":
    if "--watch" in sys.argv:
        try:
            sys.exit(watch())
        except KeyboardInterrupt:
            sys.exit(0)
    sys.exit(build())
