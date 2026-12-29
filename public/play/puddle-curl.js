const R = 20, ICE = 90
export const HOUSE = [300, 165]

// Points go to the side with the closest stone, one for each stone closer than the rival's best.
export function count(stones) {
  const near = stones.map((s) => ({ side: s.side, d: Math.hypot(s.x - HOUSE[0], s.y - HOUSE[1]) })).filter((s) => s.d < 118 + R).sort((a, b) => a.d - b.d)
  if (!near.length) return { side: -1, points: 0 }
  const rival = near.findIndex((s) => s.side !== near[0].side)
  return { side: near[0].side, points: rival < 0 ? near.length : rival }
}

export default function puddleCurl({ W, H, rnd, score, end, beep, say }) {
  let stones, turn, thrown, totals, round, pull, from, live, wait, held, fresh, note
  let friend = false

  function sheet() { stones = []; thrown = 0; turn = round % 2; live = false; wait = 0.8; pull = { x: 0, y: 115 }; from = null }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }
  function toss(vx, vy) { stones.push({ x: 300, y: 540, vx, vy, side: turn }); thrown++; live = true; fresh = false; beep(260, 0.12) }
  function mine() { return friend || turn === 0 }
  function launch() { if (!live && wait <= 0 && mine() && thrown < 6 && pull.y > 12) toss(-pull.x * 2.3, -pull.y * 2.3) }
  function limit() { const l = Math.hypot(pull.x, pull.y); if (l > 150) { pull.x *= 150 / l; pull.y *= 150 / l } }

  return {
    start() { totals = [0, 0]; round = 0; held = new Set(); fresh = true; note = ''; sheet() },
    update(dt) {
      if (wait > 0) wait -= dt
      if (!live) {
        if (thrown === 6) {
          if (wait > 0) return
          round++
          if (round === 3) return end(totals[0] === totals[1] ? `A draw, ${totals[0]} each.` : `${totals[0] > totals[1] ? 'Yellow' : 'Red'} wins, ${Math.max(...totals)} to ${Math.min(...totals)}.`)
          note = ''; return sheet()
        }
        const s = 60 * dt
        if (held.has('arrowleft')) pull.x += s
        if (held.has('arrowright')) pull.x -= s
        if (held.has('arrowup')) pull.y += s
        if (held.has('arrowdown')) pull.y = Math.max(20, pull.y - s)
        limit()
        if (!mine() && wait <= 0) {
          const foe = stones.filter((o) => o.side === 0).sort((a, b) => Math.hypot(a.x - 300, a.y - 165) - Math.hypot(b.x - 300, b.y - 165))[0]
          const hit = foe && Math.hypot(foe.x - 300, foe.y - 165) < 60 && Math.random() < 0.6
          const tx = (hit ? foe.x : 300) + rnd(-26, 26), ty = hit ? foe.y - 70 : 165 + rnd(-38, 38)
          const d = Math.hypot(tx - 300, ty - 540), v = Math.sqrt(2 * ICE * d)
          toss((tx - 300) / d * v, (ty - 540) / d * v)
        }
        return
      }
      for (const s of stones) {
        const v = Math.hypot(s.vx, s.vy)
        const k = v ? Math.max(0, v - ICE * dt) / v : 0
        s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= k; s.vy *= k
      }
      for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
        const a = stones[i], b = stones[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
        if (d >= R * 2) continue
        const nx = dx / d, ny = dy / d, p = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.95, fix = (R * 2 - d) / 2
        a.x -= nx * fix; a.y -= ny * fix; b.x += nx * fix; b.y += ny * fix
        if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; beep(180 + Math.min(300, p), 0.08, 'triangle') }
      }
      stones = stones.filter((s) => s.x > 90 + R && s.x < 510 - R && s.y > 34 + R)
      if (stones.some((s) => Math.hypot(s.vx, s.vy) > 1)) return
      stones = stones.filter((s) => s.y < 430)
      live = false; wait = 0.5; turn = 1 - turn; pull = { x: 0, y: 115 }
      if (thrown === 6) {
        const c = count(stones)
        if (c.points) totals[c.side] += c.points
        score(totals[0])
        note = c.points ? `${c.side ? 'Red' : 'Yellow'} takes ${c.points}` : 'No points'
        say(note); beep(700, 0.3); wait = 2
      }
    },
    draw(g) {
      g.fillStyle = '#4a6a85'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#e6f5fb'; g.fillRect(90, 34, 420, H - 34)
      for (const [r, c] of [[118, '#8ab4d8'], [80, '#ffffff'], [44, '#7be0b5'], [12, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.arc(...HOUSE, r, 0, 7); g.fill() }
      g.strokeStyle = '#c23b2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(90, 430); g.lineTo(510, 430); g.stroke()
      const stone = (x, y, side) => { g.fillStyle = '#5d6f80'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = side ? '#ff7a6b' : '#ffd166'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = '#17324d'; if (side) g.fillRect(x - 5, y - 5, 10, 10); else { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill() } }
      stones.forEach((s) => stone(s.x, s.y, s.side))
      if (!live && thrown < 6) {
        stone(300, 540, turn)
        if (mine()) { g.fillStyle = '#17324d'; for (let i = 1; i < 8; i++) { g.beginPath(); g.arc(300 - pull.x * 0.2 * i, 540 - pull.y * 0.2 * i, 4, 0, 7); g.fill() } }
      }
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 30px system-ui'; g.fillText(totals[0], 45, 90); g.fillText(totals[1], 555, 90)
      g.font = '600 15px system-ui'; g.fillStyle = '#ffd166'; g.fillText('Yellow', 45, 58); g.fillStyle = '#ffd3cd'; g.fillText('Red', 555, 58)
      g.fillStyle = '#fff'; g.fillText(`Round ${Math.min(3, round + 1)}/3`, 45, 580)
      if (fresh) { g.beginPath(); g.roundRect(165, 6, 270, 42, 21); g.fill(); g.fillStyle = '#17324d'; g.font = '600 16px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 33); g.fillText('Pull back, then let go', 300, 480) }
      if (note && thrown === 6) { g.fillStyle = '#17324d'; g.font = '800 30px system-ui'; g.fillText(note, 300, 370) }
    },
    down(x, y) { if (fresh && y < 54) return toggle(); if (!live && mine()) from = [x, y] },
    move(x, y) { if (from) { pull = { x: x - from[0], y: Math.max(0, y - from[1]) }; limit() } },
    up(cancelled) { held.clear(); if (from && !cancelled) launch(); from = null },
    key(k, isDown) { if (k === 'm') { if (isDown) toggle() } else if (k === ' ') { if (isDown) launch() } else if (isDown) held.add(k); else held.delete(k) },
  }
}
