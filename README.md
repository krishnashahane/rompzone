# rompzone

Free browser games, live at https://rompzone.vercel.app. Every game, picture and sound is original to this project.

The site is static, with nothing to install. The 3D games use three.js (MIT licence, see `public/play/three-LICENSE.txt`), which is included and served from the site itself. You need Node 22 or newer.

- `npm run build` writes the site to `dist/`
- `npm test` builds it, then checks the puzzles, links and pages

## Adding a game

1. Add `public/play/<slug>.js`. It exports a function that takes the shared tools from `kit.js` and returns `start`, `draw` and, when needed, `update`, `down`, `move`, `up` and `key`.
2. Add its text and medal scores to `src/games.mjs`, and a 520x390 picture of real play as `public/covers/<slug>.webp`.

The tools include `art` (scenery and characters, `art.js`) and `fx` (sparks and shake). Plain shapes are shaded by `lit.js`. The Fredoka font is under the SIL Open Font License, see `public/fonts/OFL.txt`.
3. Add a 1200 by 630 preview picture as `public/og/<slug>.jpg`. Without one, links show the home page picture.

## 3D games

A game with `deep: true` in `src/games.mjs` also has `public/play/3d/<slug>.js`. That file only draws: it reads `state()` from the rules in `public/play/<slug>.js` and moves models made with `world.js`. The rules file also needs `hud`, for text on top of the picture, and its normal `draw`, which is used on devices that cannot run 3D.

## Adding ads later

There is no ad code yet. Ads need a real AdSense publisher ID, an `ads.txt` file, a wider Content-Security-Policy in `vercel.json`, an updated privacy page and a consent message where the law requires one. Keep ads well away from the game and its buttons, so nobody clicks one by accident.
