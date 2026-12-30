const HALF = 0.62
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function cometKeeper({ art, fx, W, rnd, score, end, beep }) {
  const C = W / 2
  let angle, items, lives, points, clock, next, turn, flash

  return {
    state: () => ({ angle, items, lives, flash, clock, HALF }),
    wide: true,
    hud(g) { art.hearts(g, lives) },
    at: () => [C + Math.cos(angle) * 100, C + Math.sin(angle) * 100],
    start() { angle = -Math.PI / 2; items = []; lives = 3; points = 0; clock = 0; next = 0.6; turn = { left: false, right: false }; flash = 0 },
    update(dt) {
      clock += dt
      next -= dt
      flash = Math.max(0, flash - dt)
      angle += ((turn.right ? 1 : 0) - (turn.left ? 1 : 0)) * 4.6 * dt
      if (next <= 0) {
        const a = rnd(-Math.PI, Math.PI)
        items.push({ a, d: 430, prev: 430, v: rnd(105, 135) + Math.min(150, clock * 1.7), kind: Math.random() < 0.24 ? 'seed' : 'comet' })
        next = Math.max(0.5, 1.45 - clock * 0.012)
      }
      for (const it of items) {
        it.prev = it.d
        it.d += (it.away ? 380 : -it.v) * dt
        if (it.away) continue
        if (it.prev >= 106 && it.d < 106 && Math.abs(wrap(it.a - angle)) < HALF) {
          it.away = true
          if (it.kind === 'comet') { points++; beep(440, 0.1) } else beep(200, 0.15)
        } else if (it.d < 52) {
          it.gone = true
          if (it.kind === 'seed') { points += 3; fx.burst(C, C, '#ffd166', 10); beep(880, 0.2) } else { lives--; flash = 0.3; fx.shake(14); fx.burst(C, C, '#ff7a6b', 16); beep(110, 0.3, 'sawtooth') }
        }
      }
      score(points)
      items = items.filter((it) => !it.gone && it.d < 470)
      if (lives <= 0) end('Too many comets reached your moon.')
    },
    draw(g) {
      const c = g.raw
      art.space(g, clock * 6); art.planet(g, 520, 540, 70, '#c2558f', 4)
      g.translate(C, C)
      art.glow(g, 0, 0, 190, flash ? '#ff5a5a' : '#8fd8ff', 0.5)
      art.planet(g, 0, 0, 50, flash ? '#ff7a6b' : '#d8dcff', 0)
      c.fillStyle = 'rgba(110,110,190,.35)'; for (const [x, y, r] of [[-17, 18, 9], [20, 14, 11], [6, -27, 7], [-27, -13, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
      art.eyes(g, 0, -3, 13, 9, Math.cos(angle), Math.sin(angle)); art.smile(g, 0, 18, 13, !flash)
      c.lineCap = 'round'; for (const [w, h] of [[30, 'rgba(80,255,210,.18)'], [18, 'rgba(80,255,210,.4)'], [9, '#c8fff0']]) { c.strokeStyle = h; c.lineWidth = w; c.beginPath(); c.arc(0, 0, 100, angle - HALF, angle + HALF); c.stroke() }
      for (const it of items) {
        const x = Math.cos(it.a) * it.d, y = Math.sin(it.a) * it.d
        if (it.kind === 'comet') {
          c.save(); c.translate(x, y); c.rotate(it.a); const q = c.createLinearGradient(0, 0, 92, 0); q.addColorStop(0, 'rgba(255,190,70,.95)'); q.addColorStop(0.4, 'rgba(255,90,80,.6)'); q.addColorStop(1, 'rgba(255,60,140,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(50, -10, 94, 0); c.quadraticCurveTo(50, 10, 0, 15); c.fill(); c.restore()
          art.glow(g, x, y, 38, '#ff9a40', 0.7); g.fillStyle = '#d9573f'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); c.fillStyle = 'rgba(90,20,50,.4)'; for (const [a, b] of [[4, 5], [-6, 3], [2, -7]]) { c.beginPath(); c.arc(x + a, y + b, 3.2, 0, 7); c.fill() }
        } else { art.glow(g, x, y, 44, '#ffe27a', 0.75); g.save(); g.translate(x, y); g.rotate(art.T() * 1.5); g.fillStyle = '#ffd23d'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 8 : 18; g.lineTo(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r) } g.closePath(); g.fill(); g.restore() }
      }
      g.translate(-C, -C); art.hearts(g, lives)
    },
    down(x, y) { angle = Math.atan2(y - C, x - C) },
    move(x, y) { angle = Math.atan2(y - C, x - C) },
    up() { turn.left = turn.right = false },
    key(k, isDown) { if (k === 'arrowleft') turn.left = isDown; if (k === 'arrowright') turn.right = isDown },
  }
}
