const IN = [-60, 300]
const POINTS = [[165, 300], [335, 175], [335, 425]]
const STOPS = [[520, 105], [520, 235], [520, 365], [520, 495]]
const LOOK = [['A', '#ffd166'], ['B', '#ff9d92'], ['C', '#7be0b5'], ['D', '#c9b6ff']]

// Where a train goes next, given the three switches (false is up, true is down).
export function route(node, switches) {
  if (node === 0) return switches[0] ? 2 : 1
  return 3 + (node === 2 ? 2 : 0) + (switches[node] ? 1 : 0)
}
const spot = (n) => (n < 0 ? IN : n < 3 ? POINTS[n] : STOPS[n - 3])

export default function switchYard({ art, fx, W, H, rnd, score, end, beep, say }) {
  let switches, trains, points, hearts, clock, next, marks

  function flip(i) { switches[i] = !switches[i]; beep(320 + i * 60, 0.07); say(`Switch ${i + 1} ${switches[i] ? 'down' : 'up'}`) }

  return {
    at: () => STOPS[marks.at(-1).at],
    start() { switches = [false, false, true]; trains = []; points = 0; hearts = 3; clock = 0; next = 0.3; marks = [] },
    update(dt) {
      clock += dt; next -= dt
      for (const m of marks) m.t -= dt
      marks = marks.filter((m) => m.t > 0)
      if (next <= 0) { const goal = Math.floor(rnd(0, 4)); trains.push({ goal, from: -1, to: 0, k: 0 }); say('Train ' + LOOK[goal][0]); next = Math.max(1.35, 3.6 - clock * 0.022) }
      const speed = Math.min(175, 88 + clock * 0.8)
      for (const t of trains) {
        const a = spot(t.from), b = spot(t.to)
        t.k += speed * dt / Math.hypot(b[0] - a[0], b[1] - a[1])
        if (t.k < 1) continue
        if (t.to < 3) { t.from = t.to; t.to = route(t.to, switches); t.k = 0; continue }
        t.done = true
        const ok = t.to - 3 === t.goal
        marks.push({ at: t.to - 3, ok, t: 0.6 })
        if (ok) { points++; score(points); beep(720, 0.15) } else { hearts--; fx.shake(12); beep(140, 0.3, 'sawtooth'); if (!hearts) return end('Three trains reached the wrong station. Set the last switch first.') }
      }
      trains = trains.filter((t) => !t.done)
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#a8e45a', '#62c458', '#38a05c'); for (let i = 0; i < 36; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,170,.18)' : 'rgba(10,110,70,.12)'; c.beginPath(); c.ellipse(art.noise(i) * 600, art.noise(i + 50) * 600, 34, 15, 0, 0, 7); c.fill() }
      for (const [x, y, s] of [[40, 130, 1.5], [95, 105, 1.2], [150, 145, 1.4], [240, 90, 1.3], [60, 500, 1.6], [120, 540, 1.3], [190, 515, 1.5], [260, 565, 1.2], [420, 320, 1], [30, 420, 1.1], [330, 60, 1.1]]) art.pine(g, x, y, s, '#239a60')
      for (const [x, y, hex] of [[195, 235, '#ff7a5a'], [240, 400, '#5a9aff']]) { art.shadow(g, x + 5, y + 25, 34, 9); g.fillStyle = '#fff0d8'; g.beginPath(); g.roundRect(x - 24, y - 14, 48, 38, 4); g.fill(); g.fillStyle = hex; g.beginPath(); g.moveTo(x - 32, y - 12); g.lineTo(x, y - 40); g.lineTo(x + 32, y - 12); g.closePath(); g.fill(); c.fillStyle = '#7a4a2e'; c.fillRect(x - 6, y + 5, 12, 19) }
      const track = (a, b, on) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; g.strokeStyle = '#7a5f45'; g.lineWidth = 5; g.beginPath(); for (let d = 8; d < l; d += 17) { const x = a[0] + (b[0] - a[0]) * d / l, y = a[1] + (b[1] - a[1]) * d / l; g.moveTo(x - nx * 14, y - ny * 14); g.lineTo(x + nx * 14, y + ny * 14) } g.stroke(); g.strokeStyle = on ? '#fff' : '#9a86a8'; g.lineWidth = on ? 6 : 3; for (const s of [-8, 8]) { g.beginPath(); g.moveTo(a[0] + nx * s, a[1] + ny * s); g.lineTo(b[0] + nx * s, b[1] + ny * s); g.stroke() } }
      track(IN, POINTS[0], true)
      for (const n of [0, 1, 2]) for (const s of [false, true]) { const sw = [...switches]; sw[n] = s; track(POINTS[n], spot(route(n, sw)), switches[n] === s) }
      STOPS.forEach(([x, y], i) => { const m = marks.find((q) => q.at === i); g.fillStyle = m ? (m.ok ? '#fff' : '#c23b2e') : '#17324d'; g.beginPath(); g.roundRect(x - 8, y - 38, 82, 76, 12); g.fill(); g.fillStyle = LOOK[i][1]; g.beginPath(); g.roundRect(x, y - 30, 66, 60, 8); g.fill(); g.fillStyle = '#17324d'; g.textAlign = 'center'; g.font = '800 34px system-ui'; g.fillText(LOOK[i][0], x + 33, y + 12) })
      for (const t of trains) { const a = spot(t.from), b = spot(t.to); g.save(); g.translate(a[0] + (b[0] - a[0]) * t.k, a[1] + (b[1] - a[1]) * t.k); const turn = Math.atan2(b[1] - a[1], b[0] - a[0]); g.rotate(turn); art.shadow(g, 0, 10, 40, 20); g.fillStyle = '#3a2a6e'; g.beginPath(); g.roundRect(-35, -22, 74, 44, 13); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(29, -12, 8, 24, 4); g.fill(); art.glow(g, 48, 0, 34, '#fff6b0', 0.7); g.fillStyle = LOOK[t.goal][1]; g.beginPath(); g.roundRect(-28, -15, 56, 30, 7); g.fill(); g.rotate(-turn); g.fillStyle = '#17324d'; g.textAlign = 'center'; g.font = '800 23px system-ui'; g.fillText(LOOK[t.goal][0], 0, 8); g.restore() }
      POINTS.forEach(([x, y], i) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill(); g.strokeStyle = '#e5603f'; g.lineWidth = 6; g.lineCap = 'round'; const s = switches[i] ? 1 : -1; g.beginPath(); g.moveTo(x - 8, y - s * 9); g.lineTo(x + 9, y + s * 9); g.lineTo(x + 9, y - s * 2); g.moveTo(x + 9, y + s * 9); g.lineTo(x - 2, y + s * 9); g.stroke(); g.fillStyle = '#fff'; g.font = '800 17px system-ui'; g.textAlign = 'center'; g.fillText(i + 1, x, y - 34) })
      art.hearts(g, hearts)
    },
    down(x, y) { const i = POINTS.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < 58); if (i >= 0) flip(i) },
    key(k, isDown) { if (isDown && '123'.includes(k)) flip(Number(k) - 1) },
  }
}
