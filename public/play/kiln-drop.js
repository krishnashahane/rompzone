export const COLS = 5
export const ROWS = 7

// Each column lists its pots from the bottom up. Returns the points earned.
export function settle(grid, col) {
  let points = 0
  let c = col
  let r = grid[c].length - 1
  for (;;) {
    const level = grid[c][r]
    const same = []
    if (r > 0 && grid[c][r - 1] === level) same.push([c, r - 1])
    for (const n of [c - 1, c + 1]) if (grid[n]?.[r] === level) same.push([n, r])
    if (same.length) {
      grid[c][r] = level + same.length
      points += 2 ** grid[c][r]
      for (const [sc, sr] of same) { grid[sc].splice(sr, 1); if (sc === c) r-- }
      continue
    }
    // Pots that fell may now touch a match, so look over the whole shelf again.
    let found = null
    for (let i = 0; i < COLS && !found; i++) for (let j = 0; j < grid[i].length && !found; j++) if (grid[i][j + 1] === grid[i][j]) found = [i, j + 1]; else if (i + 1 < COLS && grid[i + 1][j] === grid[i][j]) found = [i, j]
    if (!found) return points
    ;[c, r] = found
  }
}

const COLORS = ['#cfdbe6', '#ffd166', '#ffab6b', '#ff7a6b', '#e97bb0', '#b79cff', '#8ab4ff', '#6fd3e8', '#7be0b5', '#b6e36b', '#fff2a8', '#ffffff']

export default function kilnDrop({ art, fx, W, rnd, score, end, beep, say }) {
  const S = 74, OX = (W - COLS * S) / 2, BASE = 582
  let grid, now, next, total, col, falling, top

  const draw1 = () => Math.floor(rnd(1, Math.min(6, Math.max(4, top - 1))))
  function drop(c) {
    if (falling) return
    col = c
    falling = { c, y: 30, level: now }
    now = next; next = draw1()
  }
  function pot(g, x, y, level) {
    const c = g.raw, hex = COLORS[(level - 1) % COLORS.length]
    if (level > 4) art.glow(g, x + S / 2, y + S / 2, 52, hex, 0.45)
    g.fillStyle = hex
    g.beginPath(); g.roundRect(x + 14, y + 5, S - 28, 12, 5); g.fill()
    g.beginPath(); g.roundRect(x + 5, y + 14, S - 10, S - 19, [12, 12, 24, 24]); g.fill()
    c.fillStyle = 'rgba(60,20,90,.32)'; c.fillRect(x + 16, y + 15, S - 32, 4)
    art.eyes(g, x + S / 2, y + 29, 9, 5.5, 0, 0.3); art.text(g, level, x + S / 2, y + 62, 27)
  }

  return {
    at: () => [OX + (col + 0.5) * S, BASE - grid[col].length * S],
    start() { grid = Array.from({ length: COLS }, () => []); top = 1; now = draw1(); next = draw1(); total = 0; col = 2; falling = null; score(0) },
    update(dt) {
      if (!falling) return
      falling.y += 1700 * dt
      const c = falling.c
      const rest = BASE - (grid[c].length + 1) * S
      if (falling.y < rest) return
      grid[c].push(falling.level); fx.puff(OX + (c + 0.5) * S, BASE - (grid[c].length - 1) * S, '#ffd9a0', 6)
      falling = null
      const points = settle(grid, c)
      top = Math.max(top, ...grid.flat())
      total += points
      score(total)
      beep(points ? 520 + Math.min(500, points * 3) : 240, points ? 0.2 : 0.07)
      if (points) say(total + ' points')
      if (grid.some((column) => column.length > ROWS - 1)) end(`The shelf is full. Your best pot was number ${top}.`)
    },
    draw(g) {
      const c = g.raw, top0 = BASE - (ROWS - 1) * S, H0 = (ROWS - 1) * S, fire = art.T()
      art.sky(g, '#7a3a6e', '#a8485a', '#5a2348')
      for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const n = art.noise(x * 3 + y * 17); c.fillStyle = `rgba(${n > 0.5 ? '255,190,140' : '50,10,60'},${0.05 + n * 0.08})`; c.beginPath(); c.roundRect(x * 76 + (y % 2) * 38, y * 39, 72, 35, 5); c.fill() }
      art.glow(g, 300, 600, 420, '#ff8a2e', 0.6 + 0.08 * Math.sin(fire * 7))
      art.frame(g, OX, top0, COLS * S, H0 + 40, '#c9764a', '#3a1838', 15)
      for (let k = 0; k < COLS; k++) { const x = OX + k * S; c.fillStyle = art.down(c, top0, BASE, k === col ? 'rgba(255,220,140,.32)' : 'rgba(255,255,255,.06)', k === col ? 'rgba(255,150,70,.4)' : 'rgba(255,120,60,.2)'); c.beginPath(); c.roundRect(x + 3, top0 + 3, S - 6, H0, 8); c.fill() }
      const high = Math.max(...grid.map((q) => q.length)) >= ROWS - 2
      c.strokeStyle = high ? `rgba(255,90,90,${0.6 + 0.4 * Math.sin(fire * 8)})` : 'rgba(255,200,140,.6)'; c.lineWidth = 4; c.setLineDash([11, 9]); c.beginPath(); c.moveTo(OX, top0 + 2); c.lineTo(OX + COLS * S, top0 + 2); c.stroke(); c.setLineDash([])
      for (let i = 0; i < 24; i++) { const x = i * 26 - 4, h = 13 + 11 * Math.abs(Math.sin(fire * 4 + i * 1.7)); c.fillStyle = i % 2 ? '#ffb52e' : '#ff6a2e'; c.beginPath(); c.moveTo(x - 13, 604); c.quadraticCurveTo(x - 10, 598 - h * 0.4, x, 600 - h); c.quadraticCurveTo(x + 10, 598 - h * 0.4, x + 13, 604); c.fill() }
      if (!falling) { const x = OX + (col + 0.5) * S, y = BASE - grid[col].length * S - S / 2; c.strokeStyle = 'rgba(255,240,180,.7)'; c.lineWidth = 3; c.setLineDash([5, 9]); c.beginPath(); c.moveTo(x, 108); c.lineTo(x, y - 30); c.stroke(); c.setLineDash([]); c.beginPath(); c.roundRect(x - 28, y - 28, 56, 58, 14); c.stroke() }
      grid.forEach((column, k) => column.forEach((level, r) => pot(g, OX + k * S, BASE - (r + 1) * S, level)))
      if (falling) pot(g, OX + falling.c * S, falling.y, falling.level); else pot(g, OX + col * S, 28 + Math.sin(fire * 4) * 3, now)
      g.fillStyle = '#5a2a5e'; g.beginPath(); g.roundRect(W - 96, 12, 82, 100, 16); g.fill(); art.text(g, 'Next', W - 55, 36, 20)
      g.save(); g.translate(W - 84, 44); g.scale(0.78, 0.78); pot(g, 0, 0, next); g.restore()
    },
    down(x) { drop(Math.max(0, Math.min(COLS - 1, Math.floor((x - OX) / S)))) },
    move(x) { if (!falling) col = Math.max(0, Math.min(COLS - 1, Math.floor((x - OX) / S))) },
    key(k, isDown) {
      if (!isDown) return
      if (k === 'arrowleft') col = Math.max(0, col - 1)
      if (k === 'arrowright') col = Math.min(COLS - 1, col + 1)
      if (k === ' ' || k === 'arrowdown') drop(col)
    },
  }
}
