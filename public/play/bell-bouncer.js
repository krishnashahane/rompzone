const START = [300, 556]
const BALL = 10
const BELL = 18

// Follow one shot. The same angle always gives the same path.
export function fly(level, angle, length = 1700) {
  let [x, y] = START
  let dx = Math.cos(angle), dy = Math.sin(angle)
  const path = [[x, y]]
  const hits = []
  for (let d = 0; d < length; d += 4) {
    x += dx * 4; y += dy * 4
    if (x < 22 || x > 578) { dx = -dx; x = Math.max(22, Math.min(578, x)) }
    if (y < 72) { dy = -dy; y = 72 }
    for (const b of level.bumpers) {
      const nx = x - b.x, ny = y - b.y
      const gap = Math.hypot(nx, ny)
      if (gap >= b.r + BALL) continue
      const ux = nx / gap, uy = ny / gap
      const dot = dx * ux + dy * uy
      if (dot < 0) { dx -= 2 * dot * ux; dy -= 2 * dot * uy }
      x = b.x + ux * (b.r + BALL); y = b.y + uy * (b.r + BALL)
    }
    path.push([x, y])
    level.bells.forEach((bell, i) => { if (!hits.some((h) => h.i === i) && Math.hypot(x - bell.x, y - bell.y) < BELL + BALL) hits.push({ i, at: path.length - 1 }) })
    if (y > 610) break
  }
  return { path, hits }
}

export function makeLevel(count, random = Math.random) {
  for (;;) {
    const spots = []
    const put = (r, low) => {
      for (let i = 0; i < 80; i++) {
        const s = { x: 60 + random() * 480, y: 110 + random() * low, r }
        if (spots.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > o.r + s.r + 26)) { spots.push(s); return s }
      }
    }
    const bumpers = Array.from({ length: 3 + Math.floor(random() * 3) }, () => put(26 + random() * 18, 300)).filter(Boolean)
    const bells = Array.from({ length: count }, () => put(BELL, 330)).filter(Boolean)
    const level = { bumpers, bells }
    const shots = Array.from({ length: 90 }, (_, i) => new Set(fly(level, -Math.PI + 0.2 + i * (Math.PI - 0.4) / 89).hits.map((h) => h.i)))
    const left = new Set(bells.keys())
    let used = 0
    while (left.size) {
      const best = shots.reduce((a, b) => (left.intersection(b).size > left.intersection(a).size ? b : a))
      if (!left.intersection(best).size) break
      for (const i of best) left.delete(i)
      used++
    }
    if (!left.size && used <= 4) return { ...level, shots: used + 2 }
  }
}

