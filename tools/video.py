#!/usr/bin/env python3
"""
Photo pipeline + kitchen video loops.

1. Every photograph is resized for where it appears and written as WebP
   (.jpg originals stay on disk as the source and for social previews).
2. The three "kitchen clips" are derived from the same photography: a slow
   camera move with a little firelight flicker or steam drift, so the video
   frames carry on seamlessly where the poster image left off. Each clip is
   written twice — full size, and a 540p version for phones.

Run: python3 tools/video.py
"""

from __future__ import annotations

import glob
import os
import subprocess
import sys

from PIL import Image, ImageEnhance

import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PHOTOS = os.path.join(ROOT, "assets/img/photos")
VIDEO = os.path.join(ROOT, "assets/video")
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def webp_photos() -> None:
    for path in sorted(glob.glob(os.path.join(PHOTOS, "*.jpg"))):
        name = os.path.splitext(os.path.basename(path))[0]
        im = Image.open(path).convert("RGB")
        # nothing on the page needs more than 1400px on the long edge
        long_edge = max(im.size)
        if long_edge > 1400:
            scale = 1400 / long_edge
            im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        out = os.path.join(PHOTOS, f"{name}.webp")
        im.save(out, "WEBP", quality=82, method=6)
        print(f"  {name}.webp  {im.size[0]}x{im.size[1]}  {os.path.getsize(out) // 1024} KB")


def make_clip(src: str, out: str, size: str, seconds: float, zoom: float, flicker: float) -> None:
    """
    A slow push-in on one still, then a gentle warm pulse (`flicker` = fire,
    or a barely-there drift for steam). eq() has no frame counter, so the
    pulse is baked into a tiny looping brightness clip that is blended over
    the zoom, which keeps the filterchain portable across ffmpeg builds.
    """
    w, h = size.split("x")
    frames = int(seconds * 30)
    graph = (
        f"[0:v]scale={int(w) * 2}:-2,"
        f"zoompan=z='min(1+{zoom}*on/{frames},{1 + zoom:.3f})':"
        f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={w}x{h}:fps=30,"
        f"format=yuv420p[base];"
        # a 2 second triangle-shaped brightness wave, faded into the clip
        f"color=c=black:s={w}x{h}:r=30:d=2,"
        f"geq=lum='128+{round(flicker * 128)}*sin(2*PI*T/2)':cb=128:cr=128,"
        f"format=yuv420p[pulse];"
        f"[base][pulse]blend=all_mode=overlay:all_opacity=0.55,"
        f"eq=saturation=1.05,format=yuv420p[v]"
    )
    cmd = [
        FFMPEG, "-y", "-loglevel", "error",
        "-loop", "1", "-i", os.path.join(PHOTOS, src),
        "-filter_complex", graph,
        "-map", "[v]",
        "-t", str(seconds),
        "-r", "30",
        "-c:v", "libx264",
        "-profile:v", "main",
        "-crf", "27",
        "-preset", "slow",
        "-movflags", "+faststart",
        "-an",
        os.path.join(VIDEO, out),
    ]
    subprocess.run(cmd, check=True)
    print(f"  {out}  {os.path.getsize(os.path.join(VIDEO, out)) // 1024} KB")


def posters() -> None:
    """Make sure every video has a poster that is the first frame of the clip."""
    pairs = [
        ("wok-fire", "wok-poster"),
        ("wok-fire", "fire-poster"),
        ("dim-sum-service", "steam-poster"),
    ]
    for src, name in pairs:
        im = Image.open(os.path.join(PHOTOS, f"{src}.jpg")).convert("RGB")
        im = ImageEnhance.Brightness(im).enhance(1.02)
        out = os.path.join(PHOTOS, f"{name}.webp")
        im.save(out, "WEBP", quality=80, method=6)
        print(f"  {name}.webp poster")


def main() -> int:
    os.makedirs(VIDEO, exist_ok=True)
    print("photos -> webp")
    webp_photos()
    print("posters")
    posters()
    print("clips")
    # full size: 1280 wide for the kitchen hero, 720p for fire/steam
    make_clip("wok-fire.jpg", "wok.mp4", "1280x720", 8.0, 0.14, 0.012)
    make_clip("wok-fire.jpg", "fire.mp4", "1280x720", 8.0, 0.10, 0.016)
    make_clip("dim-sum-service.jpg", "steam.mp4", "1280x720", 8.0, 0.09, 0.004)
    # phones: 540p, smaller still
    make_clip("wok-fire.jpg", "wok-540.mp4", "960x540", 8.0, 0.14, 0.012)
    make_clip("wok-fire.jpg", "fire-540.mp4", "960x540", 8.0, 0.10, 0.016)
    make_clip("dim-sum-service.jpg", "steam-540.mp4", "960x540", 8.0, 0.09, 0.004)
    return 0


if __name__ == "__main__":
    sys.exit(main())
