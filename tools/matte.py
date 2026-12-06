#!/usr/bin/env python3
"""
Asset pipeline: turn the model's "fake transparency" dish renders (painted
grey/white checkerboard or flat grey backdrop) into real cut-outs.

Method
------
The backdrop is fully known: two flat greys laid out in a fixed square grid.
For every pixel we therefore know its *expected* background colour B, so

    f = a * F + (1 - a) * B

    * |f - B| tiny                    -> background      (a = 0)
    * f ~= k * B with k in [0.35, 1)  -> cast shadow     (a = 1 - k, F = dark)
    * anything else                   -> object          (a = 1)

The binary matte is then cleaned (largest connected object, hole fill, 1px
feather), cropped to the object and written as a master PNG plus the two web
sizes the site uses.

Run: python3 tools/matte.py [--debug]
"""

from __future__ import annotations

import glob
import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

SRC_DIR = "assets/img/dishes"
OUT_DIR = "assets/img/dishes"
RAW_DIR = "assets/img/_raw"
DEBUG = "--debug" in sys.argv


# --------------------------------------------------------------------------
# backdrop model
# --------------------------------------------------------------------------
def _border(arr: np.ndarray, b: int = 6) -> np.ndarray:
    return np.concatenate(
        [
            arr[:b].reshape(-1, 3),
            arr[-b:].reshape(-1, 3),
            arr[:, :b].reshape(-1, 3),
            arr[:, -b:].reshape(-1, 3),
        ]
    )


