export function ground(x) {
  const k = Math.min(1, Math.max(0, x) / 5000)
  return 400 - (45 + 55 * k) * Math.sin(x / 230) - (6 + 20 * k) * Math.sin(x / 91 + 1)
}
const slope = (x) => Math.atan2(ground(x + 4) - ground(x - 4), 8)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function duneRider({ art, fx, W, H, score, end, beep, say }) {
  let car, gas, brake, fuel, cans, far, bonus, empty, note
  function hud(g) {
    const c = g.raw
    art.bar(g, 18, 16, 210, 28, fuel, fuel > 0.25 ? '#2fd98f' : '#ff5a5a', 'Fuel')
    if (note > 0) art.text(g, 'Flip!', W / 2, 110, 46, 'center', '#ffe27a')
    c.globalAlpha = 0.85; art.text(g, '◀ Brake', 20, 582, 20, 'left'); art.text(g, 'Gas ▶', W - 20, 582, 20, 'right'); c.globalAlpha = 1
  }

  return {
    state: () => ({ car, gas: gas && fuel > 0, cans, ground }),
    hud,
    at: () => [190, 200],
    step: 40,
    start() {
      car = { x: 120, y: ground(120), vx: 0, vy: 0, a: slope(120), air: 0, spun: 0 }
      gas = brake = false; fuel = 1; far = 0; bonus = 0; empty = 0; note = 0
      cans = [900]
    },
    update(dt) {
      const push = gas && fuel > 0
      fuel = Math.max(0, fuel - (push ? 0.075 : 0.025) * dt)
      note = Math.max(0, note - dt)
      car.vy += 760 * dt
      if (car.air === 0) {
        const force = (push ? 560 : 0) - (brake ? 620 : 0)
        car.vx += Math.cos(car.a) * force * dt
        car.vy += Math.sin(car.a) * force * dt
        car.vx -= car.vx * 0.35 * dt
      } else {
        const spin = ((brake ? 1 : 0) - (push ? 1 : 0)) * 3.6 * dt
        car.a += spin; car.spun += spin
      }
      car.vx = Math.max(-140, Math.min(620, car.vx))
      car.x += car.vx * dt
      car.y += car.vy * dt
      if (car.x < 60) { car.x = 60; car.vx = 0 }
      const floor = ground(car.x)
      if (car.y >= floor - 1.5) {
        const s = slope(car.x)
        if (car.air > 0.15) {
          if (Math.abs(wrap(car.a - s)) > 1.05) return end('Rough landing. Line the wheels up with the sand.')
          const flips = Math.floor((Math.abs(car.spun) + 0.9) / (Math.PI * 2))
          fx.puff(175, car.y - Math.min(0, car.y - 170), '#ffd9a0', 8); fx.shake(car.air * 9)
          if (flips) { bonus += flips * 50; note = 1.4; beep(900, 0.25); say('Flip! 50 points.') }
        }
        const along = car.vx * Math.cos(s) + car.vy * Math.sin(s)
        const into = car.vy * Math.cos(s) - car.vx * Math.sin(s)
        if (into >= 0) { car.vx = along * Math.cos(s); car.vy = along * Math.sin(s) }
        car.y = Math.min(car.y, floor)
        car.a += wrap(s - car.a) * Math.min(1, dt * 14)
        car.air = 0; car.spun = 0
      } else car.air += dt
      if (car.x > cans[0] - 25 && car.y > ground(cans[0]) - 130) { cans.shift(); fuel = Math.min(1, fuel + 0.45); fx.burst(200, 220, '#7be0b5'); beep(740, 0.2) } else if (car.x > cans[0] + 60) cans.shift()
      if (!cans.length) cans.push(car.x + 1100 + car.x * 0.06)
      far = Math.max(far, car.x - 120)
      score(far / 20 + bonus)
      empty = fuel === 0 ? empty + dt : 0
      if (empty > 3 || (empty > 0.5 && Math.abs(car.vx) < 12)) end('Out of fuel. Grab every can you see.')
    },
    draw(g) {
      const c = g.raw, cx = car.x - 190, cy = Math.min(0, car.y - 170)
      art.sky(g, '#3d2a8c', '#c74b8f', '#ff9a5c', '#ffd77a')
      art.sun(g, 440, 190 - cy * 0.1, 56, '#ffe08a')
      art.cloud(g, art.mod(500 - cx * 0.05, 760) - 80, 80, 0.8, '#ffb8c8', 0.8); art.cloud(g, art.mod(160 - cx * 0.08, 760) - 80, 130, 0.55, '#ffb8c8', 0.7)
      art.ridge(g, '#9c4a96', 330 - cy * 0.2, 60, cx * 0.12, '#e0708a', 1.4); art.ridge(g, '#c25a7a', 390 - cy * 0.35, 46, cx * 0.28 + 400, '#f08a6a', 0.5)
      g.save(); g.translate(-cx, -cy)
      for (let i = Math.floor(cx / 260) - 1; i < cx / 260 + 4; i++) {
        if (i < 1) continue
        const x = i * 260 + art.noise(i) * 150, y = ground(x)
        if (art.noise(i + 8) > 0.45) { const s = 0.8 + art.noise(i + 5) * 0.6; g.fillStyle = '#3fa66a'; for (const [a, b, w, h] of [[-9, -78, 18, 82], [-30, -58, 13, 30], [17, -66, 13, 34]]) { g.beginPath(); g.roundRect(x + a * s, y + b * s, w * s, h * s, 7 * s); g.fill() } g.beginPath(); g.roundRect(x - 28 * s, y - 38 * s, 26 * s, 11 * s, 5); g.roundRect(x + 3 * s, y - 42 * s, 26 * s, 11 * s, 5); g.fill(); c.fillStyle = '#ff7fb0'; c.beginPath(); c.arc(x, y - 80 * s, 6 * s, 0, 7); c.fill() } else { g.fillStyle = '#b8667a'; g.beginPath(); g.ellipse(x, y, 34, 22, 0, Math.PI, 0); g.closePath(); g.fill() }
      }
      const sand = (hex, off) => { c.fillStyle = hex; c.beginPath(); c.moveTo(cx - 20, 1000); for (let x = Math.floor(cx) - 20; x <= cx + W + 20; x += 8) c.lineTo(x, ground(x) + off(x)); c.lineTo(cx + W + 20, 1000); c.fill() }
      sand(art.down(c, 300, 640, '#ffc56b', '#f0934a', '#b8553f'), () => 0)
      for (const [k, a] of [[46, 0.16], [96, 0.13], [156, 0.1]]) sand(`rgba(150,50,60,${a})`, (x) => k + Math.sin(x / 70 + k) * 9)
      c.strokeStyle = '#fff0b8'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); for (let x = Math.floor(cx) - 20; x <= cx + W + 20; x += 8) c.lineTo(x, ground(x) + 1); c.stroke()
      for (const q of cans) { const y = ground(q), b = Math.sin(art.T() * 4) * 5; art.glow(g, q, y - 48 + b, 60, '#8affc0', 0.7); g.fillStyle = '#2fc98a'; g.beginPath(); g.roundRect(q - 20, y - 74 + b, 40, 48, 9); g.fill(); g.beginPath(); g.roundRect(q - 6, y - 86 + b, 22, 13, 4); g.fill(); art.text(g, '+', q, y - 40 + b, 30) }
      art.shadow(g, car.x, ground(car.x) + 3, 52, 8)
      g.translate(car.x, car.y); g.rotate(car.a); g.scale(1.32, 1.32)
      if (gas && fuel > 0) { art.glow(g, -52, -20, 24, '#ffb040', 0.9) }
      c.strokeStyle = '#4a2f7a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-28, -38); c.lineTo(-16, -66); c.lineTo(12, -66); c.lineTo(24, -40); c.stroke()
      g.fillStyle = '#ffd3a6'; g.beginPath(); g.arc(-4, -50, 11, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-4, -54, 12.5, Math.PI, 0); g.closePath(); g.fill(); c.fillStyle = '#3a2a6e'; c.fillRect(-1, -54, 11, 6)
      g.fillStyle = '#19b8a6'; g.beginPath(); g.moveTo(-46, -17); g.quadraticCurveTo(-50, -40, -34, -42); g.lineTo(12, -40); g.quadraticCurveTo(44, -38, 48, -17); g.closePath(); g.fill()
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-40, -31); c.lineTo(38, -30); c.lineTo(42, -25); c.lineTo(-42, -25); c.fill(); c.fillStyle = '#fff3a8'; c.beginPath(); c.ellipse(45, -27, 4, 6, 0, 0, 7); c.fill(); art.glow(g, 56, -27, 26, '#fff3a8', 0.6)
      for (const w of [-27, 29]) { c.save(); c.translate(w, -13); c.rotate(car.x / 14); c.fillStyle = '#2b1d55'; c.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? 17 : 14.5; c.lineTo(Math.cos(i * 0.2618) * r, Math.sin(i * 0.2618) * r) } c.fill(); g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, 0, 8.5, 0, 7); g.fill(); c.strokeStyle = '#8a5a1a'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(Math.cos(i * 1.047) * 8, Math.sin(i * 1.047) * 8); c.lineTo(-Math.cos(i * 1.047) * 8, -Math.sin(i * 1.047) * 8); c.stroke() } c.restore() }
      g.restore()
      hud(g)
    },
    down(x) { gas = x >= W / 2; brake = !gas },
    up() { gas = brake = false },
    key(k, isDown) { if (k === 'arrowright' || k === 'arrowup' || k === ' ') gas = isDown; if (k === 'arrowleft' || k === 'arrowdown') brake = isDown },
  }
}
