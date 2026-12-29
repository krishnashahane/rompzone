export const N = 7
const id = (x, y) => y * N + x
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N
// Mirror 1 is "/", mirror 2 is "\".
const bounce = (m, [dx, dy]) => (m === 1 ? [-dy, -dx] : [dy, dx])

export function trace(level) {
  let x = -1, y = level.row, d = [1, 0]
  const points = [[x, y]]
  for (let i = 0; i < 200; i++) {
    x += d[0]; y += d[1]
    points.push([x, y])
    if (!inside(x, y)) return { points, hit: false }
    if (id(x, y) === level.gem) return { points, hit: true }
    const m = level.mirrors.get(id(x, y))
    if (m) d = bounce(m, d)
  }
  return { points, hit: false }
}

export function makeLevel(turns, random = Math.random) {
  for (;;) {
    const row = Math.floor(random() * N)
    const mirrors = new Map()
    const used = new Set()
    let x = -1, y = row, d = [1, 0], ok = true
    for (let t = 0; t <= turns && ok; t++) {
      const length = 1 + Math.floor(random() * 3)
      for (let s = 0; s < length && ok; s++) {
        x += d[0]; y += d[1]
        if (!inside(x, y) || used.has(id(x, y))) ok = false
        else used.add(id(x, y))
      }
      if (ok && t < turns) { const m = random() < 0.5 ? 1 : 2; mirrors.set(id(x, y), m); d = bounce(m, d) }
    }
    if (!ok) continue
    const gem = id(x, y)
    for (let i = 0; i < 4; i++) {
      const cell = Math.floor(random() * N * N)
      if (!used.has(cell)) { used.add(cell); mirrors.set(cell, 1) }
    }
    const level = { row, mirrors, gem, solution: new Map(mirrors) }
    for (let i = 0; i < 20; i++) {
      for (const cell of mirrors.keys()) mirrors.set(cell, random() < 0.5 ? 1 : 2)
      if (!trace(level).hit) return level
    }
  }
}

