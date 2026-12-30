# Lacava Coffee Company website

A static site: it runs on any web host, with no build step.

- `index.html`, `styles.css`, `main.js` (export quote form)
- `film.js`: the 3D opening, where the camera follows the scroll. Built from `film-src/` with three.js 0.188.0 (MIT licence):
  `npm i three@0.188.0 esbuild && npx esbuild film-src/stage.js --bundle --minify --format=iife --outfile=film.js`
- The camera moves are the "Shot list" in `film-src/stage.js`.
- The 3D opening needs a web server. Opened straight from a folder, or with reduced motion turned on, the page shows a still image instead.
- `img/bag-*` are the bag fronts, `img/shelf-*` the rendered bags, `img/farm-*` the landscapes.

## Colour proposals

`azul/` and `verde/` are the same page in blue and green, for choosing a colour. They share the main site's files and are hidden from search engines. Delete them once a colour is chosen.

## Still to add

- Light and dark roast products in Square. Until then, their Buy buttons open the packaged coffee page.
- Prices.
- Region, altitude, variety and tasting notes.
