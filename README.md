# rompzone

Free browser games, live at https://rompzone.vercel.app. Every game, picture and sound is original to this project.

The site is static, with nothing to install. The 3D games use three.js (MIT licence, see `public/play/three-LICENSE.txt`), which is included and served from the site itself. You need Node 22 or newer.

- `npm run build` writes the site to `dist/`
- `npm test` builds it, then checks the puzzles, links and pages

The address used for canonical links, the sitemap and share pictures is `SITE` in `build.mjs`. It is set to `https://rompzone.com`, so that domain must point here before this version goes live.

## Adding a game

1. Add `public/play/<slug>.js`. It exports a function that takes the shared tools from `kit.js` and returns `start`, `draw` and, when needed, `update`, `down`, `move`, `up` and `key`.
2. Add its text and medal scores to `src/games.mjs`, and a 520x390 picture of real play as `public/covers/<slug>.webp`.

The tools include `art` (scenery and characters, `art.js`) and `fx` (sparks and shake). Plain shapes are shaded by `lit.js`. The Fredoka and Figtree fonts are under the SIL Open Font License, see `public/fonts/`.
3. Optional: `fresh: true` puts it in the New row, `daily: true` in the Daily row, and `levels: true` adds Easy, Normal and Hard, which the game reads as `level` 0, 1 or 2.
4. Optional: add `public/peek/<slug>.webp`, eight 320 by 240 frames side by side, to show play when a mouse rests on the card.
5. Add a 1200 by 630 preview picture as `public/og/<slug>.jpg`. Without one, links show the home page picture.

## Saved data and offline play

`me.js` keeps scores, medals, favorites and the daily streak in local storage. `quests.js` picks three goals a day from the UTC date and keeps which ones are done. Nothing leaves the device. `src/sw.js` is the service worker: it keeps pages and games that were opened, so they work offline.

## The island

The home page shows `isle-wide.webp` or `isle-tall.webp` first. The live island in `island.js` starts when the visitor moves, taps, scrolls or types, so the first load stays light. `spots.js` says which games stand on it. It grows with medals, and gets a lantern for each day with all three quests done.

A link that ends in `?beat=120` shows that score as a target in the game. Only digits are accepted.

## 3D games

A game with `deep: true` in `src/games.mjs` also has `public/play/3d/<slug>.js`. That file only draws: it reads `state()` from the rules in `public/play/<slug>.js` and moves models made with `world.js`. The rules file also needs `hud`, for text on top of the picture, and its normal `draw`, which is used on devices that cannot run 3D.

## Adding ads later

There is no ad code yet. Ads need a real AdSense publisher ID, an `ads.txt` file, a wider Content-Security-Policy in `vercel.json`, an updated privacy page and a consent message where the law requires one. Keep ads well away from the game and its buttons, so nobody clicks one by accident.
