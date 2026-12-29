export const SIZE = 480
// A maze where every square can be reached. Bits: 1 up, 2 right, 4 down, 8 left are open.
export function makeMaze(n, random = Math.random) {
  const open = Array(n * n).fill(0), seen = new Set([0]), path = [0], far = Array(n * n).fill(0)
  while (path.length) {
    const c = path.at(-1), x = c % n, y = Math.floor(c / n)
    const ways = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]].filter(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < n && y + b < n && !seen.has((y + b) * n + x + a))
    if (!ways.length) { path.pop(); continue }
    const [a, b, out, back] = ways[Math.floor(random() * ways.length)], to = (y + b) * n + x + a
    open[c] |= out; open[to] |= back; far[to] = far[c] + 1; seen.add(to); path.push(to)
  }
  const goal = far.indexOf(Math.max(...far))
  // Holes and stars only sit in dead ends, so the way home is always safe.
  const ends = open.map((_, i) => i).filter((i) => i && i !== goal && [1, 2, 4, 8].includes(open[i])).sort(() => random() - 0.5)
  const holes = ends.slice(0, Math.floor(ends.length * 0.45)), stars = ends.slice(holes.length, holes.length + 3)
  return { n, open, goal, holes, stars }
}

export default function pebbleTilt({ art, fx, W, score, end, beep, say }) {
  const OX = (W - SIZE) / 2, OY = 84
  let maze, ball, tilt, from, held, time, solved, points, won, fell, walls, note, S

  function next() {
    maze = makeMaze(Math.min(9, 4 + Math.floor((solved + 1) / 2))); S = SIZE / maze.n; walls = []; won = 0; fell = 0
    for (let i = 0; i < maze.n ** 2; i++) { const x = i % maze.n * S, y = Math.floor(i / maze.n) * S; if (!(maze.open[i] & 1)) walls.push([x, y, x + S, y]); if (!(maze.open[i] & 8)) walls.push([x, y, x, y + S]) }
    walls.push([0, SIZE, SIZE, SIZE], [SIZE, 0, SIZE, SIZE])
    ball = { x: S / 2, y: S / 2, vx: 0, vy: 0, r: Math.min(15, S * 0.2) }; say(`Maze ${solved + 1}`)
  }
  const mid = (c) => [(c % maze.n + 0.5) * S, (Math.floor(c / maze.n) + 0.5) * S]
  function hud(g) {
    art.bar(g, 46, 20, 380, 28, time / 60, time > 12 ? '#3fe08a' : '#ff5a5a', `${Math.ceil(time)} seconds`); art.text(g, `Maze ${solved + 1}`, 554, 44, 26, 'right')
    if (won > 0 || fell > 0) art.text(g, note, 300, 300, 46, 'center', '#ffe27a')
  }

  return {
    state: () => ({ maze, S, ball, tilt, walls, won, fell, time, OX, OY }),
    hud,
    at: () => [OX + ball.x, OY + ball.y],
    start() { solved = 0; points = 0; time = 45; tilt = { x: 0, y: 0 }; from = null; held = new Set(); note = ''; next() },
    update(dt) {
      if (won > 0) { won -= dt; if (won <= 0) next(); return }
      if (fell > 0) { fell -= dt; if (fell <= 0) Object.assign(ball, { x: S / 2, y: S / 2, vx: 0, vy: 0 }); return }
      time -= dt
      if (time <= 0) return end(`You solved ${solved} ${solved === 1 ? 'maze' : 'mazes'}.`)
      const kx = (held.has('arrowright') ? 1 : 0) - (held.has('arrowleft') ? 1 : 0), ky = (held.has('arrowdown') ? 1 : 0) - (held.has('arrowup') ? 1 : 0)
      if (!from) { const k = Math.min(1, dt * 9); tilt.x += (kx - tilt.x) * k; tilt.y += (ky - tilt.y) * k }
      for (let n = 0; n < 4; n++) {
        const h = dt / 4, drag = Math.exp(-1.5 * h)
        ball.vx = (ball.vx + tilt.x * 620 * h) * drag; ball.vy = (ball.vy + tilt.y * 620 * h) * drag
        ball.x += ball.vx * h; ball.y += ball.vy * h
        for (const [a, b, c, d] of walls) {
          const px = Math.max(a, Math.min(c, ball.x)), py = Math.max(b, Math.min(d, ball.y)), dx = ball.x - px, dy = ball.y - py, gap = Math.hypot(dx, dy), near = ball.r + 5
          if (gap >= near || !gap) continue
          const nx = dx / gap, ny = dy / gap, into = ball.vx * nx + ball.vy * ny
          ball.x = px + nx * near; ball.y = py + ny * near
          if (into < 0) { ball.vx -= 1.35 * into * nx; ball.vy -= 1.35 * into * ny; if (into < -90) beep(170, 0.04, 'triangle') }
        }
      }
      const on = (c, r) => { const [x, y] = mid(c); return Math.hypot(ball.x - x, ball.y - y) < r }
      if (maze.holes.some((c) => on(c, S * 0.24))) { fell = 0.8; time -= 4; note = 'Oops! -4 seconds'; fx.shake(9); beep(140, 0.35, 'sawtooth'); return say(note) }
      const star = maze.stars.find((c) => on(c, S * 0.32)); if (star !== undefined) { maze.stars = maze.stars.filter((c) => c !== star); points += 3; time = Math.min(60, time + 3); score(points); beep(900, 0.15) }
      if (on(maze.goal, S * 0.28)) { solved++; points += 10; time = Math.min(60, time + 16); score(points); won = 0.8; note = 'Home! +10'; beep(760, 0.35); say(note) }
    },
    draw(g) {
      const c = g.raw; art.sky(g, '#7fd8d8', '#3a8fc0'); art.frame(g, OX, OY, SIZE, SIZE, '#c9803f', '#ffe9c4', 14)
      c.save(); c.translate(OX, OY); const spot = (q, r, hex) => { c.fillStyle = hex; c.beginPath(); c.arc(...mid(q), r, 0, 7); c.fill() }
      for (const q of maze.holes) spot(q, S * 0.27, '#3a1f4a'); spot(maze.goal, S * 0.3, '#3fd08a'); for (const q of maze.stars) spot(q, S * 0.16, '#ffc21f')
      c.strokeStyle = '#a85f34'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); for (const [a, b, d, e] of walls) { c.moveTo(a, b); c.lineTo(d, e) } c.stroke()
      if (fell <= 0) { g.fillStyle = '#6f86d8'; g.beginPath(); g.arc(ball.x, ball.y, ball.r, 0, 7); g.fill() }
      c.restore(); hud(g)
    },
    down(x, y) { from = [x, y] },
    move(x, y) { if (!from) return; const dx = (x - from[0]) / 90, dy = (y - from[1]) / 90, l = Math.max(1, Math.hypot(dx, dy)); tilt = { x: dx / l, y: dy / l } },
    up(cancelled) { from = null; if (cancelled) held.clear() },
    key(k, isDown) { if (!k.startsWith('arrow')) return; if (isDown) held.add(k); else held.delete(k) },
  }
}
