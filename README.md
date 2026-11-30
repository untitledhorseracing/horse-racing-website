# Untitled Horse Racing Game website

A responsive static website based on the supplied SVG mockups. It uses the original extracted stone textures, title banner, frame and horse artwork, plus the supplied Comic Papyrus font. The stone background is applied once across the full page rather than tiled, avoiding a visible seam between the two home mockup sections.

## Preview locally

Open `index.html` in a browser. For the best test, use a local static server (for example, VS Code Live Server) so the iframe and download paths behave like they will on GitHub Pages.

## Fonts and artwork

- `assets/comic-papyrus.ttf` is loaded locally through `@font-face` and used across the site.
- The original SVG-extracted textures and horse artwork are stored in `assets/`.

## Add the packaged game

1. Make a copy of the existing `game/index.html` placeholder.
2. Put your exported TurboWarp HTML game at `game/index.html`, replacing the placeholder.
3. If the exported HTML references extra files, preserve their relative paths inside the `game/` folder.
4. Open `assets/site-config.js` and set `GAME_READY: true`.
5. Update `GAME_VERSION` and `GAME_SIZE_LABEL` when you publish a new version.

The Play page embeds `game/index.html` in a responsive 4:3 iframe. The Download page links to that same HTML once `GAME_READY` is true.

## Add a home-page video

Paste a video provider's embed URL into `INTRO_VIDEO_EMBED_URL` in `assets/site-config.js`. Use the provider's embed URL, not the regular watch-page URL.

## Publish with GitHub Pages

Upload the contents of this folder (not the outer folder itself) to the root of your GitHub repository. In the repository settings, enable Pages from the `main` branch and `/ (root)`.

## Pages

- `index.html`: Home and Q&A
- `play.html`: Embedded game
- `credits.html`: Credits
- `download.html`: Game download


## Mockup-accurate overlays

The homepage explosion artwork and Q&A horses/beam are rebuilt as SVG compositions using the original mockup coordinates and transforms. The intro video now renders below a transparent-center border overlay, so the frame outline stays in front of the video.
