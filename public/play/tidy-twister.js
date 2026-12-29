export const RADIUS = 1150
// What the wind can lift: the size it needs, its points and how wide it is.
export const THINGS = {
  flower: { size: 1, r: 10 }, box: { size: 1, r: 13 }, chair: { size: 2, r: 16 }, bush: { size: 2, r: 20 }, pine: { size: 3, r: 24 },
  car: { size: 3, r: 32 }, stall: { size: 4, r: 40 }, boat: { size: 4, r: 40 }, house: { size: 5, r: 58 }, tower: { size: 6, r: 60 },
}
export const STEPS = [0, 14, 60, 170, 380, 760]
export const sizeOf = (mass) => STEPS.filter((m) => mass >= m).length

export default function tidyTwister({ art, fx, W, score, end, beep, say }) {
  let me, things, flying, mass, points, time, aim, held, chain, chainTime, tidied, note, noteTime, surge

  function drop(kind, far = 0) {
    const { r } = THINGS[kind]
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * (RADIUS - r - 20), x = Math.cos(a) * d, y = Math.sin(a) * d
      if (Math.hypot(x - me.x, y - me.y) < Math.max(far, 90 + r)) continue
      if (i < 30 && things.some((t) => Math.hypot(t.x - x, t.y - y) < t.r + r + 6)) continue
      return things.push({ kind, x, y, r, turn: Math.random() * 6.283 })
    }
  }
  function tell(text) { note = text; noteTime = 1.3; say(text) }
  function hud(g) {
    art.text(g, Math.ceil(time), W / 2, 50, 44, 'center', time < 10 ? '#ff9a9a' : '#ffffff')
    const s = sizeOf(mass); art.bar(g, 18, 18, 190, 28, s === 6 ? 1 : (mass - STEPS[s - 1]) / (STEPS[s] - STEPS[s - 1]), '#3fd8ff', `Size ${s}`)
    if (chain > 2) art.text(g, `Chain x${Math.min(5, 1 + Math.floor(chain / 6))}`, W - 18, 42, 26, 'right', '#ffe27a')
    if (surge > 0) art.text(g, 'Surge!', W - 18, 74, 22, 'right', '#8ff0ff')
    if (noteTime > 0) art.text(g, note, W / 2, 150, 42, 'center', '#ffe27a')
  }

  return {
    state: () => ({ me, things, flying, mass, size: sizeOf(mass), time, surge }),
    hud,
    start() {
      me = { x: 0, y: 0, vx: 0, vy: 0, r: 26 }; things = []; flying = []; mass = 0; points = 0; time = 75; aim = null; held = new Set(); chain = 0; chainTime = 0; tidied = 0; note = ''; noteTime = 0; surge = 0
      for (const [kind, n] of Object.entries({ tower: 6, house: 14, boat: 9, stall: 12, car: 20, pine: 34, bush: 30, chair: 26, box: 42, flower: 60 })) for (let i = 0; i < n; i++) drop(kind)
      for (const kind of ['clock', 'dash', 'clock', 'dash']) { const a = Math.random() * 6.283, d = 300 + Math.random() * 700; things.push({ kind, x: Math.cos(a) * d, y: Math.sin(a) * d, r: 18, turn: 0 }) }
    },
    update(dt) {
      time -= dt; noteTime -= dt; chainTime -= dt; surge = Math.max(0, surge - dt)
      if (chainTime <= 0) chain = 0
      if (time <= 0) return end(`You tidied ${tidied} things and reached size ${sizeOf(mass)} of 6.`)
      let dx = 0, dy = 0
      if (aim) { dx = aim[0] - W / 2; dy = aim[1] - W / 2; if (Math.hypot(dx, dy) < 14) dx = dy = 0 }
      if (held.has('arrowleft')) dx--
      if (held.has('arrowright')) dx++
      if (held.has('arrowup')) dy--
      if (held.has('arrowdown')) dy++
      const len = Math.hypot(dx, dy) || 1, size = sizeOf(mass), top = (215 + size * 18) * (surge > 0 ? 1.7 : 1), k = 1 - Math.exp(-5 * dt)
      me.vx += (dx / len * top - me.vx) * k; me.vy += (dy / len * top - me.vy) * k
      me.x += me.vx * dt; me.y += me.vy * dt
      const out = Math.hypot(me.x, me.y); if (out > RADIUS) { me.x *= RADIUS / out; me.y *= RADIUS / out }
      me.r += (20 + size * 13 - me.r) * Math.min(1, dt * 4)
      const lost = []
      things = things.filter((t) => {
        const d = Math.hypot(t.x - me.x, t.y - me.y)
        if (d > me.r + t.r * 0.5) return true
        if (t.kind === 'clock') { time += 6; tell('+6 seconds'); beep(880, 0.25); return false }
        if (t.kind === 'dash') { surge = 5; tell('Surge!'); beep(700, 0.25); return false }
        const need = THINGS[t.kind].size
        if (need > size) { t.shake = 0.2; return true }
        chain++; chainTime = 1.1; tidied++
        const got = need * need * Math.min(5, 1 + Math.floor(chain / 6))
        mass += need * need; points += got; score(points)
        if (flying.length < 40) flying.push({ kind: t.kind, x: t.x, y: t.y, age: 0, from: Math.atan2(t.y - me.y, t.x - me.x), far: d })
        lost.push(t.kind); beep(260 + Math.min(20, chain) * 26, 0.06, 'triangle')
        return true && false
      })
      for (const kind of lost) drop(kind, 620)
      for (const t of things) if (t.shake > 0) t.shake -= dt
      if (sizeOf(mass) > size) { tell(`Size ${size + 1}! Lift bigger things`); beep(980, 0.35); fx.shake(9) }
      for (const f of flying) f.age += dt
      flying = flying.filter((f) => f.age < 0.9)
    },
    draw(g) {
      art.sky(g, '#9be86a', '#6fd05a', '#4fb858')
      const c = g.raw, zoom = 0.85 - sizeOf(mass) * 0.05
      c.save(); c.translate(W / 2, W / 2); c.scale(zoom, zoom); c.translate(-me.x, -me.y)
      c.strokeStyle = '#3f9ad8'; c.lineWidth = 30; c.beginPath(); c.arc(0, 0, RADIUS + 40, 0, 7); c.stroke()
      for (const t of things) {
        if (t.kind === 'clock') { art.prize(g, t.x, t.y, 20, 'heart'); continue }
        if (t.kind === 'dash') { art.prize(g, t.x, t.y, 20, 'dash'); continue }
        g.fillStyle = { flower: '#ff8fc0', box: '#e8a862', chair: '#ff6f7d', bush: '#3fae5a', pine: '#2a8f62', car: '#3f9aff', stall: '#ffb52e', boat: '#f5f0ff', house: '#ff7a5a', tower: '#9a86c8' }[t.kind]
        g.beginPath(); g.roundRect(t.x - t.r, t.y - t.r, t.r * 2, t.r * 2, t.r * 0.5); g.fill()
        art.text(g, THINGS[t.kind].size, t.x, t.y + 6, 18)
      }
      art.glow(g, me.x, me.y, me.r * 2, '#ffffff', 0.8)
      c.strokeStyle = '#ffffff'; c.lineWidth = 6; for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(me.x, me.y, me.r * i / 3, time * 9 + i, time * 9 + i + 4.6); c.stroke() }
      c.restore(); hud(g)
    },
    down(x, y) { aim = [x, y] },
    move(x, y) { aim = [x, y] },
    up(cancelled) { if (cancelled) { aim = null; held.clear() } },
    key(k, isDown) { if (!k.startsWith('arrow')) return; aim = null; if (isDown) held.add(k); else held.delete(k) },
  }
}
