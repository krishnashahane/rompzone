import { WORDS } from './words.js'
const LIST = new Set(WORDS)

export function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// Fewest swaps that turn one column into another.
export function swapsFor(from, to) {
  const seen = new Map([[from, 0]]), todo = [from]
  for (const now of todo) {
    if (now === to) return seen.get(now)
    for (let a = 0; a < now.length; a++) for (let b = a + 1; b < now.length; b++) { const s = [...now]; [s[a], s[b]] = [s[b], s[a]]; const next = s.join(''); if (!seen.has(next)) { seen.set(next, seen.get(now) + 1); todo.push(next) } }
  }
  return Infinity
}
const column = (rows, x) => rows.map((r) => r[x]).join('')
// First letters stay in place. The other four columns are mixed up, and no row starts as a word.
export function makeGrid(rows, random) {
  for (;;) {
    const words = []
    while (words.length < rows) { const w = WORDS[Math.floor(random() * WORDS.length)]; if (!words.some((o) => o[0] === w[0])) words.push(w) }
    const grid = words.map((w) => [...w])
    for (let x = 1; x < 5; x++) for (let y = rows - 1; y > 0; y--) { const k = Math.floor(random() * (y + 1)); [grid[y][x], grid[k][x]] = [grid[k][x], grid[y][x]] }
    if (grid.some((r) => LIST.has(r.join('')))) continue
    const par = [1, 2, 3, 4].reduce((n, x) => n + swapsFor(column(grid, x), column(words, x)), 0)
    if (par >= rows + 1) return { words, grid, par }
  }
}
export function dailyGrids(date) {
  const random = seeded(Number(date.toISOString().slice(0, 10).replaceAll('-', '')) * 7 + 5)
  return [3, 4, 5].map((rows) => makeGrid(rows, random))
}
export const isWord = (row) => LIST.has(row.join(''))

