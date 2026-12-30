import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import * as mirror from './public/play/mirror-beam.js'
import * as frost from './public/play/frost-paths.js'
import * as meadow from './public/play/meadow-duel.js'
import * as canal from './public/play/canal-dash.js'
import * as kiln from './public/play/kiln-drop.js'
import { ground } from './public/play/dune-rider.js'
import * as bell from './public/play/bell-bouncer.js'
import * as honey from './public/play/honey-works.js'
import * as eel from './public/play/ribbon-eel.js'
import { nextLedge } from './public/play/spring-goat.js'
import { dailyLevels } from './public/play/daily-paths.js'
import * as curl from './public/play/puddle-curl.js'
import * as cups from './public/play/teacup-tower.js'
import * as pipes from './public/play/garden-flow.js'
import * as sums from './public/play/sum-trail.js'
import * as buttons from './public/play/button-box.js'
import * as yard from './public/play/switch-yard.js'
import * as quilt from './public/play/quilt-fit.js'
import { nextGate } from './public/play/snow-courier.js'
import * as putt from './public/play/pudding-putt.js'
import { makeMaze } from './public/play/pebble-tilt.js'
import { sizeOf, STEPS, THINGS } from './public/play/tidy-twister.js'
import * as trellis from './public/play/word-trellis.js'
import { WORDS } from './public/play/words.js'
import * as garden from './public/play/cabbage-watch.js'
import * as paws from './public/play/past-paws.js'
import { solve } from './past-paws.solver.mjs'
import * as drift from './public/play/marmalade-drift.js'
import * as storm from './public/play/acorn-storm.js'
import * as drums from './public/play/drumbeetle.js'
import { games } from './src/games.mjs'

execFileSync('node', ['build.mjs'])

test('mirror boards start unsolved and can be solved', () => {
  for (let i = 0; i < 700; i++) {
    const level = mirror.makeLevel(2 + (i % 6))
    assert.equal(mirror.trace(level).hit, false)
    assert.equal(mirror.trace({ ...level, mirrors: level.solution }).hit, true)
  }
})

test('frost boards can be solved in the shown number of slides', () => {
  for (let i = 0; i < 80; i++) {
    const target = 2 + (i % 8)
    const level = frost.makeLevel(target)
    assert.equal(frost.solve(level), level.par)
    assert.ok(level.par >= 1 && level.par <= target + 1)
  }
})

test('meadow counts joined patches and the computer plays legal moves', () => {
  const board = Array(36).fill(0)
  for (const c of [0, 1, 7, 5, 6 * 5]) board[c] = 1
  assert.equal(meadow.patch(board, 1), 3)
  assert.deepEqual(meadow.near(5).sort((a, b) => a - b), [4, 11])
  while (board.includes(0)) { const c = meadow.think(board); assert.equal(board[c], 0); board[c] = 2 }
})

test('canal rows can always be passed and dunes are never too steep', () => {
  for (let i = 0; i < 5000; i++) assert.ok(canal.makeRow(i / 5000).some((k) => k !== 'rock'))
  for (let x = 0; x < 60000; x += 5) assert.ok(Math.abs(ground(x + 1) - ground(x)) < 0.9)
})

test('kiln pots join, chain and always finish', () => {
  const grid = [[1], [2, 1], [], [], []]
  assert.equal(kiln.settle(grid, 1), 0)
  grid[1].push(1)
  assert.equal(kiln.settle(grid, 1), 4 + 8)
  assert.deepEqual(grid, [[1], [3], [], [], []])
  for (let g = 0; g < 200; g++) {
    const shelf = [[], [], [], [], []]
    for (let i = 0; i < 200; i++) {
      const c = Math.floor(Math.random() * 5)
      shelf[c].push(1 + Math.floor(Math.random() * 4))
      kiln.settle(shelf, c)
      shelf.forEach((col, a) => col.forEach((v, b) => { assert.notEqual(v, col[b + 1]); assert.notEqual(v, shelf[a + 1]?.[b]) }))
    }
  }
})

test('daily boards are the same for one date and solvable for two years', () => {
  const shape = (d) => JSON.stringify(dailyLevels(new Date(d)).map((l) => [[...l.rocks], l.start, l.goal, l.par]))
  assert.equal(shape('2027-01-01T00:00:00Z'), shape('2027-01-01T23:59:00Z'))
  assert.notEqual(shape('2027-01-01'), shape('2027-01-02'))
  for (let i = 0; i < 730; i++) for (const l of dailyLevels(new Date(Date.UTC(2026, 11, 28 + i)))) assert.equal(frost.solve(l), l.par)
})

