export const N = 5
export const touching = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1

// Walk a real trail first, so the target can always be made.
export function pickTarget(grid, length, random = Math.random) {
  for (;;) {
    const trail = [Math.floor(random() * N * N)]
    while (trail.length < length) {
      const ways = grid.map((_, i) => i).filter((i) => touching(i, trail.at(-1)) && !trail.includes(i))
      if (!ways.length) break
      trail.push(ways[Math.floor(random() * ways.length)])
    }
    if (trail.length === length) return { target: trail.reduce((s, i) => s + grid[i], 0), trail }
  }
}

export default function sumTrail({ W, rnd, score, end, beep, say }) {
  const S = 88, OX = 80, OY = 138
  let grid, target, trail, points, time, made, cursor, keys, drag, flash

  const digit = () => Math.floor(rnd(1, 10))
  const sum = () => trail.reduce((s, i) => s + grid[i], 0)
  function aim() { target = pickTarget(grid, Math.min(6, 2 + Math.floor(rnd(0, 2)) + Math.floor(made / 5))).target; say('Make ' + target) }
  function add(i) {
    if (trail.length > 1 && i === trail.at(-2)) { trail.pop(); return }
    if (trail.includes(i) || (trail.length && !touching(i, trail.at(-1)))) return
    trail.push(i); beep(280 + trail.length * 50, 0.06)
  }
  function finish() {
    if (sum() === target && trail.length > 1) {
      points += trail.length; made++; score(points); time = Math.min(60, time + 5); flash = { cells: trail, t: 0.3 }
      for (const i of trail) grid[i] = digit()
      beep(800, 0.2); aim()
    } else if (trail.length > 1) beep(150, 0.12)
    trail = []
  }
  function cell(x, y) { const c = Math.floor((x - OX) / S), r = Math.floor((y - OY) / S); return c >= 0 && r >= 0 && c < N && r < N ? r * N + c : -1 }

  return {
    start() { grid = Array.from({ length: N * N }, digit); trail = []; points = 0; time = 45; made = 0; cursor = 12; keys = false; drag = false; flash = null; aim() },
    update(dt) { time -= dt; if (flash && (flash.t -= dt) <= 0) flash = null; if (time <= 0) { time = 0; end(`You made ${made} ${made === 1 ? 'number' : 'numbers'}. Longer trails score more.`) } },
    draw(g) {
      g.fillStyle = '#2b3f73'; g.fillRect(0, 0, W, W)
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '600 18px system-ui'; g.fillText('Make', 180, 32); g.fillText('Your trail', 420, 32)
      g.font = '800 46px system-ui'; g.fillStyle = '#ffd166'; g.fillText(target, 180, 80); g.fillStyle = sum() > target ? '#ff9d92' : '#fff'; g.fillText(sum(), 420, 80)
      g.fillStyle = '#ffffff33'; g.fillRect(OX, 104, N * S, 14); g.fillStyle = time > 10 ? '#7be0b5' : '#ff7a6b'; g.fillRect(OX, 104, N * S * time / 60, 14)
      const mid = (i) => [OX + (i % N + 0.5) * S, OY + (Math.floor(i / N) + 0.5) * S]
      grid.forEach((d, i) => { const [x, y] = mid(i), on = trail.includes(i); g.fillStyle = flash?.cells.includes(i) ? '#7be0b5' : on ? '#ffd166' : '#40568f'; g.beginPath(); g.roundRect(x - S / 2 + 4, y - S / 2 + 4, S - 8, S - 8, 16); g.fill(); g.fillStyle = on || flash?.cells.includes(i) ? '#17324d' : '#fff'; g.font = '800 34px system-ui'; g.fillText(d, x, y + 12) })
      g.strokeStyle = '#17324d66'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); trail.forEach((i) => g.lineTo(...mid(i))); g.stroke()
      if (keys) { const [x, y] = mid(cursor); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(x - S / 2 + 2, y - S / 2 + 2, S - 4, S - 4) }
    },
    down(x, y) { keys = false; trail = []; const i = cell(x, y); if (i >= 0) { drag = true; add(i) } },
    move(x, y) { if (!drag) return; const i = cell(x, y); if (i < 0 || i === trail.at(-1)) return; const c = [OX + (i % N + 0.5) * S, OY + (Math.floor(i / N) + 0.5) * S]; if (Math.hypot(x - c[0], y - c[1]) < 38) add(i) },
    up(cancelled) { if (drag && !cancelled) finish(); else if (cancelled) trail = []; drag = false },
    key(k, isDown) {
      if (!isDown) return
      keys = true
      const m = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]
      if (m) { const x = cursor % N + m[0], y = Math.floor(cursor / N) + m[1]; if (x < 0 || y < 0 || x >= N || y >= N) return; const to = y * N + x; if (trail.length) { add(to); cursor = trail.at(-1) } else cursor = to }
      if (k === ' ') trail.length ? finish() : add(cursor)
    },
  }
}
