const FLOOR = 520, NET = 392, FR = 44, BR = 25

export default function frogVolley({ W, H, rnd, score, end, beep, say }) {
  let frogs, ball, wins, held, aim, fresh, wait, note, serve, rally, touches, last, slack, slip
  let friend = false

  function set() { frogs = [{ x: 150, y: FLOOR, vy: 0, color: '#ffd166' }, { x: 450, y: FLOOR, vy: 0, color: '#ff7a6b' }]; ball = { x: serve ? 450 : 150, y: 230, vx: 0, vy: 0 }; wait = 0; aim = null; rally = 0; touches = 0; last = -1; slack = 0; slip = 0 }
  function point(w, why) { wins[w]++; serve = w; score(wins[0]); note = why + `Point for ${w ? 'red' : 'yellow'}`; say(note); beep(w && !friend ? 160 : 760, 0.3); wait = 1.3 }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }
  function guess() {
    let { x, y, vx, vy } = ball
    for (let i = 0; i < 180 && y < FLOOR - 90; i++) { vy += 620 / 60; x += vx / 60; y += vy / 60; if (x < BR || x > W - BR) { vx = -vx; x = Math.max(BR, Math.min(W - BR, x)) } }
    return x
  }

  return {
    rawKeys: true,
    start() { wins = [0, 0]; held = new Set(); fresh = true; serve = 0; note = ''; set() },
    update(dt) {
      if (fresh) return
      if (wait > 0) {
        wait -= dt
        if (wait <= 0) { if (wins[1] === 5 || (friend && wins[0] === 5)) return end(friend ? `${wins[0] > wins[1] ? 'Yellow' : 'Red'} wins, ${Math.max(...wins)} to ${Math.min(...wins)}.` : `You won ${wins[0]} ${wins[0] === 1 ? 'point' : 'points'} before the computer won five.`); set() }
        return
      }
      frogs.forEach((f, i) => {
        let go = 0, jump = false
        const keys = friend ? [i ? ['arrowleft', 'arrowright', 'arrowup'] : ['a', 'd', 'w']] : i ? [] : [['a', 'd', 'w'], ['arrowleft', 'arrowright', 'arrowup']]
        for (const [l, r, u] of keys) { if (held.has(l)) go = -1; if (held.has(r)) go = 1; if (held.has(u)) jump = true }
        let speed = 340
        if (!i && aim && !friend) { if (Math.abs(aim[0] - f.x) > 6) go = Math.max(-1, Math.min(1, (aim[0] - f.x) / 25)); jump ||= aim[1] < 360 }
        if (i && !friend) {
          const skill = Math.min(1, wins[0] / 10)
          const to = ball.x > 290 || ball.vx > 60 ? guess() + 17 + slip : 440
          speed = 215 + skill * 110
          if (Math.abs(to - f.x) > 7) go = Math.sign(to - f.x)
          jump = Math.abs(ball.x - f.x) < 60 && ball.y > 290 && ball.y < 400 && ball.x > 310 && Math.random() < 0.04 + skill * 0.1
        }
        f.x += go * speed * dt
        f.x = i ? Math.max(306 + FR, Math.min(W - FR, f.x)) : Math.max(FR, Math.min(294 - FR, f.x))
        if (jump && f.y >= FLOOR) { f.vy = -620; beep(260, 0.06) }
        f.vy += 1650 * dt; f.y += f.vy * dt
        if (f.y > FLOOR) { f.y = FLOOR; f.vy = 0 }
      })
      for (let step = 0; step < 3; step++) {
        const h = dt / 3 * Math.min(1.6, 1 + rally * 0.03)
        slack -= dt / 3
        ball.vy += 620 * h; ball.x += ball.vx * h; ball.y += ball.vy * h
        if (ball.x < BR || ball.x > W - BR) { ball.x = Math.max(BR, Math.min(W - BR, ball.x)); ball.vx *= -0.9 }
        if (ball.y < BR + 50) { ball.y = BR + 50; ball.vy = Math.abs(ball.vy) * 0.7 }
        for (const [i, f] of frogs.entries()) {
          const dx = ball.x - f.x, dy = ball.y - (f.y - 14), d = Math.hypot(dx, dy) || 1
          if (d >= FR + BR || dy > 20) continue
          const nx = dx / d, ny = dy / d
          ball.x = f.x + nx * (FR + BR); ball.y = f.y - 14 + ny * (FR + BR)
          const out = Math.min(610, Math.max(440, Math.hypot(ball.vx, ball.vy) * 0.8) + (f.vy < 0 ? 70 : 0))
          ball.vx = nx * out + rnd(-12, 12); ball.vy = ny * out
          if (slack > 0) continue
          slack = 0.15; rally++; beep(460, 0.07)
          touches = last === i ? touches + 1 : 1; last = i
          slip = rnd(-1, 1) * (52 - Math.min(30, wins[0] * 3))
          if (touches > 3) return point(1 - i, 'Four touches! ')
        }
        if (ball.y > NET && Math.abs(ball.x - 300) < BR + 6) { const s = ball.x < 300 ? -1 : 1; ball.x = 300 + s * (BR + 6); ball.vx = s * Math.abs(ball.vx) * 0.8 } else {
          const dx = ball.x - 300, dy = ball.y - NET, d = Math.hypot(dx, dy) || 1
          if (d < BR + 6) { const nx = dx / d, ny = dy / d, dot = ball.vx * nx + ball.vy * ny; if (dot < 0) { ball.vx -= 1.7 * dot * nx; ball.vy -= 1.7 * dot * ny } ball.x = 300 + nx * (BR + 6); ball.y = NET + ny * (BR + 6) }
        }
        if (ball.y > FLOOR - BR) {
          return point(ball.x < 300 ? 1 : 0, '')
        }
      }
    },
    draw(g) {
      g.fillStyle = '#9ad6e8'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; for (const [x, y] of [[110, 150], [420, 115]]) { g.beginPath(); g.ellipse(x, y, 52, 17, 0, 0, 7); g.ellipse(x + 18, y - 12, 27, 17, 0, 0, 7); g.fill() }
      g.fillStyle = '#4f9a5b'; g.beginPath(); g.ellipse(150, FLOOR + 42, 190, 50, 0, 0, 7); g.ellipse(450, FLOOR + 42, 190, 50, 0, 0, 7); g.fill(); g.fillStyle = '#2c7f91'; g.fillRect(0, FLOOR + 35, W, 60)
      g.fillStyle = '#8a5434'; g.beginPath(); g.roundRect(294, NET, 12, FLOOR - NET + 20, 6); g.fill(); g.fillStyle = '#d98ab0'; g.beginPath(); g.arc(300, NET, 9, 0, 7); g.fill()
      frogs.forEach((f, i) => {
        g.fillStyle = '#5bb36a'; g.beginPath(); g.arc(f.x, f.y - 14, FR, Math.PI, 0); g.quadraticCurveTo(f.x + FR + 6, f.y + 4, f.x, f.y + 4); g.quadraticCurveTo(f.x - FR - 6, f.y + 4, f.x - FR, f.y - 14); g.fill()
        g.fillStyle = f.color; g.fillRect(f.x - 38, f.y - 36, 76, 9)
        for (const s of [-1, 1]) { g.fillStyle = '#5bb36a'; g.beginPath(); g.arc(f.x + s * 19, f.y - 54, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(f.x + s * 19, f.y - 55, 9, 0, 7); g.fill(); g.fillStyle = '#17324d'; const a = Math.atan2(ball.y - f.y + 55, ball.x - f.x); g.beginPath(); g.arc(f.x + s * 19 + Math.cos(a) * 4, f.y - 55 + Math.sin(a) * 4, 4, 0, 7); g.fill() }
        g.textAlign = 'center'; g.fillStyle = '#17324d'; g.font = '800 18px system-ui'; g.fillText(friend || !i ? i + 1 : 'C', f.x, f.y - 8)
      })
      g.fillStyle = '#ff9d5c'; g.beginPath(); g.arc(ball.x, ball.y, BR, 0, 7); g.fill(); g.strokeStyle = '#17324d'; g.lineWidth = 3; g.beginPath(); g.arc(ball.x, ball.y, BR, 0, 7); g.moveTo(ball.x, ball.y - BR); g.quadraticCurveTo(ball.x + 14, ball.y, ball.x, ball.y + BR); g.stroke()
      g.fillStyle = '#17324d'; g.textAlign = 'center'; g.font = '800 34px system-ui'; g.fillText(wins[0], 40, 44); g.fillText(wins[1], W - 40, 44); g.font = '600 17px system-ui'
      if (fresh) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(160, 14, 280, 44, 22); g.fill(); g.fillStyle = '#17324d'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 42); g.fillText(friend ? 'Yellow: A, D, W. Red: arrow keys.' : 'Drag to move, drag up high to jump', 300, 300) } else g.fillText(wait > 0 ? note : touches === 3 ? 'Last touch!' : friend ? 'First to 5' : 'Up to 3 touches each', 300, 42)
    },
    down(x, y) { if (fresh && y < 64) return toggle(); if (!friend) { fresh = false; aim = [x, y] } },
    move(x, y) { if (aim) aim = [x, y] },
    up(cancelled) { aim = null; if (cancelled) held.clear() },
    key(k, isDown) { if (k === 'm' && isDown) return toggle(); if (!['a', 'd', 'w', 'arrowleft', 'arrowright', 'arrowup'].includes(k)) return; if (isDown) { held.add(k); fresh = false } else held.delete(k) },
  }
}
