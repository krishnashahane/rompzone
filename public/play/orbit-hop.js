const COLORS = ['#ffd166', '#ff7a6b', '#7be0b5', '#b79cff']

export default function orbitHop({ art, fx, W, H, rnd, score, end, beep }) {
  let planets, ship, current, camera, hops, clock, trail
  const limit = () => Math.max(3.5, 8 - hops * 0.15)

  function addPlanet() {
    const prev = planets.at(-1)
    let x
    do x = rnd(110, W - 110); while (Math.abs(x - prev.x) > 330)
    planets.push({ x, y: prev.y - rnd(165, 205), r: rnd(17, 27), orbit: Math.max(42, rnd(56, 68) - hops * 0.5), color: COLORS[planets.length % 4] })
  }

  function jump() {
    if (!ship.on) return
    const speed = 430
    ship.vx = -Math.sin(ship.angle) * ship.dir * speed
    ship.vy = Math.cos(ship.angle) * ship.dir * speed
    ship.on = false; fx.puff(ship.x, ship.y - camera, '#ffffff', 8)
    beep(520)
  }

  return {
    state: () => ({ planets, ship, current, camera, trail, left: Math.max(0, 1 - clock / limit()) }),
    at: () => [ship.x, ship.y - camera],
    hud(g) {
      const c = g.raw, p = planets[current], k = Math.max(0, 1 - clock / limit()); c.lineCap = 'round'
      for (const [w, h] of [[14, art.soft(p.color, 0.35)], [6, k < 0.3 ? '#ff5a6e' : '#ffffff']]) { c.lineWidth = w; c.strokeStyle = h; c.beginPath(); c.arc(p.x, p.y - camera, p.orbit, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke() }
    },
    start() {
      planets = [{ x: W / 2, y: 0, r: 26, orbit: 64, color: COLORS[0] }]
      hops = 0
      while (planets.length < 7) addPlanet()
      current = 0
      camera = -H * 0.72
      clock = 0
      trail = []
      ship = { on: true, angle: 0, dir: -1, radius: 64, x: W / 2 + 64, y: 0, vx: 0, vy: 0 }
    },
    update(dt) {
      const home = planets[current]
      if (ship.on) {
        ship.angle += ship.dir * dt * (2.5 + Math.min(hops * 0.04, 1.4))
        ship.radius += (home.orbit - ship.radius) * Math.min(1, dt * 8)
        ship.x = home.x + Math.cos(ship.angle) * ship.radius
        ship.y = home.y + Math.sin(ship.angle) * ship.radius
        clock += dt
        if (clock > limit()) return end('The planet crumbled. Leave before its ring runs out.')
      } else {
        ship.x += ship.vx * dt
        ship.y += ship.vy * dt
        for (let i = 0; i < planets.length; i++) {
          const p = planets[i]
          const dx = ship.x - p.x
          const dy = ship.y - p.y
          if (i === current || Math.hypot(dx, dy) > p.orbit) continue
          if (i > current) { hops += i - current; score(hops); while (planets.length < i + 7) addPlanet() }
          current = i
          ship.on = true
          ship.angle = Math.atan2(dy, dx)
          ship.radius = Math.hypot(dx, dy)
          ship.dir = dx * ship.vy - dy * ship.vx >= 0 ? 1 : -1
          clock = 0
          beep(700 + (hops % 8) * 50, 0.2)
          break
        }
        const sy = ship.y - camera
        if (ship.x < -20 || ship.x > W + 20 || sy < -40 || sy > H + 20) return end('You drifted into deep space.')
      }
      camera += (planets[current].y - H * 0.72 - camera) * Math.min(1, dt * 4)
      trail.push([ship.x, ship.y])
      if (trail.length > 22) trail.shift()
    },
    draw(g) {
      const c = g.raw
      art.space(g, camera)
      g.translate(0, -camera)
      planets.forEach((p, i) => {
        if (p.y - camera > H + 90 || p.y - camera < -90) return
        art.glow(g, p.x, p.y, p.orbit * 1.5, p.color, i === current ? 0.5 : 0.28)
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([5, 9]); c.beginPath(); c.arc(p.x, p.y, p.orbit, 0, 7); c.stroke(); c.setLineDash([])
        if (i === current) { const k = Math.max(0, 1 - clock / limit()); c.lineCap = 'round'; for (const [w, h] of [[13, art.soft(p.color, 0.3)], [6, k < 0.3 ? '#ff5a6e' : '#ffffff']]) { c.lineWidth = w; c.strokeStyle = h; c.beginPath(); c.arc(p.x, p.y, p.orbit, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke() } }
        const r = p.r * 1.25
        if (i % 3 === 1) { c.strokeStyle = art.mix(p.color, '#ffffff', 0.5); c.lineWidth = 6; c.beginPath(); c.ellipse(p.x, p.y, r * 1.65, r * 0.45, -0.35, Math.PI, 0); c.stroke() }
        art.planet(g, p.x, p.y, r, p.color, i % 2 ? 3 : 2)
        if (i % 3 === 1) { c.beginPath(); c.ellipse(p.x, p.y, r * 1.65, r * 0.45, -0.35, 0, Math.PI); c.stroke() }
      })
      trail.forEach(([x, y], i) => { const k = i / trail.length; c.fillStyle = art.soft(i % 2 ? '#7fe8ff' : '#ff9bd2', k * 0.6); c.beginPath(); c.arc(x, y, 2 + k * 6, 0, 7); c.fill() })
      art.glow(g, ship.x, ship.y, 40, '#9df0ff', 0.7)
      const a = ship.on ? ship.angle + ship.dir * Math.PI / 2 : Math.atan2(ship.vy, ship.vx)
      g.translate(ship.x, ship.y); g.rotate(a)
      c.fillStyle = '#ffb040'; c.beginPath(); c.moveTo(-12, -6); c.lineTo(-25 - Math.random() * 8, 0); c.lineTo(-12, 6); c.fill()
      g.fillStyle = '#ff5a7a'; g.beginPath(); g.moveTo(-14, -14); g.lineTo(2, -4); g.lineTo(2, 4); g.lineTo(-14, 14); g.closePath(); g.fill()
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(21, 0); g.quadraticCurveTo(8, -12, -13, -8); g.lineTo(-13, 8); g.quadraticCurveTo(8, 12, 21, 0); g.fill(); c.fillStyle = '#3fb8f0'; c.beginPath(); c.arc(5, 0, 4.5, 0, 7); c.fill()
    },
    down: jump,
    key(k, isDown) { if (k === ' ' && isDown) jump() },
  }
}
