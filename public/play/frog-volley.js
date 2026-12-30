const FLOOR = 520, NET = 392, FR = 44, BR = 25

export default function frogVolley({ art, fx, W, H, rnd, score, end, beep, say }) {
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

  function hud(g) {
    art.text(g, wins[0], 42, 50, 42, 'center', '#ffd84a'); art.text(g, wins[1], W - 42, 50, 42, 'center', '#ff8a7a')
    if (fresh) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(155, 14, 290, 46, 23); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 18px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 43); art.text(g, friend ? 'Yellow: A, D, W. Red: arrow keys.' : 'Drag to move, drag up high to jump', 300, 300, 22) } else art.text(g, wait > 0 ? note : touches === 3 ? 'Last touch!' : friend ? 'First to 5' : 'Up to 3 touches each', 300, 42, 22)
  }

  return {
    state: () => ({ frogs, ball, wait, FLOOR, NET, FR, BR }),
    hud,
    at: () => [ball.x, ball.y],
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
        if (jump && f.y >= FLOOR) { f.vy = -620; fx.puff(f.x, FLOOR, '#a6dc7c', 5); beep(260, 0.06) }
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
          slack = 0.15; rally++; fx.puff(ball.x - nx * BR, ball.y - ny * BR, '#ffffff', 5); beep(460, 0.07)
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
      const c = g.raw, t = art.T()
      art.sky(g, '#38a8f0', '#8fdcf5', '#fff0c0')
      art.sun(g, 500, 110, 32, '#fff0a0'); art.cloud(g, art.mod(100 + t * 7, 760) - 80, 130, 1.1); art.cloud(g, art.mod(420 + t * 5, 760) - 80, 190, 0.75)
      art.ridge(g, '#6fc0a8', 400, 40, 90, '#a8dca0', 0.4); art.ridge(g, '#4aa86a', 460, 26, 320, '#7fd070')
      for (let i = 0; i < 7; i++) art.pine(g, 20 + i * 96, 478, 0.9 + art.noise(i) * 0.4, '#38a070')
      art.water(g, 474, 130, '#2fa0c8')
      for (let i = 0; i < 12; i++) { const x = i < 6 ? i * 11 : 545 + (i - 6) * 11; c.strokeStyle = '#4a9a4a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 600); c.quadraticCurveTo(x, 520, x + Math.sin(t + i) * 6, 440 + (i % 3) * 18); c.stroke(); g.fillStyle = '#9a5a34'; g.beginPath(); g.roundRect(x - 5 + Math.sin(t + i) * 6, 424 + (i % 3) * 18, 11, 30, 5); g.fill() }
      for (const x of [150, 450]) { art.shadow(g, x, FLOOR + 22, 146, 21, 0.3); g.fillStyle = '#3fb85a'; g.beginPath(); g.ellipse(x, FLOOR + 10, 144, 20, 0, 0, 7); g.fill(); c.strokeStyle = 'rgba(255,255,200,.35)'; c.lineWidth = 3; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x, FLOOR + 10); c.lineTo(x + k * 58, FLOOR + 10 + (k % 2 ? 15 : -12)); c.stroke() } }
      g.fillStyle = '#b8743f'; g.beginPath(); g.roundRect(293, NET, 14, 150, 7); g.fill(); g.fillStyle = '#ff7fb8'; g.beginPath(); g.arc(300, NET, 11, 0, 7); g.fill()
      frogs.forEach((f, i) => {
        const air = f.y < FLOOR, a = Math.atan2(ball.y - f.y + 60, ball.x - f.x), s = i ? -1 : 1, body = i ? '#38b8a0' : '#5cc850'
        art.shadow(g, f.x, FLOOR + 6, 42 - (FLOOR - f.y) * 0.1, 8)
        g.save(); g.translate(f.x, f.y); g.scale(air ? 0.95 : 1, air ? 1.07 : 1 + Math.sin(t * 5 + i) * 0.02)
        for (const k of [-1, 1]) { g.fillStyle = body; g.beginPath(); g.ellipse(k * 33, air ? 8 : -4, 18, air ? 20 : 11, k * 0.4, 0, 7); g.fill() }
        g.fillStyle = body; g.beginPath(); g.arc(0, -14, FR, Math.PI, 0); g.quadraticCurveTo(FR + 4, 7, 0, 7); g.quadraticCurveTo(-FR - 4, 7, -FR, -14); g.fill()
        c.fillStyle = 'rgba(255,255,220,.6)'; c.beginPath(); c.ellipse(0, -5, 27, 12, 0, 0, 7); c.fill()
        g.fillStyle = f.color; g.beginPath(); g.roundRect(-41, -47, 82, 12, 5); g.fill(); g.beginPath(); g.moveTo(-s * 40, -44); g.lineTo(-s * 60, -53 + Math.sin(t * 8) * 4); g.lineTo(-s * 56, -36); g.closePath(); g.fill()
        for (const k of [-1, 1]) { g.fillStyle = body; g.beginPath(); g.arc(k * 20, -58, 16, 0, 7); g.fill() } art.eyes(g, 0, -59, 20, 11, Math.cos(a), Math.sin(a)); art.smile(g, 0, -20, 26); c.fillStyle = 'rgba(255,120,150,.5)'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 27, -23, 7, 5, 0, 0, 7); c.fill() }
        g.restore()
      })
      c.save(); c.translate(ball.x, ball.y); c.rotate(ball.x / 38); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, BR, 0, 7); g.fill(); for (const [k, hex] of [[0, '#ff5a6e'], [2.09, '#ffc23d'], [4.19, '#3fa8ff']]) { c.fillStyle = hex; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, BR - 1, k, k + 1.05); c.fill() } c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(ball.x - 8, ball.y - 11, 8, 5, -0.6, 0, 7); c.fill()
      hud(g)
    },
    down(x, y) { if (fresh && y < 64) return toggle(); if (!friend) { fresh = false; aim = [x, y] } },
    move(x, y) { if (aim) aim = [x, y] },
    up(cancelled) { aim = null; if (cancelled) held.clear() },
    key(k, isDown) { if (k === 'm' && isDown) return toggle(); if (!['a', 'd', 'w', 'arrowleft', 'arrowright', 'arrowup'].includes(k)) return; if (isDown) { held.add(k); fresh = false } else held.delete(k) },
  }
}