export default function wordTrellis({ V, art, fx, W, score, end, beep, say }) {
  const today = new Date(), S = 78, GAP = 8, OX = (W - 5 * S - 4 * GAP) / 2
  const date = today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  let levels, n, grid, swaps, hints, stars, pick, cursor, keys, drag, won, shown, fixed, note, noteTime
  const rows = () => grid.length, OY = () => 118 + (5 - rows()) * 43
  const pos = (x, y) => [OX + x * (S + GAP), OY() + y * (S + GAP)]
  function load() { grid = levels[n].grid.map((r) => [...r]); swaps = 0; hints = 0; pick = null; drag = null; won = 0; fixed = new Set(); shown = grid.map((r, y) => r.map(() => y)); say(`Trellis ${n + 1} of 3. ${rows()} words.`) }
  const earned = () => Math.max(1, (swaps <= levels[n].par ? 3 : swaps <= levels[n].par + 3 ? 2 : 1) - (hints ? 1 : 0))
  function swap(x, a, b, free) {
    if (a === b) return
    const before = grid.map(isWord); [grid[a][x], grid[b][x]] = [grid[b][x], grid[a][x]]; [shown[a][x], shown[b][x]] = [shown[b][x], shown[a][x]]
    if (!free) swaps++
    beep(420, 0.08)
    grid.forEach((r, y) => { if (isWord(r) && !before[y]) { const [px, py] = pos(2, y); fx.burst(px + S / 2, py + S / 2, '#8ff0a8', 18); beep(660 + y * 60, 0.25); say(r.join('')) } })
    if (grid.every(isWord)) { won = 1.6; const got = earned(); stars += got; score(stars); note = '★'.repeat(got) + '☆'.repeat(3 - got); beep(880, 0.4); say(`${got} of 3 stars`) }
  }
  function choose(x, y) {
    if (won > 0) return
    if (!x || fixed.has(y * 5 + x)) { note = x ? 'That one is right' : 'First letters stay'; noteTime = 1.2; return beep(150, 0.08) }
    if (pick && pick[0] === x) { const from = pick[1]; pick = null; swap(x, from, y) } else { pick = [x, y]; beep(520, 0.05) }
  }
  function hint() {
    if (won > 0) return
    const { words } = levels[n]
    for (let y = 0; y < rows(); y++) for (let x = 1; x < 5; x++) {
      if (grid[y][x] === words[y][x]) continue
      const from = grid.findIndex((r, k) => r[x] === words[y][x] && grid[k][x] !== words[k][x])
      hints++; pick = null; fixed.add(y * 5 + x); note = 'One letter placed'; noteTime = 1.2; swap(x, y, from, true); return
    }
  }
  const cell = (px, py) => { const x = Math.floor((px - OX + GAP / 2) / (S + GAP)), y = Math.floor((py - OY() + GAP / 2) / (S + GAP)); return x >= 0 && x < 5 && y >= 0 && y < rows() ? [x, y] : null }

  return {
    bestKey: 'words:' + today.toISOString().slice(0, 10),
    shareText: (s) => `I got ${s} of 9 stars on rompzone's Word Trellis for ${date}. Can you beat it?`,
    state: () => ({ grid, level: levels[n], n, swaps, hints, stars, won, pick, pos, S }),
    at: () => [W / 2, 90],
    start() { levels = dailyGrids(today); n = 0; stars = 0; cursor = [1, 0]; keys = false; note = ''; noteTime = 0; load() },
    update(dt) {
      noteTime -= dt
      shown.forEach((r, y) => r.forEach((v, x) => { r[x] += (y - v) * Math.min(1, dt * 14) }))
      if (won > 0) { won -= dt; if (won <= 0) { if (n === 2) return end(`You got ${stars} of 9 stars. New words arrive at midnight UTC.`); n++; load() } }
    },
    draw(g) {
      const c = g.raw; art.sky(g, '#8fd8f8', '#c8f0e0', '#9ae08a'); art.sun(g, 520, 70, 30, '#fff0a8'); art.cloud(g, 90, 80, 0.8, '#ffffff', 0.9)
      art.ridge(g, '#7ccf88', 470, 34, 40); g.fillStyle = '#5fb86a'; g.fillRect(V.x0, 520, V.w, V.y1 - 520)
      const top = OY() - 22, high = rows() * (S + GAP) + 34, wide = 5 * (S + GAP) + 26, left = OX - 17
      // Trellis with leaves and flowers
      g.fillStyle = '#ffffff'; for (const x of [left - 14, left + wide]) { g.beginPath(); g.roundRect(x, top - 14, 14, high + 50, 6); g.fill() }
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.roundRect(left, top, wide, high, 14); c.fill(); g.fillStyle = '#ffffff'; for (const y of [top - 12, top + high]) { g.beginPath(); g.roundRect(left - 22, y, wide + 44, 12, 6); g.fill() }
      for (let i = 0; i < 26; i++) { const side = i % 2, y = top + ((i * 37) % (high + 30)), x = side ? left + wide + 7 : left - 7; c.fillStyle = i % 3 ? '#4fae5a' : '#6fcf6a'; c.beginPath(); c.ellipse(x + (art.noise(i) - 0.5) * 26, y, 11, 6, art.noise(i + 4) * 3 + Math.sin(art.T() + i) * 0.08, 0, 7); c.fill() }
      const done = grid.map(isWord); done.forEach((d, y) => { if (!d) return; for (const x of [left - 7, left + wide + 7]) { const py = pos(0, y)[1] + S / 2; c.fillStyle = ['#ff6f9c', '#ffb52e', '#a57dff', '#ff7a5a', '#4fa8ff'][y]; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.047) * 11, py + Math.sin(i * 1.047) * 11, 8, 0, 7); c.fill() } c.fillStyle = '#fff3a8'; c.beginPath(); c.arc(x, py, 8, 0, 7); c.fill() } })
      const paint = (x, y, px, py, lift) => {
        const good = done[y], on = pick && pick[0] === x && pick[1] === y, lane = pick && pick[0] === x
        g.fillStyle = !x ? '#5a6fd0' : good ? '#3fb868' : on ? '#ffc93c' : '#fff6e4'
        if (lift) { c.fillStyle = 'rgba(20,20,60,.25)'; c.beginPath(); c.roundRect(px + 4, py + 10, S, S, 16); c.fill() }
        g.beginPath(); g.roundRect(px, py, S, S, 16); g.fill()
        if (lane && !on) { c.lineWidth = 4; c.strokeStyle = '#ffb01f'; c.beginPath(); c.roundRect(px + 2, py + 2, S - 4, S - 4, 14); c.stroke() }
        c.fillStyle = !x || good ? '#ffffff' : '#2b2350'; c.font = '700 46px Fredoka, system-ui'; c.textAlign = 'center'; c.fillText(grid[y][x].toUpperCase(), px + S / 2, py + 55)
        if (good && x === 4) { c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + S - 21, py + 14); c.lineTo(px + S - 16, py + 19); c.lineTo(px + S - 9, py + 10); c.stroke() }
      }
      for (let y = 0; y < rows(); y++) for (let x = 0; x < 5; x++) if (!(drag?.moved && drag.x === x && drag.y === y)) paint(x, y, pos(x, 0)[0], OY() + shown[y][x] * (S + GAP))
      if (drag?.moved) paint(drag.x, drag.y, pos(drag.x, 0)[0], drag.py - S / 2, true)
      if (keys) art.pick(g, pos(...cursor)[0] - 2, pos(...cursor)[1] - 2, S + 4)
      art.text(g, `Trellis ${n + 1} of 3`, 20, 46, 26, 'left'); art.text(g, `Swaps ${swaps}`, W / 2, 46, 26, 'center', swaps > levels[n].par ? '#ffd0a0' : '#ffffff'); art.text(g, `3 stars: ${levels[n].par}`, W - 20, 46, 22, 'right', '#ffe27a')
      g.fillStyle = '#3b4892'; g.beginPath(); g.roundRect(225, 552, 150, 40, 20); g.fill(); art.text(g, 'Hint: -1 star', 300, 579, 18)
      if (!swaps && !hints && n === 0) art.text(g, 'Swap letters in a column to make words across', 300, 540, 23)
      if (won > 0) { c.fillStyle = 'rgba(16,22,58,.8)'; c.beginPath(); c.roundRect(170, 230, 260, 110, 26); c.fill(); art.text(g, note, 300, 310, 70, 'center', '#ffc93c') } else if (noteTime > 0) art.text(g, note, 300, 96, 26, 'center', '#ffe27a')
    },
    down(x, y) { keys = false; if (y > 546 && x > 215 && x < 385) return hint(); const q = cell(x, y); if (!q || won > 0) return; if (q[0] && !fixed.has(q[1] * 5 + q[0])) drag = { x: q[0], y: q[1], from: y, py: y, moved: false }; else choose(...q) },
    move(x, y) { if (!drag) return; drag.py = Math.max(OY(), Math.min(OY() + rows() * (S + GAP), y)); if (Math.abs(y - drag.from) > 14) drag.moved = true },
    up(cancelled) {
      if (!drag) return
      const d = drag; drag = null
      if (cancelled) return
      if (!d.moved) return choose(d.x, d.y)
      pick = null; const y = Math.max(0, Math.min(rows() - 1, Math.floor((d.py - OY()) / (S + GAP))))
      if (!fixed.has(y * 5 + d.x)) swap(d.x, d.y, y)
    },
    key(k, isDown) {
      if (!isDown) return
      if (k === 'm') return hint()
      keys = true; cursor[1] = Math.min(cursor[1], rows() - 1)
      if (k === 'arrowleft') cursor[0] = Math.max(1, cursor[0] - 1); if (k === 'arrowright') cursor[0] = Math.min(4, cursor[0] + 1)
      if (k === 'arrowup') cursor[1] = Math.max(0, cursor[1] - 1); if (k === 'arrowdown') cursor[1] = Math.min(rows() - 1, cursor[1] + 1)
      if (k === ' ') choose(...cursor)
    },
  }
}
