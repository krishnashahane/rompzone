export default function fireflyJar({ W, H, rnd, score, end, beep, say }) {
  let bugs, hearts, points, clock, next, net, held, keys, swing

  function lose(text) { hearts--; beep(140, 0.25, 'sawtooth'); say(text); if (!hearts) end(points ? `You caught ${points}. Catch the ones that blink fastest first.` : 'Tap the glowing fireflies before they fade.') }
  function sweep(x, y, reach) {
    swing = { x, y, t: 0.2 }
    const hit = bugs.filter((b) => Math.hypot(b.x - x, b.y - y) < reach).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
    if (!hit) return
    bugs = bugs.filter((b) => b !== hit)
    if (hit.wasp) lose('That was a wasp.')
    else { points++; score(points); beep(600 + (points % 10) * 35, 0.12) }
  }

  return {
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
      g.fillStyle = '#10261f'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#e8f1f6'; g.beginPath(); g.arc(500, 96, 32, 0, 7); g.fill()
      g.fillStyle = '#1a3b30'; for (let i = 0; i < 16; i++) { const h = 60 + (i * 53) % 70; g.beginPath(); g.moveTo(i * 40 - 10, H); g.quadraticCurveTo(i * 40 + 12, H - h, i * 40 + 32, H - h - 15); g.quadraticCurveTo(i * 40 + 28, H - h / 2, i * 40 + 30, H); g.fill() }
      for (const b of bugs) {
        const left = b.life / b.full
        if (b.wasp) {
          g.fillStyle = '#ffffff90'; g.beginPath(); g.ellipse(b.x - 7, b.y - 13, 6, 11, -0.5, 0, 7); g.ellipse(b.x + 7, b.y - 13, 6, 11, 0.5, 0, 7); g.fill()
          g.fillStyle = '#ff7a6b'; g.beginPath(); g.moveTo(b.x - 21, b.y - 9); g.lineTo(b.x + 15, b.y - 9); g.lineTo(b.x + 30, b.y); g.lineTo(b.x + 15, b.y + 9); g.lineTo(b.x - 21, b.y + 9); g.fill()
          g.fillStyle = '#17324d'; for (const k of [-12, -1, 10]) g.fillRect(b.x + k, b.y - 9, 5, 18)
        } else {
          const blink = 0.65 + 0.35 * Math.sin(b.life * (left < 0.35 ? 22 : 7))
          g.fillStyle = `rgba(214,255,120,${0.28 * blink})`; g.beginPath(); g.arc(b.x, b.y, 36, 0, 7); g.fill()
          g.fillStyle = '#d6ff78'; g.globalAlpha = 0.45 + 0.55 * blink; g.beginPath(); g.arc(b.x, b.y + 4, 12, 0, 7); g.fill(); g.globalAlpha = 1
          g.fillStyle = '#8a5434'; g.beginPath(); g.arc(b.x, b.y - 9, 8, 0, 7); g.fill()
          g.strokeStyle = '#ffffff80'; g.lineWidth = 3; g.beginPath(); g.arc(b.x, b.y, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); g.stroke()
        }
      }
      const ring = (x, y, r) => { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, 7); g.moveTo(x + r * 0.7, y + r * 0.7); g.lineTo(x + r * 1.5, y + r * 1.5); g.stroke() }
      if (keys) ring(...net, swing ? 38 : 32); else if (swing) ring(swing.x, swing.y, 30)
      g.fillStyle = '#fff'; g.font = '600 18px system-ui'; g.fillText('Hearts: ' + Math.max(0, hearts), 20, 34)
    },
    down(x, y) { keys = false; sweep(x, y, 46) },
    up(cancelled) { if (cancelled) held.clear() },
    key(k, isDown) { keys = true; if (k === ' ') { if (isDown) sweep(...net, 46) } else if (isDown) held.add(k); else held.delete(k) },
  }
}
