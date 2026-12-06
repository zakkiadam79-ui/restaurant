# The Wok — Chinese kitchen by the sea

The one-page restaurant site described in this repository's case study
(`restaurant-premium-main/`), built out as a working website.

Plain **HTML, CSS and vanilla JavaScript**, no framework and no build step.
Every dish, price, cocktail, night, offer, opening hour and seat zone lives in
one file, `js/data/content.js`, so the menu can change without touching layout.

```
index.html                  the page (nav, nine sections, footer)
css/base.css                design tokens, reset, typography
css/components.css          buttons, nav, chips, fields, 3D venue, toast
css/sections.css            one block per section
css/responsive.css          tablet + phone layouts
css/app.css                 the four files above concatenated (what the page loads)
js/data/content.js          ALL content: dishes, book, cocktails, nights, hours
js/main.js                  boots one module per section
js/hero.js                  rotating table
js/board.js                 set your own table + live ticket
js/content-sections.js      kitchen combos, dining strips, cocktail reel, offers, nights
js/book.js                  the menu book (scroll-driven page turns)
js/firesteam.js             fire/steam wipe + lazy video
js/booking.js               reservation form, live ticket, .ics
js/venue.js                 "book in 3D" seat picker
js/store.js                 order + booking state (persisted)
js/site.js                  nav, ticker, hours, FAQ, polishes
js/util.js                  money, India-time hours, booking slots, helpers
assets/fonts/               self-hosted Archivo, Anton, Caveat, Inter Tight, Noto Serif SC subset
assets/img/dishes/          dish cut-outs (full + first-paint size, WebP)
assets/img/photos/          venue, kitchen and bar photography
assets/video/               short loops for the kitchen and fire/steam section
tools/                      asset pipeline + stylesheet build
```

## Run it

```bash
python3 -m http.server 8000     # any static server; modules need http://
```

Open <http://localhost:8000>. There is no build step; if you edit a
`css/*.css` part, run `python3 tools/css-build.py` to refresh `css/app.css`.

No environment variables, no database, no API keys. Bookings are validated and
stored in `localStorage` (`wok.bookings.v1`) and a pre-order in `wok.order.v1`;
the confirmation step is a phone call, which is how the brief describes it.

## What the repository asked for

The repo is a case study, not source: `README.md` (screenshots of nine
sections), `PROMPTS.md` (the brief plus every section prompt), `HOW-WE-MADE.md`
(the process and performance work) and `PSEUDOCODE.md` (the logic of each
interaction), plus nine reference screenshots. The brief:

> *"One-page website for The Wok – Chinese kitchen by the sea, a premium Chinese
> restaurant with a cocktail bar on the beach. Colours: deep crimson, sun
> yellow, cream, white. Fonts: a wide heavy sans for headings (Archivo
> Expanded), a condensed poster font for dish and cocktail names (Anton). Plain
> HTML, CSS and JS only, no framework. Everything has to look very realistic
> and premium, load fast, and work perfectly on phones. Keep all content
> (dishes, prices, nights, hours) in one data file."*

Sections, in the order the brief builds them: hero rotating table → set your own
table → kitchen + combos → dining strips → cocktail reel → offers → menu book →
fire & steam → every night has a mood → booking.

## What is built

| Section | Interaction |
|---|---|
| Hero | 8 signature dishes on a round table; arrows, drag-to-spin with snap, keyboard, painted plate ring, ingredient sprites on "view the dish", real open/closed pill |
| Set your own table | 5 tabs, 16 dishes, plates drop onto the next free seat, ×n badges, live ₹ total, sticky ticket, carries into the booking form |
| Kitchen | Video hero, 4 combo cards with rating, crossed-out price and saving |
| Dining | 9 strips that open on hover (laptop), tap, or scroll (phone) |
| Cocktail reel | Pinned section, vertical scroll → horizontal cards, cards tilt with speed, progress bar and 01 / 08 counter, jelly ribbon of names, typing headline |
| Offers | Auto-advancing slider with arrows, dots and swipe |
| Menu book | Closed cover opens, leaves turn one by one with scroll, chapter chips jump to a spread, one page width on phones, zero 3D depth when a page lies flat so text stays sharp |
| Fire & Steam | Two videos in one frame, self-sweeping drag handle that becomes manual once touched |
| Nights | Endless tilted card strip, pause on hover, tap to open details |
| Booking | 14 day chips with closed days disabled, real time slots per day, guests 1–20, 4 seat zones with photos, live ticket, validation, "Requested" stamp, `.ics` download |
| Book in 3D | Draggable CSS-3D plan of the four rooms; the chosen room becomes the booking's seat |
| Visit / footer | Hours with today marked, FAQ, address, phone/email/maps |

Also: responsive at 1280 / 1080 / 900 / 700 / 380 and landscape phones, skip
link, focus styles, `prefers-reduced-motion` support, `schema.org` Restaurant
data, lazy videos (smaller 540p file on phones or data-saver), self-hosted
fonts, and dish images loaded small-first then swapped for the large file after
it decodes.

## Decisions worth knowing

- **No backend.** The repo describes a static site; nothing in it asks for a
  database. Bookings are validated client-side, saved locally, and the copy
  says the restaurant confirms by phone. Swapping in a POST to a real endpoint
  is a single place in `js/booking.js`.
- **Imagery.** The repo ships screenshots of the original site but no assets
  (`HOW-WE-MADE.md` says the source is private). The dish flat-lays here were
  generated to the repo's 10 image prompts, then cut out with
  `tools/matte.py` (the model cannot emit alpha, so it paints a checkerboard;
  the script solves the matte and writes WebP). Venue photography is generated
  in the same crimson/amber grade to keep one look.
- **Video.** There is no video generation available here, so the three "kitchen
  clips" are slow camera moves over the kitchen photography, encoded as short
  loops with bright, matching posters. The lazy-load and pause-off-screen logic
  is real, and `data-src` / `data-src-sm` take any real clips unchanged.
- **"Book in 3D"** is a real draggable CSS-3D room plan, not a WebGL tour —
  the repo's own note is "motion without a 3D engine".
- **Fonts.** Anton, Archivo (variable width + weight) and Caveat come from the
  brief; Inter Tight carries body copy. The Chinese menu characters use a
  subset of Noto Serif SC containing only the ~79 characters on the site
  (16 KB) instead of a 7 MB family.
- The nav's "Book in 3D" pill and the booking card's "Book in 3D view" open the
  same picker, and a seat chosen there appears in the booking ticket.

## Tests

`tools/` holds the asset and stylesheet builds. Behaviour was exercised in a
jsdom run that boots `js/main.js` and drives the page: 8 plates, 5 tabs, 9
strips, 8 cocktails, 3 offers, 7 leaves, 12 night cards, 14 day chips with
closed days disabled, live totals, hero paging, dish panel, booking validation
and success, seat hand-off, slider. All checks pass with no console errors.

## Still open

- Real kitchen footage would replace the derived loops (drop into
  `assets/video/`, keep the poster files).
- A server endpoint for reservations if the restaurant wants requests by email
  or SMS rather than by phone.
