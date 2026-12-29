export default function ropeRumble({ W, H, rnd, score, end, beep, say }) {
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
    rope += power * (side ? 1 : -1); shake[side] = 0.2
    beep(power > 0 ? (side ? 380 : 520) : 150, 0.1)
    if (Math.abs(rope) < 1) return
    const winner = rope < 0 ? 0 : 1
    note = `${winner ? 'Red' : 'Yellow'} wins`; say(note); beep(winner && !friend ? 150 : 820, 0.4); wait = 1.3
    if (!winner && !friend) { wins++; score(wins) }
  }

  return {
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
      g.fillStyle = '#8fd0c0'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#6dab6a'; g.fillRect(0, 330, W, H - 330)
      g.fillStyle = '#7a5f45'; g.beginPath(); g.ellipse(300, 372, 78, 22, 0, 0, 7); g.fill()
      const mid = 300 + rope * 105
      g.strokeStyle = '#e2b47c'; g.lineWidth = 9; g.beginPath(); g.moveTo(mid - 230, 300); g.lineTo(mid + 230, 300); g.stroke()
      g.fillStyle = '#c23b2e'; g.beginPath(); g.moveTo(mid - 11, 296); g.lineTo(mid + 11, 296); g.lineTo(mid, 334); g.fill()
      for (const side of [0, 1]) for (const k of [0, 1]) {
        const s = side ? 1 : -1, x = mid + s * (130 + k * 68), lean = s * (0.25 + (shake[side] ? 0.2 : 0))
        g.save(); g.translate(x, 356); g.rotate(lean); g.fillStyle = side ? '#ff7a6b' : '#ffd166'
        g.beginPath(); g.roundRect(-23, -84, 46, 84, 20); g.fill(); g.beginPath(); g.moveTo(-20, -74); g.lineTo(-15, -104); g.lineTo(-3, -82); g.moveTo(20, -74); g.lineTo(15, -104); g.lineTo(3, -82); g.fill()
        g.fillStyle = '#17324d'; g.beginPath(); g.arc(-s * 12, -62, 4, 0, 7); g.arc(-s * 1, -62, 4, 0, 7); g.fill(); g.restore()
      }
      g.fillStyle = '#17324d'; g.beginPath(); g.roundRect(50, 440, 500, 44, 22); g.fill()
      const at = (v) => 72 + v * 456
      g.fillStyle = '#7be0b5'; g.fillRect(at(zone.x - zone.w), 446, zone.w * 912, 32); g.fillStyle = '#fff'; g.fillRect(at(zone.x) - 2, 446, 4, 32)
      g.fillStyle = '#ff7a6b'; g.beginPath(); g.moveTo(at(mark), 462); g.lineTo(at(mark) - 13, 428); g.lineTo(at(mark) + 13, 428); g.fill(); g.fillRect(at(mark) - 3, 440, 6, 44)
      g.textAlign = 'center'; g.font = '800 24px system-ui'; g.fillStyle = '#17324d'
      pulls.forEach((p, i) => { if (p) g.fillText(p, i ? 470 : 130, 180) })
      if (!friend) { g.textAlign = 'left'; g.font = '600 18px system-ui'; g.fillText('Rounds won: ' + wins, 20, 34); g.textAlign = 'center' }
      if (fresh) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(165, 60, 270, 44, 22); g.fill(); g.fillStyle = '#17324d'; g.font = '600 17px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 88) }
      g.font = '600 18px system-ui'; g.fillText(friend ? 'Left side or A' : 'Tap when the marker is in the green', friend ? 150 : 300, 530); if (friend) g.fillText('Right side or L', 450, 530)
      if (wait > 0) { g.font = '800 40px system-ui'; g.fillText(note, 300, 150) }
    },
    down(x, y) { if (fresh && y > 50 && y < 112 && Math.abs(x - 300) < 145) return toggle(); pull(friend && x > W / 2 ? 1 : 0) },
    key(k, isDown) { if (!isDown) return; if (k === 'm') return toggle(); if (friend) { if (k === 'a') pull(0); if (k === 'l') pull(1) } else if (k === ' ' || k === 'a') pull(0) },
  }
}
