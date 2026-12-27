const GRAVITY = 900
const RIM = 36
const BALL = 21

export default function hoopHarbour({ W, H, rnd, score, end, beep, say }) {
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
  function tell(text) { note = text; noteTime = 1.1; say(text) }

  return {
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
          if (dot < 0) { ball.vx -= 1.6 * dot * nx; ball.vy -= 1.6 * dot * ny; if (ball.clean) beep(210, 0.08, 'triangle'); ball.clean = false }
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
      g.fillStyle = '#ffb98a'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#ffe3b0'; g.beginPath(); g.arc(120, 330, 60, 0, 7); g.fill()
      g.fillStyle = '#2c7f91'; g.fillRect(0, 370, W, 170)
      g.fillStyle = '#ffffff30'; for (let i = 0; i < 9; i++) g.fillRect((i * 83 + 20) % W, 390 + (i * 37) % 130, 46, 4)
      g.fillStyle = '#8a5434'; g.fillRect(0, 526, W, 74)
      g.fillStyle = '#6d3f26'; for (let x = 60; x < W; x += 75) g.fillRect(x, 526, 4, 74)
      g.strokeStyle = '#17324d'; g.lineWidth = 5; g.beginPath(); g.moveTo(hoop.x, 0); g.lineTo(hoop.x, hoop.y - 86); g.moveTo(hoop.x - RIM, hoop.y); g.lineTo(hoop.x, hoop.y - 86); g.lineTo(hoop.x + RIM, hoop.y); g.stroke()
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath()
      for (let i = -3; i <= 3; i++) { g.moveTo(hoop.x + i * 11, hoop.y); g.lineTo(hoop.x + i * 6, hoop.y + 46) }
      g.stroke()
      if (!ball.live && pull.y >= 40) {
        g.fillStyle = '#17324d'
        for (let i = 1; i < 9; i++) { const t = i * 0.055; g.beginPath(); g.arc(ball.x - pull.x * 5 * t, ball.y - pull.y * 5 * t + GRAVITY * t * t / 2, 5 - i * 0.3, 0, 7); g.fill() }
      }
      g.fillStyle = '#e5603f'; g.beginPath(); g.arc(ball.x, ball.y, BALL, 0, 7); g.fill()
      g.strokeStyle = '#17324d'; g.lineWidth = 2.5; g.beginPath(); g.arc(ball.x, ball.y, BALL, 0, 7); g.moveTo(ball.x - BALL, ball.y); g.lineTo(ball.x + BALL, ball.y); g.moveTo(ball.x, ball.y - BALL); g.lineTo(ball.x, ball.y + BALL); g.stroke()
      g.strokeStyle = '#c23b2e'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(hoop.x - RIM, hoop.y); g.lineTo(hoop.x + RIM, hoop.y); g.stroke()
      g.fillStyle = '#17324d'; g.font = '600 20px system-ui'; g.fillText('Misses: ' + misses + ' of 3', 20, 36)
      g.textAlign = 'center'
      if (noteTime > 0) { g.font = '800 34px system-ui'; g.fillText(note, W / 2, 90) } else if (!points && !ball.live) g.fillText('Pull back, then let go', W / 2, 578 - 230)
    },
    down(x, y) { if (!ball.live) from = [x, y] },
    move(x, y) { if (from && !ball.live) { pull = { x: x - from[0], y: Math.max(0, y - from[1]) }; limit() } },
    up(cancelled) { held.clear(); if (from && !cancelled) launch(); from = null },
    key(k, isDown) { if (k === ' ') { if (isDown) launch() } else if (isDown) held.add(k); else held.delete(k) },
  }
}
