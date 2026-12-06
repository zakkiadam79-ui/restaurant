# Imagery

The repository that specifies this site ships screenshots but no assets — its
notes say the source is private. Everything here was generated for this build
to follow the image prompts in the repo's `PROMPTS.md`, so it is sample
material, not a licence for commercial use.

## Dish flat-lays — `img/dishes/`

Made with the repo's own 10-image rules: camera exactly 90° from above, warm
daylight from the top-left, one set of matte speckled stoneware, dishes filling
about 90% of a 1024×1024 square.

`dish-xlb, -wontons, -kungpao, -greens, -duck, -dandan, -friedrice, -mango,
-springrolls, -hargow, -char-siu, -saltpepper`

Each ships three files:

| file | use |
|---|---|
| `dish-*.png` | the original render (kept as the source) |
| `dish-*.webp` | the cut-out master, long edge ~900px |
| `dish-*-sm.webp` | first-paint size, 260px |

The image model cannot emit a real alpha channel — it paints a grey/white
checkerboard instead. `tools/matte.py` detects the checker period and its two
greys, solves the matte pixel by pixel, keeps the shadow, fills the holes and
crops to the object. Run it again after adding a dish:

```bash
python3 tools/matte.py --debug
```

`img/_raw/` holds the 1024px masters it writes; it is git-ignored and can be
deleted at any time.

## Venue and bar photography — `img/photos/`

`bar-counter, dining-room, terrace-sunset` (landscape),
`dim-sum-service, roast-duck, hand-pulled-noodles, oolong-tea, sichuan-pantry,
dumpling-bar` (portrait), plus `wok-fire`.

Graded warm crimson/amber so they sit together with the food. Each has a `.jpg`
source and a `.webp` the page actually requests.

`cocktail-*.webp` are the eight bar portraits used by the cocktail reel; see
"Still to add" below for the ones not yet generated.

## Video — `video/`

Three eight-second loops, derived from the photography with
`tools/video.py` (slow push-in plus a baked-in firelight pulse), each with a
matching poster from the same frame:

| clip | full | phone (540p) |
|---|---|---|
| `wok` | 626 KB | 444 KB |
| `fire` | 608 KB | 429 KB |
| `steam` | 462 KB | 315 KB |

The page only downloads a clip when it is within 600px of the viewport, uses
the 540p file on phones or when the browser reports data-saver, and pauses
playback off-screen. Dropping real footage into `assets/video/` under the same
names needs no code change.

## Still to add

The prompt set has nine cocktail portraits plus three dishes, and the
generation budget ran out before these were produced. Until they exist the
cards fall back to a tinted panel with the item's name (`installImageFallback`
in `js/util.js`), so nothing renders as a broken image. The files to add are:

```
assets/img/photos/cocktail-neon-sour.webp
assets/img/photos/cocktail-jasmine-negroni.webp
assets/img/photos/cocktail-oolong-fashioned.webp
assets/img/photos/cocktail-yuzu-sunset.webp
assets/img/photos/cocktail-lychee-spritz.webp
assets/img/photos/cocktail-red-room.webp
assets/img/photos/cocktail-sichuan-rita.webp
assets/img/photos/cocktail-garden-tea.webp
assets/img/dishes/dish-hargow.webp        (+ -sm)
assets/img/dishes/dish-char-siu.webp      (+ -sm)
assets/img/dishes/dish-saltpepper.webp    (+ -sm)
```

`python3 tools/audit.py` lists exactly which of these are still outstanding.