test('bell levels can be cleared and ledges stay in reach', () => {
  for (let i = 0; i < 40; i++) { const l = bell.makeLevel(3 + (i % 7)); assert.ok(l.shots >= 3 && l.shots <= 6) }
  let ledge = { x: 300, y: 0 }
  for (let i = 0; i < 5000; i++) {
    const next = nextLedge(ledge, i * 5)
    assert.ok(next.x >= 60 && next.x <= 540 && ledge.y - next.y < 150)
    ledge = next
  }
})

test('honey saves are checked, prices rise, and eel loops hold what is inside', () => {
  for (const bad of [null, {}, { honey: 'x', total: 1, owned: [] }, { honey: 1, total: 1, owned: [0, 0, 0, 0, 0, -1] }]) assert.equal(honey.clean(bad).honey, 0)
  assert.equal(honey.clean({ honey: 5, total: 9, owned: [1, 2, 0, 0, 0, 0] }).total, 9)
  for (const item of honey.ITEMS) assert.ok(honey.price(item, 1) > honey.price(item, 0))
  assert.deepEqual([999, 1000, 1234567].map(honey.short), ['999', '1K', '1.23M'])
  const square = [[0, 0], [10, 0], [10, 10], [0, 10]]
  assert.ok(eel.inLoop([5, 5], square) && !eel.inLoop([15, 5], square))
  assert.ok(eel.cross([0, 0], [10, 10], [0, 10], [10, 0]) && !eel.cross([0, 0], [1, 1], [5, 0], [5, 9]))
})

test('gardens can be solved and targets can be made', () => {
  for (let i = 0; i < 200; i++) {
    const n = 4 + (i % 4), level = pipes.makeLevel(n)
    assert.ok(pipes.flow(level).size < n * n)
    assert.equal(pipes.flow({ ...level, pipes: level.answer }).size, n * n)
    const grid = Array.from({ length: 25 }, () => 1 + Math.floor(Math.random() * 9)), { target, trail } = sums.pickTarget(grid, 2 + (i % 5))
    assert.equal(trail.reduce((s, c) => s + grid[c], 0), target)
    trail.slice(1).forEach((c, k) => assert.ok(sums.touching(c, trail[k])))
  }
})

test('curling, cups, buttons, gates, trains and quilts follow their rules', () => {
  const at = (side, d) => ({ side, x: curl.HOUSE[0] + d, y: curl.HOUSE[1] })
  assert.deepEqual(curl.count([at(0, 10), at(0, 30), at(1, 50), at(0, 90)]), { side: 0, points: 2 })
  assert.equal(curl.count([at(1, 200)]).points, 0)
  assert.equal(cups.lean([300, 300, 300]), 0)
  assert.ok(cups.lean([300, 335, 370]) > 1)
  for (const pairs of [6, 8, 10]) { const cards = buttons.deal(pairs); assert.equal(new Set(cards).size, pairs); for (const c of cards) assert.equal(cards.filter((k) => k === c).length, 2) }
  let gate = { x: 300, y: 0 }
  for (let i = 0; i < 3000; i++) { const next = nextGate(gate, i); assert.ok(next.x >= 100 && next.x <= 500 && Math.abs(next.x - gate.x) <= 161); gate = next }
  const ends = new Set()
  for (let i = 0; i < 8; i++) { const s = [Boolean(i & 1), Boolean(i & 2), Boolean(i & 4)]; ends.add(yard.route(yard.route(0, s), s)) }
  assert.deepEqual([...ends].sort(), [3, 4, 5, 6])
  for (const g of games) assert.ok(g.medals.length === 3 && g.medals[0] < g.medals[1] && g.medals[1] < g.medals[2], g.slug)
  const board = Array(64).fill(0)
  for (let x = 0; x < 8; x++) board[x] = 1
  for (let y = 1; y < 8; y++) board[y * 8] = 1
  assert.equal(quilt.clear(board).lines, 2)
  assert.ok(board.every((c) => c === 0))
  const nearly = Array(64).fill(1); nearly[0] = nearly[8] = 0
  assert.ok(quilt.anyFit(nearly, [[0, 0], [1, 0]]) && !quilt.anyFit(nearly, [[0, 0], [1, 0], [2, 0]]))
})

