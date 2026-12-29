import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { games } from './src/games.mjs'
import { ads } from './src/ads.mjs'
import { pages } from './src/pages.mjs'

const SITE = 'https://rompzone.vercel.app'
const out = new URL('./dist/', import.meta.url)
const root = new URL('./', import.meta.url)

rmSync(out, { recursive: true, force: true })
cpSync(new URL('public', root), out, { recursive: true })
for (const dir of ['games']) mkdirSync(new URL(dir, out))

// One version for all assets, so a new release never mixes with old cached files.
const hash = createHash('sha256').update(JSON.stringify(games))
for (const file of ['style.css', 'app.js', 'ads.js', ...readdirSync(new URL('public/play', root), { recursive: true }).filter((f) => f.endsWith('.js')).sort().map((f) => 'play/' + f)]) hash.update(readFileSync(new URL('public/' + file, root)))
const v = hash.digest('hex').slice(0, 10)

// `node build.mjs --preview-ads` shows grey boxes where ads would go. Never deploy that build.
const preview = process.argv.includes('--preview-ads')
const adsOn = preview || Boolean(ads.client && ads.side && ads.below)
const ad = (place) => !adsOn ? '' : `<aside class="ad ad-${place}" aria-label="Advertisements"><p>Advertisements</p>${preview ? '<div class="ad-box"></div>' : `<ins class="adsbygoogle ad-box" data-ad-client="${ads.client}" data-ad-slot="${ads[place]}"></ins>`}</aside>`
const adScripts = adsOn && !preview ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads.client}" crossorigin="anonymous"></script>\n<script type="module" src="/ads.js?v=${v}"></script>\n` : ''

const attr = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const write = (path, text) => writeFileSync(new URL(path, out), text)

function layout({ title, description, path, body, image = 'home', head = '', script = '', current = '', warm = false }) {
  const full = path === '/' ? 'rompzone: free browser games, made here' : `${title} | rompzone`
  const url = SITE + path
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(full)}</title>
<meta name="description" content="${attr(description)}">
<meta name="theme-color" content="#1b2352">
<meta property="og:title" content="${attr(full)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="rompzone">
<meta property="og:image" content="${SITE}/og/${existsSync(new URL(`public/og/${image}.jpg`, root)) ? image : 'home'}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${path === '/404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/style.css?v=${v}">
<script type="module" src="/app.js?v=${v}"></script>
${script}${head}
${warm ? '<link rel="prefetch" href="/play/three.js" as="script" crossorigin>\n' : ''}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="/">rompzone</a><nav aria-label="Main"><a href="/#games">Games</a><a href="/games/daily-paths"${current === 'daily-paths' ? ' aria-current="page"' : ''}>Daily</a><a href="/about"${current === 'about' ? ' aria-current="page"' : ''}>About</a></nav></header>
<main id="main">
${body}
</main>
<footer class="foot"><p>Free games, made here.</p><nav aria-label="Footer"><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></footer>
</body>
</html>
`
}

const card = (g) => `<li class="card" data-slug="${g.slug}" data-kind="${g.kind}" data-two="${g.players.includes('2')}" data-deep="${!!g.deep}" data-medals="${JSON.stringify(g.medals)}" data-find="${attr(`${g.name} ${g.kind} ${g.tags} ${g.line}`.toLowerCase())}"><a href="/games/${g.slug}"><img src="/covers/${g.slug}.webp?v=${v}" alt="" width="400" height="300" loading="lazy">${g.deep ? '<span class="deep-tag">3D</span>' : ''}<h3>${g.name}</h3></a><p>${g.line}</p><p class="meta">${g.kind}, ${g.players}</p></li>`
const chip = (value, label, on = false) => `<button type="button" class="chip" data-filter="${value}" aria-pressed="${on}">${label}</button>`

const kinds = [...new Set(games.map((g) => g.kind))]
const lead = games[0]
write('index.html', layout({
  title: 'rompzone', path: '/', warm: true,
  description: 'Free browser games made for rompzone: arcade, puzzle, memory and strategy. No download and no account.',
  body: `<section class="hero"><div><h1>Got five minutes? Play something.</h1><p>Free games that open right in your browser. No download, no account.</p><p class="actions"><a class="button" data-go="${lead.slug}" href="/games/${lead.slug}">Play ${lead.name}</a><button type="button" class="button quiet" id="surprise" hidden>Surprise me</button></p></div><a class="hero-art" data-go="${lead.slug}" href="/games/${lead.slug}" tabindex="-1" aria-hidden="true"><img src="/covers/${lead.slug}.webp?v=${v}" alt="" width="400" height="300" fetchpriority="high"></a></section>
