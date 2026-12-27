const HALF = 0.62
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function cometKeeper({ W, rnd, score, end, beep }) {
  const C = W / 2
  let angle, items, lives, points, clock, next, turn, flash

  return {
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
          if (it.kind === 'seed') { points += 3; beep(880, 0.2) } else { lives--; flash = 0.3; beep(110, 0.3, 'sawtooth') }
        }
      }
      score(points)
      items = items.filter((it) => !it.gone && it.d < 470)
      if (lives <= 0) end('Too many comets reached your moon.')
    },
    draw(g) {
      g.fillStyle = '#ffffff50'
      for (let i = 0; i < 60; i++) g.fillRect((i * 173) % W, (i * 97) % W, 2, 2)
      g.translate(C, C)
      g.fillStyle = flash ? '#ff7a6b' : '#dfe7ee'
      g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill()
      g.fillStyle = '#b4c3d0'
      for (const [x, y, r] of [[-15, -12, 9], [14, 8, 12], [-8, 22, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
      g.strokeStyle = '#7be0b5'; g.lineWidth = 12; g.lineCap = 'round'
      g.beginPath(); g.arc(0, 0, 98, angle - HALF, angle + HALF); g.stroke()
      for (const it of items) {
        const x = Math.cos(it.a) * it.d
        const y = Math.sin(it.a) * it.d
        if (it.kind === 'comet') {
          g.strokeStyle = '#ff7a6b80'; g.lineWidth = 9
          g.beginPath(); g.moveTo(x, y); g.lineTo(Math.cos(it.a) * (it.d + 36), Math.sin(it.a) * (it.d + 36)); g.stroke()
          g.fillStyle = '#ff7a6b'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill()
        } else {
          g.save(); g.translate(x, y); g.rotate(Math.PI / 4)
          g.fillStyle = '#ffd166'; g.fillRect(-10, -10, 20, 20)
          g.fillStyle = '#17324d'; g.fillRect(-3, -3, 6, 6); g.restore()
        }
      }
      g.translate(-C, -C)
      g.fillStyle = '#fff'; g.font = '600 18px system-ui'
      g.fillText('Lives: ' + Math.max(0, lives), 20, 34)
    },
    down(x, y) { angle = Math.atan2(y - C, x - C) },
    move(x, y) { angle = Math.atan2(y - C, x - C) },
    up() { turn.left = turn.right = false },
    key(k, isDown) { if (k === 'arrowleft') turn.left = isDown; if (k === 'arrowright') turn.right = isDown },
  }
}
