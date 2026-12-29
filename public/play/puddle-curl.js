const R = 20, ICE = 90
export const HOUSE = [300, 165]

// Points go to the side with the closest stone, one for each stone closer than the rival's best.
export function count(stones) {
  const near = stones.map((s) => ({ side: s.side, d: Math.hypot(s.x - HOUSE[0], s.y - HOUSE[1]) })).filter((s) => s.d < 118 + R).sort((a, b) => a.d - b.d)
  if (!near.length) return { side: -1, points: 0 }
  const rival = near.findIndex((s) => s.side !== near[0].side)
  return { side: near[0].side, points: rival < 0 ? near.length : rival }
}

export default function puddleCurl({ art, fx, W, H, rnd, score, end, beep, say }) {
  let stones, turn, thrown, totals, round, pull, from, live, wait, held, fresh, note, sweep, breath
  let friend = false

  function sheet() { stones = []; thrown = 0; turn = round % 2; live = false; wait = 0.8; pull = { x: 0, y: 115 }; from = null }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }
  function toss(vx, vy) { breath = 1.6; sweep = false; stones.push({ x: 300, y: 540, vx, vy, side: turn }); thrown++; live = true; fresh = false; beep(260, 0.12) }
  function mine() { return friend || turn === 0 }
  function launch() { if (!live && wait <= 0 && mine() && thrown < 6 && pull.y > 12) toss(-pull.x * 2.3, -pull.y * 2.3) }
  function limit() { const l = Math.hypot(pull.x, pull.y); if (l > 150) { pull.x *= 150 / l; pull.y *= 150 / l } }

  function hud(g) {
    art.text(g, totals[0], 43, 100, 42, 'center', '#ffd84a'); art.text(g, 'Yellow', 43, 58, 19, 'center', '#ffd84a'); art.text(g, totals[1], 557, 100, 42, 'center', '#ffa49a'); art.text(g, 'Red', 557, 58, 19, 'center', '#ffa49a'); art.text(g, `${Math.min(3, round + 1)}/3`, 43, 140, 20)
    if (fresh) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(158, 6, 284, 42, 21); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 17px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 33); art.text(g, 'Pull back, then let go', 300, 440, 24) }
    if (live && mine()) { art.text(g, sweep && breath > 0 ? 'Sweeping!' : 'Hold to sweep: it slides further', 300, 560, 22, 'center', sweep ? '#ffe27a' : '#ffffff'); art.bar(g, 200, 572, 200, 18, breath / 1.6, '#3fd8ff') }
    if (note && thrown === 6) art.text(g, note, 300, 370, 40, 'center', '#ffe27a')
  }

  return {
    state: () => ({ stones, turn, thrown, pull, live, mine: mine(), sweep: sweep && breath > 0 && live, fresh }),
    hud,
    at: () => HOUSE,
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
      const swept = sweep && breath > 0 && mine() ? stones.at(-1) : null
      if (swept) { breath -= dt; if (Math.random() < 0.4) fx.puff(swept.x + rnd(-14, 14), swept.y - 24, '#ffffff', 1) }
      for (const s of stones) {
        const v = Math.hypot(s.vx, s.vy)
        const k = v ? Math.max(0, v - ICE * (s === swept ? 0.55 : 1) * dt) / v : 0
        s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= k; s.vy *= k
      }
      for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
        const a = stones[i], b = stones[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
        if (d >= R * 2) continue
        const nx = dx / d, ny = dy / d, p = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.95, fix = (R * 2 - d) / 2
        a.x -= nx * fix; a.y -= ny * fix; b.x += nx * fix; b.y += ny * fix
        if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; fx.puff((a.x + b.x) / 2, (a.y + b.y) / 2, '#ffffff', 5); beep(180 + Math.min(300, p), 0.08, 'triangle') }
      }
      stones = stones.filter((s) => s.x > 90 + R && s.x < 510 - R && s.y > 34 + R)
      if (stones.some((s) => Math.hypot(s.vx, s.vy) > 1)) return
      stones = stones.filter((s) => s.y < 430)
      live = false; wait = 0.5; turn = 1 - turn; pull = { x: 0, y: 115 }
      if (thrown === 6) {
        const c = count(stones)
        if (c.points) totals[c.side] += c.points
        score(totals[0])
        const centre = stones.find((s) => Math.hypot(s.x - HOUSE[0], s.y - HOUSE[1]) < 13)
        if (centre) totals[centre.side]++
        score(totals[0])
        note = c.points ? `${c.side ? 'Red' : 'Yellow'} takes ${c.points}${centre ? ', bullseye +1' : ''}` : 'No points'
        say(note); beep(700, 0.3); wait = 2
      }
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#5a7fe8', '#6a5fc8', '#4a3a98')
      for (const s of [0, 1]) for (let i = 0; i < 6; i++) art.pine(g, s ? 560 + (i % 2) * 24 : 40 - (i % 2) * 24, 190 + i * 78, 1.25, '#3a8fa0', true)
      art.shadow(g, 300, 330, 226, 330, 0.3); c.fillStyle = art.down(c, 0, 600, '#ffffff', '#d8f2ff', '#a8d8f8'); c.beginPath(); c.roundRect(84, 28, 432, 600, 26); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.stroke()
      c.save(); c.beginPath(); c.roundRect(90, 34, 420, 600, 20); c.clip()
      c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(90 + i * 130, 34); c.lineTo(130 + i * 130, 34); c.lineTo(-90 + i * 130, 634); c.lineTo(-130 + i * 130, 634); c.fill() }
      for (const [r, a, b] of [[118, '#3f8ff0', '#2f6fd0'], [80, '#ffffff', '#e8f4ff'], [44, '#ff6a7a', '#e0455f'], [13, '#ffffff', '#ffffff']]) { c.fillStyle = art.down(c, HOUSE[1] - r, HOUSE[1] + r, a, b); c.beginPath(); c.arc(...HOUSE, r, 0, 7); c.fill() }
      c.strokeStyle = 'rgba(90,140,200,.3)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(100 + art.noise(i) * 400, 60 + art.noise(i + 5) * 500); c.quadraticCurveTo(140 + art.noise(i) * 380, 90 + art.noise(i + 5) * 500, 120 + art.noise(i + 2) * 380, 130 + art.noise(i + 5) * 480); c.stroke() }
      c.fillStyle = 'rgba(232,60,90,.85)'; c.fillRect(90, 427, 420, 6); c.restore()
      const stone = (x, y, side, spin = 0) => { art.shadow(g, x + 3, y + 7, R + 1, R); g.fillStyle = '#7f88b0'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = side ? '#ff4f5e' : '#ffc23d'; g.beginPath(); g.arc(x, y, 14.5, 0, 7); g.fill(); c.save(); c.translate(x, y); c.rotate(spin); g.fillStyle = side ? '#a81f3f' : '#c9781a'; g.beginPath(); if (side) g.roundRect(-13, -4.5, 26, 9, 4); else g.ellipse(0, 0, 13, 5, 0, 0, 7); g.fill(); c.restore() }
      stones.forEach((s) => stone(s.x, s.y, s.side, (s.x + s.y) / 60))
      if (!live && thrown < 6) {
        stone(300, 540, turn)
        if (mine()) { const l = Math.hypot(pull.x, pull.y) / 150; for (let i = 1; i < 9; i++) { c.fillStyle = art.mix('#2fc070', '#ff4f5e', l); c.globalAlpha = 1 - i * 0.09; c.beginPath(); c.arc(300 - pull.x * 0.22 * i, 540 - pull.y * 0.22 * i, 6, 0, 7); c.fill() } c.globalAlpha = 1 }
      }
      hud(g)
    },
    down(x, y) { if (fresh && y < 54) return toggle(); if (live) sweep = true; else if (mine()) from = [x, y] },
    move(x, y) { if (from) { pull = { x: x - from[0], y: Math.max(0, y - from[1]) }; limit() } },
    up(cancelled) { sweep = false; held.clear(); if (from && !cancelled) launch(); from = null },
    key(k, isDown) { if (k === 'm') { if (isDown) toggle() } else if (k === ' ') { if (live) sweep = isDown; else { sweep = false; if (isDown) launch() } } else if (isDown) held.add(k); else held.delete(k) },
  }
}
