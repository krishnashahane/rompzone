import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { games, lists } from './src/games.mjs'
import { ads } from './src/ads.mjs'
import { pages } from './src/pages.mjs'
import { SPOTS } from './public/spots.js'

// The address used in canonical links, the sitemap and share pictures.
const SITE = 'https://rompzone.com'
const out = new URL('./dist/', import.meta.url)
const root = new URL('./', import.meta.url)

rmSync(out, { recursive: true, force: true })
cpSync(new URL('public', root), out, { recursive: true })
for (const dir of ['games']) mkdirSync(new URL(dir, out))

// One version for all assets, so a new release never mixes with old cached files.
const read = (path) => readFileSync(new URL(path, root))
const files = (dir, end) => existsSync(new URL('public/' + dir, root)) ? readdirSync(new URL('public/' + dir, root), { recursive: true }).filter((f) => f.endsWith(end)).sort().map((f) => `${dir}/${f}`) : []
const hash = createHash('sha256').update(JSON.stringify(games)).update(read('build.mjs')).update(read('src/pages.mjs')).update(read('src/sw.js'))
for (const file of ['style.css', 'app.js', 'me.js', 'early.js', 'share.js', 'ads.js', 'island.js', 'spots.js', 'quests.js', 'isle-wide.webp', 'isle-tall.webp', ...files('play', '.js'), ...files('covers', '.webp'), ...files('peek', '.webp')]) hash.update(read('public/' + file))
const v = hash.digest('hex').slice(0, 10)

// `node build.mjs --preview-ads` shows grey boxes where ads would go. Never deploy that build.
const preview = process.argv.includes('--preview-ads')
const adsOn = preview || Boolean(ads.client && ads.side && ads.below)
const ad = (place) => !adsOn ? '' : `<aside class="ad ad-${place}" aria-label="Advertisements"><p>Advertisements</p>${preview ? '<div class="ad-box"></div>' : `<ins class="adsbygoogle ad-box" data-ad-client="${ads.client}" data-ad-slot="${ads[place]}"></ins>`}</aside>`
const adScripts = adsOn && !preview ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads.client}" crossorigin="anonymous"></script>\n<script type="module" src="/ads.js?v=${v}"></script>\n` : ''

const attr = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const write = (path, text) => writeFileSync(new URL(path, out), text)

const ICONS = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  heart: '<path d="M12 20.3C5.4 15.8 3 12.400 3 8.900A4.700 4.700 0 0 1 12 6.900a4.700 4.700 0 0 1 9 2c0 3.500-2.400 6.900-9 11.400Z"/>',
  flame: '<path d="M12.500 2.500c.6 3.700 5.500 5.700 5.500 11a6 6 0 0 1-12 0c0-2.500 1.200-4 2.300-5.200.3 1.500 1 2.300 1.900 2.700C9.900 8 10.600 4.700 12.500 2.500Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5.200v13.600L19 12Z"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path class="wave" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="mute" d="m16 9.500 5 5m0-5-5 5"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  share: '<path d="M12 15V3.500M7.500 8 12 3.500 16.500 8M5 13v7h14v-7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01"/>',
}
const icon = (name) => `<svg class="i i-${name}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`

const kinds = [...new Set(games.map((g) => g.kind))]
const CATS = [['all', 'All'], ...kinds.map((k) => [k, k]), ['two', '2 player'], ['3d', '3D']]
const cats = (home) => `<nav class="cats" aria-label="Categories">${CATS.map(([id, label]) => `<a href="/#${id}" data-filter="${id}"${home && id === 'all' ? ' aria-current="true"' : ''}>${label}</a>`).join('')}</nav>`