export default function bellBouncer({ art, W, H, score, end, beep, say }) {
  let level, number, points, shots, angle, aiming, turn, shot, step, rung, wait

  function next() { level = makeLevel(Math.min(9, 2 + number)); number++; shots = level.shots; rung = new Set(); shot = null; wait = 0; say(`Level ${number}. ${level.bells.length} bells, ${shots} shots.`) }
  function fire() { if (shot || wait > 0 || shots < 1) return; shots--; shot = fly(level, angle); step = 0; beep(300, 0.1) }
  function point(x, y) { angle = Math.max(-Math.PI + 0.15, Math.min(-0.15, Math.atan2(Math.min(y, START[1] - 8) - START[1], x - START[0]))) }

  return {
    at: () => (shot ? shot.path[step] : START),
    start() { number = 0; points = 0; angle = -Math.PI / 2; aiming = false; turn = 0; next() },
    update(dt) {
      if (wait > 0) { wait -= dt; if (wait <= 0) next(); return }
      if (turn && !shot) angle = Math.max(-Math.PI + 0.15, Math.min(-0.15, angle + turn * dt * 0.9))
      if (!shot) return
      const before = step
      step = Math.min(shot.path.length - 1, step + Math.round(dt * 230))
      for (const h of shot.hits) if (h.at > before && h.at <= step && !rung.has(h.i)) { rung.add(h.i); points++; score(points); beep(620 + rung.size * 70, 0.25) }
      if (rung.size === level.bells.length) { points += shots * 2; score(points); shot = null; wait = 0.8; return }
      if (step === shot.path.length - 1) { shot = null; if (!shots) end(`You reached level ${number}. Bank shots off the bumpers ring more bells.`) }
    },
    draw(g) {
      const c = g.raw, t = art.T()
      art.sky(g, '#6a2fc0', '#b83a9c', '#ff6a7a')
      c.save(); c.translate(300, 640); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(255,220,120,.07)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 900, Math.PI + i * 0.1963, Math.PI + (i + 1) * 0.1963); c.fill() } c.restore()
      c.fillStyle = 'rgba(40,14,90,.35)'; c.beginPath(); c.roundRect(12, 62, W - 24, H, 22); c.fill(); g.strokeStyle = '#ffc23d'; g.lineWidth = 11; g.beginPath(); g.roundRect(8, 58, W - 16, H + 40, 24); g.stroke()
      for (let i = 0; i < 44; i++) { const p = i < 12 ? [8, 590 - i * 45] : i < 32 ? [36 + (i - 12) * 27.8, 58] : [592, 95 + (i - 32) * 45], on = (i + Math.floor(t * 3)) % 3 === 0; if (on) art.glow(g, ...p, 20, '#fff6b0', 0.9); c.fillStyle = on ? '#fffce0' : '#e8783d'; c.beginPath(); c.arc(...p, 4.5, 0, 7); c.fill() }
      art.text(g, 'Level ' + number, 22, 38, 25, 'left'); art.text(g, 'Balls: ' + shots, W - 22, 38, 25, 'right', shots < 2 ? '#ffb0a0' : '#ffffff')
      for (const b of level.bumpers) { art.shadow(g, b.x + 4, b.y + 9, b.r, b.r); g.fillStyle = '#1fc8b0'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(b.x, b.y, b.r * 0.72, 0, 7); g.fill(); g.fillStyle = '#ff5a8a'; g.beginPath(); g.arc(b.x, b.y, b.r * 0.5, 0, 7); g.fill(); art.eyes(g, b.x, b.y - 1, b.r * 0.19, b.r * 0.15, shot ? Math.sign(shot.path[step][0] - b.x) : 0, 0) }
      level.bells.forEach((b, i) => {
        const hit = rung.has(i), sway = hit ? 0 : Math.sin(t * 3 + i) * 0.12; c.globalAlpha = hit ? 0.25 : 1; if (!hit) art.glow(g, b.x, b.y, 48, '#ffe27a', 0.6)
        c.save(); c.translate(b.x, b.y - 18); c.rotate(sway); g.fillStyle = '#c97a1a'; g.beginPath(); g.arc(0, 36, 6.5, 0, 7); g.fill(); g.fillStyle = '#ffc52e'; g.beginPath(); g.moveTo(-6, 0); g.bezierCurveTo(-22, 6, -13, 24, -23, 33); g.lineTo(23, 33); g.bezierCurveTo(13, 24, 22, 6, 6, 0); g.closePath(); g.fill(); g.fillStyle = '#ff5a6e'; g.beginPath(); g.ellipse(-8, -1, 9, 5, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(8, -1, 9, 5, -0.4, 0, 7); g.fill(); c.restore(); c.globalAlpha = 1
      })
      if (!shot && wait <= 0) fly(level, angle, 330).path.forEach(([x, y], i) => { if (i % 6 === 5) { c.fillStyle = `rgba(255,255,255,${1 - i / 110})`; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill() } })
      art.shadow(g, START[0], 594, 58, 10); c.save(); c.translate(...START); c.rotate(angle); g.fillStyle = '#5a3fd0'; g.beginPath(); g.roundRect(-26, -23, 78, 46, 15); g.fill(); g.fillStyle = '#ffc23d'; g.beginPath(); g.roundRect(42, -27, 15, 54, 6); g.fill(); c.restore()
      g.fillStyle = '#ff5a6e'; g.beginPath(); g.arc(START[0], START[1] + 12, 31, 0, 7); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(START[0], START[1] + 12, 13, 0, 7); g.fill()
      if (shot) { for (let k = 14; k > 0; k--) { const q = shot.path[Math.max(0, step - k * 3)]; c.fillStyle = `rgba(255,255,255,${0.4 - k * 0.026})`; c.beginPath(); c.arc(...q, BALL * (1 - k * 0.05), 0, 7); c.fill() } g.fillStyle = '#ffffff'; g.beginPath(); g.arc(...shot.path[step], BALL + 1, 0, 7); g.fill() }
      if (wait > 0) art.text(g, 'All rung!', W / 2, 470, 54, 'center', '#ffe27a')
    },
    down(x, y) { if (!shot) { aiming = true; point(x, y) } },
    move(x, y) { if (!shot) point(x, y) },
    up(cancelled) { if (aiming && !cancelled) fire(); aiming = false; if (cancelled) turn = 0 },
    key(k, isDown) {
      if (k === 'arrowleft') turn = isDown ? -1 : 0
      if (k === 'arrowright') turn = isDown ? 1 : 0
      if (k === ' ' && isDown) fire()
    },
  }
}
