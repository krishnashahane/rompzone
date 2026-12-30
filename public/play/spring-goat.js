const GRAVITY = 1250
const JUMP = 660

export function nextLedge(prev, height, random = Math.random) {
  const hard = Math.min(1, height / 9000)
  const reach = 150 + 110 * random()
  let x = prev.x + (random() < 0.5 ? -reach : reach) * random()
  if (x < 70) x = 140 - x
  if (x > 530) x = 1060 - x
  const roll = random()
  return { x, base: x, y: prev.y - (72 + 50 * hard * random() + 12 * random()), w: 104 - 38 * hard, kind: roll < 0.1 ? 'spring' : roll < 0.1 + hard * 0.35 ? 'loose' : roll < 0.15 + hard * 0.6 ? 'cart' : 'rock', phase: random() * 6 }
}

export default function springGoat({ art, fx, W, H, score, end, beep }) {
  let goat, ledges, camera, mist, best, aim, keys, time

  return {
    state: () => ({ goat, ledges, camera, mist, time }),
    hud() {},
    start() {
      goat = { x: 300, y: 0, vy: -JUMP, face: 1 }
      ledges = [{ x: 300, base: 300, y: 0, w: 600, kind: 'rock', phase: 0 }]
      while (ledges.length < 16) ledges.push(nextLedge(ledges.at(-1), 0))
      camera = -430; mist = 420; best = 0; aim = null; keys = { left: false, right: false }; time = 0
    },
    update(dt) {
      time += dt
      const before = goat.y
      goat.vy += GRAVITY * dt
      goat.y += goat.vy * dt
      let push = (keys.right ? 1 : 0) - (keys.left ? 1 : 0)
      if (!push && aim !== null && Math.abs(aim - goat.x) > 6) push = Math.max(-1, Math.min(1, (aim - goat.x) / 40))
      if (push) goat.face = Math.sign(push)
      goat.x = Math.max(24, Math.min(W - 24, goat.x + push * 430 * dt))
      for (const l of ledges) {
        if (l.kind === 'cart') l.x = Math.max(60, Math.min(540, l.base + Math.sin(time * 1.6 + l.phase) * 55))
        if (l.gone || goat.vy <= 0 || before > l.y || goat.y < l.y || Math.abs(goat.x - l.x) > l.w / 2 + 14) continue
        goat.y = l.y
        goat.vy = l.kind === 'spring' ? -JUMP * 1.5 : -JUMP
        fx.puff(goat.x, l.y - camera, l.kind === 'spring' ? '#ff7a6b' : '#ffffff', 6)
        if (l.kind === 'loose') { l.gone = true; fx.burst(l.x, l.y - camera, '#c98f5a', 8) }
        beep(l.kind === 'spring' ? 760 : 420, 0.08)
        break
      }
      best = Math.max(best, -goat.y)
      score(best / 10)
      camera = Math.min(camera, goat.y - 300)
      mist = Math.min(mist - (14 + Math.min(52, time * 0.45)) * dt, camera + H + 60)
      while (ledges.at(-1).y > camera - 200) ledges.push(nextLedge(ledges.at(-1), best))
      ledges = ledges.filter((l) => l.y < camera + H + 80)
      if (goat.y > mist + 10 || goat.y > camera + H + 40) end('The mist caught up. Keep climbing.')
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#2f7fe0', '#7fc8f5', '#ffe0b0')
      art.sun(g, 480, 120, 34, '#fff0a8')
      for (let i = 0; i < 6; i++) art.cloud(g, art.mod(art.noise(i) * 700 + time * 8 * (i % 2 ? 1 : -1), 760) - 80, art.mod(i * 190 - camera * 0.22, 1140) - 120, 0.8 + art.noise(i + 5) * 0.8, '#ffffff', 0.85)
      const m = art.mod(-camera * 0.12, 1300)
      art.ridge(g, '#8fa6e8', 330 + m * 0.5, 120, 60, '#cfe0ff', 1.6); art.ridge(g, '#5f8f9c', 470 + m, 90, 330, '#9cc8b0', 1.2)
      g.translate(0, -camera)
      for (const l of ledges) {
        if (l.gone) continue
        const x = l.x - l.w / 2, [rock, turf] = { loose: ['#b06a3f', '#f0b46a'], cart: ['#7a56d0', '#cdb4ff'] }[l.kind] ?? ['#7d6a8c', '#6fd05a']
        g.fillStyle = rock; g.beginPath(); g.moveTo(x, l.y + 4); g.lineTo(x + l.w, l.y + 4); g.lineTo(x + l.w * 0.86, l.y + 25); g.lineTo(x + l.w * 0.6, l.y + 21); g.lineTo(x + l.w * 0.42, l.y + 34); g.lineTo(x + l.w * 0.2, l.y + 22); g.closePath(); g.fill()
        g.fillStyle = turf; g.beginPath(); g.roundRect(x - 4, l.y - 4, l.w + 8, 14, 7); g.fill()
        if (l.kind === 'rock' && l.w < 200) { c.fillStyle = turf; for (let i = 0; i < l.w / 13; i++) { c.beginPath(); c.ellipse(x + 6 + i * 13, l.y + 9, 6, 7 + (i % 2) * 4, 0, 0, 7); c.fill() } if (art.noise(l.base) > 0.4) art.flower(g, x + l.w * 0.8, l.y - 2, 0.9, art.noise(l.y) > 0.5 ? '#ff8fc0' : '#ffffff') }
        if (l.kind === 'loose') { c.strokeStyle = '#5a2a1a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(l.x - 14, l.y - 2); c.lineTo(l.x - 3, l.y + 9); c.lineTo(l.x + 2, l.y + 4); c.lineTo(l.x + 10, l.y + 18); c.stroke() }
        if (l.kind === 'spring') { g.fillStyle = '#fff0d8'; g.beginPath(); g.roundRect(l.x - 11, l.y - 16, 22, 18, 6); g.fill(); g.fillStyle = '#ff4f5e'; g.beginPath(); g.ellipse(l.x, l.y - 13, 31, 23, 0, Math.PI, 0); g.closePath(); g.fill(); c.fillStyle = '#ffffff'; for (const [a, b, r] of [[-15, -20, 5], [2, -28, 5.5], [17, -19, 4]]) { c.beginPath(); c.arc(l.x + a, l.y + b, r, 0, 7); c.fill() } }
      }
      const up = goat.vy < 0, k = Math.max(-1, Math.min(1, goat.vy / 660))
      g.save(); g.translate(goat.x, goat.y); g.scale(goat.face * 1.25, 1.25 * (1 - k * 0.06)); c.rotate(k * 0.16)
      for (const [x, s] of [[-17, -1], [-8, -1], [7, 1], [15, 1]]) { c.strokeStyle = x === -8 || x === 7 ? '#c9c2e8' : '#e8e4fa'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, -16); c.lineTo(x + (up ? -s * 1 : s * 7), up ? 0 : -5); c.stroke(); c.fillStyle = '#4a3a6e'; c.beginPath(); c.arc(x + (up ? -s * 1 : s * 7), up ? 0 : -5, 3.6, 0, 7); c.fill() }
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-2, -26, 27, 17, 0, 0, 7); g.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-29, -33, 6, 0, 7); c.fill()
      g.fillStyle = '#ff5a7a'; g.beginPath(); g.roundRect(13, -42, 13, 17, 5); g.fill()
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(27, -49, 17, 14, 0.15, 0, 7); g.fill()
      for (const [x, y] of [[17, -61], [26, -64]]) { c.strokeStyle = '#d98f2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 3, y - 17, x - 17, y - 14); c.stroke() }
      g.fillStyle = '#e8e0fa'; g.beginPath(); g.ellipse(11, -49, 10, 5, 0.5, 0, 7); g.fill(); art.eyes(g, 30, -52, 5.5, 4.6, 0.6, k); c.fillStyle = '#ff9fb8'; c.beginPath(); c.ellipse(41, -46, 4, 3, 0, 0, 7); c.fill(); c.fillStyle = '#e8e4fa'; c.beginPath(); c.moveTo(29, -37); c.lineTo(38, -38); c.lineTo(32, -25); c.fill()
      g.restore()
      for (const [off, a] of [[-26, 0.45], [0, 0.95]]) { c.fillStyle = `rgba(245,240,255,${a})`; c.beginPath(); c.moveTo(-20, mist + 900); for (let x = -20; x <= W + 20; x += 12) c.lineTo(x, mist + off + Math.sin(x / 48 + time * 1.8 + off) * 12 + Math.sin(x / 19 + time) * 4); c.lineTo(W + 20, mist + 900); c.fill() }
    },
    down(x) { aim = x },
    move(x) { aim = x },
    up() { keys.left = keys.right = false },
    key(k, isDown) { if (k === 'arrowleft') { keys.left = isDown; aim = null } if (k === 'arrowright') { keys.right = isDown; aim = null } },
  }
}
