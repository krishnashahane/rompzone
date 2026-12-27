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

export default function springGoat({ W, H, score, end, beep }) {
  let goat, ledges, camera, mist, best, aim, keys, time

  return {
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
        if (l.kind === 'loose') l.gone = true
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
      g.fillStyle = '#2f6f8f'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#3d83a3'
      for (let i = 0; i < 4; i++) { const y = (((i * 230 - camera * 0.3) % 920) + 920) % 920 - 200; g.beginPath(); g.moveTo(0, y + 260); g.lineTo(150 + i * 90, y); g.lineTo(W, y + 300); g.lineTo(W, y + 340); g.lineTo(0, y + 320); g.fill() }
      g.translate(0, -camera)
      for (const l of ledges) {
        if (l.gone) continue
        const x = l.x - l.w / 2
        g.fillStyle = l.kind === 'loose' ? '#c98f5a' : l.kind === 'cart' ? '#b79cff' : '#4d5f52'
        g.beginPath(); g.roundRect(x, l.y, l.w, 20, 8); g.fill()
        g.fillStyle = l.kind === 'loose' ? '#e0b183' : l.kind === 'cart' ? '#ded0ff' : '#a6dc7c'; g.fillRect(x + 4, l.y, l.w - 8, 7)
        if (l.kind === 'loose') { g.strokeStyle = '#17324d'; g.lineWidth = 2; g.beginPath(); g.moveTo(l.x - 12, l.y + 3); g.lineTo(l.x, l.y + 11); g.lineTo(l.x + 8, l.y + 5); g.stroke() }
        if (l.kind === 'spring') { g.fillStyle = '#ff7a6b'; g.beginPath(); g.arc(l.x, l.y, 22, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(l.x - 8, l.y - 10, 4, 0, 7); g.arc(l.x + 8, l.y - 9, 4, 0, 7); g.fill() }
      }
      g.save(); g.translate(goat.x, goat.y); g.scale(goat.face, 1)
      g.fillStyle = '#17324d'; for (const lx of [-15, -6, 6, 14]) g.fillRect(lx - 2, -13, 5, goat.vy < 0 ? 13 : 10)
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-24, -37, 46, 27, 13); g.fill()
      g.beginPath(); g.roundRect(12, -54, 24, 20, 8); g.fill()
      g.strokeStyle = '#ffd166'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(12, -56, 11, -1.5, 0.5); g.stroke()
      g.fillStyle = '#17324d'; g.beginPath(); g.arc(27, -46, 2.8, 0, 7); g.fill()
      g.restore()
      g.fillStyle = '#e8f1f6e6'; g.beginPath(); g.moveTo(0, mist + 900)
      for (let x = 0; x <= W; x += 15) g.lineTo(x, mist + Math.sin(x / 45 + time * 2) * 10)
      g.lineTo(W, mist + 900); g.fill()
    },
    down(x) { aim = x },
    move(x) { aim = x },
    up() { keys.left = keys.right = false },
    key(k, isDown) { if (k === 'arrowleft') { keys.left = isDown; aim = null } if (k === 'arrowright') { keys.right = isDown; aim = null } },
  }
}
