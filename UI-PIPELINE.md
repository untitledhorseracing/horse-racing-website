# Clay UI pipeline

How the clay buttons, dropdowns and panels are built, and how to add or change them.
Everything is grey art + CSS: **shape = 9-slice PNG, grain = tiled texture, colour = CSS filter.**

## 1. Install (4 steps)

```
site/
  download.html            <- replace (adds clay-fit.js, changelog close behaviour)
  assets/
    styles.css             <- replace (your CSS with the clay section rewritten; nothing else touched)
    clay-fit.js            <- new, optional
    ui/*.png               <- new, all 9-slice/floor assets
  tools/build_clay.py      <- new, regenerates assets from art
  art/                     <- keep source art here: uiAtlas.png, window_Menus.png, ...
```

1. Copy `assets/ui/` into your site's `assets/`.
2. Replace `assets/styles.css` and `download.html` (or diff them; only the block from
   `/* CLAY UI */` to the `@media (max-width: 420px)` rule after it changed).
3. Copy `assets/clay-fit.js` (optional, see 6).
4. Bump the `?v=` on the CSS/JS links so browsers reload. Delete old `windowHSmallVMed.png`,
   `ui/ui-1.png`, `uiAtlas.png` references if still in `assets/`; nothing uses them now.

## 2. How a clay piece is built

```
<button class="download-format-toggle">   <- content (text) stays crisp, never tinted
   ::before   frame  = border-image 9-slice of ui/<piece>.png, tinted + drop-shadow
   ::after    floor  = tiled ui/panel-floor.png, tinted   (panels only)
```

Per-piece settings are three CSS variables (section `COMPONENTS`):

| variable | meaning | how to pick |
|---|---|---|
| `--clay-img` | PNG used for the frame | `url("ui/name.png")` |
| `--clay-slice` | corner/edge size **in PNG pixels** (top right bottom left). Add `fill` to paint the middle | about the corner radius of the art; the build tool prints a value |
| `--clay-bw` | how thick the border is **drawn on screen** | ~0.55 x slice for buttons, ~0.87 x slice for panels. Bigger = chunkier rim |

Tint variables (set on the picker/wrapper, inherited): `--hue`, `--sat`, `--bright`.
The art is grey, so `sepia` makes it one hue, `hue-rotate` picks the colour, `saturate` sets strength,
`brightness` sets lightness. Current theme: `225deg / 1.2 / .30` (matches `#171421`).
Quick palettes: green `70deg 1.6 .95`, blue `150deg 1.4 1`. States only change `--bright`.

## 3. Rebuilding assets from art

Needs `pip install pillow numpy scipy`. Run from the site root.

```bash
# every element in the atlas (splits automatically, removes baked shadows, scales 0.5)
python tools/build_clay.py atlas art/uiAtlas.png

# one raised slab/button from its own PNG
python tools/build_clay.py single art/windowHSmallVMed.png panel-med

# a window with raised rim + recessed floor -> 9-slice frame (no seams, no flat centre)
python tools/build_clay.py frame art/window_Menus.png panel-menu

# seamless grain tile for that window's floor (pick a clean patch: x0,y0,x1,y1 in the source)
python tools/build_clay.py floor art/window_Menus.png panel-floor --patch 150,150,370,320 --scale .5
```

Each command prints the values to paste into `--clay-slice` / `--clay-bw`.
Options: `--scale` (output size; lower = smaller file, softer), `--out` (default `assets/ui`),
`frame --slice l,t,r,b` (override automatic rim sizes, in source pixels),
`floor --boost` (grain contrast, default 1.6; raise for more visible texture).
Atlas elements are matched to names by a point inside each (`DEFAULT_NAMES` in the script, or
`--names file.json`). New art that isn't listed is still exported as `ui-1`, `ui-2`, ...
Icons (`checkmark`) are exported unsliced; use them as plain `background-image`.

What the tool does for you: strips the baked-in drop shadow (the CSS `drop-shadow` replaces it),
trims transparent margins, and for `frame` cross-fades each edge between its two corners so the
lighting gradient in the photo doesn't create seams.

## 4. Adding a new UI element (recipe)

Example: a leaderboard row using the inset `well-h` art, tinted like the rest.

1. **Art.** Put it in the atlas or a new PNG in `art/`, then run the matching command (section 3).
   Note the printed slice, e.g. `well-h  --clay-slice:14 fill; --clay-bw:~8px`.
