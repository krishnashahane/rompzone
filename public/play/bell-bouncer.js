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

export default function bellBouncer({ W, H, score, end, beep, say }) {
  let level, number, points, shots, angle, aiming, turn, shot, step, rung, wait

  function next() { level = makeLevel(Math.min(9, 2 + number)); number++; shots = level.shots; rung = new Set(); shot = null; wait = 0; say(`Level ${number}. ${level.bells.length} bells, ${shots} shots.`) }
  function fire() { if (shot || wait > 0 || shots < 1) return; shots--; shot = fly(level, angle); step = 0; beep(300, 0.1) }
  function point(x, y) { angle = Math.max(-Math.PI + 0.15, Math.min(-0.15, Math.atan2(Math.min(y, START[1] - 8) - START[1], x - START[0]))) }

  return {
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
      g.fillStyle = '#5b2b3a'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#73394b'; g.fillRect(12, 62, W - 24, H - 62)
      g.fillStyle = '#fff'; g.font = '600 20px system-ui'; g.fillText('Level ' + number, 20, 40)
      g.textAlign = 'right'; g.fillText('Shots left: ' + shots, W - 20, 40)
      for (const b of level.bumpers) { g.fillStyle = '#7be0b5'; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.strokeStyle = '#17324d'; g.lineWidth = 5; g.beginPath(); g.arc(b.x, b.y, b.r - 9, 0, 7); g.stroke() }
      level.bells.forEach((b, i) => {
        g.globalAlpha = rung.has(i) ? 0.2 : 1
        g.fillStyle = '#ffd166'; g.beginPath(); g.arc(b.x, b.y - 3, 14, Math.PI, 0); g.lineTo(b.x + 18, b.y + 12); g.lineTo(b.x - 18, b.y + 12); g.fill()
        g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y + 15, 5, 0, 7); g.fill()
        g.globalAlpha = 1
      })
      if (!shot && wait <= 0) { g.fillStyle = '#ffffffb0'; fly(level, angle, 330).path.forEach(([x, y], i) => { if (i % 6 === 5) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill() } }) }
      g.save(); g.translate(...START); g.rotate(angle); g.fillStyle = '#17324d'; g.beginPath(); g.roundRect(-20, -17, 58, 34, 12); g.fill(); g.restore()
      g.fillStyle = '#ff7a6b'; g.beginPath(); g.arc(START[0], START[1] + 6, 26, 0, 7); g.fill()
      if (shot) { g.fillStyle = '#fff'; g.beginPath(); g.arc(...shot.path[step], BALL, 0, 7); g.fill() }
      if (wait > 0) { g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 40px system-ui'; g.fillText('All rung!', W / 2, 480) }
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
