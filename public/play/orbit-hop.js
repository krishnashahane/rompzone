const COLORS = ['#ffd166', '#ff7a6b', '#7be0b5', '#b79cff']

export default function orbitHop({ W, H, rnd, score, end, beep }) {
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
    ship.on = false
    beep(520)
  }

  return {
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
      g.fillStyle = '#ffffff55'
      for (let i = 0; i < 50; i++) g.fillRect((i * 137) % W, (((i * 211 - camera * 0.3) % H) + H) % H, 2, 2)
      g.translate(0, -camera)
      planets.forEach((p, i) => {
        if (p.y - camera > H + 90 || p.y - camera < -90) return
        g.lineWidth = 2
        g.strokeStyle = '#ffffff40'
        g.beginPath(); g.arc(p.x, p.y, p.orbit, 0, 7); g.stroke()
        if (i === current) {
          g.lineWidth = 6
          g.strokeStyle = p.color
          g.beginPath(); g.arc(p.x, p.y, p.orbit, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, 1 - clock / limit())); g.stroke()
        }
        g.fillStyle = p.color
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill()
        g.fillStyle = '#00000026'
        g.beginPath(); g.arc(p.x + p.r * 0.3, p.y + p.r * 0.2, p.r * 0.35, 0, 7); g.fill()
      })
      trail.forEach(([x, y], i) => { g.fillStyle = `rgba(255,255,255,${i / 50})`; g.beginPath(); g.arc(x, y, i / 4, 0, 7); g.fill() })
      g.fillStyle = '#fff'
      g.beginPath(); g.arc(ship.x, ship.y, 10, 0, 7); g.fill()
    },
    down: jump,
    key(k, isDown) { if (k === ' ' && isDown) jump() },
  }
}
