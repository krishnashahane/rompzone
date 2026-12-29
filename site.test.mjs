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
    const rules = readFileSync(`public/play/${s}.js`, 'utf8')
    for (const part of ['state:', 'hud', 'draw(g)']) assert.ok(rules.includes(part), `${s} has no ${part}`)
  }
  assert.ok(existsSync('dist/play/three-LICENSE.txt'))
})

test('no ad code is on the site while ads are off', () => {
  for (const g of games) assert.doesNotMatch(readFileSync(`dist/games/${g.slug}.html`, 'utf8'), /adsbygoogle|class="ad /)
})

test('every internal link and file exists, and no page has inline code', () => {
  const files = [...readdirSync('dist'), ...readdirSync('dist/games').map((f) => 'games/' + f)].filter((f) => f.endsWith('.html'))
  assert.equal(files.length, games.length + 6)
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
