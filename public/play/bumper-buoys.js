const KEYS = [{ w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }, { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }]

export default function bumperBuoys({ art, fx, W, score, end, beep, say }) {
  const CX = W / 2, CY = 330, R = 30
  let buoys, raft, wins, losses, held, aim, fresh, wait, note
  let friend = false

  function round() {
    raft = 225
    buoys = [{ x: CX - 110, y: CY, vx: 0, vy: 0, color: '#ffd166', name: 'Yellow' }, { x: CX + 110, y: CY, vx: 0, vy: 0, color: '#ff7a6b', name: 'Red' }]
    wait = 0; aim = null
  }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }

  return {
    at: () => [buoys[1].x, buoys[1].y],
    rawKeys: true,
    start() { wins = 0; losses = 0; held = new Set(); fresh = true; note = ''; round() },
    update(dt) {
      if (fresh) return
      if (wait > 0) {
        wait -= dt
        if (wait <= 0) {
          if (friend && Math.max(wins, losses) === 5) return end(`${wins > losses ? 'Yellow' : 'Red'} wins the match, ${Math.max(wins, losses)} to ${Math.min(wins, losses)}.`)
          if (!friend && losses === 3) return end(`You won ${wins} ${wins === 1 ? 'round' : 'rounds'}.`)
          round()
        }
        return
      }
      raft = Math.max(95, raft - dt * 7)
      buoys.forEach((b, i) => {
        let dx = 0, dy = 0
        const sets = friend ? [KEYS[i]] : i === 0 ? KEYS : []
        for (const set of sets) for (const [k, d] of Object.entries(set)) if (held.has(k)) { dx += d[0]; dy += d[1] }
        if (i === 0 && aim && !friend && Math.hypot(aim[0] - b.x, aim[1] - b.y) > 8) { dx = aim[0] - b.x; dy = aim[1] - b.y }
        let power = 620
        if (i === 1 && !friend) {
          const foe = buoys[0]
          const out = Math.hypot(b.x - CX, b.y - CY) / raft
          if (out > 0.72) { dx = CX - b.x; dy = CY - b.y } else { dx = foe.x + foe.vx * 0.15 - b.x; dy = foe.y + foe.vy * 0.15 - b.y }
          power = Math.min(640, 330 + wins * 35)
        }
        const len = Math.hypot(dx, dy)
        if (len) { b.vx += dx / len * power * dt; b.vy += dy / len * power * dt }
        const drag = Math.exp(-1.5 * dt)
        b.vx *= drag; b.vy *= drag
        b.x += b.vx * dt; b.y += b.vy * dt
      })
      const [a, b] = buoys
      const dx = b.x - a.x, dy = b.y - a.y
      const gap = Math.hypot(dx, dy) || 1
      if (gap < R * 2) {
        const nx = dx / gap, ny = dy / gap
        const hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
        const fix = (R * 2 - gap) / 2
        a.x -= nx * fix; a.y -= ny * fix; b.x += nx * fix; b.y += ny * fix
        if (hit > 0) { const j = hit * 0.95 + 50; a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; fx.puff((a.x + b.x) / 2, (a.y + b.y) / 2, '#ffffff', 7); fx.shake(hit / 40); beep(180 + Math.min(300, hit), 0.1, 'triangle') }
      }
      const outA = Math.hypot(a.x - CX, a.y - CY) - raft
      const outB = Math.hypot(b.x - CX, b.y - CY) - raft
      if (outA > 0 || outB > 0) {
        const mine = outB > outA
        if (mine) wins++; else losses++
        score(wins)
        note = mine ? 'Yellow wins the round' : 'Red wins the round'
        say(note)
        beep(mine ? 760 : 160, 0.3)
        wait = 1.2
      }
    },
    draw(g) {
      const c = g.raw, t = art.T()
      art.sky(g, '#36c0dc', '#1f8fd0', '#2560b8')
      for (let i = 0; i < 34; i++) { const x = art.noise(i) * 640 - 20, y = art.noise(i + 40) * 620; c.strokeStyle = `rgba(255,255,255,${0.16 + 0.14 * Math.sin(t * 1.5 + i)})`; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 16, y); c.quadraticCurveTo(x - 8, y - 8 - Math.sin(t + i) * 3, x, y); c.quadraticCurveTo(x + 8, y - 8 - Math.sin(t + i) * 3, x + 16, y); c.stroke() }
      for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${0.34 - i * 0.1})`; c.lineWidth = 6; c.beginPath(); c.arc(CX, CY + 6, raft + 11 + i * 13 + Math.sin(t * 2 - i) * 3, 0, 7); c.stroke() }
      art.shadow(g, CX, CY + 20, raft + 4, raft + 2, 0.3); g.fillStyle = '#9a5a30'; g.beginPath(); g.arc(CX, CY + 13, raft, 0, 7); g.fill()
      c.save(); c.beginPath(); c.arc(CX, CY, raft, 0, 7); c.clip(); for (let i = 0; i < 12; i++) { c.fillStyle = art.down(c, CY - raft, CY + raft, i % 2 ? '#ffdc9a' : '#f7cc84', i % 2 ? '#e8a85c' : '#d9974e'); c.fillRect(CX - 240 + i * 40, CY - 240, 39, 480); c.fillStyle = 'rgba(110,50,30,.45)'; c.fillRect(CX - 201 + i * 40, CY - 240, 2, 480) } c.restore()
      c.strokeStyle = raft < 120 ? '#ff5a5a' : '#fff2d0'; c.lineWidth = 8; c.setLineDash([22, 14]); c.beginPath(); c.arc(CX, CY, Math.max(10, raft - 7), 0, 7); c.stroke(); c.setLineDash([])
      c.strokeStyle = 'rgba(150,70,40,.4)'; c.lineWidth = 3; c.beginPath(); c.arc(CX, CY, 95, 0, 7); c.stroke()
      buoys.forEach((b, i) => {
        const foe = buoys[1 - i], a = Math.atan2(foe.y - b.y, foe.x - b.x), out = Math.hypot(b.x - CX, b.y - CY) > raft
        art.shadow(g, b.x + 4, b.y + 10, R, R * 0.9); g.fillStyle = b.color; g.beginPath(); g.arc(b.x, b.y, R, 0, 7); g.fill()
        c.save(); c.translate(b.x, b.y); c.rotate(b.x / 60); c.strokeStyle = '#ffffff'; c.lineWidth = 9; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, R - 6, k * 1.571, k * 1.571 + 0.7); c.stroke() } c.restore()
        g.fillStyle = art.mix(b.color, '#ffffff', 0.35); g.beginPath(); g.arc(b.x, b.y, R - 11, 0, 7); g.fill(); art.eyes(g, b.x, b.y - 3, 7.5, 6, Math.cos(a), Math.sin(a)); art.smile(g, b.x, b.y + 9, 9, !out)
      })
      art.text(g, 'Yellow ' + wins, 20, 44, 28, 'left', '#ffd84a'); art.text(g, 'Red ' + losses, W - 20, 44, 28, 'right', '#ff9a8a')
      if (fresh) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(CX - 142, 12, 284, 46, 23); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 18px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', CX, 41); art.text(g, friend ? 'Yellow: WASD. Red: arrow keys.' : 'Drag to move and bump red off', CX, 90, 21) } else art.text(g, wait > 0 ? note : friend ? 'First to 5' : 'Best of your 3 lives', CX, 42, 21)
    },
    down(x, y) { if (fresh && y < 64) return toggle(); if (!friend) { fresh = false; aim = [x, y] } },
    move(x, y) { if (aim) aim = [x, y] },
    up() { aim = null; held.clear() },
    key(k, isDown) {
      if (k === 'm' && isDown) return toggle()
      if (!KEYS.some((set) => k in set)) return
      if (isDown) { held.add(k); fresh = false } else held.delete(k)
    },
  }
}
