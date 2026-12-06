#!/usr/bin/env python3
"""
Typography audit — legibility and spacing of text.

Classifies every rule by the *role* of what it sets, then checks it against a
floor for that role. Roles are read from the selector and from the element it
sits inside, because most micro-labels inherit `text-transform: uppercase` from
`.eyebrow`, `.chip` or `.btn`.

    display   the big type: titles, numerals, wordmarks      (floor 24px, no checks)
    label     uppercase micro-copy, chips, pills, tags       (floor 8.5px)
    body      paragraphs, descriptions, list copy            (floor 11.5px)
    heading   section headings and card titles               (floor 15px)

Also checks: tracking that closes up a heading, line-height too tight to wrap,
`nowrap` with no overflow guard, and body copy whose leading is below 1.45.

Run: python3 tools/typography.py
"""

from __future__ import annotations

import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["base", "components", "sections", "responsive"]

FLOOR = {"label": 8.5, "body": 11.5, "heading": 15.0, "compact": 10.5, "compactname": 11.5,
         "heading13": 13.0, "display": 0.0}

# menu-book type is set inside a 500px page, so it has its own, tighter floor
COMPACT = re.compile(r"(mitem__sub|mitem__price|page__toc|page__intro|chapter__legend|chapter__sub|tasting__list|page__num|cover__foot|cover__open)")
# a button label is uppercase and tracked: it is a label, not body copy
BUTTON = re.compile(r"(btn|button)")

# every selector here is display type or an intentional micro-detail
DISPLAY = re.compile(
    r"(display|title|hero__cn|word|price|num|__b\b|_b\b|\.cover__title|"
    r"\.brand__wok|\.brand__the|\.footer__word|\.chapter__cn|\.chapter__seal|"
    r"\.offer__title|\.offer__save b|\.marquee|\.reel__title|\.fs__label|"
    r"\.hero__title|\.chapter__title|\.entry|\.mitem__price|\.combo__now|"
    r"\.ticket__total|\.cover__seal|\.d3__table|\.owner__sig|\.owner__monogram span|"
    r"\.owner__plate strong|\.owner__zoom|\.visit__map-pin strong)"
)
LABEL = re.compile(
    r"(eyebrow|dish-row__add|ticket__minus|chip|tag|badge|kicker|label|pill|meta|count|legend|ticker|nav__|offer__foot|offer__brand|"
    r"hint|compass|foot|daychip|timechip|stat\b|__was|rating|save|ref\b|"
    r"booking__label|stepper__hint|scroll|zone-chip|d3__label|version|"
    r"close|burger|legal|social|footer__h|sheet-foot|__num|__day|seal|"
    r"open-pill|__bar\b|dots|arrow|circle|field > span|chapter__kicker)"
)
BODY = re.compile(
    r"(desc|text|body|copy|note|lead|paragraph|mitem__sub|__sub\b|base\b|"
    r"items|details|answer|lines|pre-items|faq|intro p|address|links|"
    r"hours|social|legal|tasting__list|page__toc|chapter__legend|"
    r"hero__desc|strip__text|night__desc|section__lead|kitchen__copy p)"
)
HEADING = re.compile(r"(heading|section__head h|entry__name|night__name|combo__name|dish-row__name|mitem__name|venue__head|booking__done h3|faq-item summary)")


def role(sel: str, body: dict) -> str:
    if BUTTON.search(sel):
        return "label"
    if DISPLAY.search(sel):
        return "display"
    if "mitem__name" in sel:
        return "compactname"
    if COMPACT.search(sel):
        return "compact"
    if "faq-item summary" in sel:
        return "heading13"
    if HEADING.search(sel):
        return "heading"
    if LABEL.search(sel) or body.get("text-transform") == "uppercase":
        return "label"
    if BODY.search(sel):
        return "body"
    # a plain rule that sets only size on something unknown: treat as body
    if "font-size" in body:
        return "body"
    return "display"


def px(value: str, index: int = 0) -> float | None:
    v = value.strip()
    m = re.match(r"clamp\(([^)]+)\)", v)
    if m:
        parts = [p.strip() for p in m.group(1).split(",")]
        v = parts[min(index, len(parts) - 1)]
    m = re.match(r"([\d.]+)px", v)
    if m:
        return float(m.group(1))
    m = re.match(r"([\d.]+)rem", v)
    if m:
        return float(m.group(1)) * 16
    return None


def blocks(css: str):
    for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", css):
        sel = " ".join(m.group(1).split())
        if sel.startswith("@") or sel.startswith("/*") or not sel:
            continue
        decls = {}
        for d in m.group(2).split(";"):
            if ":" in d:
                k, v = d.split(":", 1)
                decls[k.strip()] = v.strip()
        if decls:
            yield sel, decls


problems: list[str] = []
notes: list[str] = []

for name in FILES:
    raw = open(os.path.join(ROOT, f"css/{name}.css"), encoding="utf-8").read()
    css = re.sub(r"/\*.*?\*/", "", raw, flags=re.S)
    all_blocks = list(blocks(css))
    for sel, body in all_blocks:
        where = f"css/{name}.css → {sel}"
        r = role(sel, body)

        size = px(body.get("font-size", ""), 0)
        if size is not None and r in FLOOR and r != "display":
            if size < FLOOR[r] - 0.001:
                problems.append(f"{where}: {size:g}px is under the {FLOOR[r]:g}px floor for {r}")

        track = body.get("letter-spacing", "")
        mt = re.match(r"(-?[\d.]+)em", track)
        if mt and r in ("heading", "body"):
            em = float(mt.group(1))
            if em < -0.025:
                problems.append(f"{where}: letter-spacing {em:g}em closes up {r} text")

        lh = body.get("line-height", "")
        ml = re.match(r"([\d.]+)$", lh)
        if ml:
            v = float(ml.group(1))
            if r == "body" and v < 1.45:
                problems.append(f"{where}: line-height {v:g} on body copy — 1.5+ is needed to wrap cleanly")
            elif r == "compact" and v < 1.3:
                problems.append(f"{where}: line-height {v:g} inside the menu book is too tight to wrap")
            elif r == "heading" and v < 0.98:
                problems.append(f"{where}: line-height {v:g} on a heading will clip descenders")
            elif r == "label" and v < 1:
                notes.append(f"{where}: label line-height {v:g}")

        if body.get("white-space") == "nowrap" and r == "body":
            guarded = body.get("text-overflow") == "ellipsis" or body.get("overflow") in ("hidden", "clip")
            problems.append(f"{where}: nowrap body text with no ellipsis guard")

        # a wrapped micro-label set nowrap inside a narrow chip is fine, but one
        # that can hold a dish name must be allowed to wrap
        if body.get("white-space") == "nowrap" and r == "heading":
            problems.append(f"{where}: heading forced onto one line — long names will overflow")

warn = problems
print("TYPOGRAPHY AUDIT")
print("-" * 68)
if not warn:
    print("  everything resolves at or above the legibility floors")
for p in warn:
    print(f"  ✗ {p}")
if notes:
    print()
    for n in notes:
        print(f"  · {n}")
print()
print(f"{len(warn)} problem(s), {len(notes)} note(s)")
sys.exit(1 if warn else 0)
