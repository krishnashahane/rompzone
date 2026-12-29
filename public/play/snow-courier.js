const STEP = 250

export function nextGate(prev, count, random = Math.random) {
  const shift = (random() < 0.5 ? -1 : 1) * (50 + random() * 110)
  let x = prev.x + shift
  if (x < 100 || x > 500) x = prev.x - shift
  return { x, y: prev.y + STEP, w: Math.max(84, 140 - count * 1.1) }
}

export default function snowCourier({ W, H, rnd, score, end, beep, say }) {
  let sled, gates, trees, hearts, points, run, made, keys, aim, tracks, hurt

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
  }

  return {
    start() { sled = { x: 300, y: 0, vx: 0 }; gates = [{ x: 300, y: 120, w: 150 }]; trees = []; hearts = 3; points = 0; run = 0; made = 0; keys = { left: false, right: false }; aim = null; tracks = []; hurt = 0; while (gates.length < 5) grow() },
    update(dt) {
      run += dt; hurt = Math.max(0, hurt - dt)
      const speed = Math.min(480, 225 + run * 3.2)
      let steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
      if (!steer && aim !== null) steer = Math.max(-1, Math.min(1, (aim - sled.x) / 55))
      sled.vx += (steer * speed * 0.95 - sled.vx) * Math.min(1, dt * 7)
      sled.x = Math.max(18, Math.min(W - 18, sled.x + sled.vx * dt))
      sled.y += speed * dt
      tracks.push([sled.x, sled.y]); if (tracks.length > 60) tracks.shift()
      for (const t of trees) if (Math.hypot(t.x - sled.x, t.y - sled.y) < t.r + 9) return end('You ran into a tree. Steer early and leave some room.')
      for (const g of gates) {
        if (g.done || sled.y < g.y) continue
        g.done = true
        if (Math.abs(sled.x - g.x) < g.w / 2) { g.ok = true; points++; score(points); beep(560 + (points % 8) * 40, 0.12) } else {
          hearts--; hurt = 0.4; beep(150, 0.25); say(`Missed a gate. ${hearts} hearts left.`)
          if (!hearts) return end('Three missed gates. The parcels will be late.')
        }
      }
      gates = gates.filter((g) => g.y > sled.y - 220); trees = trees.filter((t) => t.y > sled.y - 220)
      while (gates.length < 5) grow()
    },
    draw(g) {
      const top = sled.y - 150
      g.fillStyle = hurt ? '#f3d9d6' : '#e8f1f6'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#d3e3ec'; for (let i = 0; i < 26; i++) g.fillRect((i * 151) % W, (((i * 97 - top) % 640) + 640) % 640, 26, 3)
      g.translate(0, -top)
      g.strokeStyle = '#b9cfdc'; g.lineWidth = 3
      for (const s of [-7, 7]) { g.beginPath(); tracks.forEach(([x, y]) => g.lineTo(x + s, y)); g.stroke() }
      for (const gate of gates) {
        g.strokeStyle = gate.done ? (gate.ok ? '#3f9c74' : '#c23b2e') : '#17324d'; g.lineWidth = 3; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(gate.x - gate.w / 2, gate.y); g.lineTo(gate.x + gate.w / 2, gate.y); g.stroke(); g.setLineDash([])
        for (const s of [-1, 1]) { const x = gate.x + s * gate.w / 2; g.fillStyle = '#17324d'; g.fillRect(x - 2, gate.y - 34, 4, 36); g.fillStyle = gate.ok ? '#3f9c74' : '#e5603f'; g.beginPath(); g.moveTo(x, gate.y - 34); g.lineTo(x + 24 * s, gate.y - 25); g.lineTo(x, gate.y - 16); g.fill() }
      }
      for (const t of trees) { g.fillStyle = '#8a5434'; g.fillRect(t.x - 3, t.y, 6, 9); g.fillStyle = '#2d6b58'; for (const k of [0, 1]) { g.beginPath(); g.moveTo(t.x - t.r * (1.1 - k * 0.25), t.y + 3 - k * 15); g.lineTo(t.x, t.y - 27 - k * 14); g.lineTo(t.x + t.r * (1.1 - k * 0.25), t.y + 3 - k * 15); g.fill() } }
      g.save(); g.translate(sled.x, sled.y); g.rotate(-sled.vx / 900)
      g.fillStyle = '#c23b2e'; g.beginPath(); g.roundRect(-13, -20, 26, 40, 9); g.fill()
      g.fillStyle = '#ffd166'; g.fillRect(-9, -16, 18, 15); g.strokeStyle = '#17324d'; g.lineWidth = 2; g.strokeRect(-9, -16, 18, 15)
      g.fillStyle = '#17324d'; g.beginPath(); g.arc(0, 8, 8, 0, 7); g.fill(); g.restore()
      g.translate(0, top)
      g.fillStyle = '#17324d'; g.font = '600 18px system-ui'; g.fillText('Hearts: ' + hearts, 18, 32)
    },
    down(x) { aim = x },
    move(x) { aim = x },
    up() { keys.left = keys.right = false },
    key(k, isDown) { if (k === 'arrowleft') { keys.left = isDown; aim = null } if (k === 'arrowright') { keys.right = isDown; aim = null } },
  }
}
