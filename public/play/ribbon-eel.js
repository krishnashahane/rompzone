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

export default function ribbonEel({ art, fx, W, H, rnd, score, end, beep, say }) {
  let trail, angle, aim, turn, sea, air, points, flash, safe, note, noteTime, clock

  function add(kind) {
    let x, y
    do { x = rnd(50, W - 50); y = rnd(90, H - 50) } while (Math.hypot(x - trail.at(-1)[0], y - trail.at(-1)[1]) < 130)
    sea.push({ kind, x, y, a: rnd(0, 6), hue: ['#ffd166', '#ff9d92', '#7be0b5'][Math.floor(rnd(0, 3))] })
  }

  return {
    at: () => trail.at(-1),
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
        for (const s of caught) fx.burst(s.x, s.y, s.kind === 'fish' ? s.hue : '#d9b8ff', 7)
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
        if (s.kind === 'jelly' && safe <= 0 && Math.hypot(s.x - x, s.y - y) < 25) { air -= 4; safe = 1; fx.shake(10); note = 'Ouch! Less air'; noteTime = 1; beep(140, 0.2, 'sawtooth') }
      }
      if (air <= 0) { air = 0; end('Out of air. Big loops with many fish score the most.') }
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#25b8d8', '#1a6fc0', '#1b3c98', '#201a6a')
      for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(200,255,255,${0.07 + 0.04 * Math.sin(clock + i)})`; c.beginPath(); const x = i * 140 - 40 + Math.sin(clock * 0.3 + i) * 20; c.moveTo(x, 40); c.lineTo(x + 60, 40); c.lineTo(x + 190, 620); c.lineTo(x + 40, 620); c.fill() }
      art.ridge(g, '#2a3f9c', 520, 46, 100, '#1f2470', 0.8)
      for (let i = 0; i < 11; i++) { const x = i * 58 + 8, h = 70 + art.noise(i) * 90; c.strokeStyle = i % 2 ? '#1fa88a' : '#2bc48a'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 610); c.quadraticCurveTo(x + Math.sin(clock + i) * 20, 600 - h * 0.5, x + Math.sin(clock * 1.2 + i) * 26, 600 - h); c.stroke() }
      for (let i = 0; i < 6; i++) { const x = 40 + i * 105; g.fillStyle = ['#ff6f9c', '#ff9a4a', '#b06aff'][i % 3]; for (const [a, b, r] of [[-15, 0, 14], [0, -15, 17], [16, -2, 13]]) { g.beginPath(); g.arc(x + a, 590 + b, r, 0, 7); g.fill() } }
      for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.arc(art.noise(i) * 600 + Math.sin(clock * 2 + i) * 6, 620 - art.mod(art.noise(i + 9) * 600 + clock * (24 + i * 2), 580), 3 + art.noise(i + 3) * 6, 0, 7); c.stroke() }
      if (flash) { c.fillStyle = flash.bad ? 'rgba(255,80,110,.5)' : 'rgba(255,240,130,.55)'; c.beginPath(); flash.loop.forEach((p) => c.lineTo(...p)); c.fill() }
      for (const s of sea) {
        g.save(); g.translate(s.x, s.y)
        if (s.kind === 'fish') { if (Math.cos(s.a) < 0) g.scale(-1, 1); g.scale(1.25, 1.25); const w = Math.sin(clock * 12 + s.x) * 4; g.fillStyle = s.hue; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-26, -11 + w); g.lineTo(-21, w); g.lineTo(-26, 11 + w); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-4, -8); g.lineTo(4, -17); g.lineTo(9, -7); g.closePath(); g.fill(); g.beginPath(); g.ellipse(0, 0, 18, 12, 0, 0, 7); g.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-5, -9, 4, 18); art.eyes(g, 9, -3, 0, 4.4, 0.6, 0) } else { art.glow(g, 0, 0, 46, '#ff8af0', 0.5); c.strokeStyle = '#ffb8f5'; c.lineWidth = 4; c.lineCap = 'round'; for (const k of [-14, -5, 5, 14]) { c.beginPath(); c.moveTo(k, 0); c.quadraticCurveTo(k + Math.sin(clock * 4 + k) * 9, 14, k + Math.sin(clock * 4 + k + 1) * 7, 30); c.stroke() } g.fillStyle = '#f08ae8'; g.beginPath(); g.ellipse(0, 0, 23, 21, 0, Math.PI, 0); g.closePath(); g.fill(); art.eyes(g, 0, -7, 7, 4.5, 0, 0.4) }
        g.restore()
      }
      c.lineCap = c.lineJoin = 'round'
      const [x, y] = trail.at(-1)
      for (const [w, hex] of [[1.7, 'rgba(255,220,90,.25)'], [1, '#ff9c1f'], [0.55, '#ffd84a']]) for (let i = 1; i < trail.length; i++) { const k = i / trail.length; c.strokeStyle = hex; c.lineWidth = (5 + 19 * k) * w; c.beginPath(); c.moveTo(...trail[i - 1]); c.lineTo(...trail[i]); c.stroke() }
      for (let i = trail.length % 9; i < trail.length - 6; i += 9) { const k = i / trail.length; c.fillStyle = '#ff5a7a'; c.beginPath(); c.arc(...trail[i], 1.5 + 4 * k, 0, 7); c.fill() }
      art.glow(g, x, y, 60, '#ffe27a', 0.5)
      g.save(); g.translate(x, y); g.rotate(angle); g.fillStyle = safe > 0 ? '#ff5a6e' : '#ffc22e'; g.beginPath(); g.ellipse(3, 0, 21, 16, 0, 0, 7); g.fill(); c.rotate(Math.PI / 2); art.eyes(g, 0, -8, 9, 6, 0, -1); g.restore()
      art.bar(g, 18, 14, 250, 28, air / 45, air > 10 ? '#3fd8ff' : '#ff5a5a', 'Air'); art.text(g, noteTime > 0 ? note : 'Loop around the fish', W - 20, 36, 21, 'right', noteTime > 0 ? '#ffe27a' : '#ffffff')
    },
    down(x, y) { aim = [x, y]; turn = 0 },
    move(x, y) { aim = [x, y] },
    up(cancelled) { if (cancelled) turn = 0 },
    key(k, isDown) { const d = { arrowleft: -1, arrowright: 1 }[k]; if (!d) return; aim = null; if (isDown) turn = d; else if (turn === d) turn = 0 },
  }
}