<section id="recent" hidden><h2>Play again</h2><ul class="grid" id="recent-list"></ul></section>
<section id="games"><h2>All games</h2>
<div class="tools" id="tools" hidden><label class="search"><span class="sr">Search games</span><input type="search" id="search" placeholder="Search games" autocomplete="off"></label><div class="chips" role="group" aria-label="Filter games">${chip('all', 'All', true)}${kinds.map((k) => chip(k, k)).join('')}${chip('two', '2 players')}${chip('deep', '3D')}</div></div>
<p class="sr" id="found" role="status"></p>
<ul class="grid" id="all">${games.map(card).join('\n')}</ul>
<p id="none" hidden>No game matches that. <button type="button" class="link" id="reset">Show all games</button></p></section>`,
}))

for (const [i, g] of games.entries()) {
  const more = [...games.filter((o) => o !== g && o.kind === g.kind), ...games.slice(i + 1), ...games.slice(0, i)].filter((o, n, all) => o.kind && all.indexOf(o) === n).slice(0, 4)
  const data = { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.name, description: g.line, url: `${SITE}/games/${g.slug}`, genre: g.kind, gamePlatform: 'Web browser', isAccessibleForFree: true }
  write(`games/${g.slug}.html`, layout({
    title: `${g.name}, free ${g.kind.toLowerCase()} game`, path: `/games/${g.slug}`, current: g.slug, image: g.slug, description: `${g.line} Play ${g.name} free in your browser.`,
    head: `<script type="application/ld+json">${JSON.stringify(data)}</script>`,
    script: `<link rel="modulepreload" href="/play/lit.js?v=${v}"><link rel="modulepreload" href="/play/art.js?v=${v}"><link rel="modulepreload" href="/play/${g.slug}.js?v=${v}">${g.deep ? `<link rel="modulepreload" href="/play/three.js"><link rel="modulepreload" href="/play/world.js?v=${v}"><link rel="modulepreload" href="/play/3d/${g.slug}.js?v=${v}">` : ''}<link rel="preload" href="/fonts/fredoka.woff2" as="font" type="font/woff2" crossorigin>\n<script type="module" src="/play/kit.js?v=${v}"></script>\n${adScripts}`,
    body: `<div class="title"><h1>${g.name}</h1><p>${g.line}</p></div>
<div class="play${adsOn ? ' with-ad' : ''}"><section class="stage" data-game="${g.slug}" data-version="${v}" data-name="${g.name}"${g.deep ? ' data-deep="1"' : ''}${['Action', 'Driving', 'Sports'].includes(g.kind) ? ' data-paces="1"' : ''} data-medals="${JSON.stringify(g.medals)}" aria-label="${g.name} game">
<div class="hud"><p>Score <b id="score">0</b></p><p>Best <b id="best">0</b></p><div class="hud-buttons"><button type="button" id="pause" disabled>Pause</button><button type="button" id="sound">Sound: on</button><button type="button" id="full" hidden>Full screen</button></div></div>
<div class="screen"><canvas id="board" width="600" height="600" tabindex="0" role="img" aria-label="${g.name} game board"></canvas>
<div class="overlay" id="overlay"><span class="medal" id="medal" hidden></span><h2 id="overlay-title">${g.name}</h2><p id="overlay-text">${g.controls[0][0]}: ${g.controls[0][1].toLowerCase()}.</p><div class="paces" id="paces" role="group" aria-label="Speed" hidden>${['Relaxed', 'Normal', 'Turbo'].map((p, i) => `<button type="button" class="chip" data-pace="${i}" aria-pressed="${i === 1}">${p}</button>`).join('')}</div><div class="choices"><button type="button" class="button" id="play" disabled>Play</button><button type="button" class="button quiet" id="share" hidden>Share score</button></div><div class="skins" id="skins" role="group" aria-label="Colour" hidden></div><noscript><p>Turn on JavaScript to play.</p></noscript></div></div>
<p class="hint" id="hint" hidden></p><p class="sr" id="status" role="status"></p></section>${ad('side')}</div>
<div class="guide"><section><h2>How to play</h2>${g.about.map((p) => `<p>${p}</p>`).join('')}</section>
<section><h2>Controls</h2><dl>${g.controls.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}<div><dt>P</dt><dd>Pause or keep playing</dd></div></dl></section>
<section><h2>Tips</h2><ul>${g.tips.map((t) => `<li>${t}</li>`).join('')}</ul></section></div>${ad('below')}
<section><h2>More games</h2><ul class="grid">${more.map(card).join('\n')}</ul></section>`,
  }))
}

for (const p of pages) write(`${p.slug}.html`, layout({ ...p, path: '/' + p.slug, current: p.slug, body: `<article class="text"><h1>${p.title}</h1>${p.body}</article>` }))
write('404.html', layout({ title: 'Page not found', path: '/404', description: 'This page does not exist.', body: '<article class="text"><h1>That page is not here</h1><p>The link may be old or mistyped.</p><p><a class="button" href="/">See all games</a></p></article>' }))

const urls = ['/', ...games.map((g) => '/games/' + g.slug), ...pages.map((p) => '/' + p.slug)]
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`Built ${urls.length} pages, version ${v}`)
