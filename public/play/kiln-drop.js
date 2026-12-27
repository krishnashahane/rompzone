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

export default function kilnDrop({ W, rnd, score, end, beep, say }) {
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
    g.fillStyle = COLORS[(level - 1) % COLORS.length]
    g.beginPath(); g.roundRect(x + 14, y + 5, S - 28, 12, 5); g.fill()
    g.beginPath(); g.roundRect(x + 5, y + 14, S - 10, S - 19, [12, 12, 24, 24]); g.fill()
    g.fillStyle = '#17324d'; g.textAlign = 'center'; g.font = '800 27px system-ui'; g.fillText(level, x + S / 2, y + 51)
  }

  return {
    start() { grid = Array.from({ length: COLS }, () => []); top = 1; now = draw1(); next = draw1(); total = 0; col = 2; falling = null; score(0) },
    update(dt) {
      if (!falling) return
      falling.y += 1700 * dt
      const c = falling.c
      const rest = BASE - (grid[c].length + 1) * S
      if (falling.y < rest) return
      grid[c].push(falling.level)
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
      g.fillStyle = '#4a2b3d'; g.fillRect(0, 0, W, W)
      for (let c = 0; c < COLS; c++) { g.fillStyle = c === col ? '#7b4c62' : '#623c50'; g.fillRect(OX + c * S + 2, BASE - ROWS * S + S, S - 4, (ROWS - 1) * S) }
      g.strokeStyle = '#ff7a6b'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(OX, BASE - (ROWS - 1) * S); g.lineTo(OX + COLS * S, BASE - (ROWS - 1) * S); g.stroke(); g.setLineDash([])
      grid.forEach((column, c) => column.forEach((level, r) => pot(g, OX + c * S, BASE - (r + 1) * S, level)))
      if (falling) pot(g, OX + falling.c * S, falling.y, falling.level)
      else pot(g, OX + col * S, 30, now)
      g.fillStyle = '#fff'; g.font = '600 18px system-ui'; g.textAlign = 'center'; g.fillText('Next', W - 58, 34)
      g.save(); g.translate(W - 87, 44); g.scale(0.78, 0.78); pot(g, 0, 0, next); g.restore()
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