def detect_period(arr: np.ndarray) -> int | None:
    h, w, _ = arr.shape
    row = arr[2, : w // 2].mean(axis=1)
    runs, run = [], 1
    for x in range(1, len(row)):
        if abs(row[x] - row[x - 1]) > 4:
            runs.append(run)
            run = 1
        else:
            run += 1
    col = arr[: h // 2, 2].mean(axis=1)
    runc, run = [], 1
    for y in range(1, len(col)):
        if abs(col[y] - col[y - 1]) > 4:
            runc.append(run)
            run = 1
        else:
            run += 1
    if len(runs) < 4 or len(runc) < 4:
        return None
    p = int(round(np.median(runs + runc)))
    return p if 8 <= p <= 160 else None


def backdrop(arr: np.ndarray):
    """Return (expected background image float32, kind)."""
    h, w, _ = arr.shape
    period = detect_period(arr)
    border = _border(arr)
    means = border.mean(axis=1)

    if period and (means.max() - means.min()) > 16:
        yy, xx = np.mgrid[0:h, 0:w]
        best = None
        for phase in (0, period // 2):
            tile = (((xx + phase) // period) + ((yy + phase) // period)) % 2 == 1
            for swap in (False, True):
                m = tile ^ swap
                v0 = np.median(arr[m], axis=0)
                v1 = np.median(arr[~m], axis=0)
                spread = float(np.linalg.norm(v0 - v1))
                if best is None or spread > best[0]:
                    best = (spread, m, v0.astype(np.float32), v1.astype(np.float32))
        _, mask, c0, c1 = best
        B = np.where(mask[..., None], c0, c1).astype(np.float32)
        return B, "checker"

    # flat backdrop: use the median border colour
    flat = np.median(border, axis=0).astype(np.float32)
    B = np.broadcast_to(flat, arr.shape).astype(np.float32).copy()
    return B, "flat"


def build_matte(arr: np.ndarray, B: np.ndarray):
    f = arr.astype(np.float32)
    diff = np.linalg.norm(f - B, axis=-1)

    border_diff = _border(np.dstack([diff, diff, diff]))[:, 0]
    sigma = max(4.0, float(np.percentile(border_diff, 95)) + 2.0)

    bg = diff <= sigma

    # shadow: f is a uniformly scaled version of B (alpha black over backdrop)
    k = np.where(B > 30, f / np.maximum(B, 1e-3), 1.0)
    k_spread = k.max(axis=-1) - k.min(axis=-1)
    k_mean = k.mean(axis=-1)
    shadow = (~bg) & (k_spread < 0.09) & (k_mean > 0.30) & (k_mean < 0.985)

    alpha = np.ones(diff.shape, np.float32)
    alpha[bg] = 0.0
    alpha[shadow] = np.clip(1.0 - k_mean[shadow], 0.03, 0.55)

    # shadow colour: a neutral dark tone so it composites as a real shadow
    fg = f.copy()
    if shadow.any():
        fg[shadow] = 26.0
    return alpha, fg, bg, shadow


# --------------------------------------------------------------------------
# clean-up
# --------------------------------------------------------------------------
def largest_component(mask: np.ndarray) -> np.ndarray:
    h, w = mask.shape
    seen = np.zeros((h, w), bool)
    best, best_size = None, 0
    ys0, xs0 = np.nonzero(mask)
    for sy, sx in zip(ys0, xs0):
        if seen[sy, sx]:
            continue
        q = deque([(sy, sx)])
        seen[sy, sx] = True
        comp = []
        while q:
            y, x = q.popleft()
            comp.append((y, x))
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
        if len(comp) > best_size:
            best_size, best = len(comp), comp
    out = np.zeros((h, w), bool)
    if best:
        ys = np.fromiter((p[0] for p in best), np.int32, len(best))
        xs = np.fromiter((p[1] for p in best), np.int32, len(best))
        out[ys, xs] = True
    return out


def fill_holes(mask: np.ndarray) -> np.ndarray:
    h, w = mask.shape
    bg = ~mask
    outside = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bg[y, x]:
                outside[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bg[y, x] and not outside[y, x]:
                outside[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and bg[ny, nx] and not outside[ny, nx]:
                outside[ny, nx] = True
                q.append((ny, nx))
    return mask | (bg & ~outside)


def clean(alpha: np.ndarray) -> np.ndarray:
    solid = alpha > 0.6
    solid = largest_component(solid)
    solid = fill_holes(solid)

    a8 = Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8), "L")
    a8 = a8.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))

    m = np.asarray(a8, np.float32) / 255.0
    # the object body is opaque; outside it only shadows may survive
    m = np.where(solid, 1.0, m)
    m = np.where(m < 0.10, 0.0, m)
    # shadows only make sense just outside the body: fade far-away leftovers
    return m


# --------------------------------------------------------------------------
# one dish
# --------------------------------------------------------------------------
def cutout(path: str, out_name: str, pad: int = 6) -> tuple[int, int]:
    arr = np.asarray(Image.open(path).convert("RGB"))
    B, kind = backdrop(arr)
    alpha, fg, bg, shadow = build_matte(arr, B)
    alpha = clean(alpha)

    rgba = np.dstack([np.clip(fg, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8)
    img = Image.fromarray(rgba, "RGBA")

    bbox = Image.fromarray((alpha * 255).astype(np.uint8)).getbbox()
    if bbox:
        img = img.crop(
            (
                max(0, bbox[0] - pad),
                max(0, bbox[1] - pad),
                min(img.width, bbox[2] + pad),
                min(img.height, bbox[3] + pad),
            )
        )

    side = max(img.size)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - img.width) // 2, (side - img.height) // 2), img)

    os.makedirs(RAW_DIR, exist_ok=True)
    canvas.save(os.path.join(RAW_DIR, f"{out_name}-master.png"))
    canvas.save(os.path.join(OUT_DIR, f"{out_name}.webp"), "WEBP", quality=86, method=6)
    canvas.resize((260, 260), Image.LANCZOS).save(
        os.path.join(OUT_DIR, f"{out_name}-sm.webp"), "WEBP", quality=82, method=6
    )

    if DEBUG:
        print(
            f"  {out_name:22s} backdrop={kind:7s} object={solid_ratio(alpha):.2f} "
            f"shadow={shadow.mean():.3f} size={canvas.size}"
        )
    return canvas.size


def solid_ratio(a: np.ndarray) -> float:
    return float((a > 0.6).mean())


def main() -> int:
    files = sorted(glob.glob(os.path.join(SRC_DIR, "dish-*.png")))
    if not files:
        print("no dish sources found")
        return 1
    for path in files:
        name = os.path.splitext(os.path.basename(path))[0]
        cutout(path, name)
        print(f"built {name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
