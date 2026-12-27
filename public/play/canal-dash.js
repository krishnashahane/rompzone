const KINDS = ['log', 'branch', 'rock']

// A row holds one thing per lane. At least one lane never has a rock.
export function makeRow(hard, random = Math.random) {
  const row = [null, null, null].map(() => (random() < 0.45 + hard * 0.35 ? KINDS[Math.floor(random() * 3)] : null))
  if (row.every((k) => k === 'rock')) row[Math.floor(random() * 3)] = null
  if (row.every((k) => !k)) row[Math.floor(random() * 3)] = 'log'
  return row
}

export default function canalDash({ W, H, calm, score, end, beep }) {
  let lane, x, hop, duck, items, gap, distance, stars, speed, press
  const place = (l, z) => { const s = 1 / (1 + z * 0.06); return [W / 2 + (l - 1) * 165 * s, 170 + 330 * s, s] }

  function act(dir) {
    if (dir === 'left' && lane > 0) { lane--; beep(380, 0.06) }
    if (dir === 'right' && lane < 2) { lane++; beep(380, 0.06) }
    if (dir === 'up' && hop <= 0) { hop = 0.68; duck = 0; beep(560, 0.12) }
    if (dir === 'down') { duck = 0.68; hop = 0; beep(260, 0.1) }
  }

  return {
    start() { lane = 1; x = 1; hop = 0; duck = 0; items = []; gap = 35; distance = 0; stars = 0; speed = 30; press = null },
    update(dt) {
      speed = Math.min(68, speed + dt * 0.55)
      distance += speed * dt
      hop = Math.max(0, hop - dt); duck = Math.max(0, duck - dt)
      x += (lane - x) * Math.min(1, dt * 14)
      gap -= speed * dt
      if (gap <= 0) {
        const row = makeRow(Math.min(1, distance / 2500))
        row.forEach((kind, l) => { if (kind) items.push({ kind, l, z: 100 }) })
        const free = row.indexOf(null)
        if (free >= 0) items.push({ kind: 'star', l: free, z: 100 })
        gap = speed * 0.95
      }
      for (const it of items) {
        const before = it.z
        it.z -= speed * dt
        if (before <= 0 || it.z > 0 || it.l !== lane) continue
        if (it.kind === 'star') { stars++; it.z = -99; beep(900, 0.1) } else if (it.kind === 'rock') return end('You hit a rock. Rocks can only be steered around.')
        else if (it.kind === 'log' && hop <= 0) return end('You hit a log. Jump over the next one.')
        else if (it.kind === 'branch' && duck <= 0) return end('You hit a branch. Duck under the next one.')
      }
      items = items.filter((it) => it.z > -7)
      score(distance / 10 + stars * 5)
    },
    draw(g) {
      g.fillStyle = '#f2a56b'; g.fillRect(0, 0, W, 175)
      g.fillStyle = '#ffe3b0'; g.beginPath(); g.arc(430, 130, 46, 0, 7); g.fill()
      g.fillStyle = '#3f6b57'; g.fillRect(0, 170, W, H)
      g.fillStyle = '#27798c'; g.beginPath(); g.moveTo(268, 170); g.lineTo(332, 170); g.lineTo(700, H); g.lineTo(-100, H); g.fill()
      for (let i = 0; i < 12; i++) {
        const z = (i * 9 - (calm ? 0 : distance) % 9 + 9) % 108
        const [, y, s] = place(1, z)
        g.fillStyle = '#ffffff30'
        for (const side of [0.5, 1.5]) g.fillRect(place(side, z)[0] - 18 * s, y, 36 * s, 4 * s)
        g.fillStyle = '#2c4f40'
        for (const side of [-0.6, 2.6]) { const [tx] = place(side, z); g.beginPath(); g.moveTo(tx - 38 * s, y); g.lineTo(tx, y - 150 * s); g.lineTo(tx + 38 * s, y); g.fill() }
      }
      const drawItem = (it) => {
        const [ix, y, s] = place(it.l, it.z)
        if (it.kind === 'log') { g.fillStyle = '#8a5434'; g.beginPath(); g.roundRect(ix - 72 * s, y - 26 * s, 144 * s, 32 * s, 16 * s); g.fill(); g.fillStyle = '#e0b183'; g.beginPath(); g.arc(ix + 58 * s, y - 10 * s, 11 * s, 0, 7); g.fill() }
        if (it.kind === 'rock') { g.fillStyle = '#5d6f80'; g.beginPath(); g.moveTo(ix - 66 * s, y + 6 * s); g.lineTo(ix - 38 * s, y - 88 * s); g.lineTo(ix + 22 * s, y - 108 * s); g.lineTo(ix + 66 * s, y + 6 * s); g.fill() }
        if (it.kind === 'branch') { g.fillStyle = '#8a5434'; g.fillRect(ix - 78 * s, y - 150 * s, 10 * s, 155 * s); g.fillRect(ix + 68 * s, y - 150 * s, 10 * s, 155 * s); g.fillStyle = '#d94f45'; g.fillRect(ix - 78 * s, y - 150 * s, 156 * s, 66 * s); g.fillStyle = '#fff'; for (const k of [-50, 0, 50]) g.fillRect(ix + (k - 9) * s, y - 150 * s, 18 * s, 66 * s) }
        if (it.kind === 'star') { g.fillStyle = '#ffd166'; g.beginPath(); g.arc(ix, y - 34 * s, 19 * s, 0, 7); g.fill() }
      }
      const order = [...items].sort((a, b) => b.z - a.z)
      order.filter((it) => it.z > 0).forEach(drawItem)
      const [px] = place(x, 0)
      const up = hop > 0 ? Math.sin((1 - hop / 0.68) * Math.PI) * 92 : 0
      g.fillStyle = '#0f243855'; g.beginPath(); g.ellipse(px, 512, 52, 12, 0, 0, 7); g.fill()
      const y = 505 - up
      const tall = duck > 0 ? 0.45 : 1
      g.fillStyle = '#17324d'; g.beginPath(); g.roundRect(px - 19, y - 72 * tall, 38, 62 * tall, 14); g.fill()
      g.fillStyle = '#f0c29b'; g.beginPath(); g.arc(px, y - 78 * tall - 8, 17, 0, 7); g.fill()
      g.fillStyle = '#d94f45'; g.beginPath(); g.arc(px, y - 78 * tall - 11, 18, Math.PI, 0); g.fill()
      g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 58, y - 18); g.lineTo(px + 58, y - 44 * tall); g.stroke()
      g.fillStyle = '#ffd166'; g.beginPath(); g.ellipse(px, y - 2, 34, 20, 0, 0, 7); g.fill()
      order.filter((it) => it.z <= 0).forEach(drawItem)
    },
    down(px, py) { press = [px, py] },
    move(px, py) {
      if (!press) return
      const dx = px - press[0], dy = py - press[1]
      if (Math.hypot(dx, dy) < 28) return
      press = null
      act(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down')
    },
    up() { press = null },
    key(k, isDown) { if (isDown) act(k === ' ' ? 'up' : k.replace('arrow', '')) },
  }
}
