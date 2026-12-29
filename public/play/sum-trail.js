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

export default function sumTrail({ art, W, rnd, score, end, beep, say }) {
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
    at: () => [OX + (trail.at(-1) % N + 0.5) * S, OY + (Math.floor(trail.at(-1) / N) + 0.5) * S],
    start() { grid = Array.from({ length: N * N }, digit); trail = []; points = 0; time = 45; made = 0; cursor = 12; keys = false; drag = false; flash = null; aim() },
    update(dt) { time -= dt; if (flash && (flash.t -= dt) <= 0) flash = null; if (time <= 0) { time = 0; end(`You made ${made} ${made === 1 ? 'number' : 'numbers'}. Longer trails score more.`) } },
    draw(g) {
      const c = g.raw, t = art.T(), mid = (i) => [OX + (i % N + 0.5) * S, OY + (Math.floor(i / N) + 0.5) * S]
      art.sky(g, '#3fd0d8', '#2a9ad8', '#2f5fb8')
      for (let i = 0; i < 24; i++) { c.strokeStyle = `rgba(255,255,255,${0.14 + 0.1 * Math.sin(t * 1.4 + i)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(art.noise(i) * 600, 110 + art.noise(i + 30) * 490, 22, 6, 0, 0, 7); c.stroke() }
      for (const [x, y, r] of [[36, 190, 30], [562, 250, 32], [32, 470, 34], [568, 520, 30], [558, 150, 22]]) { g.fillStyle = '#3fb85a'; g.beginPath(); g.arc(x, y, r, 0.5, 6.1); g.lineTo(x, y); g.closePath(); g.fill(); if (r > 31) { g.fillStyle = '#ff9fd0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * 1.047) * 9, y - 3 + Math.sin(i * 1.047) * 7, 8, 5.5, i * 1.047, 0, 7); g.fill() } c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(x, y - 3, 5, 0, 7); c.fill() } }
      g.fillStyle = '#2a3f98'; g.beginPath(); g.roundRect(92, 8, 176, 86, 22); g.roundRect(332, 8, 176, 86, 22); g.fill()
      art.text(g, 'Make', 180, 34, 20); art.text(g, 'Your trail', 420, 34, 20); art.text(g, target, 180, 82, 48, 'center', '#ffe04a'); art.text(g, sum(), 420, 82, 48, 'center', sum() > target ? '#ff9a9a' : '#ffffff')
      art.bar(g, OX, 102, N * S, 24, time / 60, time > 10 ? '#3fe08a' : '#ff5a5a')
      grid.forEach((d, i) => {
        const [x, y] = mid(i), on = trail.includes(i), won = flash?.cells.includes(i), r = S / 2 - 5, n = art.noise(i)
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - r - 3, y - r + 1, r * 2 + 6, r * 2 + 6, 26); c.stroke()
        if (on || won) art.glow(g, x, y, 66, won ? '#8affb0' : '#ffe27a', 0.7)
        g.fillStyle = won ? '#4fe08a' : on ? '#ffc92e' : n > 0.5 ? '#f5e0c0' : '#ead0b4'; g.beginPath(); g.roundRect(x - r, y - r, r * 2, r * 2, [22 + n * 8, 26, 22, 28 - n * 6]); g.fill()
        c.fillStyle = 'rgba(130,80,70,.18)'; for (const [a, b] of [[-24, 18], [22, -22], [26, 20]]) { c.beginPath(); c.arc(x + a, y + b, 3, 0, 7); c.fill() }
      })
      c.lineCap = c.lineJoin = 'round'; for (const [w, hex] of [[16, 'rgba(255,255,255,.5)'], [8, '#ff6a3d']]) { c.strokeStyle = hex; c.lineWidth = w; c.beginPath(); trail.forEach((i) => c.lineTo(...mid(i))); c.stroke() }
      grid.forEach((d, i) => { const [x, y] = mid(i); c.textAlign = 'center'; c.font = '700 42px Fredoka, system-ui'; c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.75)'; c.strokeText(d, x, y + 15); c.fillStyle = '#3a2468'; c.fillText(d, x, y + 15) })
      if (keys) { const [x, y] = mid(cursor); art.pick(g, x - S / 2, y - S / 2, S) }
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
