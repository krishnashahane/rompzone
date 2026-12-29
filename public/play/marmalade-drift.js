const LAPS = 3, N = 260
export const TRACKS = [
  { name: 'Toast Bend', points: [[500, 330], [1150, 240], [1800, 400], [2020, 880], [1680, 1240], [1260, 1010], [880, 1060], [760, 1460], [330, 1330], [240, 760]] },
  { name: 'Teapot Twist', points: [[400, 330], [900, 260], [1180, 580], [1520, 300], [2050, 340], [2200, 800], [1760, 1000], [1700, 1380], [1950, 1700], [1450, 1900], [950, 1640], [980, 1120], [520, 1060], [270, 700]] },
  { name: 'Jam Jar Run', points: [[340, 480], [780, 220], [1260, 340], [1290, 820], [1650, 960], [1840, 520], [2260, 640], [2300, 1220], [1880, 1580], [1330, 1400], [900, 1660], [380, 1560], [560, 1010]] },
]
export const RULES = [{ top: 270, half: 66 }, { top: 330, half: 56 }, { top: 385, half: 50 }]
// A smooth closed line through the points, cut into equal steps.
export function trace(points) {
  const raw = [], n = points.length
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n])
    for (let j = 0; j < 40; j++) { const t = j / 40; raw.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))) }
  }
  const far = [0]; for (let i = 1; i <= raw.length; i++) { const p = raw[i % raw.length], q = raw[i - 1]; far.push(far[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])) }
  const length = far.at(-1), line = []; let k = 0
  for (let i = 0; i < N; i++) { const want = i / N * length; while (far[k + 1] < want) k++; const t = (want - far[k]) / (far[k + 1] - far[k]), p = raw[k], q = raw[(k + 1) % raw.length]; line.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }
  line.forEach((p, i) => { const q = line[(i + 1) % N], o = line[(i + N - 1) % N]; p.push(Math.atan2(q[1] - o[1], q[0] - o[0])) })
  line.long = length
  return line
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const clock = (t) => `${t.toFixed(2)}s`

