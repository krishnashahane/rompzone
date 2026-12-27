export default function lanternDrift({ W, H, rnd, score, end, beep }) {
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
        if (Math.hypot(s.x - 150, s.y - y) < 40) { s.x = -100; fuel = Math.min(1, fuel + 0.35); beep(880, 0.15) }
      }
      clouds = clouds.filter((c) => c.x > -100)
      sparks = sparks.filter((s) => s.x > -40)
    },
    draw(g) {
      g.fillStyle = '#1d4163'
      for (let i = 0; i < 6; i++) {
        const x = ((i * 170 - distance * 0.25) % 1020 + 1020) % 1020 - 210
        g.beginPath(); g.moveTo(x, H); g.lineTo(x + 105, 390 + (i % 3) * 25); g.lineTo(x + 210, H); g.fill()
      }
      g.fillStyle = '#2c7f91'
      g.beginPath(); g.moveTo(0, H)
      for (let x = 0; x <= W; x += 15) g.lineTo(x, H - 26 + Math.sin((x + distance) / 35) * 5)
      g.lineTo(W, H); g.fill()
      for (const s of sparks) {
        g.fillStyle = '#ffd16640'; g.beginPath(); g.arc(s.x, s.y, 20, 0, 7); g.fill()
        g.fillStyle = '#ffd166'; g.beginPath(); g.arc(s.x, s.y, 9, 0, 7); g.fill()
      }
      for (const c of clouds) {
        const cy = c.now ?? c.y
        g.fillStyle = '#8fa3b8'
        for (const [dx, dy, k] of [[0, 0, 0.8], [-0.5, 0.2, 0.6], [0.5, 0.15, 0.6], [0, 0.35, 0.6]]) { g.beginPath(); g.arc(c.x + dx * c.r, cy + dy * c.r, k * c.r, 0, 7); g.fill() }
        g.fillStyle = '#17324d'
        g.beginPath(); g.arc(c.x - 10, cy, 4, 0, 7); g.arc(c.x + 10, cy, 4, 0, 7); g.fill()
      }
      const glow = g.createRadialGradient(150, y, 5, 150, y, 90)
      glow.addColorStop(0, `rgba(255,209,102,${0.2 + fuel * 0.5})`); glow.addColorStop(1, 'rgba(255,209,102,0)')
      g.fillStyle = glow; g.fillRect(60, y - 90, 180, 180)
      g.fillStyle = '#ff7a6b'; g.beginPath(); g.roundRect(132, y - 23, 36, 42, 12); g.fill()
      g.fillStyle = '#ffd166'; g.beginPath(); g.ellipse(150, y + 2, 7, held && fuel > 0 ? 14 : 8, 0, 0, 7); g.fill()
      g.fillStyle = '#fff'; g.font = '600 16px system-ui'; g.fillText('Flame', 20, 32)
      g.fillStyle = '#ffffff33'; g.fillRect(76, 19, 150, 16)
      g.fillStyle = fuel > 0.25 ? '#ffd166' : '#ff7a6b'; g.fillRect(76, 19, 150 * fuel, 16)
    },
    down() { held = true },
    up() { held = false },
    key(k, isDown) { if (k === ' ' || k === 'arrowup') held = isDown },
  }
}
