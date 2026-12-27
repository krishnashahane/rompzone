const KEYS = [{ w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }, { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }]

export default function bumperBuoys({ W, score, end, beep, say }) {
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
        if (hit > 0) { const j = hit * 0.95 + 50; a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny; beep(180 + Math.min(300, hit), 0.1, 'triangle') }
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
      g.fillStyle = '#1f6f8b'; g.fillRect(0, 0, W, W)
      g.strokeStyle = '#ffffff22'; g.lineWidth = 3
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(CX, CY, 250 + i * 45, 0, 7); g.stroke() }
      g.fillStyle = '#a86a3d'; g.beginPath(); g.arc(CX, CY + 10, raft, 0, 7); g.fill()
      g.fillStyle = '#e2b47c'; g.beginPath(); g.arc(CX, CY, raft, 0, 7); g.fill()
      g.strokeStyle = '#a86a3d66'; g.beginPath(); g.arc(CX, CY, 95, 0, 7); g.stroke()
      buoys.forEach((b, i) => {
        g.fillStyle = '#00000030'; g.beginPath(); g.arc(b.x + 4, b.y + 6, R, 0, 7); g.fill()
        g.fillStyle = b.color; g.beginPath(); g.arc(b.x, b.y, R, 0, 7); g.fill()
        g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(b.x, b.y, R - 9, 0, 7); g.stroke()
        g.textAlign = 'center'; g.fillStyle = '#17324d'; g.font = '800 20px system-ui'; g.fillText(friend || i === 0 ? i + 1 : 'C', b.x, b.y + 7)
      })
      g.font = '800 24px system-ui'; g.textAlign = 'left'; g.fillStyle = '#ffd166'; g.fillText('Yellow ' + wins, 20, 40)
      g.textAlign = 'right'; g.fillStyle = '#ffd3cd'; g.fillText('Red ' + losses, W - 20, 40)
      g.textAlign = 'center'; g.font = '600 17px system-ui'; g.fillStyle = '#fff'
      if (fresh) {
        g.beginPath(); g.roundRect(CX - 140, 14, 280, 44, 22); g.fill()
        g.fillStyle = '#17324d'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', CX, 42)
        g.fillStyle = '#fff'; g.fillText(friend ? 'Yellow: WASD. Red: arrow keys. Move to start.' : 'Drag, or use the arrow keys. Move to start.', CX, 88)
      } else g.fillText(wait > 0 ? note : friend ? 'First to 5' : 'Lose 3 rounds and it is over', CX, 40)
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