// Try many shots from every resting place, and return the fewest strokes that reach the cup.
function fewest(hole, limit) {
  let spots = [hole.tee]
  for (let stroke = 1; stroke <= limit; stroke++) {
    const next = new Map()
    for (const [x, y] of spots) for (let a = 0; a < 60; a++) for (const v of [180, 300, 420, 560]) {
      const b = { x, y, vx: Math.cos(a / 60 * 6.2832) * v, vy: Math.sin(a / 60 * 6.2832) * v }
      for (let i = 0, t = a * 0.13; i < 1600 && Math.hypot(b.vx, b.vy) >= 5; i++) if (putt.roll(b, hole, t += 1 / 240, 1 / 240) === 'in') return stroke
      assert.ok(b.x > 60 && b.x < 540 && b.y > 50 && b.y < 570, 'the ball left the green')
      next.set(Math.round(b.x / 60) + ',' + Math.round(b.y / 60), [b.x, b.y])
    }
    spots = [...next.values()].sort((p, q) => Math.hypot(p[0] - hole.cup[0], p[1] - hole.cup[1]) - Math.hypot(q[0] - hole.cup[0], q[1] - hole.cup[1])).slice(0, 14)
  }
  return Infinity
}
test('every golf hole can be finished within par, both ways round', () => {
  for (const h of putt.HOLES) for (const hole of [h, putt.mirror(h)]) assert.ok(fewest(hole, hole.par) <= hole.par, JSON.stringify(hole))
})

test('mazes always have a safe way home, and the twister can lift everything', () => {
  for (let i = 0; i < 400; i++) {
    const { n, open, goal, holes, stars } = makeMaze(4 + (i % 6)), seen = new Set([0]), todo = [0]
    for (const c of todo) for (const [bit, step] of [[1, -n], [2, 1], [4, n], [8, -1]]) if (open[c] & bit && !holes.includes(c + step) && !seen.has(c + step)) { seen.add(c + step); todo.push(c + step) }
    assert.ok(goal !== 0 && !holes.includes(0) && seen.has(goal))
    for (const s of stars) assert.ok(seen.has(s))
  }
  assert.equal(sizeOf(0), 1)
  assert.equal(sizeOf(STEPS.at(-1)), 6)
  for (const t of Object.values(THINGS)) assert.ok(t.size >= 1 && t.size <= 6)
})

test('every 3D game has a 3D view and a flat version to fall back on', () => {
  const views = readdirSync('public/play/3d').map((f) => f.slice(0, -3)).sort()
  assert.deepEqual(views, games.filter((g) => g.deep).map((g) => g.slug).sort())
  for (const s of views) {
    // Daily Paths is Frost Paths with other boards, so its rules are in that file.
    let rules = readFileSync(`public/play/${s}.js`, 'utf8')
    if (s === 'daily-paths') { assert.match(rules, /\.\.\.game|frostPaths\(/); rules = readFileSync('public/play/frost-paths.js', 'utf8') }
    for (const part of ['state:', 'hud', 'draw(g)']) assert.ok(rules.includes(part), `${s} has no ${part}`)
  }
  assert.ok(existsSync('dist/play/three-LICENSE.txt'))
})

test('daily word grids are the same for one date and solvable in the shown swaps for two years', () => {
  assert.equal(new Set(WORDS).size, WORDS.length)
  assert.ok(WORDS.length > 600 && WORDS.every((w) => /^[a-z]{5}$/.test(w)))
  const grids = (d) => JSON.stringify(trellis.dailyGrids(new Date(d)))
  assert.equal(grids('2027-01-01T00:00:00Z'), grids('2027-01-01T23:59:00Z'))
  assert.notEqual(grids('2027-01-01'), grids('2027-01-02'))
  for (let i = 0; i < 730; i++) for (const { words, grid, par } of trellis.dailyGrids(new Date(Date.UTC(2026, 11, 29 + i)))) {
    assert.ok(!grid.some(trellis.isWord) && words.every((w) => trellis.isWord([...w])) && par >= words.length + 1)
    grid.forEach((r, y) => assert.equal(r[0], words[y][0]))
    for (let x = 1; x < 5; x++) assert.deepEqual(grid.map((r) => r[x]).sort(), words.map((w) => w[x]).sort())
  }
})

test('every Past Paws room can be finished as planned and never alone', () => {
  for (const room of paws.ROOMS) {
    assert.ok(solve(paws, room).ok, room.name)
    assert.ok(!solve(paws, room, { plan: [['E']] }).ok, room.name + ' alone')
  }
})

test('drift tracks never touch themselves and every bend can be driven', () => {
  const wide = Math.max(...drift.RULES.map((r) => r.half))
  for (const track of drift.TRACKS) {
    const line = drift.trace(track.points), n = line.length
    for (let i = 0; i < n; i++) {
      const turn = line[(i + 6) % n][2] - line[i][2], bend = 6 * line.long / n / Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)))
      assert.ok(bend > wide + 20, track.name)
      for (let j = i + 26; j < Math.min(n, i + n - 26); j++) assert.ok(Math.hypot(line[i][0] - line[j][0], line[i][1] - line[j][1]) > wide * 4, track.name)
    }
  }
})

