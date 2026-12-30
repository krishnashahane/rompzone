export default function ropeRumble({ V, art, fx, W, H, rnd, score, end, beep, say }) {
  let rope, mark, dir, zone, pulls, wins, fresh, wait, note, plan, shake
  let friend = false

  function round() { rope = 0; mark = 0; dir = 1; pulls = [null, null]; wait = 0; note = ''; shake = [0, 0]; move() }
  function move() { zone = { x: rnd(0.2, 0.8), w: Math.max(0.09, 0.17 - wins * 0.008) }; pulls = [null, null]; plan = zone.x + (Math.random() < Math.min(0.9, 0.5 + wins * 0.05) ? rnd(-0.6, 0.6) : (Math.random() < 0.5 ? -1.5 : 1.5)) * zone.w }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }
  function pull(side) {
    if (wait > 0 || pulls[side]) return
    fresh = false
    const off = Math.abs(mark - zone.x) / zone.w
    const power = off <= 1 ? 0.13 + 0.12 * (1 - off) : -0.09
    pulls[side] = power > 0 ? (off < 0.3 ? 'Great!' : 'Good') : 'Slip!'
    rope += power * (side ? 1 : -1); shake[side] = 0.2; fx.puff(side ? 440 : 160, 356, power > 0 ? '#ffffff' : '#7a5f45', 7); fx.shake(power > 0.2 ? 7 : 0)
    beep(power > 0 ? (side ? 380 : 520) : 150, 0.1)
    if (Math.abs(rope) < 1) return
    const winner = rope < 0 ? 0 : 1
    note = `${winner ? 'Red' : 'Yellow'} wins`; say(note); beep(winner && !friend ? 150 : 820, 0.4); wait = 1.3
    if (!winner && !friend) { wins++; score(wins) }
  }

  return {
    at: () => [180, 250],
    rawKeys: true,
    multi: true,
    start() { wins = 0; fresh = true; round() },
    update(dt) {
      shake = shake.map((s) => Math.max(0, s - dt))
      if (wait > 0) { wait -= dt; if (wait <= 0) { if (friend) return end(note + ' the match.'); if (rope > 0) return end(`You won ${wins} ${wins === 1 ? 'round' : 'rounds'}. Wait for the marker to reach the middle of the green.`); round() } return }
      if (fresh) return
      const before = mark
      mark += dir * dt * (0.75 + Math.min(0.55, wins * 0.05))
      if (!friend && !pulls[1] && (before - plan) * (mark - plan) <= 0) pull(1)
      if (mark > 1 || mark < 0) { mark = Math.max(0, Math.min(1, mark)); dir *= -1; move() }
    },
    draw(g) {
      const c = g.raw, t = art.T()
      art.sky(g, '#45b0f5', '#a8e4f5', '#fff2c8')
      art.cloud(g, art.mod(90 + t * 6, 760) - 80, 200, 0.8); art.cloud(g, art.mod(460 + t * 8, 760) - 80, 160, 1)
      art.ridge(g, '#7fcfa0', 300, 34, 60, '#b8e8a0', 0.5)
      for (let i = 0; i < 8; i++) art.pine(g, i * 86, 326, 1.1 + art.noise(i) * 0.5, i % 2 ? '#38a878' : '#4ab868')
      c.fillStyle = art.down(c, 318, 600, '#a4e05a', '#5cc050', '#2f8f4a'); c.fillRect(V.x0, 318, V.w, V.y1 - 318); art.grass(g, 326, '#5cc050', 15, 11)
      for (let i = 0; i < 10; i++) art.flower(g, 25 + i * 61, 418 - (i % 3) * 13, 0.85, ['#ffffff', '#ff9fd0', '#ffe27a'][i % 3])
      g.fillStyle = '#8a5a3c'; g.beginPath(); g.ellipse(300, 374, 88, 25, 0, 0, 7); g.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(282, 367, 36, 6, -0.1, 0, 7); c.fill()
      const mid = 300 + rope * 105
      const cat = (side, k) => {
        const s = side ? 1 : -1, x = mid + s * (118 + k * 78), hex = side ? (k ? '#ff8a5a' : '#ff6a6a') : (k ? '#ffd84a' : '#ffb83d'), pull = shake[side] ? 0.22 : 0
        art.shadow(g, x + s * 8, 362, 36, 8); g.save(); g.translate(x, 360); g.rotate(s * (0.24 + pull))
        c.strokeStyle = hex; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 20, -14); c.quadraticCurveTo(s * 52, -16, s * 46, -46 + Math.sin(t * 4 + k) * 7); c.stroke()
        g.fillStyle = hex; for (const q of [-12, 12]) { g.beginPath(); g.ellipse(q, -4, 12, 8, 0, 0, 7); g.fill() }
        g.beginPath(); g.ellipse(0, -36, 27, 36, 0, 0, 7); g.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-s * 4, -28, 15, 21, 0, 0, 7); c.fill()
        for (const q of [-1, 1]) { g.fillStyle = hex; g.beginPath(); g.moveTo(q * 29, -90); g.lineTo(q * 25, -126); g.lineTo(q * 4, -108); g.closePath(); g.fill(); c.fillStyle = '#ffc0d0'; c.beginPath(); c.moveTo(q * 24, -98); c.lineTo(q * 22, -115); c.lineTo(q * 12, -106); c.fill() }
        g.fillStyle = hex; g.beginPath(); g.ellipse(0, -84, 33, 28, 0, 0, 7); g.fill(); art.eyes(g, -s * 5, -87, 12, 8, -s, 0); c.fillStyle = '#ff7a9c'; c.beginPath(); c.ellipse(-s * 6, -76, 4, 3, 0, 0, 7); c.fill(); art.smile(g, -s * 6, -69, 11, !(pulls[side] === 'Slip!')); g.restore()
        g.fillStyle = hex; g.beginPath(); g.ellipse(x - s * 18, 305, 13, 11, 0, 0, 7); g.fill()
      }
      cat(0, 1); cat(1, 1); cat(0, 0); cat(1, 0)
      c.lineCap = 'round'; for (const [w, hex] of [[15, '#8a5430'], [10, '#e8b878']]) { c.strokeStyle = hex; c.lineWidth = w; c.beginPath(); c.moveTo(mid - 250, 305); c.lineTo(mid + 250, 305); c.stroke() } c.strokeStyle = '#b8803f'; c.lineWidth = 3; c.beginPath(); for (let x = -245; x < 245; x += 13) { c.moveTo(mid + x, 309); c.lineTo(mid + x + 8, 301) } c.stroke()
      for (const [s, k, hex] of [[-1, 0, '#ffb83d'], [-1, 1, '#ffd84a'], [1, 0, '#ff6a6a'], [1, 1, '#ff8a5a']]) { g.fillStyle = hex; g.beginPath(); g.ellipse(mid + s * (90 + k * 78), 305, 11, 13, 0, 0, 7); g.fill() }
      g.fillStyle = '#e8324a'; g.beginPath(); g.moveTo(mid - 15, 300); g.lineTo(mid + 15, 300); g.lineTo(mid + 9, 346); g.lineTo(mid, 336); g.lineTo(mid - 9, 346); g.closePath(); g.fill()
      g.fillStyle = '#3a2a7c'; g.beginPath(); g.roundRect(44, 436, 512, 54, 27); g.fill()
      const at = (v) => 72 + v * 456
      c.save(); c.beginPath(); c.roundRect(52, 443, 496, 40, 20); c.clip(); c.fillStyle = art.down(c, 443, 483, '#a8ffb0', '#2fd070', '#169a5a'); c.fillRect(at(zone.x - zone.w), 443, zone.w * 912, 40); c.fillStyle = '#fff'; c.fillRect(at(zone.x) - 3, 443, 6, 40); c.restore()
      art.glow(g, at(mark), 462, 44, '#ffffff', 0.6); g.fillStyle = '#ff4f6d'; g.beginPath(); g.roundRect(at(mark) - 7, 426, 14, 74, 7); g.fill()
      pulls.forEach((p, i) => { if (p) art.text(g, p, i ? 470 : 130, 175, 32, 'center', p === 'Slip!' ? '#ff9a9a' : '#ffe27a') })
      if (!friend) art.text(g, 'Rounds won: ' + wins, 20, 38, 22, 'left')
      if (fresh) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(155, 58, 290, 48, 24); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 18px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 88) }
      if (friend) { art.text(g, 'Left side or A', 150, 540, 22); art.text(g, 'Right side or L', 450, 540, 22) } else art.text(g, 'Tap when the marker is in the green', 300, 540, 22)
      if (wait > 0) art.text(g, note, 300, 160, 48, 'center', '#ffe27a')
    },
    down(x, y) { if (fresh && y > 50 && y < 112 && Math.abs(x - 300) < 145) return toggle(); pull(friend && x > W / 2 ? 1 : 0) },
    key(k, isDown) { if (!isDown) return; if (k === 'm') return toggle(); if (friend) { if (k === 'a') pull(0); if (k === 'l') pull(1) } else if (k === ' ' || k === 'a') pull(0) },
  }
}