export default function mirrorBeam({ art, W, score, end, beep }) {
  const S = 72, OX = 60, OY = 72
  let level, solved, time, won, cursor, keys

  function next() { level = makeLevel(Math.min(7, 2 + Math.floor(solved / 2))); won = 0 }
  function flip(cell) {
    if (won || !level.mirrors.has(cell)) return
    level.mirrors.set(cell, 3 - level.mirrors.get(cell))
    beep(360, 0.07)
    if (trace(level).hit) { solved++; score(solved); time = Math.min(60, time + 9); won = 0.7; beep(780, 0.3) }
  }

  return {
    at: () => [OX + (level.gem % N + 0.5) * S, OY + (Math.floor(level.gem / N) + 0.5) * S],
    start() { solved = 0; time = 45; cursor = [3, 3]; keys = false; next() },
    update(dt) {
      if (won) { won -= dt; if (won <= 0) next(); return }
      time -= dt
      if (time <= 0) { time = 0; end('The lamp went dark.') }
    },
    draw(g) {
      const c = g.raw, B = N * S, at = ([x, y]) => [OX + (x + 0.5) * S, OY + (y + 0.5) * S], t = art.T()
      art.sky(g, '#3a1a7c', '#5a2aa8', '#24105a'); art.glow(g, 60, 560, 280, '#ff4fa8', 0.4); art.glow(g, 560, 80, 280, '#2fc8f0', 0.4)
      for (let i = 0; i < 16; i++) { const left = i % 2, x = left ? 14 + art.noise(i) * 22 : 578 + art.noise(i) * 14, y = 90 + i * 34, h = 26 + art.noise(i + 4) * 22, hex = ['#ff7ad0', '#6fe0ff', '#b48aff'][i % 3]; g.fillStyle = hex; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + 10, y - h * 0.4); g.lineTo(x + 7, y + 8); g.lineTo(x - 7, y + 8); g.lineTo(x - 10, y - h * 0.4); g.closePath(); g.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y + 8); c.lineTo(x - 7, y + 8); c.lineTo(x - 10, y - h * 0.4); c.fill() }
      art.frame(g, OX, OY, B, B, '#7a5ae0', '#1a0d48', 9)
      art.bar(g, OX - 6, 20, B + 12, 28, time / 60, time > 10 ? '#3fe0a0' : '#ff5a5a', 'Time')
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const px = OX + x * S, py = OY + y * S, on = level.mirrors.has(id(x, y)); c.fillStyle = art.down(c, py, py + S, ...(on ? ['#5a8af0', '#3a4fc0'] : ['#3a2a88', '#2a1c6a'])); c.beginPath(); c.roundRect(px + 2, py + 2, S - 4, S - 4, 11); c.fill(); c.strokeStyle = on ? 'rgba(200,235,255,.8)' : 'rgba(255,255,255,.1)'; c.lineWidth = 2; c.stroke() }
      const beam = trace(level), pts = beam.points.map(at)
      const [gx, gy] = at([level.gem % N, Math.floor(level.gem / N)])
      for (const [cell, m] of level.mirrors) { const [x, y] = at([cell % N, Math.floor(cell / N)]), k = m === 1 ? 1 : -1; c.lineCap = 'round'; for (const [w, hex] of [[15, '#24105a'], [11, '#ffc23d'], [6, '#e8fbff']]) { c.strokeStyle = hex; c.lineWidth = w; c.beginPath(); c.moveTo(x - 22, y + 22 * k); c.lineTo(x + 22, y - 22 * k); c.stroke() } }
      c.lineJoin = c.lineCap = 'round'; for (const [w, hex] of [[30, 'rgba(255,190,60,.16)'], [17, 'rgba(255,200,70,.35)'], [8, '#ffd23d'], [3.5, '#fffbe0']]) { c.strokeStyle = hex; c.lineWidth = w; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.stroke() }
      for (const p of pts) if (p[0] > OX && p[0] < OX + B && level.mirrors.has(id(Math.round((p[0] - OX) / S - 0.5), Math.round((p[1] - OY) / S - 0.5)))) art.glow(g, ...p, 30, '#fff6c0', 0.7)
      art.glow(g, gx, gy, 62 + Math.sin(t * 3) * 6, beam.hit ? '#fff6b0' : '#ff7ae0', 0.75)
      const face = (hex, ...q) => { c.fillStyle = hex; c.beginPath(); q.forEach(([a, b]) => c.lineTo(gx + a, gy + b)); c.fill() }
      const A = [-26, -8], D = [26, -8], E = [0, 28], F = [-14, -23], G = [14, -23], I = [-10, -8], J = [10, -8]
      const hue = beam.hit ? ['#ffffff', '#fff3b0', '#ffe27a', '#ffc94a'] : ['#ffd8f8', '#ff9aec', '#e85fd8', '#b83ac0']
      face(hue[1], A, F, I); face(hue[0], F, G, J, I); face(hue[2], G, D, J); face(hue[1], A, I, E); face(hue[2], I, J, E); face(hue[3], J, D, E)
      const ly = OY + (level.row + 0.5) * S; g.fillStyle = '#ff5a6e'; g.beginPath(); g.roundRect(4, ly - 23, 46, 46, 13); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.roundRect(42, ly - 13, 13, 26, 5); g.fill(); art.eyes(g, 25, ly - 2, 8, 6, 0.8, 0)
      if (keys) art.pick(g, OX + cursor[0] * S, OY + cursor[1] * S, S)
    },
    down(px, py) {
      keys = false
      const x = Math.floor((px - OX) / S), y = Math.floor((py - OY) / S)
      if (inside(x, y)) flip(id(x, y))
    },
    key(k, isDown) {
      if (!isDown) return
      keys = true
      const move = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]
      if (move) cursor = [(cursor[0] + move[0] + N) % N, (cursor[1] + move[1] + N) % N]
      if (k === ' ') flip(id(...cursor))
    },
  }
}
