const CX = 300, CY = 315, HALF = 46, LAPS = 3
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function makeTrack(random = Math.random) {
  const a = 12 + random() * 22, b = 8 + random() * 14, p = random() * 6, q = random() * 6
  return (t) => 185 + a * Math.sin(2 * t + p) + b * Math.sin(3 * t + q)
}

export default function lakeLaps({ W, H, rnd, score, end, beep, say }) {
  let track, boats, pads, wins, fresh, held, side, time, wait, note
  let friend = false

  function race() {
    track = makeTrack()
    boats = [[-18, '#ffd166', 'Yellow'], [18, '#ff7a6b', 'Red']].map(([off, color, name]) => {
      const r = track(-Math.PI / 2) + off
      return { x: CX, y: CY - r, h: 0, vx: 0, vy: 0, turned: 0, last: -Math.PI / 2, boost: 0, color, name }
    })
    pads = [rnd(0.2, 1.4), rnd(2.2, 3.6)].map((t) => { const r = track(t) + rnd(-22, 22); return { x: CX + Math.cos(t) * r, y: CY + Math.sin(t) * r } })
    fresh = true; time = 0; wait = 0; side = 0
  }
  function toggle() { if (fresh && !wins) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }

  return {
    rawKeys: true,
    start() { wins = 0; held = new Set(); note = ''; race() },
    update(dt) {
      if (fresh) return
      if (wait > 0) { wait -= dt; if (wait <= 0) race(); return }
      time += dt
      boats.forEach((b, i) => {
        let steer = 0
        let top = 205
        if (i === 1 && !friend) {
          const t = Math.atan2(b.y - CY, b.x - CX) + 0.34
          const r = track(t)
          steer = Math.max(-1, Math.min(1, wrap(Math.atan2(CY + Math.sin(t) * r - b.y, CX + Math.cos(t) * r - b.x) - b.h) * 4))
          top = Math.min(226, 176 + wins * 7)
        } else {
          const [l, r] = i === 1 ? ['arrowleft', 'arrowright'] : ['a', 'd']
          if (held.has(l) || (!friend && held.has('arrowleft'))) steer--
          if (held.has(r) || (!friend && held.has('arrowright'))) steer++
          if (i === 0 && !friend && side) steer = side
        }
        b.h += steer * 2.9 * dt
        const off = Math.abs(Math.hypot(b.x - CX, b.y - CY) - track(Math.atan2(b.y - CY, b.x - CX))) > HALF
        b.boost = Math.max(0, b.boost - dt)
        if (pads.some((p) => Math.hypot(p.x - b.x, p.y - b.y) < 26) && b.boost < 0.6) { b.boost = 0.9; if (i === 0 || friend) beep(720, 0.15) }
        const speed = off ? 75 : top + (b.boost > 0 ? 95 : 0)
        const grip = 1 - Math.exp(-3.2 * dt)
        b.vx += (Math.cos(b.h) * speed - b.vx) * grip
        b.vy += (Math.sin(b.h) * speed - b.vy) * grip
        b.x = Math.max(14, Math.min(W - 14, b.x + b.vx * dt))
        b.y = Math.max(74, Math.min(H - 8, b.y + b.vy * dt))
        const now = Math.atan2(b.y - CY, b.x - CX)
        b.turned += wrap(now - b.last); b.last = now
      })
      const done = boats.filter((b) => b.turned >= LAPS * Math.PI * 2).sort((a, b) => b.turned - a.turned)
      if (!done.length) return
      if (friend) return end(`${done[0].name} wins the race.`)
      if (done[0] !== boats[0]) return end(wins ? `You won ${wins} ${wins === 1 ? 'race' : 'races'} in a row.` : 'Red got there first. The boost rings help.')
      wins++; score(wins); wait = 1.4; note = 'You win! New lake...'; say('You win. Next race.'); beep(880, 0.4)
    },
    draw(g) {
      g.fillStyle = '#3f7d5c'; g.fillRect(0, 0, W, H)
      const line = (off) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2; const r = track(t) + off; g.lineTo(CX + Math.cos(t) * r, CY + Math.sin(t) * r) } g.closePath() }
      g.fillStyle = '#e9d3a0'; line(HALF + 9); g.fill()
      g.fillStyle = '#2f8fa8'; line(HALF); g.fill()
      g.fillStyle = '#e9d3a0'; line(-HALF); g.fill()
      g.fillStyle = '#3f7d5c'; line(-HALF - 9); g.fill()
      g.strokeStyle = '#ffffff40'; g.lineWidth = 3; g.setLineDash([14, 18]); line(0); g.stroke(); g.setLineDash([])
      const top = track(-Math.PI / 2)
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#17324d'; g.fillRect(CX + 18 + j * 9, CY - top - HALF + i * HALF / 3, 9, HALF / 3) }
      for (const p of pads) { g.strokeStyle = '#ffd166'; g.lineWidth = 6; g.beginPath(); g.arc(p.x, p.y, 17, 0, 7); g.stroke() }
      for (const b of boats) {
        g.save(); g.translate(b.x, b.y); g.rotate(b.h)
        g.fillStyle = '#ffffff70'; g.beginPath(); g.moveTo(-12, -7); g.lineTo(b.boost > 0 ? -44 : -28, 0); g.lineTo(-12, 7); g.fill()
        g.fillStyle = b.color; g.beginPath(); g.moveTo(21, 0); g.quadraticCurveTo(8, -13, -15, -10); g.lineTo(-15, 10); g.quadraticCurveTo(8, 13, 21, 0); g.fill()
        g.fillStyle = '#17324d'; g.beginPath(); g.arc(-3, 0, 5, 0, 7); g.fill(); g.restore()
      }
      const lap = (b) => Math.max(1, Math.min(LAPS, Math.floor(b.turned / (Math.PI * 2)) + 1))
      g.font = '800 20px system-ui'; g.fillStyle = '#ffd166'; g.fillText(`Yellow ${lap(boats[0])}/${LAPS}`, 16, 36)
      g.textAlign = 'right'; g.fillStyle = '#ffd3cd'; g.fillText(`Red ${lap(boats[1])}/${LAPS}`, W - 16, 36)
      g.textAlign = 'center'; g.font = '600 17px system-ui'; g.fillStyle = '#fff'
      if (fresh && !wins) { g.beginPath(); g.roundRect(CX - 140, 8, 280, 44, 22); g.fill(); g.fillStyle = '#17324d'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', CX, 36); g.fillStyle = '#fff' }
      if (fresh) { g.fillText(friend ? 'Yellow: A and D' : 'Hold left or right', CX, CY - 6); g.fillText(friend ? 'Red: arrow keys' : 'to steer and start', CX, CY + 20) }
      if (wait > 0) { g.font = '800 22px system-ui'; g.fillText(note, CX, CY + 6) }
    },
    down(x, y) { if (fresh && !wins && y < 58) return toggle(); if (friend || wait > 0) return; fresh = false; side = x < W / 2 ? -1 : 1 },
    move(x) { if (side) side = x < W / 2 ? -1 : 1 },
    up(cancelled) { side = 0; if (cancelled) held.clear() },
    key(k, isDown) {
      if (k === 'm' && isDown) return toggle()
      if (!['a', 'd', 'arrowleft', 'arrowright'].includes(k)) return
      if (!isDown) return held.delete(k)
      held.add(k)
      if (wait <= 0) fresh = false
    },
  }
}
