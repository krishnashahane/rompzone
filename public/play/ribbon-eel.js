export function cross(a, b, c, d) {
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0
}
export function inLoop([x, y], loop) {
  let inside = false
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [ax, ay] = loop[i], [bx, by] = loop[j]
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
  }
  return inside
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function ribbonEel({ W, H, rnd, score, end, beep, say }) {
  let trail, angle, aim, turn, sea, air, points, flash, safe, note, noteTime, clock

  function add(kind) {
    let x, y
    do { x = rnd(50, W - 50); y = rnd(90, H - 50) } while (Math.hypot(x - trail.at(-1)[0], y - trail.at(-1)[1]) < 130)
    sea.push({ kind, x, y, a: rnd(0, 6), hue: ['#ffd166', '#ff9d92', '#7be0b5'][Math.floor(rnd(0, 3))] })
  }

  return {
    start() {
      trail = [[300, 480]]; angle = -Math.PI / 2; aim = null; turn = 0; sea = []; air = 35; points = 0; flash = null; safe = 0; note = ''; noteTime = 0; clock = 0
      for (let i = 0; i < 6; i++) add('fish')
      add('jelly')
    },
    update(dt) {
      clock += dt; air -= dt; safe -= dt; noteTime -= dt
      if (flash && (flash.t -= dt) <= 0) flash = null
      let [x, y] = trail.at(-1)
      if (turn) angle += turn * 4 * dt
      else if (aim && Math.hypot(aim[0] - x, aim[1] - y) > 14) angle += Math.max(-5 * dt, Math.min(5 * dt, wrap(Math.atan2(aim[1] - y, aim[0] - x) - angle)))
      x += Math.cos(angle) * 230 * dt; y += Math.sin(angle) * 230 * dt
      if (x < 14 || x > W - 14) { angle = Math.PI - angle; x = Math.max(14, Math.min(W - 14, x)) }
      if (y < 64 || y > H - 14) { angle = -angle; y = Math.max(64, Math.min(H - 14, y)) }
      const from = trail.at(-1), to = [x, y]
      trail.push(to)
      if (trail.length > 1.9 / dt) trail.splice(0, trail.length - Math.ceil(1.9 / dt))
      for (let i = trail.length - 6; i > 0; i--) {
        if (!cross(from, to, trail[i - 1], trail[i])) continue
        const loop = trail.slice(i)
        const caught = sea.filter((s) => inLoop([s.x, s.y], loop))
        const fish = caught.filter((s) => s.kind === 'fish').length
        const jelly = caught.length - fish
        trail = [to]
        flash = { loop, t: 0.3, bad: jelly > 0 }
        if (!caught.length) break
        sea = sea.filter((s) => !caught.includes(s))
        if (jelly) { air -= 6 * jelly; note = 'Jellyfish! Less air'; beep(140, 0.3, 'sawtooth') } else { points += fish * fish; air = Math.min(45, air + fish * 2.2); note = `${fish} fish, +${fish * fish}`; beep(500 + fish * 90, 0.25) }
        noteTime = 1; say(note); score(points)
        for (let k = 0; k < fish; k++) add('fish')
        for (let k = 0; k < jelly; k++) add('jelly')
        break
      }
      if (sea.filter((s) => s.kind === 'jelly').length < Math.min(7, 1 + Math.floor(clock / 14))) add('jelly')
      for (const s of sea) {
        s.a += rnd(-2, 2) * dt
        const v = s.kind === 'fish' ? 38 : 20
        s.x += Math.cos(s.a) * v * dt; s.y += Math.sin(s.a) * v * dt
        if (s.x < 30 || s.x > W - 30) { s.a = Math.PI - s.a; s.x = Math.max(30, Math.min(W - 30, s.x)) }
        if (s.y < 85 || s.y > H - 30) { s.a = -s.a; s.y = Math.max(85, Math.min(H - 30, s.y)) }
        if (s.kind === 'jelly' && safe <= 0 && Math.hypot(s.x - x, s.y - y) < 25) { air -= 4; safe = 1; note = 'Ouch! Less air'; noteTime = 1; beep(140, 0.2, 'sawtooth') }
      }
      if (air <= 0) { air = 0; end('Out of air. Big loops with many fish score the most.') }
    },
    draw(g) {
      g.fillStyle = '#123f5c'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#1a5273'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(i * 105, H, 60, 60 + (i % 3) * 28, 0, 0, 7); g.fill() }
      if (flash) { g.fillStyle = flash.bad ? '#ff7a6b70' : '#7be0b570'; g.beginPath(); flash.loop.forEach((p) => g.lineTo(...p)); g.fill() }
      for (const s of sea) {
        g.save(); g.translate(s.x, s.y)
        if (s.kind === 'fish') { if (Math.cos(s.a) < 0) g.scale(-1, 1); g.fillStyle = s.hue; g.beginPath(); g.ellipse(0, 0, 15, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-11, 0); g.lineTo(-23, -9); g.lineTo(-23, 9); g.fill(); g.fillStyle = '#17324d'; g.beginPath(); g.arc(8, -2, 2.5, 0, 7); g.fill() } else { g.fillStyle = '#d9b8ff'; g.beginPath(); g.arc(0, 0, 17, Math.PI, 0); g.fill(); g.strokeStyle = '#d9b8ff'; g.lineWidth = 3; g.beginPath(); for (const k of [-11, -4, 4, 11]) { g.moveTo(k, 0); g.lineTo(k + Math.sin(clock * 4 + k) * 4, 19) } g.stroke() }
        g.restore()
      }
      g.lineCap = g.lineJoin = 'round'
      trail.forEach((p, i) => { if (!i) return; g.strokeStyle = '#ffd166'; g.globalAlpha = 0.25 + 0.75 * i / trail.length; g.lineWidth = 4 + 12 * i / trail.length; g.beginPath(); g.moveTo(...trail[i - 1]); g.lineTo(...p); g.stroke() })
      g.globalAlpha = 1
      const [x, y] = trail.at(-1)
      g.fillStyle = safe > 0 ? '#ff7a6b' : '#ffd166'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill()
      g.fillStyle = '#17324d'; for (const k of [-0.6, 0.6]) { g.beginPath(); g.arc(x + Math.cos(angle + k) * 7, y + Math.sin(angle + k) * 7, 3, 0, 7); g.fill() }
      g.fillStyle = '#0f2438'; g.fillRect(0, 0, W, 50)
      g.fillStyle = '#fff'; g.font = '600 18px system-ui'; g.fillText('Air', 20, 32)
      g.fillStyle = '#ffffff33'; g.fillRect(58, 17, 230, 17)
      g.fillStyle = air > 10 ? '#7be0b5' : '#ff7a6b'; g.fillRect(58, 17, 230 * Math.max(0, air) / 45, 17)
      g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(noteTime > 0 ? note : 'Loop around the fish', W - 20, 32)
    },
    down(x, y) { aim = [x, y]; turn = 0 },
    move(x, y) { aim = [x, y] },
    up(cancelled) { if (cancelled) turn = 0 },
    key(k, isDown) { const d = { arrowleft: -1, arrowright: 1 }[k]; if (!d) return; aim = null; if (isDown) turn = d; else if (turn === d) turn = 0 },
  }
}
