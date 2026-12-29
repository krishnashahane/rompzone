const CX = 300, CY = 315, HALF = 46, LAPS = 3
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function makeTrack(random = Math.random) {
  const a = 12 + random() * 22, b = 8 + random() * 14, p = random() * 6, q = random() * 6
  return (t) => 185 + a * Math.sin(2 * t + p) + b * Math.sin(3 * t + q)
}

export default function lakeLaps({ art, fx, W, H, rnd, score, end, beep, say }) {
  let track, boats, pads, wins, fresh, held, side, time, wait, note, crates, whirls
  let friend = false

  function race() {
    track = makeTrack()
    boats = [[-18, '#ffd166', 'Yellow', 0], [18, '#ff7a6b', 'Red', 0], [-18, '#6fdc7a', 'Green', 0.17], [18, '#b48aff', 'Violet', 0.17]].slice(0, friend ? 2 : 4).map(([off, color, name, back]) => {
      const a = -Math.PI / 2 - back, r = track(a) + off
      return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, h: 0, vx: 0, vy: 0, turned: -back, last: a, spin: 0, boost: 0, color, name }
    })
    pads = [rnd(0.2, 1.4), rnd(2.2, 3.6)].map((t) => { const r = track(t) + rnd(-22, 22); return { x: CX + Math.cos(t) * r, y: CY + Math.sin(t) * r } })
    crates = [0.7, 2.7, 4.1].map((t) => { const r = track(t) + rnd(-20, 20); return { x: CX + Math.cos(t) * r, y: CY + Math.sin(t) * r, off: 0 } })
    whirls = []
    fresh = true; time = 0; wait = 0; side = 0
  }
  function toggle() { if (fresh && !wins) { friend = !friend; race(); say(friend ? 'Two players' : 'Against the computer') } }

  // A crate gives a long boost, or drops a whirlpool behind you.
  function open(b, i) {
    const mine = i === 0 || friend
    if (Math.random() < 0.5) { b.boost = 1.9; b.got = 'Turbo!' } else { whirls.push({ x: b.x - Math.cos(b.h) * 30, y: b.y - Math.sin(b.h) * 30, from: b, age: 0 }); b.got = 'Whirlpool dropped!' }
    b.gotTime = 1.3
    if (mine) { beep(640, 0.2); say(b.got) }
  }
  const place = (b) => 1 + boats.filter((o) => o.turned > b.turned).length
  function hud(g) {
    const lap = (b) => Math.max(1, Math.min(LAPS, Math.floor(b.turned / (Math.PI * 2)) + 1))
    if (friend) { art.text(g, `Yellow ${lap(boats[0])}/${LAPS}`, 16, 40, 25, 'left', '#ffe04a'); art.text(g, `Red ${lap(boats[1])}/${LAPS}`, W - 16, 40, 25, 'right', '#ffb0a4') } else { art.text(g, `Lap ${lap(boats[0])}/${LAPS}`, 16, 40, 27, 'left'); art.text(g, ['1st', '2nd', '3rd', '4th'][place(boats[0]) - 1], W - 16, 50, 42, 'right', '#ffe04a') }
    if (fresh && !wins) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(CX - 142, 8, 284, 44, 22); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 18px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', CX, 36) }
    if (fresh) { art.text(g, friend ? 'Yellow: A and D' : 'Hold left or right', CX, CY - 60, 24); art.text(g, friend ? 'Red: arrow keys' : 'to steer and start', CX, CY - 30, 24) }
    if (wait > 0) art.text(g, note, CX, CY - 60, 34, 'center', '#ffe27a')
    boats.forEach((b, i) => { if (b.gotTime > 0 && (i === 0 || friend)) art.text(g, b.got, friend ? (i ? 450 : 150) : CX, 110, 30, 'center', '#ffe27a') })
  }

  return {
    state: () => ({ track, boats, pads, crates, whirls, friend, fresh, wait, time }),
    hud,
    at: () => [boats[0].x, boats[0].y],
    rawKeys: true,
    start() { wins = 0; held = new Set(); note = ''; race() },
    update(dt) {
      if (fresh) return
      if (wait > 0) { wait -= dt; if (wait <= 0) race(); return }
      time += dt
      boats.forEach((b, i) => {
        let steer = 0
        let top = 205
        if (i > 0 && !friend) {
          const t = Math.atan2(b.y - CY, b.x - CX) + 0.34
          const r = track(t) + [0, 10, -16, 20][i]
          steer = Math.max(-1, Math.min(1, wrap(Math.atan2(CY + Math.sin(t) * r - b.y, CX + Math.cos(t) * r - b.x) - b.h) * 4))
          top = Math.min(226, 176 + wins * 7) - [0, 0, 8, 14][i]
        } else {
          const [l, r] = i === 1 ? ['arrowleft', 'arrowright'] : ['a', 'd']
          if (held.has(l) || (!friend && held.has('arrowleft'))) steer--
          if (held.has(r) || (!friend && held.has('arrowright'))) steer++
          if (i === 0 && !friend && side) steer = side
        }
        b.spin = Math.max(0, b.spin - dt); b.gotTime = (b.gotTime ?? 0) - dt
        if (b.spin > 0) steer = 0
        b.h += steer * 2.9 * dt
        const off = Math.abs(Math.hypot(b.x - CX, b.y - CY) - track(Math.atan2(b.y - CY, b.x - CX))) > HALF
        b.boost = Math.max(0, b.boost - dt)
        if (pads.some((p) => Math.hypot(p.x - b.x, p.y - b.y) < 26) && b.boost < 0.6) { b.boost = 0.9; if (i === 0 || friend) beep(720, 0.15) }
        for (const c of crates) if (c.off <= 0 && Math.hypot(c.x - b.x, c.y - b.y) < 26) { c.off = 5; open(b, i) }
        for (const q of whirls) if (!(q.from === b && q.age < 1.5) && Math.hypot(q.x - b.x, q.y - b.y) < 24) { q.age = 99; b.spin = 0.9; b.boost = 0; if (i === 0 || friend) { beep(170, 0.4, 'triangle'); fx.shake(8) } }
        if (Math.random() < 0.3) fx.puff(b.x - Math.cos(b.h) * 16, b.y - Math.sin(b.h) * 16, off ? '#e9d3a0' : '#ffffff', 1)
        const speed = b.spin > 0 ? 45 : off ? 75 : top + (b.boost > 0 ? 95 : 0)
        const grip = 1 - Math.exp(-3.2 * dt)
        b.vx += (Math.cos(b.h) * speed - b.vx) * grip
        b.vy += (Math.sin(b.h) * speed - b.vy) * grip
        b.x = Math.max(14, Math.min(W - 14, b.x + b.vx * dt))
        b.y = Math.max(74, Math.min(H - 8, b.y + b.vy * dt))
        const now = Math.atan2(b.y - CY, b.x - CX)
        b.turned += wrap(now - b.last); b.last = now
      })
      for (const c of crates) c.off -= dt
      for (const q of whirls) q.age += dt
      whirls = whirls.filter((q) => q.age < 9)
      for (let i = 0; i < boats.length; i++) for (let j = i + 1; j < boats.length; j++) {
        const a = boats[i], b = boats[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
        if (d >= 24) continue
        const nx = dx / d, ny = dy / d, fix = (24 - d) / 2
        a.x -= nx * fix; a.y -= ny * fix; b.x += nx * fix; b.y += ny * fix
        a.vx -= nx * 14; a.vy -= ny * 14; b.vx += nx * 14; b.vy += ny * 14
      }
      const done = boats.filter((b) => b.turned >= LAPS * Math.PI * 2).sort((a, b) => b.turned - a.turned)
      if (!done.length) return
      if (friend) return end(`${done[0].name} wins the race.`)
      if (done[0] !== boats[0]) return end(wins ? `You won ${wins} ${wins === 1 ? 'race' : 'races'} in a row.` : `${done[0].name} got there first. Crates and boost rings help.`)
      wins++; score(wins); wait = 1.4; note = 'You win! New lake...'; say('You win. Next race.'); beep(880, 0.4)
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#a4e05a', '#5fc255', '#3aa05a')
      for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,160,.16)' : 'rgba(20,110,70,.12)'; c.beginPath(); c.ellipse(art.noise(i) * 600, art.noise(i + 50) * 600, 30, 13, 0, 0, 7); c.fill() }
      const line = (off, dy = 0) => { c.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, r = track(t) + off; c.lineTo(CX + Math.cos(t) * r, CY + Math.sin(t) * r + dy) } c.closePath() }
      c.fillStyle = '#ffe3a0'; line(HALF + 13); c.fill(); c.fillStyle = '#d9b06a'; line(HALF + 2); c.fill()
      const deep = c.createRadialGradient(CX, CY, 90, CX, CY, 290); deep.addColorStop(0, '#5fe0e8'); deep.addColorStop(0.5, '#2aa5dc'); deep.addColorStop(1, '#5fe0e8'); c.fillStyle = deep; line(HALF, 3); c.fill()
      c.save(); line(HALF); c.clip(); for (let i = 0; i < 60; i++) { const a = art.noise(i) * 6.28 + time * 0.05, r = track(a) + (art.noise(i + 9) - 0.5) * 84; c.fillStyle = `rgba(255,255,255,${0.2 + 0.2 * Math.sin(art.T() * 2 + i)})`; c.beginPath(); c.ellipse(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 10, 2, 0, 0, 7); c.fill() } c.restore()
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.setLineDash([16, 20]); line(0); c.stroke(); c.setLineDash([])
      c.fillStyle = '#ffe3a0'; line(-HALF); c.fill(); c.fillStyle = art.down(c, 150, 460, '#a4e05a', '#4ab054'); line(-HALF - 13); c.fill()
      for (let i = 0; i < 26; i++) { const x = art.noise(i + 11) * 590, y = 90 + art.noise(i + 31) * 500, d = Math.hypot(x - CX, y - CY), r = track(Math.atan2(y - CY, x - CX)); if ((d > r + 78 || d < r - 92) && !(fresh && d < 90)) art.pine(g, x, y, 0.62 + art.noise(i) * 0.3, i % 2 ? '#1f8f5c' : '#2fa866') }
      const top = track(-Math.PI / 2)
      for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#3a2a6e'; c.fillRect(CX + 20 + j * 10, CY - top - HALF + i * HALF * 2 / 9, 10, HALF * 2 / 9) }
      for (const p of pads) { const k = 1 + Math.sin(art.T() * 6) * 0.1; art.glow(g, p.x, p.y, 46, '#ffe27a', 0.8); g.strokeStyle = '#ffb81f'; g.lineWidth = 8; g.beginPath(); g.arc(p.x, p.y, 18 * k, 0, 7); g.stroke() }
      for (const b of boats) {
        art.shadow(g, b.x + 3, b.y + 8, 24, 15, 0.24); g.save(); g.translate(b.x, b.y); g.rotate(b.h); g.scale(1.28, 1.28)
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(-13, -9); c.lineTo(b.boost > 0 ? -52 : -33, 0); c.lineTo(-13, 9); c.fill(); if (b.boost > 0) art.glow(g, -20, 0, 26, '#ff9a2e', 0.9)
        g.fillStyle = b.color; g.beginPath(); g.moveTo(24, 0); g.quadraticCurveTo(9, -15, -17, -11); g.lineTo(-17, 11); g.quadraticCurveTo(9, 15, 24, 0); g.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(20, 0); c.lineTo(-15, -3); c.lineTo(-15, 3); c.fill()
        g.fillStyle = '#6fd8ff'; g.beginPath(); g.ellipse(4, 0, 6, 8, 0, 0, 7); g.fill(); g.fillStyle = '#3a2a6e'; g.beginPath(); g.arc(-5, 0, 6.5, 0, 7); g.fill(); g.restore()
      }
      for (const q of whirls) { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); for (let k = 0; k < 30; k++) c.lineTo(q.x + Math.cos(k * 0.5 + q.age * 6) * k * 0.7, q.y + Math.sin(k * 0.5 + q.age * 6) * k * 0.7); c.stroke() }
      for (const q of crates) if (q.off <= 0) art.prize(g, q.x, q.y, 14, 'crate')
      hud(g)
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