2. **HTML.** `<div class="lb-row"><span>name</span><b>123</b></div>`
3. **CSS.** Add the selector to the shared frame list, then add a variables block:

```css
/* SHARED 1: add  ,.lb-row::before  to the selector list */

.lb-row { --clay-img: url("ui/well-h.png"); --clay-slice: 14 fill; --clay-bw: 8px;
          position: relative; isolation: isolate; padding: 10px 16px; color: #fff; }
```
   Panels use `panel-window.png` for the raised outer frame, `panel-floor.png` for the tiled recessed texture, and the `well-box.png` 9-slice for the black inner indent.
   If the piece sits outside a picker, give it tint values: `--hue:225deg; --sat:1.2; --bright:.30;`.
4. **Hover/active** (optional): `.lb-row:hover::before { --bright: .34; }`
5. **Responsive**: override `--clay-bw` and padding in the media query. Keep padding >= `--clay-bw` + 4px
   so text never touches the rim.
6. **Optional auto-fit**: add the selector to `SEL` in `clay-fit.js`, or put `data-clay` on the element.

## 5. Tuning cheatsheet

| symptom | fix |
|---|---|
| corners look pinched or smeared | `--clay-slice` too small vs the art's corner radius: raise it. Or `--clay-bw` too big for the element height: lower it (or use clay-fit.js) |
| rim too thin or too chunky | change `--clay-bw` only (slice stays) |
| stretched/blurry grain in a panel | use the tiled floor (`::after`) instead of `fill`; grain too faint: rebuild `floor` with higher `--boost`, or add `contrast(1.3)` to the `::after` filter |
| gap between floor and frame | lower `inset: 20px` on `::after`; floor poking out at corners: raise it |
| everything too light/dark | `--bright` (global) or per piece on the component |
| wrong colour | `--hue` / `--sat`. Grey art tints predictably; already-coloured art will not (convert to grey first) |
| visible repeat in floor | rebuild with a bigger `--patch` or smaller `--scale`; the tile is mirrored-free and seamless but finite |
| panel frame scrolls with content | never put `overflow:auto` on the element that owns the `::before`; scroll an inner element (the changelog scrolls its `<ul>`) |
| frame missing entirely | custom property URLs resolve against the stylesheet that declares them; keep `--clay-img` in `styles.css` next to `ui/` |
| old look after deploy | bump the `?v=` query on the CSS/JS links |

## 6. Optional: clay-fit.js

Caps `--clay-bw` at half the element's width/height so a short element can't have borders that overlap
(the usual cause of crushed 9-slices). It stores the CSS value as the design size, observes resizes and
newly added nodes, and ignores hidden elements until shown. If you change `--clay-bw` per breakpoint
in CSS, set `data-clay-bw` yourself or remove the script; it is a safeguard, not required.

## 7. Notes

- Tested: asset generation (identical output on rerun) and JS syntax. CSS was merged mechanically
  (brace-balanced) and not rendered in a browser here; check hover, open/closed and the 420px layout.
- `filter` on pseudo-elements is cheap for a few pieces; avoid applying it to dozens of rows in a long
  scrolling list (use a pre-tinted PNG for those instead).
- `::-webkit-scrollbar` styling is Chrome/Safari/Edge only; Firefox gets `scrollbar-color`.
- The download dropdown's open/close logic lives in `site.js` (not changed); the changelog uses a
  native `<details>` plus the small script at the bottom of `download.html`.
- Pointers: both chevrons are a static down arrow. To flip on open, rotate `.download-*-chevron`
  with `transform` (the square button rotates with it) or swap the glyph in the HTML.

## 8. File inventory

| file | role |
|---|---|
| `assets/ui/btn-long.png` | toggle buttons (slice 32, bw 17) |
| `assets/ui/btn-med.png` | option rows (slice 23, bw 13) |
| `assets/ui/btn-square.png` | chevron button (plain background) |
| `assets/ui/panel-window.png` | custom window-Menus raised rim (slice 35 38 35 38, bw 38, no fill) |
| `assets/ui/well-box.png` | black inset rim (9-slice, layered over the panel floor) |
| `assets/ui/panel-floor.png` | tiled texture for the window-Menus recessed floor |
| `assets/ui/bar-v.png`, `pip.png` | scrollbar track / thumb |
| `assets/ui/btn-wide, fade, frame, checkmark, well-*.png` | spare atlas pieces for future UI |
| `assets/ui/ui-manifest.json` | sizes and slice values of every exported piece |
