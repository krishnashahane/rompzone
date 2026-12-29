export default function fireflyJar({ art, fx, W, H, rnd, score, end, beep, say }) {
  let bugs, hearts, points, clock, next, net, held, keys, swing

  function lose(text) { hearts--; fx.shake(12); beep(140, 0.25, 'sawtooth'); say(text); if (!hearts) end(points ? `You caught ${points}. Catch the ones that blink fastest first.` : 'Tap the glowing fireflies before they fade.') }
  function sweep(x, y, reach) {
    swing = { x, y, t: 0.2 }
    const hit = bugs.filter((b) => Math.hypot(b.x - x, b.y - y) < reach).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
    if (!hit) return
    bugs = bugs.filter((b) => b !== hit)
    if (hit.wasp) lose('That was a wasp.')
    else { points++; score(points); beep(600 + (points % 10) * 35, 0.12) }
  }

  return {
    at: () => [swing.x, swing.y],
    start() { bugs = []; hearts = 3; points = 0; clock = 0; next = 0.4; net = [300, 300]; held = new Set(); keys = false; swing = null },
    update(dt) {
      clock += dt; next -= dt
      if (swing && (swing.t -= dt) <= 0) swing = null
      const v = 430 * dt
      net[0] = Math.max(20, Math.min(W - 20, net[0] + (held.has('arrowright') - held.has('arrowleft')) * v))
      net[1] = Math.max(60, Math.min(H - 20, net[1] + (held.has('arrowdown') - held.has('arrowup')) * v))
      if (next <= 0) {
        const life = Math.max(1.9, 4.2 - clock * 0.026)
        bugs.push({ x: rnd(60, W - 60), y: rnd(100, H - 90), a: rnd(0, 6), wasp: Math.random() < Math.min(0.34, 0.12 + clock * 0.003), life, full: life })
        next = Math.max(0.48, 1.15 - clock * 0.009)
      }
      for (const b of bugs) {
        b.a += rnd(-5, 5) * dt; b.x += Math.cos(b.a) * 55 * dt; b.y += Math.sin(b.a) * 55 * dt
        if (b.x < 40 || b.x > W - 40) { b.a = Math.PI - b.a; b.x = Math.max(40, Math.min(W - 40, b.x)) }
        if (b.y < 80 || b.y > H - 70) { b.a = -b.a; b.y = Math.max(80, Math.min(H - 70, b.y)) }
        b.life -= dt
      }
      const gone = bugs.filter((b) => b.life <= 0)
      bugs = bugs.filter((b) => b.life > 0)
      for (const b of gone) if (!b.wasp && hearts > 0) lose('A firefly got away.')
    },
    draw(g) {
      const c = g.raw, t = art.T()
      art.sky(g, '#101a5c', '#1f3f8f', '#1f7a80', '#125a4a')
      art.stars(g, 0, 60); art.moon(g, 490, 100, 44)
      art.ridge(g, '#24508c', 400, 60, 30, '#2a7a88', 0.7)
      for (let i = 0; i < 8; i++) art.pine(g, i * 88 - 5, 500 + (i % 2) * 14, 1.7 + art.noise(i) * 1.1, i % 2 ? '#1a5a78' : '#174a6c')
      art.ridge(g, '#1a7058', 505, 20, 400, '#0f3f44'); art.grass(g, 560, '#1a7f5c', 60, 15, 3)
      for (let i = 0; i < 9; i++) art.flower(g, 30 + i * 70, 586 - (i % 3) * 14, 1.3, ['#ff8fc0', '#a0b8ff', '#ffffff'][i % 3])
      for (const b of bugs) {
        const left = b.life / b.full, flap = Math.sin(t * 40 + b.x) * 0.35
        if (b.wasp) {
          const f = Math.cos(b.a) < 0 ? -1 : 1; g.save(); g.translate(b.x, b.y); g.scale(f * 1.2, 1.2); c.fillStyle = 'rgba(230,245,255,.75)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-3 + s * 6, -17, 7, 13, s * 0.5 + flap, 0, 7); c.fill() }
          c.fillStyle = '#2b1540'; c.beginPath(); c.moveTo(-20, -3); c.lineTo(-33, 2); c.lineTo(-20, 5); c.fill(); g.fillStyle = '#ff6a2e'; g.beginPath(); g.ellipse(-3, 0, 21, 12, 0, 0, 7); g.fill(); c.fillStyle = '#2b1540'; for (const k of [-15, -6, 3]) { c.beginPath(); c.roundRect(k, -10, 5, 20, 2); c.fill() } g.fillStyle = '#ff6a2e'; g.beginPath(); g.arc(17, -2, 10, 0, 7); g.fill(); art.eyes(g, 19, -3, 4, 3.6, 0.6, 0); c.strokeStyle = '#2b1540'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(11, -10); c.lineTo(17, -7); c.moveTo(27, -10); c.lineTo(22, -7); c.stroke(); g.restore()
        } else {
          const k = 0.6 + 0.4 * Math.sin(b.life * (left < 0.35 ? 22 : 7))
          art.glow(g, b.x, b.y, 85, '#d8ff5a', 0.75 * k); c.fillStyle = 'rgba(230,255,240,.7)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(b.x + s * 12, b.y - 11, 13, 7, s * (0.5 + flap), 0, 7); c.fill() }
          g.fillStyle = '#e6ff5a'; g.beginPath(); g.ellipse(b.x, b.y + 9, 11, 14, 0, 0, 7); g.fill(); g.fillStyle = '#a8583a'; g.beginPath(); g.arc(b.x, b.y - 9, 11, 0, 7); g.fill(); art.eyes(g, b.x, b.y - 9, 4.6, 4.2, Math.cos(b.a), Math.sin(b.a))
          c.strokeStyle = left < 0.35 ? '#ff6a6a' : '#ffffff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(b.x, b.y, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke()
        }
      }
      art.grass(g, 612, '#0f5a4a', 50, 17, 9)
      const ring = (x, y, r) => { c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); g.strokeStyle = '#d98a4a'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r, 0, 7); g.moveTo(x + r * 0.7, y + r * 0.7); g.lineTo(x + r * 1.7, y + r * 1.7); g.stroke() }
      if (keys) ring(...net, swing ? 40 : 34); else if (swing) ring(swing.x, swing.y, 34)
      art.hearts(g, hearts)
    },
    down(x, y) { keys = false; sweep(x, y, 46) },
    up(cancelled) { if (cancelled) held.clear() },
    key(k, isDown) { keys = true; if (k === ' ') { if (isDown) sweep(...net, 46) } else if (isDown) held.add(k); else held.delete(k) },
  }
}
