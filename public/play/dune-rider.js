export function ground(x) {
  const k = Math.min(1, Math.max(0, x) / 5000)
  return 400 - (45 + 55 * k) * Math.sin(x / 230) - (6 + 20 * k) * Math.sin(x / 91 + 1)
}
const slope = (x) => Math.atan2(ground(x + 4) - ground(x - 4), 8)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function duneRider({ W, H, score, end, beep, say }) {
  let car, gas, brake, fuel, cans, far, bonus, empty, note

  return {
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
          if (flips) { bonus += flips * 50; note = 1.4; beep(900, 0.25); say('Flip! 50 points.') }
        }
        const along = car.vx * Math.cos(s) + car.vy * Math.sin(s)
        const into = car.vy * Math.cos(s) - car.vx * Math.sin(s)
        if (into >= 0) { car.vx = along * Math.cos(s); car.vy = along * Math.sin(s) }
        car.y = Math.min(car.y, floor)
        car.a += wrap(s - car.a) * Math.min(1, dt * 14)
        car.air = 0; car.spun = 0
      } else car.air += dt
      if (car.x > cans[0] - 25 && car.y > ground(cans[0]) - 130) { cans.shift(); fuel = Math.min(1, fuel + 0.45); beep(740, 0.2) } else if (car.x > cans[0] + 60) cans.shift()
      if (!cans.length) cans.push(car.x + 1100 + car.x * 0.06)
      far = Math.max(far, car.x - 120)
      score(far / 20 + bonus)
      empty = fuel === 0 ? empty + dt : 0
      if (empty > 3 || (empty > 0.5 && Math.abs(car.vx) < 12)) end('Out of fuel. Grab every can you see.')
    },
    draw(g) {
      const cx = car.x - 190
      const cy = Math.min(0, car.y - 170)
      g.fillStyle = '#5a3a6e'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#ffd9a0'; g.beginPath(); g.arc(450, 130, 52, 0, 7); g.fill()
      g.fillStyle = '#7d4a72'; g.beginPath(); g.moveTo(0, H)
      for (let x = 0; x <= W; x += 20) g.lineTo(x, 330 + Math.sin((x + cx * 0.25) / 120) * 50 - cy * 0.3)
      g.lineTo(W, H); g.fill()
      g.save(); g.translate(-cx, -cy)
      g.fillStyle = '#e39a52'; g.beginPath(); g.moveTo(cx, H + 300)
      for (let x = Math.floor(cx); x <= cx + W + 8; x += 8) g.lineTo(x, ground(x))
      g.lineTo(cx + W + 8, H + 300); g.fill()
      g.strokeStyle = '#ffd9a0'; g.lineWidth = 6; g.beginPath()
      for (let x = Math.floor(cx); x <= cx + W + 8; x += 8) g.lineTo(x, ground(x))
      g.stroke()
      for (const c of cans) { const y = ground(c); g.fillStyle = '#7be0b5'; g.beginPath(); g.roundRect(c - 15, y - 48, 30, 38, 6); g.fill(); g.fillStyle = '#17324d'; g.fillRect(c - 7, y - 32, 14, 5); g.fillRect(c - 2.5, y - 37, 5, 15) }
      g.translate(car.x, car.y); g.rotate(car.a)
      g.fillStyle = '#7be0b5'; g.beginPath(); g.moveTo(-40, -18); g.lineTo(-34, -38); g.lineTo(-8, -38); g.lineTo(4, -56); g.lineTo(18, -56); g.lineTo(22, -36); g.lineTo(42, -30); g.lineTo(42, -18); g.fill()
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-12, -50, 11, 0, 7); g.fill()
      for (const w of [-25, 27]) { g.fillStyle = '#17324d'; g.beginPath(); g.arc(w, -13, 14, 0, 7); g.fill(); g.save(); g.translate(w, -13); g.rotate(car.x / 14); g.fillStyle = '#fff'; g.fillRect(-7, -2, 14, 4); g.restore() }
      g.restore()
      g.fillStyle = '#fff'; g.font = '600 16px system-ui'; g.fillText('Fuel', 20, 32)
      g.fillStyle = '#ffffff40'; g.fillRect(62, 19, 160, 16)
      g.fillStyle = fuel > 0.25 ? '#7be0b5' : '#ffd166'; g.fillRect(62, 19, 160 * fuel, 16)
      if (note > 0) { g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 34px system-ui'; g.fillText('Flip! +50', W / 2, 90) }
      g.textAlign = 'left'; g.fillStyle = '#17324d'; g.font = '600 18px system-ui'; g.fillText('◀ Brake', 20, 578); g.textAlign = 'right'; g.fillText('Gas ▶', W - 20, 578)
    },
    down(x) { gas = x >= W / 2; brake = !gas },
    up() { gas = brake = false },
    key(k, isDown) { if (k === 'arrowright' || k === 'arrowup' || k === ' ') gas = isDown; if (k === 'arrowleft' || k === 'arrowdown') brake = isDown },
  }
}
