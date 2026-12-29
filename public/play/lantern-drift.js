export default function lanternDrift({ art, fx, W, H, rnd, score, end, beep }) {
  let y, vy, held, fuel, distance, clouds, sparks, nextCloud, nextSpark, time

  return {
    start() {
      y = 280; vy = 0; held = false; fuel = 1; distance = 0; time = 0
      clouds = []; sparks = []; nextCloud = 300; nextSpark = 160
    },
    update(dt) {
      time += dt
      const speed = Math.min(370, 190 + time * 3)
      const lift = held && fuel > 0
      vy += (lift ? -620 : 430) * dt
      vy = Math.max(-270, Math.min(290, vy))
      y += vy * dt
      fuel = Math.max(0, fuel - (lift ? 0.2 : 0.025) * dt)
      if (y < 26) { y = 26; vy = 0 }
      if (y > H - 42) return end('The lantern touched the water.')
      distance += speed * dt
      score(distance / 50)
      if (distance > nextCloud) {
        clouds.push({ x: W + 90, y: rnd(60, H - 110), r: rnd(34, 56), sway: rnd(0, 6), swing: rnd(0, Math.min(50, time)) })
        nextCloud = distance + rnd(230, 330)
      }
      if (distance > nextSpark) {
        sparks.push({ x: W + 30, y: rnd(80, H - 130) })
        nextSpark = distance + rnd(300, 430)
      }
      for (const c of clouds) {
        c.x -= speed * dt
        c.now = c.y + Math.sin(time * 1.5 + c.sway) * c.swing
        if (Math.hypot(c.x - 150, c.now - y) < c.r + 15) return end('A storm cloud blew the lantern out.')
      }
      for (const s of sparks) {
        s.x -= speed * dt
        if (Math.hypot(s.x - 150, s.y - y) < 40) { s.x = -100; fuel = Math.min(1, fuel + 0.35); fx.burst(150, y); beep(880, 0.15) }
      }
      clouds = clouds.filter((c) => c.x > -100)
      sparks = sparks.filter((s) => s.x > -40)
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#15104f', '#3a2f9c', '#c05aa8', '#ff9c7a')
      art.stars(g, 0, 70); art.moon(g, 460, 110, 42)
      art.cloud(g, art.mod(380 - distance * 0.06, 800) - 100, 190, 0.8, '#c8a0e8', 0.35)
      art.ridge(g, '#6a4ab8', 400, 80, distance * 0.12, '#d070a8', 1.6); art.ridge(g, '#432f92', 470, 58, distance * 0.28 + 200, '#7a48a8', 1)
      for (let i = 0; i < 9; i++) { const x = art.mod(i * 95 - distance * 0.45, 855) - 90; art.pine(g, x, 552, 0.8 + art.noise(i) * 0.6, '#2a2a7c') }
      art.water(g, 546, 70, '#3a56c0')
      c.globalAlpha = 0.5; art.glow(g, 150, 566, 90, '#ffc060', 0.3 + fuel * 0.5); c.globalAlpha = 1
      for (const s of sparks) { const b = Math.sin(time * 5 + s.x * 0.02) * 4; art.glow(g, s.x, s.y + b, 48, '#ffe27a', 0.85); g.fillStyle = '#ffd23d'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6.5 : 15, a = i * 0.628 - 1.57; g.lineTo(s.x + Math.cos(a) * r, s.y + b + Math.sin(a) * r) } g.closePath(); g.fill() }
      for (const q of clouds) {
        const y = q.now ?? q.y, r = q.r
        c.fillStyle = art.down(c, y - r, y + r, '#8b8fd0', '#4a4690'); c.beginPath(); for (const [dx, dy, k] of [[-0.55, 0.2, 0.52], [-0.1, -0.25, 0.68], [0.5, 0.1, 0.55], [0, 0.35, 0.55]]) { c.moveTo(q.x + (dx + k) * r, y + dy * r); c.arc(q.x + dx * r, y + dy * r, k * r, 0, 7) } c.fill()
        c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(q.x - r * 0.25, y - r * 0.6, r * 0.4, r * 0.16, -0.3, 0, 7); c.fill()
        art.eyes(g, q.x, y, r * 0.26, r * 0.17, -1, 0); c.strokeStyle = '#231a4d'; c.lineWidth = 3.5; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(q.x + s * r * 0.44, y - r * 0.34); c.lineTo(q.x + s * r * 0.12, y - r * 0.2); c.stroke() } art.smile(g, q.x, y + r * 0.36, r * 0.24, false)
        if (Math.sin(time * 3 + q.sway * 5) > 0.4) { c.fillStyle = '#ffe95a'; c.beginPath(); c.moveTo(q.x + 4, y + r * 0.8); c.lineTo(q.x - 10, y + r * 1.25); c.lineTo(q.x, y + r * 1.2); c.lineTo(q.x - 6, y + r * 1.6); c.lineTo(q.x + 13, y + r * 1.08); c.lineTo(q.x + 3, y + r * 1.1); c.fill() }
      }
      art.glow(g, 150, y, 150, '#ffb040', 0.25 + fuel * 0.55)
      c.save(); c.translate(150, y); c.rotate(vy / 1500)
      c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.beginPath(); c.arc(0, -30, 9, Math.PI, 0); c.moveTo(0, 27); c.lineTo(0, 44); c.stroke()
      g.fillStyle = '#ff5140'; g.beginPath(); g.roundRect(-25, -26, 50, 50, 20); g.fill()
      c.fillStyle = `rgba(255,226,120,${0.35 + fuel * 0.5})`; c.beginPath(); c.ellipse(0, 0, 15, 19, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,20,40,.35)'; c.lineWidth = 2; for (const k of [8, 17]) { c.beginPath(); c.ellipse(0, -1, k, 24, 0, 0, 7); c.stroke() }
      g.fillStyle = '#8a3a2a'; g.beginPath(); g.roundRect(-17, -32, 34, 9, 4); g.roundRect(-17, 21, 34, 9, 4); g.fill(); art.eyes(g, 0, -2, 8, 5.5, 1, vy / 300)
      c.restore()
      art.bar(g, 18, 16, 210, 28, fuel, fuel > 0.25 ? '#ffb52e' : '#ff5a5a', 'Flame')
    },
    down() { held = true },
    up() { held = false },
    key(k, isDown) { if (k === ' ' || k === 'arrowup') held = isDown },
  }
}