function layout({ title, description, path, body, image = 'home', head = '', script = '', current = '', hidden = false, page = '' }) {
  const full = path === '/' ? 'rompzone: free browser games, made here' : `${title} | rompzone`
  const url = SITE + path
  return `<!DOCTYPE html>
<html lang="en" data-version="${v}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${attr(full)}</title>
<meta name="description" content="${attr(description)}">
<meta name="theme-color" content="#10163a">
<meta property="og:title" content="${attr(full)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="rompzone">
<meta property="og:image" content="${SITE}/og/${existsSync(new URL(`public/og/${image}.jpg`, root)) ? image : 'home'}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/fredoka.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v=${v}">
${path === '/' ? `<script src="/early.js?v=${v}"></script>\n` : ''}<script type="module" src="/app.js?v=${v}"></script>
${script}${head}
</head>
<body${page ? ` class="${page}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="bar"><a class="logo" href="/">rompzone</a>
<button type="button" class="find" data-search aria-label="Search games" hidden>${icon('search')}<span>Search games</span><kbd>/</kbd></button>
<nav class="links" aria-label="Main"><a class="wide" href="/games/daily-paths"${current === 'daily-paths' ? ' aria-current="page"' : ''}>Daily</a><a class="pill streak" href="/me"${current === 'me' ? ' aria-current="page"' : ''}>${icon('flame')}<span data-streak>0</span><span class="sr">day streak</span></a><a class="pill" href="/me#favorites" aria-label="Favorites" title="Favorites">${icon('heart')}</a></nav></div>
${cats(path === '/')}</header>
<main id="main">
${body}
</main>
<footer class="foot"><p>Free games, made here.</p><nav aria-label="Footer"><button type="button" class="link" data-install hidden>Install the app</button><a href="/me">My games</a><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></footer>
<dialog id="search-box" class="search-box" aria-label="Search games"><div class="search-line">${icon('search')}<input type="search" id="search" placeholder="Search games" aria-label="Search games" autocomplete="off" enterkeyhint="go"><button type="button" class="pill" id="search-close" aria-label="Close search">${icon('close')}</button></div><p id="found" role="status"></p><ul id="results"></ul></dialog>
</body>
</html>
`
}

const peek = (g) => existsSync(new URL(`public/peek/${g.slug}.webp`, root)) ? ` data-peek="/peek/${g.slug}.webp?v=${v}"` : ''
const card = (g, eager = false) => `<li class="card" data-slug="${g.slug}" data-kind="${g.kind}"${g.players.includes('2') ? ' data-two="1"' : ''}${g.deep ? ' data-deep="1"' : ''}${peek(g)} data-medals="${JSON.stringify(g.medals)}"><a href="/games/${g.slug}"><span class="art"><img src="/covers/${g.slug}.webp?v=${v}" alt="" width="400" height="300"${eager === true ? '' : ' loading="lazy"'}></span>${g.fresh ? '<span class="tag new">New</span>' : g.deep ? '<span class="tag">3D</span>' : ''}<span class="name">${g.name}</span></a></li>`
// The mood of each game's music.
const MOOD = { calm: ['garden-flow', 'pudding-putt', 'puddle-curl', 'honey-works', 'word-trellis', 'quilt-fit', 'teacup-tower', 'pebble-tilt'], night: ['firefly-jar', 'lantern-drift', 'mirror-beam', 'orbit-hop', 'comet-keeper', 'past-paws', 'frost-paths', 'daily-paths', 'ribbon-eel'], drive: ['marmalade-drift', 'lake-laps', 'dune-rider', 'canal-dash', 'acorn-storm', 'rule-flip', 'tidy-twister'], play: ['bumper-buoys', 'puffin-pucks', 'frog-volley', 'rope-rumble', 'bell-bouncer', 'button-box', 'sum-trail', 'kiln-drop'] }
const moodOf = (slug) => Object.keys(MOOD).find((m) => MOOD[m].includes(slug)) ?? 'bright'
const find = (slug) => games.find((g) => g.slug === slug)
const row = (id, title, list, note = '') => `<section class="row" id="${id}"><h2>${title}</h2>${note ? `<p class="note">${note}</p>` : ''}<ul class="strip">${list.map((g) => card(g)).join('')}</ul></section>`

const lead = find(lists.lead)
const daily = games.filter((g) => g.daily), fresh = [...games.filter((g) => g.fresh), ...lists.newer.map(find)].slice(0, 10)
// Games for the daily quests. Daily puzzles and the idle game are left out.
write('quest-list.js', `export const LIST = ${JSON.stringify(games.filter((g) => !g.daily && !['honey-works', 'past-paws'].includes(g.slug)).map((g) => [g.slug, g.name, g.medals[0]]))}\n`)
write('index.html', layout({
  title: 'rompzone', path: '/', page: 'home',
  description: 'Free browser games made for rompzone: arcade, puzzle, memory and strategy. No download and no account.',
  body: `<section class="hero" id="isle"><picture><source media="(min-width: 900px)" srcset="/isle-wide.webp?v=${v}" width="1280" height="460"><img src="/isle-tall.webp?v=${v}" alt="" width="390" height="500" fetchpriority="high"></picture>
<nav class="places" aria-label="Games on the island">${Object.entries(SPOTS).map(([slug, s]) => `<a href="/games/${slug}" data-go="${slug}"${s[3] ? ' class="small"' : ''}>${find(slug).name}</a>`).join('')}</nav>
<div><h1>Got five minutes? Play something.</h1><p>Free games that open right in your browser. No download, no account.</p><p class="actions"><a class="button" data-go="${lead.slug}" href="/games/${lead.slug}">${icon('play')}Play ${lead.name}</a><button type="button" class="button quiet" id="surprise" hidden>${icon('dice')}Surprise me</button></p><p class="gift" id="gift">Win a medal and a sailing boat arrives at your island.</p></div></section>
<section class="row" id="quests"><h2>Today's quests</h2><p class="note" id="quest-note">0 of 3 done. Finish all three to light a lantern on your island.</p><ul class="quests" id="quest-list"><li><noscript>Turn on JavaScript to see them.</noscript></li><li></li><li></li></ul></section>
<section class="row" id="recent" hidden><h2>Continue playing</h2><ul class="strip" id="recent-list"></ul></section>
<section class="row" id="daily"><h2>Daily</h2><ul class="strip">${daily.map((g) => card(g, true)).join('')}<li class="streak-card"><a href="/me">${icon('flame')}<b data-streak-name>Start a streak</b><span data-streak-text>Finish one round of any game to start a streak.</span></a></li></ul></section>
${row('new', 'New', fresh)}
${row('picks', 'Popular picks', lists.picks.map(find), 'Chosen by hand.')}
${row('two-players', '2 players', games.filter((g) => g.players.includes('2')))}
${row('three-d', '3D', games.filter((g) => g.deep))}
<section id="games"><h2><span id="all-title">All games</span> <span class="count" id="count">${games.length}</span></h2>
<ul class="grid" id="all">${games.map((g) => card(g)).join('\n')}</ul></section>`,
}))

for (const [i, g] of games.entries()) {
  const more = [...games.filter((o) => o !== g && o.kind === g.kind), ...games.slice(i + 1), ...games.slice(0, i)].filter((o, n, all) => o.kind && all.indexOf(o) === n).slice(0, 4)
  const data = { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.name, description: g.line, url: `${SITE}/games/${g.slug}`, genre: g.kind, gamePlatform: 'Web browser', isAccessibleForFree: true }
  write(`games/${g.slug}.html`, layout({
    title: `${g.name}, free ${g.kind.toLowerCase()} game`, path: `/games/${g.slug}`, current: g.slug, image: g.slug, description: `${g.line} Play ${g.name} free in your browser.`,
    head: `<script type="application/ld+json">${JSON.stringify(data)}</script>`,
    page: 'game',
    script: `<script type="module" src="/play/kit.js?v=${v}"></script>\n${adScripts}`,
    body: `<div class="play${adsOn ? ' with-ad' : ''}"><section class="stage" data-game="${g.slug}" data-version="${v}" data-mood="${moodOf(g.slug)}" data-name="${g.name}"${g.deep ? ' data-deep="1"' : ''}${g.levels ? ' data-paces="level"' : ['Action', 'Driving', 'Sports'].includes(g.kind) && !g.steady ? ' data-paces="speed"' : ''} data-medals="${JSON.stringify(g.medals)}" aria-label="${g.name} game">
<div class="hud"><p>Score <b id="score">0</b></p><p>Best <b id="best">0</b></p><p id="dare" class="dare" hidden></p></div>
<div class="screen"><img class="poster" id="poster" src="/covers/${g.slug}.webp?v=${v}" alt="" width="520" height="390" fetchpriority="high"><canvas id="board" width="600" height="600" tabindex="0" role="img" aria-label="${g.name} game board"></canvas>
<div class="overlay" id="overlay"><span class="medal" id="medal" hidden></span><h2 id="overlay-title">${g.name}</h2><b class="tally" id="tally" hidden></b><progress class="climb" id="climb" max="1" value="0" hidden></progress><p id="overlay-text">${g.controls[0][0]}: ${g.controls[0][1][0].toLowerCase() + g.controls[0][1].slice(1)}.</p><div class="paces" id="paces" role="group" aria-label="${g.levels ? 'Difficulty' : 'Speed'}" hidden>${(g.levels ? ['Easy', 'Normal', 'Hard'] : ['Relaxed', 'Normal', 'Turbo']).map((p, i) => `<button type="button" class="chip" data-pace="${i}" aria-pressed="${i === 1}">${p}</button>`).join('')}</div><div class="choices"><button type="button" class="button" id="play">Play</button><button type="button" class="button quiet" id="share" hidden>Share score</button></div><div class="skins" id="skins" role="group" aria-label="Colour" hidden></div><noscript><p>Turn on JavaScript to play.</p></noscript></div></div>
<div class="keys" role="group" aria-label="Game buttons"><button type="button" id="pause" aria-label="Pause" title="Pause (P)" disabled>${icon('pause')}</button><button type="button" id="sound" aria-label="Sound" aria-pressed="true" title="Sound">${icon('sound')}</button><button type="button" id="full" aria-label="Full screen" aria-pressed="false" title="Full screen">${icon('full')}</button><button type="button" id="send" aria-label="Share score card" title="Share score card">${icon('share')}</button><button type="button" data-fav="${g.slug}" aria-label="Favorite" aria-pressed="false">${icon('heart')}</button></div>
<p class="hint" id="hint" hidden></p><p class="sr" id="status" role="status"></p></section>${ad('side')}</div>
<div class="title"><h1>${g.name}</h1><p>${g.line}</p></div>
<div class="guide"><section><h2>Controls</h2><dl>${g.controls.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div><dt>P</dt><dd>Pause or keep playing</dd></div></dl></section>
<section><h2>How to play</h2>${g.about.map((p) => `<p>${p}</p>`).join('')}</section>
<section><h2>Tips</h2><ul>${g.tips.map((t) => `<li>${t}</li>`).join('')}</ul></section></div>${ad('below')}
<section><h2>More games</h2><ul class="grid">${more.map((o) => card(o)).join('\n')}</ul></section>
<dialog id="card-box" class="card-box" aria-label="Your score card"><img id="card-picture" alt="" width="1080" height="1350"><p class="choices"><button type="button" class="button" id="card-share" hidden>Share</button><a class="button quiet" id="card-save" href="#">Save picture</a><button type="button" class="button quiet" id="card-copy">Copy link</button></p><p id="card-done" role="status"></p><form method="dialog"><button class="pill" aria-label="Close">${icon('close')}</button></form></dialog>`,
  }))
}

write('me.html', layout({
  title: 'My games', path: '/me', current: 'me', hidden: true, description: 'Your streak, favorites, best scores and medals, kept on this device.',
  body: `<h1>My games</h1><p class="note">Kept on this device only. There is no account.</p>
<ul class="stats"><li><b data-streak>0</b>day streak</li><li><b id="top-streak">0</b>longest streak</li><li><b><span id="medal-count">0</span><small>/<span id="medal-total">${games.length * 3}</span></small></b>medals</li></ul><p class="note" data-streak-text></p>
<section id="favorites"><h2>Favorites</h2><ul class="grid" id="favorite-list"></ul><p id="no-favorites">Nothing here yet. Press the heart under any game to keep it here.</p></section>
<section><h2>Best scores</h2><p id="no-scores">Play a game and your best score shows up here.</p><div class="table" id="scores" hidden><table><thead><tr><th scope="col">Game</th><th scope="col">Best</th><th scope="col">Medal</th></tr></thead><tbody id="score-rows"></tbody></table></div></section>
<ul id="mine" hidden>${games.map((g) => card(g)).join('')}</ul>`,
}))
write('offline.html', layout({ title: 'You are offline', path: '/offline', hidden: true, description: 'There is no connection right now.', body: '<article class="text"><h1>You are offline</h1><p>Games you have opened before still work. Try <a href="/">the home page</a>, or go back to a game you have played.</p></article>' }))

for (const p of pages) write(`${p.slug}.html`, layout({ ...p, path: '/' + p.slug, current: p.slug, body: `<article class="text"><h1>${p.title}</h1>${p.body}</article>` }))
write('404.html', layout({ hidden: true, title: 'Page not found', path: '/404', description: 'This page does not exist.', body: '<article class="text"><h1>That page is not here</h1><p>The link may be old or mistyped.</p><p><a class="button" href="/">See all games</a></p></article>' }))

const urls = ['/', ...games.map((g) => '/games/' + g.slug), ...pages.map((p) => '/' + p.slug)]
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
write('games.json', JSON.stringify(games.map((g) => ({ slug: g.slug, name: g.name, line: g.line, find: `${g.name} ${g.kind} ${g.tags} ${g.line}${g.deep ? ' 3d' : ''}`.toLowerCase() }))))
const base = ['/', '/offline', '/me', `/style.css?v=${v}`, `/app.js?v=${v}`, `/early.js?v=${v}`, `/games.json?v=${v}`, `/play/kit.js?v=${v}`, `/play/lit.js?v=${v}`, `/play/art.js?v=${v}`, '/me.js', '/fonts/fredoka.woff2', '/fonts/figtree.woff2', '/favicon.svg', '/site.webmanifest', '/icon-192.png']
write('sw.js', read('src/sw.js').toString().replaceAll('VERSION', v).replace('FILES', JSON.stringify(base)))
console.log(`Built ${urls.length} pages, version ${v}`)
