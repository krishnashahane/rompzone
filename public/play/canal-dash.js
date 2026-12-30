const KINDS = ['log', 'branch', 'rock']

// A row holds one thing per lane. At least one lane never has a rock.
export function makeRow(hard, random = Math.random) {
  const row = [null, null, null].map(() => (random() < 0.45 + hard * 0.35 ? KINDS[Math.floor(random() * 3)] : null))
  if (row.every((k) => k === 'rock')) row[Math.floor(random() * 3)] = null
  if (row.every((k) => !k)) row[Math.floor(random() * 3)] = 'log'
  return row
}

export default function canalDash({ art, fx, W, H, calm, score, end, beep }) {
  let lane, x, hop, duck, items, gap, distance, bonus, streak, speed, press, shield, magnet, note, noteTime
  const place = (l, z) => { const s = 1 / (1 + z * 0.06); return [W / 2 + (l - 1) * 165 * s, 170 + 330 * s, s] }

  function act(dir) {
    if (dir === 'left' && lane > 0) { lane--; beep(380, 0.06) }
    if (dir === 'right' && lane < 2) { lane++; beep(380, 0.06) }
    if (dir === 'up' && hop <= 0) { fx.puff(place(x, 0)[0], 510, '#ffffff', 9); hop = 0.68; duck = 0; beep(560, 0.12) }
    if (dir === 'down') { duck = 0.68; hop = 0; beep(260, 0.1) }
  }

  function tell(text) { note = text; noteTime = 1.2 }
  // A bubble takes one crash for you.
  function crash(it, why) {
    if (!shield) return end(why)
    shield = false; it.z = -99; fx.shake(14); beep(200, 0.3, 'triangle'); tell('Bubble popped!')
  }
  function hud(g) {
    if (shield) art.prize(g, 40, 40, 22, 'shield')
    if (magnet > 0) { art.prize(g, 40, shield ? 96 : 40, 22, 'magnet'); art.bar(g, 70, shield ? 87 : 31, 90, 18, magnet / 8, '#ff5a6e') }
    if (streak >= 5) art.text(g, `Streak ${streak}: +${5 + Math.min(5, Math.floor(streak / 5))} each`, W - 18, 40, 22, 'right', '#ffe27a')
    if (noteTime > 0) art.text(g, note, W / 2, 130, 40, 'center', '#ffe27a')
  }

  return {
    state: () => ({ x, lane, hop, duck, items, distance, shield, magnet }),
    hud,
    at: () => [place(x, 0)[0], 440],
    step: 4,
    start() { lane = 1; x = 1; hop = 0; duck = 0; items = []; gap = 35; distance = 0; bonus = 0; streak = 0; shield = false; magnet = 0; note = ''; noteTime = 0; speed = 30; press = null },
    update(dt) {
      speed = Math.min(68, speed + dt * 0.55)
      magnet = Math.max(0, magnet - dt); noteTime -= dt
      distance += speed * dt
      hop = Math.max(0, hop - dt); duck = Math.max(0, duck - dt)
      x += (lane - x) * Math.min(1, dt * 14)
      gap -= speed * dt
      if (gap <= 0) {
        const row = makeRow(Math.min(1, distance / 2500))
        row.forEach((kind, l) => { if (kind) items.push({ kind, l, z: 100 }) })
        const free = row.indexOf(null)
        if (free >= 0) {
          if (distance > 250 && Math.random() < 0.14) items.push({ kind: Math.random() < 0.5 ? 'shield' : 'magnet', l: free, z: 100 })
          else for (let i = 0; i < (Math.random() < 0.35 ? 3 : 1); i++) items.push({ kind: 'star', l: free, z: 100 + i * 7 })
        }
        gap = speed * 0.95
      }
      for (const it of items) {
        const before = it.z
        it.z -= speed * dt
        if (before <= 0 || it.z > 0) continue
        if (it.kind === 'star' && (it.l === lane || magnet > 0)) { bonus += 5 + Math.min(5, Math.floor(streak / 5)); streak++; it.z = -99; beep(800 + Math.min(10, streak) * 40, 0.1); continue }
        if (it.kind === 'star') { streak = 0; continue }
        if (it.l !== lane) continue
        if (it.kind === 'shield') { shield = true; it.z = -99; tell('Bubble!'); beep(620, 0.25) } else if (it.kind === 'magnet') { magnet = 8; it.z = -99; tell('Magnet!'); beep(620, 0.25) } else if (it.kind === 'rock') crash(it, 'You hit a rock. Rocks can only be steered around.')
        else if (it.kind === 'log' && hop <= 0) crash(it, 'You hit a log. Jump over the next one.')
        else if (it.kind === 'branch' && duck <= 0) crash(it, 'You hit a branch. Duck under the next one.')
      }
      items = items.filter((it) => it.z > -7)
      score(distance / 10 + bonus)
    },
    draw(g) {
      const c = g.raw, run = calm ? 0 : distance
      art.sky(g, '#5b3fb5', '#ff7f8a', '#ffd27a', '#ffd27a')
      art.sun(g, 410, 118, 40, '#ffe08a')
      art.cloud(g, 120, 62, 0.9, '#ffd9e0', 0.9); art.cloud(g, 300, 40, 0.55, '#ffd9e0', 0.75)
      art.ridge(g, '#8d5bb8', 150, 46, 40, '#e88aa0', 1); art.ridge(g, '#5d4a9c', 168, 26, 300, '#a86aa8', 0.8)
      c.fillStyle = art.down(c, 170, 600, '#8fcf6a', '#4fae5c', '#25784f'); c.fillRect(api.V.x0, 170, api.V.w, 460)
      for (let i = 13; i >= 0; i--) { const z0 = art.mod(i * 9 - run, 117), [, y, s] = place(1, z0); c.fillStyle = 'rgba(255,255,190,.1)'; c.fillRect(api.V.x0, y, api.V.w, 26 * s) }
      c.fillStyle = '#f0d29a'; c.beginPath(); c.moveTo(262, 170); c.lineTo(338, 170); c.lineTo(742, H); c.lineTo(-142, H); c.fill()
      c.fillStyle = art.down(c, 170, 600, '#ffd9a8', '#3fc1cf', '#1784b8', '#125a9c'); c.beginPath(); c.moveTo(268, 170); c.lineTo(332, 170); c.lineTo(700, H); c.lineTo(-100, H); c.fill()
      for (let i = 0; i < 44; i++) { const z = art.mod(art.noise(i) * 108 - run, 108), [px, y, s] = place(art.noise(i + 40) * 3 - 0.5, z); c.fillStyle = `rgba(255,255,255,${0.14 + 0.3 * s})`; c.beginPath(); c.ellipse(px, y, 34 * s, 3 * s, 0, 0, 7); c.fill() }
      for (let i = 13; i >= 0; i--) {
        const z = art.mod(i * 9 - run, 117) - 5
        for (const side of [-1, 1]) { const far = 1.72 + art.noise(i + side * 7) * 0.9, [tx, y, s] = place(1 + side * far, z); if (y < H + 160) { if (i % 3 === 1) { g.fillStyle = '#5fc26a'; g.beginPath(); g.arc(tx, y - 16 * s, 40 * s, 0, 7); g.fill() } else art.pine(g, tx, y, 2.5 * s, i % 2 ? '#2f9a68' : '#23806e') } }
      }
      const drawItem = (it) => {
        const [ix, y, s] = place(it.l, it.z)
        if (it.kind === 'log') { art.shadow(g, ix, y + 6 * s, 80 * s, 9 * s); g.fillStyle = '#a8623a'; g.beginPath(); g.roundRect(ix - 74 * s, y - 34 * s, 148 * s, 40 * s, 20 * s); g.fill(); g.fillStyle = '#f2c592'; g.beginPath(); g.arc(ix + 57 * s, y - 14 * s, 17 * s, 0, 7); g.fill(); c.strokeStyle = '#b77a4a'; c.lineWidth = 2.5 * s; c.beginPath(); c.arc(ix + 57 * s, y - 14 * s, 9 * s, 0, 7); c.stroke(); c.fillStyle = '#7bd06a'; c.beginPath(); c.ellipse(ix - 28 * s, y - 33 * s, 24 * s, 6 * s, 0, 0, 7); c.fill() }
        if (it.kind === 'rock') { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(ix, y + 5 * s, 82 * s, 13 * s, 0, 0, 7); c.fill(); g.fillStyle = '#8290b8'; g.beginPath(); g.moveTo(ix - 68 * s, y + 6 * s); g.lineTo(ix - 46 * s, y - 72 * s); g.lineTo(ix - 6 * s, y - 116 * s); g.lineTo(ix + 40 * s, y - 88 * s); g.lineTo(ix + 68 * s, y + 6 * s); g.closePath(); g.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(ix - 46 * s, y - 72 * s); c.lineTo(ix - 6 * s, y - 116 * s); c.lineTo(ix - 10 * s, y - 40 * s); c.lineTo(ix - 40 * s, y - 10 * s); c.fill() }
        if (it.kind === 'branch') { for (const k of [-73, 73]) { g.fillStyle = '#8a5434'; g.beginPath(); g.roundRect(ix + (k - 8) * s, y - 158 * s, 16 * s, 164 * s, 6 * s); g.fill() } g.fillStyle = '#ff5a5a'; g.beginPath(); g.roundRect(ix - 84 * s, y - 156 * s, 168 * s, 70 * s, 12 * s); g.fill(); c.fillStyle = 'rgba(255,255,255,.92)'; for (const k of [-52, 0, 52]) { c.beginPath(); c.moveTo(ix + (k - 4) * s, y - 154 * s); c.lineTo(ix + (k + 20) * s, y - 154 * s); c.lineTo(ix + (k + 2) * s, y - 88 * s); c.lineTo(ix + (k - 22) * s, y - 88 * s); c.fill() } }
        if (it.kind === 'shield' || it.kind === 'magnet') art.prize(g, ix, y - 38 * s, 30 * s, it.kind)
        if (it.kind === 'star') { const w = Math.abs(Math.cos(art.T() * 4 + it.l)); art.glow(g, ix, y - 38 * s, 54 * s, '#ffe27a', 0.6); g.fillStyle = '#ffc93d'; g.beginPath(); g.ellipse(ix, y - 38 * s, (8 + 17 * w) * s, 25 * s, 0, 0, 7); g.fill() }
      }
      const order = [...items].sort((a, b) => b.z - a.z)
      order.filter((it) => it.z > 0).forEach(drawItem)
      const [px] = place(x, 0)
      const up = hop > 0 ? Math.sin((1 - hop / 0.68) * Math.PI) * 100 : 0, bob = Math.sin(art.T() * 5) * 2.5
      art.shadow(g, px, 520, 66 - up * 0.2, 13, 0.3)
      if (!up) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(px + s * 28, 520); c.quadraticCurveTo(px + s * 64, 548, px + s * 88, 596); c.stroke() } }
      c.save(); c.translate(px, 512 - up + bob); c.rotate((lane - x) * 0.28)
      const low = duck > 0 ? 26 : 0, row = Math.sin(art.T() * 7)
      g.fillStyle = '#ffb020'; g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(38, -20, 30, 16); g.quadraticCurveTo(0, 44, -30, 16); g.quadraticCurveTo(-38, -20, 0, -62); g.fill()
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -50); c.lineTo(5, 26); c.lineTo(-5, 26); c.fill()
      c.fillStyle = '#5a2a18'; c.beginPath(); c.ellipse(0, -2, 21, 14, 0, 0, 7); c.fill()
      g.fillStyle = '#2f7be0'; g.beginPath(); g.roundRect(-23, -66 + low, 46, 66 - low, 16); g.fill()
      g.fillStyle = '#ff5a5a'; g.beginPath(); g.roundRect(-19, -58 + low, 38, 42 - low * 0.6, 10); g.fill(); c.fillStyle = '#ffe27a'; c.fillRect(-19, -42 + low, 38, 6)
      c.save(); c.translate(0, -36 + low); c.rotate(row * 0.42); c.strokeStyle = '#7a4a2e'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-74, 0); c.lineTo(74, 0); c.stroke(); for (const s of [-1, 1]) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(s * 80, 0, 19, 10, 0, 0, 7); g.fill() } c.restore()
      g.fillStyle = '#f5c39a'; g.beginPath(); g.arc(0, -80 + low, 20, 0, 7); g.fill()
      g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(0, -85 + low, 22, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); c.fillStyle = '#ffffff'; c.fillRect(-4, -106 + low, 8, 22)
      c.restore()
      order.filter((it) => it.z <= 0).forEach(drawItem)
      hud(g)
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
