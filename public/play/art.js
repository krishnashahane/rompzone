// Scenery and characters shared by the games. Everything is drawn in code.
export function makeArt(calm, V = { x0: 0, y0: 0, x1: 600, y1: 600, w: 600, h: 600 }) {
  const T = () => (calm ? 0 : performance.now() / 1000)
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('') }
  const soft = (h, a) => `rgba(${rgb(h)},${a})`
  const noise = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
  const mod = (a, n) => ((a % n) + n) % n
  const down = (c, y0, y1, ...stops) => { const q = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => q.addColorStop(i / (stops.length - 1), s)); return q }

  // Paint something once, then stamp it. Much faster than repainting every frame.
  const stamps = new Map()
  const stamp = (c, key, x, y, w, h, scale, paint, left, top, wide, high) => {
    let s = stamps.get(key)
    if (!s) { s = document.createElement('canvas'); s.width = Math.ceil(w * scale); s.height = Math.ceil(h * scale); const q = s.getContext('2d'); q.scale(scale, scale); q.translate(x, y); paint(q); stamps.set(key, s) }
    c.drawImage(s, left, top, wide, high)
  }

  const art = {
    T, mix, soft, noise, mod, down,
    sky(g, ...stops) { const c = g.raw; c.fillStyle = down(c, 0, 600, ...stops); c.fillRect(V.x0 - 20, V.y0 - 20, V.w + 40, V.h + 40) },
    paintGlow(g, x, y, r, hex, a = 0.6) { const c = g.raw, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, soft(hex, a)); q.addColorStop(0.4, soft(hex, a * 0.35)); q.addColorStop(1, soft(hex, 0)); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2) },
    glow(g, x, y, r, hex, a = 0.6) { const c = g.raw, was = c.globalAlpha; c.globalAlpha = was * Math.max(0, Math.min(1, a)); stamp(c, 'glow' + hex, 32, 32, 64, 64, 2, (raw) => art.paintGlow({ raw }, 0, 0, 32, hex, 1), x - r, y - r, r * 2, r * 2); c.globalAlpha = was },
    sun(g, x, y, r, hex) { art.glow(g, x, y, r * 4.5, hex, 0.75); const c = g.raw; c.fillStyle = mix(hex, '#ffffff', 0.55); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() },
    moon(g, x, y, r) { art.glow(g, x, y, r * 4, '#cfe0ff', 0.5); art.planet(g, x, y, r, '#e8ecff', 0); const c = g.raw; c.fillStyle = 'rgba(120,130,190,.28)'; for (const [a, b, s] of [[-0.3, -0.2, 0.22], [0.35, 0.1, 0.16], [-0.05, 0.45, 0.2], [0.2, -0.5, 0.1]]) { c.beginPath(); c.arc(x + a * r, y + b * r, s * r, 0, 7); c.fill() } },
    ridge(g, hex, y, amp, shift, haze = hex, sharp = 0) {
      const c = g.raw; c.fillStyle = down(c, y - amp, y + amp * 1.6, mix(hex, '#ffffff', 0.12), hex, haze); c.beginPath(); c.moveTo(V.x0 - 20, V.y1 + 40)
      for (let x = V.x0 - 20; x <= V.x1 + 20; x += 10) { const v = x + shift; c.lineTo(x, y - amp * (0.5 * Math.sin(v / 97) + 0.32 * Math.sin(v / 41 + 2) + sharp * (0.4 - Math.abs(mod(v / 90, 2) - 1)))) }
      c.lineTo(V.x1 + 20, V.y1 + 40); c.fill()
    },
    stars(g, dy = 0, n = Math.round(90 * V.w * V.h / 36e4)) { const c = g.raw, t = T(); for (let i = 0; i < n; i++) { const d = 0.15 + noise(i) * 0.5, s = noise(i + 50) > 0.88 ? 3.2 : 1 + noise(i + 9) * 1.4; c.fillStyle = `rgba(255,${230 + i % 25},${200 + (i * 7) % 55},${0.35 + 0.45 * noise(i + 3) + 0.2 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc(V.x0 + noise(i + 20) * V.w, V.y0 + mod(noise(i + 70) * (V.h + 40) - dy * d, V.h + 40) - 20, s, 0, 7); c.fill() } },
    space(g, dy = 0) { art.sky(g, '#1b1250', '#2a1a6b', '#0d1038'); art.glow(g, 130, mod(150 - dy * 0.08, 1100) - 200, 330, '#e0499a', 0.36); art.glow(g, 500, mod(620 - dy * 0.1, 1200) - 200, 360, '#2bb6e0', 0.34); art.glow(g, 330, mod(980 - dy * 0.09, 1300) - 200, 300, '#8a5bff', 0.4); art.stars(g, dy) },
    paintPlanet(g, x, y, r, hex, bands = 3) {
      const c = g.raw; c.save()
      const q = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); q.addColorStop(0, mix(hex, '#ffffff', 0.7)); q.addColorStop(0.45, hex); q.addColorStop(1, mix(hex, '#1a0f4a', 0.6))
      c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.clip()
      for (let i = 0; i < bands; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(40,10,80,.16)'; c.beginPath(); c.ellipse(x, y - r * 0.55 + i * r * 0.5, r * 1.1, r * 0.13, -0.25, 0, 7); c.fill() }
      c.restore()
    },
    planet(g, x, y, r, hex, bands = 3) { stamp(g.raw, 'planet' + hex + bands, 62, 62, 124, 124, 2, (raw) => art.paintPlanet({ raw }, 0, 0, 60, hex, bands), x - r * 62 / 60, y - r * 62 / 60, r * 124 / 60, r * 124 / 60) },
    paintCloud(g, x, y, s, hex = '#ffffff', a = 1) { const c = g.raw; c.globalAlpha = a; c.fillStyle = down(c, y - 34 * s, y + 20 * s, '#ffffff', mix(hex, '#8fa0d8', 0.28)); c.beginPath(); for (const [dx, dy, r] of [[-42, 4, 17], [-20, -9, 24], [10, -17, 30], [36, -2, 21], [54, 7, 13]]) { c.moveTo((dx + r) * s + x, dy * s + y); c.arc(x + dx * s, y + dy * s, r * s, 0, 7) } c.rect(x - 45 * s, y + 2 * s, 100 * s, 18 * s); c.fill(); c.globalAlpha = 1 },
    cloud(g, x, y, s, hex = '#ffffff', a = 1) { const c = g.raw; c.globalAlpha = a; stamp(c, 'cloud' + hex, 62, 50, 132, 74, 3, (raw) => art.paintCloud({ raw }, 0, 0, 1, hex, 1), x - 62 * s, y - 50 * s, 132 * s, 74 * s); c.globalAlpha = 1 },
    paintPine(g, x, y, s, hex = '#2f8f62', snow = false) { const c = g.raw; art.shadow(g, x + 6 * s, y + 2 * s, 26 * s, 7 * s); c.fillStyle = '#7a4a2e'; c.fillRect(x - 4 * s, y - 12 * s, 8 * s, 14 * s); for (const [w, b, h] of [[28, 8, 34], [23, 26, 32], [16, 44, 30]]) { const q = c.createLinearGradient(x - w * s, 0, x + w * s, 0); q.addColorStop(0, mix(hex, '#ffffff', 0.25)); q.addColorStop(0.45, hex); q.addColorStop(1, mix(hex, '#0c1a4a', 0.5)); c.fillStyle = q; c.beginPath(); c.moveTo(x, y - (b + h) * s); c.quadraticCurveTo(x + w * 0.5 * s, y - (b + h * 0.35) * s, x + w * s, y - b * s); c.quadraticCurveTo(x, y - (b - 7) * s, x - w * s, y - b * s); c.quadraticCurveTo(x - w * 0.5 * s, y - (b + h * 0.35) * s, x, y - (b + h) * s); c.fill(); if (snow) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, y - (b + h) * s); c.lineTo(x + w * 0.42 * s, y - (b + h * 0.45) * s); c.lineTo(x + w * 0.1 * s, y - (b + h * 0.58) * s); c.lineTo(x - w * 0.42 * s, y - (b + h * 0.42) * s); c.fill() } } },
    pine(g, x, y, s, hex = '#2f8f62', snow = false) { const k = s > 2.4 ? 5 : s > 1.2 ? 4 : 2; stamp(g.raw, 'pine' + hex + snow + k, 30, 76, 66, 90, k, (raw) => art.paintPine({ raw }, 0, 0, 1, hex, snow), x - 30 * s, y - 76 * s, 66 * s, 90 * s) },
    shadow(g, x, y, w, h, a = 0.26) { const c = g.raw; c.fillStyle = `rgba(20,10,60,${a})`; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill() },
    grass(g, y, hex, h = 26, step = 13, shift = 0) { const c = g.raw, t = T(); c.fillStyle = down(c, y - h, y + 8, mix(hex, '#f4ff9a', 0.35), hex); c.beginPath(); const from = Math.floor(V.x0 / step); for (let i = from; i < V.x1 / step + 2; i++) { const x = i * step - 12, k = h * (0.5 + noise(i + shift + 200) * 0.7), sway = Math.sin(t * 1.4 + i) * 3; c.moveTo(x - 5, y + 8); c.quadraticCurveTo(x, y - k * 0.5, x + 4 + sway, y - k); c.quadraticCurveTo(x + 7, y - k * 0.4, x + 8, y + 8) } c.fill() },
    flower(g, x, y, s, hex) { const c = g.raw; c.strokeStyle = '#3f9c5a'; c.lineWidth = 2.5 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 15 * s); c.stroke(); c.fillStyle = hex; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.257) * 5 * s, y - 17 * s + Math.sin(i * 1.257) * 5 * s, 4 * s, 0, 7); c.fill() } c.fillStyle = '#ffe37a'; c.beginPath(); c.arc(x, y - 17 * s, 3 * s, 0, 7); c.fill() },
    water(g, y, h, hex) { const c = g.raw, t = T(); c.fillStyle = down(c, y, y + h, mix(hex, '#ffffff', 0.35), hex, mix(hex, '#14104a', 0.45)); c.fillRect(V.x0 - 20, y, V.w + 40, y + h > 560 ? V.y1 - y + 20 : h); for (let i = 0; i < 26 * V.w / 600; i++) { const k = noise(i + 4), yy = y + 6 + k * k * (h - 10); c.fillStyle = `rgba(255,255,255,${0.12 + 0.22 * Math.abs(Math.sin(t * 1.3 + i))})`; c.beginPath(); c.ellipse(V.x0 + mod(noise(i) * V.w + t * 9 * (k + 0.4), V.w + 40) - 20, yy, 10 + k * 26, 1.4 + k * 1.6, 0, 0, 7); c.fill() } },
    // A raised frame with a sunken middle, for boards.
    frame(g, x, y, w, h, hex, inner, pad = 14) { const c = g.raw; c.fillStyle = 'rgba(20,10,60,.3)'; c.beginPath(); c.roundRect(x - pad + 3, y - pad + 12, w + pad * 2, h + pad * 2, 24); c.fill(); g.fillStyle = hex; g.beginPath(); g.roundRect(x - pad, y - pad, w + pad * 2, h + pad * 2, 24); c.fillStyle = down(c, y - pad, y + h + pad, mix(hex, '#ffffff', 0.4), hex, mix(hex, '#2a1060', 0.35)); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = inner; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, 14); c.fill() },
    // Flat stand-ins for prizes, used when a device cannot show 3D.
    prize(g, x, y, r, kind) { const [hex, mark] = { shield: ['#38a8ff', 'S'], magnet: ['#ff3f55', 'M'], heavy: ['#4a4a78', 'H'], ice: ['#5fd8ff', 'I'], dash: ['#ffb01f', 'D'], turbo: ['#ffb01f', 'T'], heart: ['#ff3f66', '+'], crate: ['#ffb52e', '?'], parcel: ['#e8a862', '+1'] }[kind]; art.glow(g, x, y, r * 2.2, hex, 0.6); g.fillStyle = hex; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); art.text(g, mark, x, y + r * 0.4, r * 1.1) },
    // Outline for the square picked with the keyboard.
    pick(g, x, y, s) { const c = g.raw; c.lineWidth = 9; c.strokeStyle = 'rgba(27,16,70,.8)'; c.beginPath(); c.roundRect(x + 3, y + 3, s - 6, s - 6, 12); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke() },
    eyes(g, x, y, gap, r, lx = 0, ly = 0) { const c = g.raw, shut = mod(T() + x * 0.0003, 3.4) < 0.12; for (const s of [-1, 1]) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x + s * gap, y, r, shut ? r * 0.15 : r * 1.1, 0, 0, 7); c.fill(); if (shut) continue; c.fillStyle = '#231a4d'; c.beginPath(); c.arc(x + s * gap + lx * r * 0.4, y + ly * r * 0.4, r * 0.58, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + s * gap + lx * r * 0.4 - r * 0.2, y + ly * r * 0.4 - r * 0.25, r * 0.2, 0, 7); c.fill() } },
    smile(g, x, y, w, happy = true) { const c = g.raw; c.strokeStyle = '#231a4d'; c.lineWidth = Math.max(2, w * 0.2); c.lineCap = 'round'; c.beginPath(); if (happy) c.arc(x, y - w * 0.3, w * 0.6, 0.35, 2.8); else c.arc(x, y + w * 0.6, w * 0.5, 3.6, 5.8); c.stroke() },
    bar(g, x, y, w, h, k, hex, label) { const c = g.raw; c.fillStyle = 'rgba(20,12,60,.55)'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); k = Math.max(0, Math.min(1, k)); if (k > 0.02) { c.fillStyle = down(c, y, y + h, mix(hex, '#ffffff', 0.5), hex, mix(hex, '#2a1060', 0.25)); c.beginPath(); c.roundRect(x + 3, y + 3, Math.max(h - 6, (w - 6) * k), h - 6, h / 2); c.fill() } if (label) art.text(g, label, x + 12, y + h * 0.72, h * 0.62, 'left') },
    text(g, s, x, y, size = 20, align = 'center', hex = '#ffffff') { const c = g.raw; c.font = `700 ${size}px Fredoka, system-ui`; c.textAlign = align; c.lineJoin = 'round'; c.lineWidth = Math.max(3, size * 0.2); c.strokeStyle = 'rgba(27,16,70,.8)'; c.strokeText(s, x, y); c.fillStyle = hex; c.fillText(s, x, y) },
    hearts(g, n, x = 26, y = 28) { const c = g.raw; for (let i = 0; i < 3; i++) { const q = x + i * 30; c.fillStyle = i < n ? '#ff4f6d' : 'rgba(20,12,60,.45)'; c.strokeStyle = 'rgba(27,16,70,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(q, y + 10); c.bezierCurveTo(q - 20, y - 4, q - 9, y - 17, q, y - 6); c.bezierCurveTo(q + 9, y - 17, q + 20, y - 4, q, y + 10); c.stroke(); c.fill(); if (i < n) { c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(q - 5, y - 5, 3, 2, -0.6, 0, 7); c.fill() } } },
  }
  return art
}