export default function marmaladeDrift(api) {
  const { art, fx, W, H, score, end, beep, say, save, load } = api
  let pick = 0, line, rules, car, laps, lap, total, fresh, held, keys, ghost, ghosts, trail, points, drift, note, noteTime, butter, marks, best, cam
  const P = (x, y) => (fx.map ? [x, y] : [x - cam.x, y - cam.y])
  const slot = () => `${pick}-${api.level}`
  function setup() {
    rules = RULES[api.level]; line = trace(TRACKS[pick].points); line.id = slot()
    const [x, y, h] = line[0]; car = { x, y, h, vx: 0, vy: 0, i: 0, turned: 0, boost: 0, slide: 0, off: false, lost: 0 }
    laps = []; lap = 0; total = 0; points = 0; fresh = true; trail = []; drift = 0; note = ''; noteTime = 0; marks = []; ghosts = load() ?? {}; ghost = ghosts[slot()] ?? null; best = ghost?.time ?? 0
    butter = [0.19, 0.5, 0.81].map((f, k) => { const i = Math.floor(f * N), [bx, by, bh] = line[i], o = [18, -20, 14][k]; return { x: bx - Math.sin(bh) * o, y: by + Math.cos(bh) * o } })
    cam = { x: x - W / 2, y: y - H / 2 }
  }
  function change(i) { if (!fresh) return; pick = (i + TRACKS.length) % TRACKS.length; setup(); beep(520, 0.08); say(TRACKS[pick].name) }
  function tell(text) { note = text; noteTime = 1.3; say(text) }
  function steer() { const l = keys.has('arrowleft') || [...held.values()].includes('l'), r = keys.has('arrowright') || [...held.values()].includes('r'); return { turn: l === r ? 0 : l ? -1 : 1, brake: (l && r) || keys.has('arrowdown') || keys.has(' ') } }
  // Where the best lap was at this moment.
  function shade() {
    if (!ghost || fresh) return null
    const k = lap * 10, i = Math.floor(k), a = ghost.path[i], b = ghost.path[i + 1]; if (!a || !b) return null
    const t = k - i; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, h: a[2] + wrap(b[2] - a[2]) * t }
  }
  function finishLap() {
    const time = lap, faster = !ghost || time < ghost.time, gap = ghost ? time - ghost.time : 0, bonus = Math.max(0, Math.round((line.long / rules.top * 1.7 - time) * 25))
    laps.push(time); points += bonus; score(points)
    if (faster) { ghost = { time, path: trail }; ghosts[slot()] = ghost; best = time; save(ghosts) }
    tell(faster ? (gap ? `Best lap! ${clock(time)}` : `Lap ${clock(time)}`) : `${clock(time)}  +${gap.toFixed(2)}`); beep(faster ? 880 : 520, 0.3)
    trail = []; lap = 0
    if (laps.length === LAPS) end(`${TRACKS[pick].name}: 3 laps in ${clock(total)}, best lap ${clock(Math.min(...laps))}.`)
  }
  function hud(g) {
    const c = g.raw
    art.text(g, `Lap ${Math.min(LAPS, laps.length + 1)}/${LAPS}`, 16, 40, 27, 'left'); art.text(g, clock(lap), W - 16, 40, 27, 'right'); if (best) art.text(g, `Best ${clock(best)}`, W - 16, 66, 18, 'right', '#ffe27a')
    if (fresh) {
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(130, 84, 340, 48, 24); c.fill(); c.fillStyle = '#3a2a6e'; c.font = '700 20px Fredoka, system-ui'; c.textAlign = 'center'; c.fillText(`${TRACKS[pick].name} (tap to change)`, W / 2, 115)
      art.text(g, 'Hold left or right to start', 300, 190, 28); art.text(g, 'Slide through bends, then let go for a boost', 300, 222, 22, 'center', '#ffe27a')
    }
    if (drift > 0.15) { const k = Math.min(1, drift / 1.6); c.fillStyle = 'rgba(27,16,70,.6)'; c.beginPath(); c.roundRect(200, 548, 200, 20, 10); c.fill(); c.fillStyle = k === 1 ? '#ff6a3a' : '#ffc93c'; c.beginPath(); c.roundRect(203, 551, Math.max(14, 194 * k), 14, 7); c.fill(); art.text(g, k === 1 ? 'Full boost!' : 'Drift', 300, 540, 22, 'center', '#ffe27a') }
    if (noteTime > 0) art.text(g, note, 300, 150, 40, 'center', '#ffe27a')
    // Small map
    c.save(); c.translate(500, 505); c.fillStyle = 'rgba(27,16,70,.55)'; c.beginPath(); c.roundRect(-12, -8, 104, 94, 14); c.fill(); const k = 0.034; c.strokeStyle = '#ffd9a0'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < N; i += 4) c.lineTo(line[i][0] * k, line[i][1] * k); c.closePath(); c.stroke()
    const q = shade(); for (const [o, hex, r] of [[q, '#9fe0ff', 4], [car, '#ff6a2a', 5.5]]) if (o) { c.fillStyle = hex; c.strokeStyle = '#1b1046'; c.lineWidth = 2; c.beginPath(); c.arc(o.x * k, o.y * k, r, 0, 7); c.fill(); c.stroke() } c.restore()
  }
  function drawCar(c, x, y, h, body, faint) {
    c.save(); c.translate(x, y); c.rotate(h); c.globalAlpha = faint ? 0.45 : 1
    c.fillStyle = '#2b1f3a'; for (const [a, b] of [[-14, -13], [11, -13], [-14, 9], [11, 9]]) { c.beginPath(); c.roundRect(a - 6, b, 12, 5, 2); c.fill() }
    c.fillStyle = body; c.beginPath(); c.roundRect(-23, -11, 46, 22, 9); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-22, -2.5, 44, 5); c.fillStyle = '#8fe0ff'; c.beginPath(); c.roundRect(-9, -8, 17, 16, 5); c.fill(); c.fillStyle = body; c.beginPath(); c.roundRect(-6, -6, 9, 12, 3); c.fill(); c.restore()
  }
  return {
    multi: true, step: 60, hud,
    state: () => ({ line, half: rules.half, car, ghost: shade(), fresh, butter, laps, lap, drift, pick, points, marks }),
    at: () => { const [x, y] = P(car.x, car.y); return [x, y] },
    start() { held = new Map(); keys = new Set(); setup() },
    update(dt) {
      noteTime -= dt
      const { turn, brake } = steer()
      if (fresh) { if (!turn && !brake) return; fresh = false; beep(520, 0.2) }
      total += dt; lap += dt
      const slick = butter.some((b) => Math.hypot(b.x - car.x, b.y - car.y) < 34), v = Math.hypot(car.vx, car.vy)
      car.h = wrap(car.h + turn * (brake ? 3.3 : 2.75) * Math.min(1, v / 130 + 0.15) * dt)
      const cx = Math.cos(car.h), cy = Math.sin(car.h)
      let ahead = car.vx * cx + car.vy * cy, side = -car.vx * cy + car.vy * cx
      car.boost = Math.max(0, car.boost - dt)
      const top = (car.off ? rules.top * 0.42 : rules.top * (car.boost > 0 ? 1.32 : 1)) * (brake ? 0.55 : 1)
      ahead += (top - ahead) * (1 - Math.exp(-(ahead > top ? 2.4 : car.boost > 0 ? 3 : 1.35) * dt))
      side *= Math.exp(-(slick ? 1 : turn || brake ? 2.7 : 6) * dt)
      car.vx = cx * ahead - cy * side; car.vy = cy * ahead + cx * side; car.x += car.vx * dt; car.y += car.vy * dt; car.slide = side
      // Nearest piece of road, searched only close by, so there are no short cuts.
      let near = 1e9, step = 0
      for (let k = -6; k <= 9; k++) { const p = line[(car.i + k + N) % N], d = (p[0] - car.x) ** 2 + (p[1] - car.y) ** 2; if (d < near) { near = d; step = k } }
      near = Math.sqrt(near); car.i = (car.i + step + N) % N; car.turned += step; car.off = near > rules.half
      const sliding = Math.abs(side) > rules.top * 0.2 && !car.off && ahead > 90
      if (sliding) {
        drift += dt; car.easy = 0.14; if (step > 0) { points += step * (slick ? 2.4 : 1.2); score(points) }
        const r = [car.x - cx * 15, car.y - cy * 15]; marks.push([...r, car.h]); if (marks.length > 90) marks.shift(); if (Math.random() < 0.4) fx.puff(...P(...r), slick ? '#ffe27a' : '#ffffff', 1)
      } else if (drift > 0 && (car.easy -= dt) <= 0) { if (drift > 0.35 && !car.off) { car.boost = 0.35 + Math.min(1.6, drift) * 0.65; beep(620, 0.18); if (drift >= 1.6) tell('Full boost!') } drift = 0 }
      if (near > rules.half * 2.6) { car.lost += dt; if (car.lost > 0.25) { const p = line[car.i]; Object.assign(car, { x: p[0], y: p[1], h: p[2], vx: 0, vy: 0, lost: 0 }); drift = 0; tell('Back on the road') } } else car.lost = 0
      while (trail.length <= lap * 10) trail.push([Math.round(car.x), Math.round(car.y), Math.round(car.h * 100) / 100])
      if (car.turned >= N) { car.turned -= N; finishLap() }
    },
    draw(g) {
      const c = g.raw; cam.x += (car.x + car.vx * 0.35 - W / 2 - cam.x) * 0.12; cam.y += (car.y + car.vy * 0.35 - H / 2 - cam.y) * 0.12
      c.save(); c.translate(-cam.x, -cam.y)
      const x0 = Math.floor(cam.x / 80) - 1, y0 = Math.floor(cam.y / 80) - 1
      for (let y = y0; y < y0 + 10; y++) for (let x = x0; x < x0 + 10; x++) { c.fillStyle = ['#fff4e2', '#ffd0d6', '#ffd0d6', '#ff9fae'][(x & 1) + (y & 1) * 2]; c.fillRect(x * 80, y * 80, 81, 81) }
      const road = (w, hex, dash = []) => { c.strokeStyle = hex; c.lineWidth = w; c.lineJoin = 'round'; c.setLineDash(dash); c.beginPath(); for (const p of line) c.lineTo(p[0], p[1]); c.closePath(); c.stroke(); c.setLineDash([]) }
      road(rules.half * 2 + 22, '#c9713a'); road(rules.half * 2 + 12, '#ffffff'); road(rules.half * 2 + 12, '#ff7a3a', [34, 34]); road(rules.half * 2, '#5a4a80'); road(4, 'rgba(255,255,255,.4)', [26, 30])
      const [sx, sy, sh] = line[0]; c.save(); c.translate(sx, sy); c.rotate(sh); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#2b1f55'; c.fillRect(j * 11, -rules.half + i * rules.half / 5, 11, rules.half / 5) } c.restore()
      for (const b of butter) { c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(b.x, b.y, 34, 26, 0.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(b.x - 10, b.y - 8, 10, 5, 0.4, 0, 7); c.fill() }
      c.fillStyle = 'rgba(25,15,50,.35)'; for (const [x, y, h] of marks) for (const s of [-9, 9]) { c.beginPath(); c.arc(x - Math.sin(h) * s, y + Math.cos(h) * s, 3, 0, 7); c.fill() }
      const q = shade(); if (q) drawCar(c, q.x, q.y, q.h, '#7fd0ff', true)
      if (car.boost > 0) { c.fillStyle = '#ffb52e'; c.beginPath(); c.moveTo(car.x - Math.cos(car.h) * 22 - Math.sin(car.h) * 7, car.y - Math.sin(car.h) * 22 + Math.cos(car.h) * 7); c.lineTo(car.x - Math.cos(car.h) * 52, car.y - Math.sin(car.h) * 52); c.lineTo(car.x - Math.cos(car.h) * 22 + Math.sin(car.h) * 7, car.y - Math.sin(car.h) * 22 - Math.cos(car.h) * 7); c.fill() }
      drawCar(c, car.x, car.y, car.h, '#ff8a2e'); c.restore(); hud(g)
    },
    down(x, y) { if (fresh && y > 76 && y < 140 && x > 120 && x < 480) return change(pick + 1); held.set(this.pointer, x < W / 2 ? 'l' : 'r') },
    move(x) { if (held.has(this.pointer)) held.set(this.pointer, x < W / 2 ? 'l' : 'r') },
    up(cancelled) { if (cancelled) { held.clear(); keys.clear() } else held.delete(this.pointer) },
    key(k, isDown) { if ('123'.includes(k)) { if (isDown) change(Number(k) - 1); return } if (isDown) keys.add(k); else keys.delete(k) },
  }
}
