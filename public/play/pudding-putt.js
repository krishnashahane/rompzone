export const BALL = 11, CUP = 17, EDGE = [70, 60, 530, 560]
// Every hole: tee, cup, par, walls [x, y, w, h], bumpers [x, y, r], syrup, fans [x, y, w, h, push x, push y] and movers.
export const HOLES = [
  { tee: [300, 500], cup: [300, 150], par: 2 },
  { tee: [300, 500], cup: [300, 130], par: 3, walls: [[215, 285, 170, 40]] },
  { tee: [150, 500], cup: [150, 140], par: 3, walls: [[70, 290, 300, 44]] },
  { tee: [300, 500], cup: [300, 120], par: 3, bumpers: [[210, 330, 30], [390, 330, 30], [300, 235, 30]] },
  { tee: [300, 505], cup: [300, 115], par: 3, movers: [{ y: 300, w: 170, h: 34, from: 80, to: 350, speed: 1.1 }] },
  { tee: [130, 505], cup: [470, 115], par: 4, walls: [[70, 385, 300, 38], [230, 215, 300, 38]] },
  { tee: [300, 505], cup: [300, 130], par: 3, syrup: [[180, 220, 240, 110]], bumpers: [[120, 170, 26], [480, 170, 26]] },
  { tee: [300, 505], cup: [300, 110], par: 3, walls: [[190, 60, 42, 240], [368, 60, 42, 240]], fans: [[240, 330, 120, 70, 0, -420]], movers: [{ y: 420, w: 110, h: 30, from: 120, to: 370, speed: 1.4 }] },
  { tee: [300, 505], cup: [300, 105], par: 4, movers: [{ y: 390, w: 180, h: 32, from: 75, to: 345, speed: 1.2 }, { y: 235, w: 180, h: 32, from: 345, to: 75, speed: 1.5 }], bumpers: [[110, 310, 24], [490, 310, 24]] },
]
const DRAG = 150
export const mirror = (h) => ({ ...h, tee: [600 - h.tee[0], h.tee[1]], cup: [600 - h.cup[0], h.cup[1]], walls: h.walls?.map(([x, y, w, k]) => [600 - x - w, y, w, k]), bumpers: h.bumpers?.map(([x, y, r]) => [600 - x, y, r]), syrup: h.syrup?.map(([x, y, w, k]) => [600 - x - w, y, w, k]), fans: h.fans?.map(([x, y, w, k, a, b]) => [600 - x - w, y, w, k, -a, b]) })
export const moverAt = (m, t) => m.from + (m.to - m.from) * (0.5 - 0.5 * Math.cos(t * m.speed))

// Move the ball one small step. Returns 'in', 'hit' or nothing.
export function roll(b, hole, t, dt) {
  const v = Math.hypot(b.vx, b.vy), inside = ([x, y, w, h]) => b.x > x && b.x < x + w && b.y > y && b.y < y + h
  const slow = v ? Math.max(0, v - DRAG * (hole.syrup?.some(inside) ? 3.2 : 1) * dt) / v : 0
  b.vx *= slow; b.vy *= slow
  for (const f of hole.fans ?? []) if (inside(f)) { b.vx += f[4] * dt; b.vy += f[5] * dt }
  b.x += b.vx * dt; b.y += b.vy * dt
  let hit
  const bounce = (nx, ny) => { const into = b.vx * nx + b.vy * ny; if (into < 0) { b.vx -= 1.8 * into * nx; b.vy -= 1.8 * into * ny; hit = 'hit' } }
  if (b.x < EDGE[0] + BALL) { b.x = EDGE[0] + BALL; bounce(1, 0) } else if (b.x > EDGE[2] - BALL) { b.x = EDGE[2] - BALL; bounce(-1, 0) }
  if (b.y < EDGE[1] + BALL) { b.y = EDGE[1] + BALL; bounce(0, 1) } else if (b.y > EDGE[3] - BALL) { b.y = EDGE[3] - BALL; bounce(0, -1) }
  for (const [x, y, w, h] of [...(hole.walls ?? []), ...(hole.movers ?? []).map((m) => [moverAt(m, t), m.y, m.w, m.h])]) {
    const px = Math.max(x, Math.min(x + w, b.x)), py = Math.max(y, Math.min(y + h, b.y)), dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy)
    if (d >= BALL) continue
    if (d) { b.x = px + dx / d * BALL; b.y = py + dy / d * BALL; bounce(dx / d, dy / d) } else {
      const [gap, nx, ny] = [[b.x - x, -1, 0], [x + w - b.x, 1, 0], [b.y - y, 0, -1], [y + h - b.y, 0, 1]].sort((p, q) => p[0] - q[0])[0]
      b.x += nx * (gap + BALL); b.y += ny * (gap + BALL); bounce(nx, ny)
    }
  }
  for (const [x, y, r] of hole.bumpers ?? []) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; if (d < r + BALL) { b.x = x + dx / d * (r + BALL); b.y = y + dy / d * (r + BALL); bounce(dx / d, dy / d); b.vx += dx / d * 90; b.vy += dy / d * 90 } }
  return Math.hypot(b.x - hole.cup[0], b.y - hole.cup[1]) < CUP - 2 && Math.hypot(b.vx, b.vy) < 380 ? 'in' : hit
}