test('Acorn Storm offers three different unfinished upgrades', () => {
  for (let i = 0; i < 300; i++) { const list = storm.offer({ rate: 5, hit: 5 }).map((q) => q.id); assert.equal(new Set(list).size, 3); assert.ok(!list.includes('rate') && !list.includes('hit')) }
  assert.equal(storm.offer(Object.fromEntries(storm.GIFTS.map((q) => [q.id, 5]))).length, 0)
})

test('garden paths reach the cabbages and drum bars leave time to react', () => {
  for (const path of garden.PATHS) { assert.ok(garden.squares(path).size >= 15); assert.ok(garden.walk(path, 700)); assert.equal(garden.walk(path, 9999), null) }
  for (let n = 1; n < 40; n++) assert.ok(garden.makeWave(n).length > 0)
  for (let bar = 1; bar < 60; bar++) { const e = drums.makeBar(bar); e.slice(1).forEach((q, i) => assert.ok(q.at - e[i].at - e[i].long >= 0.5 - 1e-9)); assert.ok((bar + 1) * 4 - e.at(-1).at - e.at(-1).long >= 0.5 - 1e-9) }
})

test('saved data keeps its old names, streaks count days, and bad data is ignored', async () => {
  const data = new Map(); globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) }
  const me = await import('./public/me.js'), day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
  data.set('rompzone:best:canal-dash', '160'); data.set('rompzone:best:canal-dash:relaxed', '900'); data.set('rompzone:recent', '["frost-paths"]')
  assert.equal(me.bestOf('canal-dash'), 160)
  assert.equal(me.medalsOf('canal-dash', [60, 150, 300]), 2)
  me.played('quilt-fit'); assert.deepEqual(me.recent(), ['quilt-fit', 'frost-paths'])
  assert.equal(me.streak().run, 0)
  assert.equal(me.markDay(), true); assert.equal(me.markDay(), false); assert.equal(me.streak().run, 1)
  data.set('rompzone:streak', JSON.stringify({ last: day(-1), run: 4, top: 9 }))
  assert.deepEqual(me.streak(), { run: 4, top: 9, today: false })
  me.markDay(); assert.deepEqual(me.streak(), { run: 5, top: 9, today: true })
  data.set('rompzone:streak', JSON.stringify({ last: day(-2), run: 4, top: 4 })); assert.equal(me.streak().run, 0); me.markDay(); assert.equal(me.streak().run, 1)
  for (const bad of ['', '{}', '[]', 'x', '{"last":"now","run":3}', 'null']) { data.set('rompzone:streak', bad); data.set('rompzone:favorites', bad); assert.equal(me.streak().run, 0); assert.deepEqual(me.favorites(), []) }
  assert.equal(me.favorite('quilt-fit'), true); assert.deepEqual(me.favorites(), ['quilt-fit']); assert.equal(me.favorite('quilt-fit'), false)
  delete globalThis.localStorage
})

