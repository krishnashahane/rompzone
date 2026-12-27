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

export default function mirrorBeam({ W, score, end, beep }) {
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
    start() { solved = 0; time = 45; cursor = [3, 3]; keys = false; next() },
    update(dt) {
      if (won) { won -= dt; if (won <= 0) next(); return }
      time -= dt
      if (time <= 0) { time = 0; end('The lamp went dark.') }
    },
    draw(g) {
      const at = ([x, y]) => [OX + (x + 0.5) * S, OY + (y + 0.5) * S]
      g.fillStyle = '#ffffff33'; g.fillRect(OX, 28, N * S, 16)
      g.fillStyle = time > 10 ? '#7be0b5' : '#ff7a6b'; g.fillRect(OX, 28, N * S * time / 60, 16)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        g.fillStyle = level.mirrors.has(id(x, y)) ? '#2b557a' : '#17324d'
        g.beginPath(); g.roundRect(OX + x * S + 2, OY + y * S + 2, S - 4, S - 4, 10); g.fill()
      }
      const beam = trace(level)
      g.lineJoin = 'round'; g.lineCap = 'round'
      for (const [color, width] of [['#ffd16655', 16], ['#ffd166', 5]]) {
        g.strokeStyle = color; g.lineWidth = width; g.beginPath()
        beam.points.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...at(p))); g.stroke()
      }
      for (const [cell, m] of level.mirrors) {
        const [x, y] = at([cell % N, Math.floor(cell / N)])
        const k = m === 1 ? 1 : -1
        g.strokeStyle = '#fff'; g.lineWidth = 7
        g.beginPath(); g.moveTo(x - 21, y + 21 * k); g.lineTo(x + 21, y - 21 * k); g.stroke()
      }
      const [gx, gy] = at([level.gem % N, Math.floor(level.gem / N)])
      g.fillStyle = beam.hit ? '#fff' : '#b79cff'
      g.beginPath(); g.moveTo(gx, gy - 26); g.lineTo(gx + 21, gy); g.lineTo(gx, gy + 26); g.lineTo(gx - 21, gy); g.fill()
      g.fillStyle = '#ff7a6b'; g.beginPath(); g.roundRect(8, OY + level.row * S + 18, 40, 36, 8); g.fill()
      if (keys) { g.strokeStyle = '#ff7a6b'; g.lineWidth = 4; g.strokeRect(OX + cursor[0] * S + 3, OY + cursor[1] * S + 3, S - 6, S - 6) }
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
