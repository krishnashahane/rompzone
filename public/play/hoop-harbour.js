const GRAVITY = 900
const RIM = 36
const BALL = 21

export default function hoopHarbour({ art, fx, W, H, rnd, score, end, beep, say }) {
  let ball, hoop, pull, from, points, misses, streak, time, held, note, noteTime

  function set() {
    ball = { x: rnd(140, 460), y: 505, vx: 0, vy: 0, live: false, clean: true, age: 0 }
    pull = { x: 0, y: 150 }
    from = null
  }
  function move() { hoop = { base: rnd(110, 490), x: 0, y: rnd(170, 290), swing: Math.min(130, Math.max(0, points - 6) * 6), phase: rnd(0, 6) } }
  function limit() { const len = Math.hypot(pull.x, pull.y); if (len > 205) { pull.x *= 205 / len; pull.y *= 205 / len } }
  function launch() {
    if (ball.live || pull.y < 40) return
    Object.assign(ball, { vx: -pull.x * 5, vy: -pull.y * 5, live: true })
    beep(300, 0.1)
  }
  function hud(g) { art.hearts(g, 3 - misses); if (noteTime > 0) art.text(g, note, W / 2, 100, 40, 'center', '#ffe27a'); else if (!points && !ball.live) art.text(g, 'Pull back, then let go', W / 2, 580, 24) }
  function tell(text) { note = text; noteTime = 1.1; say(text) }

  return {
    state: () => ({ ball, hoop, pull, time, noteTime, RIM, BALL, GRAVITY }),
    hud,
    wide: true,
    at: () => [hoop.x, hoop.y],
    start() { points = 0; misses = 0; streak = 0; time = 0; held = new Set(); note = ''; noteTime = 0; set(); move() },
    update(dt) {
      time += dt; noteTime -= dt
      hoop.x = Math.max(70, Math.min(530, hoop.base + Math.sin(time * 1.1 + hoop.phase) * hoop.swing))
      if (!ball.live) {
        const s = 130 * dt
        if (held.has('arrowleft')) pull.x += s
        if (held.has('arrowright')) pull.x -= s
        if (held.has('arrowup')) pull.y += s
        if (held.has('arrowdown')) pull.y = Math.max(40, pull.y - s)
        limit()
        return
      }
      // Small steps keep fast balls from passing through the rim.
      for (let i = 0; i < 4; i++) {
        const h = dt / 4
        const before = ball.y
        ball.vy += GRAVITY * h
        ball.x += ball.vx * h; ball.y += ball.vy * h
        if (ball.x < BALL || ball.x > W - BALL) { ball.x = Math.max(BALL, Math.min(W - BALL, ball.x)); ball.vx *= -0.75 }
        for (const side of [-RIM, RIM]) {
          const dx = ball.x - hoop.x - side, dy = ball.y - hoop.y
          const gap = Math.hypot(dx, dy)
          if (gap >= BALL + 4 || !gap) continue
          const nx = dx / gap, ny = dy / gap
          const dot = ball.vx * nx + ball.vy * ny
          if (dot < 0) { ball.vx -= 1.6 * dot * nx; ball.vy -= 1.6 * dot * ny; if (ball.clean) { beep(210, 0.08, 'triangle'); fx.shake(5) } ball.clean = false }
          ball.x = hoop.x + side + nx * (BALL + 4); ball.y = hoop.y + ny * (BALL + 4)
        }
        if (ball.vy > 0 && before < hoop.y && ball.y >= hoop.y && Math.abs(ball.x - hoop.x) < RIM) {
          streak = ball.clean ? streak + 1 : 0
          const gain = ball.clean ? 1 + Math.min(4, streak) : 1
          points += gain
          score(points); beep(760, 0.25)
          tell(ball.clean ? `Clean! +${gain}` : '+1')
          set(); move()
          return
        }
      }
      ball.age += dt
      if (ball.y > H + 30 || ball.age > 6) {
        misses++; streak = 0; beep(150, 0.2)
        if (misses === 3) return end('Three misses. Aim a little higher than you think.')
        tell('Missed'); set()
      }
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#4a5fe0', '#ff8f9c', '#ffd98a', '#ffd98a')
      art.sun(g, 130, 330, 52, '#fff0a0'); art.cloud(g, art.mod(220 + time * 6, 760) - 80, 120, 1, '#ffd0d8', 0.9); art.cloud(g, art.mod(560 + time * 4, 760) - 80, 220, 0.7, '#ffd0d8', 0.8)
      art.ridge(g, '#9a6fd0', 372, 30, 80, '#e890b0', 0.6)
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(497, 400); g.lineTo(505, 270); g.lineTo(537, 270); g.lineTo(545, 400); g.closePath(); g.fill(); c.fillStyle = '#ff5a5a'; for (const y of [292, 336, 376]) c.fillRect(502 - (y - 292) * 0.05, y, 38 + (y - 292) * 0.1, 17); g.fillStyle = '#ff5a5a'; g.beginPath(); g.moveTo(498, 252); g.lineTo(521, 228); g.lineTo(544, 252); g.closePath(); g.fill(); g.fillStyle = '#ffe27a'; g.fillRect(508, 252, 26, 18); art.glow(g, 521, 260, 80, '#ffe27a', 0.6 + 0.3 * Math.sin(time * 2))
      art.water(g, 388, 150, '#2f8fd8')
      const bx = art.mod(time * 14, 760) - 80; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(bx, 372); g.lineTo(bx, 418); g.lineTo(bx + 34, 418); g.closePath(); g.fill(); g.fillStyle = '#e8456a'; g.beginPath(); g.moveTo(bx - 28, 421); g.lineTo(bx + 40, 421); g.lineTo(bx + 28, 437); g.lineTo(bx - 18, 437); g.closePath(); g.fill()
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#b8743f' : '#c9834a'; g.beginPath(); g.roundRect(i * 70 - 14, 528, 68, 90, 5); g.fill() }
      g.fillStyle = '#8a5430'; g.beginPath(); g.roundRect(-20, 520, 640, 17, 6); g.fill()
      c.strokeStyle = '#4a3a8c'; c.lineWidth = 5; c.beginPath(); c.moveTo(hoop.x, -10); c.lineTo(hoop.x, hoop.y - 100); c.stroke()
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(hoop.x - 58, hoop.y - 102, 116, 82, 9); g.fill(); c.strokeStyle = '#ff5a5a'; c.lineWidth = 5; c.strokeRect(hoop.x - 24, hoop.y - 68, 48, 34)
      c.strokeStyle = '#a8292a'; c.lineWidth = 8; c.beginPath(); c.ellipse(hoop.x, hoop.y, RIM, 9, 0, Math.PI, 0); c.stroke()
      if (!ball.live && pull.y >= 40) for (let i = 1; i < 10; i++) { const t = i * 0.055; c.globalAlpha = 1 - i * 0.08; c.fillStyle = '#ffffff'; c.strokeStyle = '#4a3a8c'; c.lineWidth = 2; c.beginPath(); c.arc(ball.x - pull.x * 5 * t, ball.y - pull.y * 5 * t + GRAVITY * t * t / 2, 7 - i * 0.4, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1 }
      art.shadow(g, ball.x, 526, 24 - Math.max(0, 505 - ball.y) * 0.03, 5)
      c.save(); c.translate(ball.x, ball.y); c.rotate(ball.x / 40); g.fillStyle = '#ff8a2a'; g.beginPath(); g.arc(0, 0, BALL, 0, 7); g.fill(); c.strokeStyle = '#7a2f1a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-BALL, 0); c.lineTo(BALL, 0); c.moveTo(0, -BALL); c.lineTo(0, BALL); c.moveTo(-15, -15); c.quadraticCurveTo(-4, 0, -15, 15); c.moveTo(15, -15); c.quadraticCurveTo(4, 0, 15, 15); c.stroke(); c.restore()
      const sway = noteTime > 0.7 ? Math.sin(time * 30) * 4 : 0
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(hoop.x + i * 9, hoop.y + 6); c.lineTo(hoop.x + i * 5 + sway, hoop.y + 52) } for (const [y, w] of [[20, 30], [35, 25], [50, 21]]) { c.moveTo(hoop.x - w + sway * 0.6, hoop.y + y); c.lineTo(hoop.x + w + sway * 0.6, hoop.y + y) } c.stroke()
      c.strokeStyle = '#ff4b3e'; c.lineWidth = 9; c.beginPath(); c.ellipse(hoop.x, hoop.y, RIM, 9, 0, 0, Math.PI); c.stroke(); c.strokeStyle = '#ffb0a0'; c.lineWidth = 3; c.beginPath(); c.ellipse(hoop.x, hoop.y - 1, RIM, 9, 0, 0.3, 2.2); c.stroke()
      hud(g)
    },
    down(x, y) { if (!ball.live) from = [x, y] },
    move(x, y) { if (from && !ball.live) { pull = { x: x - from[0], y: Math.max(0, y - from[1]) }; limit() } },
    up(cancelled) { held.clear(); if (from && !cancelled) launch(); from = null },
    key(k, isDown) { if (k === ' ') { if (isDown) launch() } else if (isDown) held.add(k); else held.delete(k) },
  }
}