test('every page uses one address, and the app files are complete', () => {
  const map = readFileSync('dist/sitemap.xml', 'utf8')
  for (const g of games) {
    const page = readFileSync(`dist/games/${g.slug}.html`, 'utf8')
    assert.ok(page.includes(`<link rel="canonical" href="https://rompzone.com/games/${g.slug}">`) && map.includes(`<loc>https://rompzone.com/games/${g.slug}</loc>`), g.slug)
  }
  assert.ok(!map.includes('/me<') && !map.includes('/offline<'))
  for (const p of ['me', 'offline', '404']) assert.match(readFileSync(`dist/${p}.html`, 'utf8'), /noindex/)
  const worker = readFileSync('dist/sw.js', 'utf8')
  assert.doesNotMatch(worker, /VERSION|FILES/)
  for (const f of JSON.parse(worker.match(/const BASE = (\[.*\])/)[1])) { const p = f.split('?')[0]; assert.ok(p === '/' || existsSync('dist' + p) || existsSync(`dist${p}.html`), f) }
  const app = JSON.parse(readFileSync('dist/site.webmanifest', 'utf8'))
  for (const i of app.icons) assert.ok(existsSync('dist' + i.src), i.src)
  assert.equal(JSON.parse(readFileSync('dist/games.json', 'utf8')).length, games.length)
})

test('no ad code is on the site while ads are off', () => {
  for (const g of games) assert.doesNotMatch(readFileSync(`dist/games/${g.slug}.html`, 'utf8'), /adsbygoogle|class="ad /)
})

test('every internal link and file exists, and no page has inline code', () => {
  const files = [...readdirSync('dist'), ...readdirSync('dist/games').map((f) => 'games/' + f)].filter((f) => f.endsWith('.html'))
  assert.equal(files.length, games.length + 8)
  for (const file of files) {
    const html = readFileSync('dist/' + file, 'utf8')
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const path = url.split(/[?#]/)[0]
      assert.ok(path === '/' || existsSync('dist' + path) || existsSync(`dist${path}.html`), `${file} links to ${url}`)
    }
    assert.doesNotMatch(html, /\sstyle="|\son\w+="|undefined/)
    assert.equal(html.match(/<h1/g).length, 1)
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length, file)
  }
})

test('every game has a cover and share pictures exist where pages point', () => {
  for (const g of games) {
    assert.ok(existsSync(new URL(`dist/covers/${g.slug}.webp`, import.meta.url)), g.slug)
    const page = readFileSync(new URL(`dist/games/${g.slug}.html`, import.meta.url), 'utf8')
    const image = page.match(/og:image" content="https?:\/\/[^/]+(\/[^"]+)"/)[1]
    assert.ok(existsSync(new URL('dist' + image, import.meta.url)), image)
  }
})

test('daily quests are the same for one date, use three games and only ask for reachable scores', async () => {
  const { questsFor } = await import('./dist/quests.js')
  const { LIST } = await import('./dist/quest-list.js')
  for (let i = 0; i < 730; i++) {
    const date = new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10), list = questsFor(date)
    assert.deepEqual(list, questsFor(date))
    assert.equal(new Set(list.map((q) => q.slug)).size, 3)
    for (const q of list) assert.ok(q.goal >= 0 && Number.isInteger(q.goal) && q.goal <= LIST.find(([s]) => s === q.slug)[2] && !q.text.includes('undefined'))
  }
})

test('quests count once, ignore easier settings for scores, and three light one lantern', async () => {
  const box = new Map()
  globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k) }
  const q = await import('./dist/quests.js'), [a, b, c] = q.quests()
  assert.equal(q.report(b.slug, b.goal, true), null); assert.equal(q.report(b.slug, b.goal - 1), null)
  assert.equal(q.report(a.slug, 0, true).left, 2); assert.equal(q.report(a.slug, 5), null)
  assert.equal(q.report(b.slug, b.goal).left, 1); assert.equal(q.lanterns(), 0)
  assert.equal(q.report(c.slug, c.goal).left, 0); assert.equal(q.lanterns(), 1)
  assert.ok(q.quests().every((x) => x.done))
  box.set('rompzone:quests', '{broken'); assert.ok(q.quests().every((x) => !x.done))
  delete globalThis.localStorage
})

test('every place on the island is a real game', async () => {
  const { SPOTS } = await import('./public/spots.js')
  for (const slug of Object.keys(SPOTS)) assert.ok(games.some((g) => g.slug === slug), slug)
})

test('every game has its own tune, always the same one', async () => {
  const { compose } = await import('./public/play/tune.js')
  const tunes = games.map((g) => JSON.stringify(compose(g.slug, 'bright')))
  assert.equal(new Set(tunes).size, games.length)
  assert.equal(JSON.stringify(compose(games[0].slug, 'bright')), tunes[0])
})