export default function puddingPutt({ art, fx, W, score, end, beep, say }) {
  const NAMES = { 1: 'Hole in one!', '-2': 'Eagle!', '-1': 'Birdie!', 0: 'Par', 1.5: 'Bogey' }
  let holes, n, ball, strokes, points, pull, from, held, time, sunk, note, total, moving

  function tee() { ball = { x: holes[n].tee[0], y: holes[n].tee[1], vx: 0, vy: 0 }; strokes = 0; pull = { x: 0, y: 70 }; from = null; sunk = 0; moving = false; say(`Hole ${n + 1}, par ${holes[n].par}`) }
  function limit() { const l = Math.hypot(pull.x, pull.y); if (l > 160) { pull.x *= 160 / l; pull.y *= 160 / l } }
  function hit() { if (moving || sunk || Math.hypot(pull.x, pull.y) < 12) return; ball.vx = -pull.x * 3.6; ball.vy = -pull.y * 3.6; strokes++; total++; moving = true; beep(300, 0.08) }
  function finish(text, got) { points += got; score(points); note = got ? `${text} +${got}` : text; say(note); sunk = 1.3 }
  function hud(g) {
    art.text(g, `Hole ${n + 1}/9`, 18, 40, 26, 'left'); art.text(g, `Par ${holes[n].par}`, W / 2, 40, 24, 'center', '#ffe27a'); art.text(g, `Strokes ${strokes}`, W - 18, 40, 26, 'right', strokes > 5 ? '#ffb0a0' : '#ffffff')
    if (!n && !strokes) art.text(g, 'Pull back, then let go', W / 2, 582, 24)
    if (sunk > 0) art.text(g, note, W / 2, 300, 48, 'center', '#ffe27a')
  }

  return {
    state: () => ({ hole: holes[n], n, ball, pull, moving, sunk, time, holed: sunk > 0 && strokes < 8 }),
    hud,
    at: () => holes[n].cup,
    start() { holes = HOLES.map((h) => (Math.random() < 0.5 ? mirror(h) : h)); n = 0; points = 0; total = 0; time = 0; held = new Set(); note = ''; tee() },
    update(dt) {
      time += dt
      if (sunk > 0) { sunk -= dt; if (sunk <= 0) { if (n === 8) return end(`Nine holes in ${total} strokes. Par is ${holes.reduce((a, h) => a + h.par, 0)}.`); n++; tee() } return }
      if (!moving) {
        const s = 70 * dt
        if (held.has('arrowleft')) pull.x += s
        if (held.has('arrowright')) pull.x -= s
        if (held.has('arrowup')) pull.y += s
        if (held.has('arrowdown')) pull.y -= s
        limit()
      }
      let result
      for (let i = 0; i < 4 && result !== 'in'; i++) { const r = roll(ball, holes[n], time - dt + dt * (i + 1) / 4, dt / 4); if (r) result = r }
      if (result === 'in') {
        const over = strokes - holes[n].par
        ball.vx = ball.vy = 0; ball.x = holes[n].cup[0]; ball.y = holes[n].cup[1]; moving = false
        beep(880, 0.4); return finish(strokes <= 1 ? 'Hole in one!' : NAMES[over] && over < 1 ? NAMES[over] : over === 1 ? NAMES[1.5] : 'In the cup', strokes <= 1 ? 10 : Math.max(1, 5 - over))
      }
      if (result === 'hit') { fx.puff(ball.x, ball.y, '#ffffff', 4); beep(210, 0.05, 'triangle') }
      if (moving && Math.hypot(ball.vx, ball.vy) < 5) { ball.vx = ball.vy = 0; moving = false; if (strokes >= 8) { beep(140, 0.3); finish('Next hole', 0) } }
    },
    draw(g) {
      const c = g.raw, h = holes[n]; art.sky(g, '#ffd0dc', '#ffb0c8'); art.frame(g, 70, 60, 460, 500, '#8a4b2a', '#8fe0b0', 12)
      const box = (hex, [x, y, w, k]) => { g.fillStyle = hex; g.beginPath(); g.roundRect(x, y, w, k, 8); g.fill() }
      h.syrup?.forEach((s) => box('#c97a2e', s)); h.fans?.forEach((s) => box('#7fd8ff', s)); h.walls?.forEach((s) => box('#7a4630', s)); h.movers?.forEach((m) => box('#ff6f9c', [moverAt(m, time), m.y, m.w, m.h]))
      h.bumpers?.forEach(([x, y, r]) => { g.fillStyle = '#ff5a7a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() })
      c.fillStyle = '#2b1540'; c.beginPath(); c.arc(...h.cup, CUP, 0, 7); c.fill()
      if (!moving && sunk <= 0) for (let i = 1; i < 9; i++) { c.fillStyle = `rgba(255,255,255,${1 - i * 0.1})`; c.beginPath(); c.arc(ball.x - pull.x * 0.25 * i, ball.y - pull.y * 0.25 * i, 5, 0, 7); c.fill() }
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ball.x, ball.y, BALL, 0, 7); g.fill(); hud(g)
    },
    down(x, y) { if (!moving && !sunk) from = [x, y] },
    move(x, y) { if (from) { pull = { x: x - from[0], y: y - from[1] }; limit() } },
    up(cancelled) { held.clear(); if (from && !cancelled) hit(); from = null },
    key(k, isDown) { if (k === ' ') { if (isDown) hit() } else if (isDown) held.add(k); else held.delete(k) },
  }
}
