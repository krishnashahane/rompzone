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
