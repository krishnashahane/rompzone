const STEP = 250

export function nextGate(prev, count, random = Math.random) {
  const shift = (random() < 0.5 ? -1 : 1) * (50 + random() * 110)
  let x = prev.x + shift
  if (x < 100 || x > 500) x = prev.x - shift
  return { x, y: prev.y + STEP, w: Math.max(84, 140 - count * 1.1) }
}

export default function snowCourier({ art, fx, W, H, rnd, score, end, beep, say }) {
  let sled, gates, trees, hearts, points, run, made, keys, aim, tracks, hurt, ramps, prizes, air, streak, note, noteTime

  function grow() {
    const prev = gates.at(-1)
    const gate = nextGate(prev, made++)
    gates.push(gate)
    for (let i = 0; i < Math.min(5, 2 + made / 8); i++) {
      const y = prev.y + rnd(30, STEP - 30)
      const x = rnd(20, W - 20)
      const path = prev.x + (gate.x - prev.x) * (y - prev.y) / STEP
      if (Math.abs(x - path) > 85) trees.push({ x, y, r: rnd(15, 22) })
    }
    const mid = (k) => ({ x: prev.x + (gate.x - prev.x) * k, y: prev.y + STEP * k })
    if (made > 4 && made % 5 === 0) { ramps.push(mid(0.4)); for (let i = 0; i < 2; i++) trees.push({ x: mid(0.78).x + (i ? 24 : -24), y: prev.y + STEP * 0.78, r: 16 }) } else if (made % 11 === 0) prizes.push({ ...mid(0.5), kind: 'heart' })
    else if (made > 2 && made % 2) prizes.push({ ...mid(0.5), kind: 'parcel' })
  }

  const worth = () => 1 + Math.min(3, Math.floor(streak / 5))
  function tell(text) { note = text; noteTime = 1.1; say(text) }
  function hud(g) {
    art.hearts(g, hearts)
    if (streak >= 5) art.text(g, `${streak} in a row: gates x${worth()}`, W - 18, 40, 22, 'right', '#ffe27a')
    if (noteTime > 0) art.text(g, note, W / 2, 130, 40, 'center', '#ffe27a')
  }

  return {
    state: () => ({ sled, gates, trees, ramps, prizes, air, tracks, run }),
    hud,
    at: () => [sled.x, 150],
    start() { ramps = []; prizes = []; air = 0; streak = 0; note = ''; noteTime = 0; sled = { x: 300, y: 0, vx: 0 }; gates = [{ x: 300, y: 120, w: 150 }]; trees = []; hearts = 3; points = 0; run = 0; made = 0; keys = { left: false, right: false }; aim = null; tracks = []; hurt = 0; while (gates.length < 5) grow() },
    update(dt) {
      run += dt; noteTime -= dt; air = Math.max(0, air - dt); hurt = Math.max(0, hurt - dt)
      const speed = Math.min(480, 225 + run * 3.2)
      let steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
      if (!steer && aim !== null) steer = Math.max(-1, Math.min(1, (aim - sled.x) / 55))
      sled.vx += (steer * speed * 0.95 - sled.vx) * Math.min(1, dt * 7)
      sled.x = Math.max(18, Math.min(W - 18, sled.x + sled.vx * dt))
      sled.y += speed * dt
      if (Math.abs(sled.vx) > 120) fx.puff(sled.x, 168, '#ffffff', 1); tracks.push([sled.x, sled.y]); if (tracks.length > 60) tracks.shift()
      for (const q of ramps) if (!q.used && sled.y >= q.y) { q.used = true; if (Math.abs(q.x - sled.x) < 40) { air = 0.85; points += 2; score(points); tell('Big air! +2'); beep(700, 0.3) } }
      prizes = prizes.filter((q) => {
        if (Math.hypot(q.x - sled.x, q.y - sled.y) > 34 || air > 0.2) return true
        if (q.kind === 'heart') { hearts = Math.min(3, hearts + 1); tell('Extra heart') } else { points++; score(points) }
        beep(820, 0.12)
        return false
      })
      if (air <= 0.1) for (const t of trees) if (Math.hypot(t.x - sled.x, t.y - sled.y) < t.r + 9) return end('You ran into a tree. Steer early and leave some room.')
      for (const g of gates) {
        if (g.done || sled.y < g.y) continue
        g.done = true
        if (Math.abs(sled.x - g.x) < g.w / 2) { g.ok = true; points += worth(); streak++; score(points); if (streak % 5 === 0 && streak <= 15) tell(`Gates now x${worth()}`); beep(560 + (points % 8) * 40, 0.12) } else {
          hearts--; streak = 0; hurt = 0.4; fx.shake(12); beep(150, 0.25); say(`Missed a gate. ${hearts} hearts left.`)
          if (!hearts) return end('Three missed gates. The parcels will be late.')
        }
      }
      gates = gates.filter((g) => g.y > sled.y - 220); trees = trees.filter((t) => t.y > sled.y - 220); ramps = ramps.filter((q) => q.y > sled.y - 220); prizes = prizes.filter((q) => q.y > sled.y - 220)
      while (gates.length < 5) grow()
    },
    draw(g) {
      const c = g.raw, top = sled.y - 150
      art.sky(g, '#cfe6ff', '#eef7ff', '#d3e2ff')
      for (let i = 0; i < 9; i++) { const y = art.mod(art.noise(i) * 900 - top, 900) - 120; c.fillStyle = i % 2 ? 'rgba(150,180,240,.2)' : 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(art.noise(i + 30) * 600, y, 170, 34, 0.12, 0, 7); c.fill() }
      for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(130,165,230,.35)'; c.beginPath(); c.arc(art.noise(i + 60) * 600, art.mod(art.noise(i) * 640 - top, 640) - 20, 1.6, 0, 7); c.fill() }
      g.translate(0, -top); c.lineJoin = c.lineCap = 'round'
      for (const s of [-10, 10]) { c.strokeStyle = 'rgba(110,145,215,.5)'; c.lineWidth = 5; c.beginPath(); tracks.forEach(([x, y]) => c.lineTo(x + s, y)); c.stroke() }
      for (const q of gates) {
        const hex = q.done ? (q.ok ? '#22b573' : '#a8a8c8') : '#ff4f5e'
        c.fillStyle = art.soft(hex, 0.16); c.fillRect(q.x - q.w / 2, q.y - 9, q.w, 18); c.strokeStyle = art.soft(hex, 0.8); c.lineWidth = 3; c.setLineDash([8, 9]); c.beginPath(); c.moveTo(q.x - q.w / 2, q.y); c.lineTo(q.x + q.w / 2, q.y); c.stroke(); c.setLineDash([])
        for (const s of [-1, 1]) { const x = q.x + s * q.w / 2, w = Math.sin(art.T() * 7 + s) * 4; art.shadow(g, x + 6, q.y + 2, 11, 4); g.fillStyle = '#5a4fa8'; g.beginPath(); g.roundRect(x - 4.5, q.y - 58, 9, 60, 4); g.fill(); g.fillStyle = hex; g.beginPath(); g.moveTo(x, q.y - 57); g.quadraticCurveTo(x + 22 * s, q.y - 64 + w, x + 42 * s, q.y - 50 + w); g.quadraticCurveTo(x + 22 * s, q.y - 38 + w, x, q.y - 29); g.closePath(); g.fill() }
      }
      const sledge = () => {
        art.shadow(g, sled.x + 5, sled.y + 9, 26, 32, 0.2); c.save(); c.translate(sled.x, sled.y); c.rotate(-sled.vx / 800)
        for (const s of [-1, 1]) { g.fillStyle = '#8a4b2a'; g.beginPath(); g.roundRect(s * 17 - 4.5, -31, 9, 68, 4.5); g.fill() }
        g.fillStyle = '#e8323f'; g.beginPath(); g.roundRect(-18, -30, 36, 58, 11); g.fill()
        g.fillStyle = '#ffc94a'; g.beginPath(); g.roundRect(-14, -29, 28, 24, 4); g.fill(); c.fillStyle = '#ff5a8a'; c.fillRect(-3, -29, 6, 24); c.fillRect(-14, -20, 28, 5)
        g.fillStyle = '#2f7be0'; g.beginPath(); g.ellipse(0, 11, 17, 14, 0, 0, 7); g.fill(); g.fillStyle = '#ffd3a6'; g.beginPath(); g.arc(0, 15, 11, 0, 7); g.fill(); g.fillStyle = '#22b573'; g.beginPath(); g.arc(0, 10, 12, 0, 7); g.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 4, 5, 0, 7); c.fill()
        c.strokeStyle = '#ff5a8a'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-sled.vx / 40, -18, -sled.vx / 24, -34 + Math.sin(art.T() * 12) * 4); c.stroke(); c.restore()
      }
      for (const q of ramps) { g.fillStyle = '#5a9aff'; g.beginPath(); g.moveTo(q.x - 34, q.y - 22); g.lineTo(q.x + 34, q.y - 22); g.lineTo(q.x + 28, q.y + 16); g.lineTo(q.x - 28, q.y + 16); g.closePath(); g.fill() }
      for (const q of prizes) art.prize(g, q.x, q.y, 14, q.kind)
      let put = false
      for (const t of [...trees].sort((a, b) => a.y - b.y)) { if (!put && t.y > sled.y) { sledge(); put = true } art.pine(g, t.x, t.y + 8, t.r / 15, '#2b9a72', true) }
      if (!put) sledge()
      g.translate(0, top)
      if (hurt) { c.fillStyle = `rgba(255,60,80,${hurt * 0.5})`; c.fillRect(api.V.x0, -20, api.V.w, 640) }
      hud(g)
    },
    down(x, y, wx = x) { aim = wx },
    move(x, y, wx = x) { aim = wx },
    up() { keys.left = keys.right = false },
    key(k, isDown) { if (k === 'arrowleft') { keys.left = isDown; aim = null } if (k === 'arrowright') { keys.right = isDown; aim = null } },
  }
}
