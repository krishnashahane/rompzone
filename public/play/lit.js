// Lighting for every game. Games draw plain shapes, and this turns them into
// shaded, shiny ones with shadows. It also paints scenes, particles and pop-ups.
const cache = new Map()
function rgb(hex) {
  let c = cache.get(hex)
  if (!c) { const h = hex.length === 4 ? [...hex.slice(1)].map((d) => d + d).join('') : hex.slice(1); c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); cache.set(hex, c) }
  return c
}
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const WHITE = [255, 252, 240], DEEP = [40, 14, 90]
const vivid = (c, k) => { const m = (c[0] + c[1] + c[2]) / 3; return c.map((v) => Math.max(0, Math.min(255, m + (v - m) * k))) }
const light = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255
const solid = (s) => typeof s === 'string' && s[0] === '#' && (s.length === 7 || s.length === 4)
const tones = new Map()
function tone(hex) {
  let t = tones.get(hex)
  if (!t) { const c = vivid(rgb(hex), 1.22), l = light(c); t = { l, top: css(mix(c, WHITE, l < 0.25 ? 0.18 : 0.36)), mid: css(c), low: css(mix(c, DEEP, 0.26)) }; tones.set(hex, t) }
  return t
}

function layer(size, paint) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  paint(c.getContext('2d'), size)
  return c
}
function turn([r, g, b], k) { // shift the hue a little for coloured light
  return k > 0 ? [r * (1 - k) + b * k, g * (1 - k) + r * k, b * (1 - k) + g * k] : [r * (1 + k) - g * k, g * (1 + k) - b * k, b * (1 + k) - r * k]
}
const scenes = new Map()
function scene(hex) {
  let s = scenes.get(hex)
  if (s) return s
  const c = vivid(rgb(hex), 1.45), dark = light(c) < 0.35, pale = light(c) > 0.8
  s = layer(600, (g, n) => {
    const base = g.createLinearGradient(0, 0, 0, n)
    base.addColorStop(0, css(mix(c, WHITE, dark ? 0.1 : 0.26))); base.addColorStop(0.5, css(c)); base.addColorStop(1, css(mix(c, DEEP, dark ? 0.35 : 0.16)))
    g.fillStyle = base; g.fillRect(0, 0, n, n)
    let seed = c[0] * 7 + c[1] * 13 + c[2] * 29
    const rnd = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647
    const blob = (x, y, r, color, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, css(color, a)); q.addColorStop(1, css(color, 0)); g.fillStyle = q; g.fillRect(0, 0, n, n) }
    blob(130, 90, 420, mix(turn(c, 0.4), WHITE, 0.3), pale ? 0 : dark ? 0.42 : 0.36)
    blob(520, 430, 380, mix(turn(c, -0.4), WHITE, 0.15), pale ? 0 : dark ? 0.4 : 0.24)
    for (let i = 0; i < 16; i++) { g.fillStyle = css(WHITE, 0.015 + rnd() * 0.03); g.beginPath(); g.arc(rnd() * n, rnd() * n, 12 + rnd() * 58, 0, 7); g.fill() }
    for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,30,.04)'; g.fillRect(rnd() * n, rnd() * n, 2, 2) }
  })
  scenes.set(hex, s)
  return s
}
let shade

// Wrap a 2D context so simple fills and strokes come out lit from above.
export function lit(ctx, V) {
  const size = 600
  let x0, y0, x1, y1, round, parts, style = '#000', edge = '#000', scale = 1
  const see = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  const g = {
    raw: ctx,
    plain: false,
    scale1(k) { scale = k },
    beginPath() { x0 = y0 = 1e9; x1 = y1 = -1e9; round = null; parts = 0; ctx.beginPath() },
    moveTo(x, y) { see(x, y); parts++; ctx.moveTo(x, y) },
    lineTo(x, y) { see(x, y); parts++; ctx.lineTo(x, y) },
    quadraticCurveTo(a, b, x, y) { see(a, b); see(x, y); parts++; ctx.quadraticCurveTo(a, b, x, y) },
    bezierCurveTo(a, b, c, d, x, y) { see(a, b); see(c, d); see(x, y); parts++; ctx.bezierCurveTo(a, b, c, d, x, y) },
    arc(x, y, r, a, b, c) { see(x - r, y - r); see(x + r, y + r); parts++; round = Math.abs(b - a) > 6.2 ? [x, y, r] : null; ctx.arc(x, y, r, a, b, c) },
    ellipse(x, y, a, b, t, s, e, c) { see(x - a, y - b); see(x + a, y + b); parts++; ctx.ellipse(x, y, a, b, t, s, e, c) },
    roundRect(x, y, w, h, r) { see(x, y); see(x + w, y + h); parts++; ctx.roundRect(x, y, w, h, r) },
    fill() {
      const w = x1 - x0, h = y1 - y0, m = Math.max(w, h)
      if (!solid(style) || m < 9) { ctx.fillStyle = style; return ctx.fill() }
      const t = tone(style)
      const q = ctx.createLinearGradient(0, y0, 0, y1)
      q.addColorStop(0, t.top); q.addColorStop(0.5, t.mid); q.addColorStop(1, t.low)
      ctx.fillStyle = q
      if (m > 380 || g.plain) return ctx.fill()
      const full = ctx.globalAlpha > 0.9
      if (full && m > 13) { ctx.shadowColor = 'rgba(10,8,40,.3)'; ctx.shadowOffsetY = Math.min(7, 1.5 + m * 0.06) * scale }
      ctx.fill()
      ctx.shadowColor = 'transparent'; ctx.shadowOffsetY = 0
      if (m < 16 || Math.min(w, h) < 9) return
      ctx.save(); ctx.clip()
      const e = ctx.createLinearGradient(0, y0, 0, y1)
      e.addColorStop(0, `rgba(255,255,255,${t.l < 0.25 ? 0.3 : 0.62})`); e.addColorStop(0.42, 'rgba(255,255,255,0)'); e.addColorStop(0.62, 'rgba(10,8,50,0)'); e.addColorStop(1, 'rgba(10,8,50,.34)')
      ctx.strokeStyle = e; ctx.lineWidth = Math.min(9, 2 + Math.min(w, h) * 0.1); ctx.setLineDash([]); ctx.stroke()
      ctx.restore()
      if (round && parts === 1 && round[2] >= 10) { const [x, y, r] = round; ctx.fillStyle = `rgba(255,255,255,${t.l < 0.25 ? 0.25 : 0.5})`; const p = new Path2D(); p.ellipse(x - r * 0.34, y - r * 0.46, r * 0.28, r * 0.16, -0.6, 0, 7); ctx.fill(p) }
    },
    stroke() {
      const w = ctx.lineWidth
      ctx.strokeStyle = edge
      if (!solid(edge) || w < 6) return ctx.stroke()
      if (g.plain) return ctx.stroke()
      const t = tone(edge)
      ctx.strokeStyle = t.low; ctx.shadowColor = 'rgba(10,8,40,.28)'; ctx.shadowOffsetY = 3 * scale; ctx.stroke()
      ctx.shadowColor = 'transparent'; ctx.shadowOffsetY = 0
      ctx.strokeStyle = edge; ctx.lineWidth = w * 0.78; ctx.stroke()
      ctx.strokeStyle = t.top; ctx.lineWidth = w * 0.3; ctx.stroke()
      ctx.lineWidth = w
    },
    fillRect(x, y, w, h) {
      if (solid(style)) {
        if (w >= size - 2 && h >= size - 2) return ctx.drawImage(scene(style), V.x0, V.y0, V.w, V.h)
        if (Math.min(w, h) >= 9 && Math.abs(w - h) > 4) { const t = tone(style), q = ctx.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, t.top); q.addColorStop(Math.min(0.5, 30 / h), t.mid); q.addColorStop(1, t.low); ctx.fillStyle = q; return ctx.fillRect(x, y, w, h) }
      }
      ctx.fillStyle = style; ctx.fillRect(x, y, w, h)
    },
    strokeRect(x, y, w, h) { ctx.strokeStyle = edge; ctx.strokeRect(x, y, w, h) },
    fillText(text, x, y) {
      ctx.fillStyle = style
      if (solid(style) && light(rgb(style)) > 0.45) { ctx.shadowColor = 'rgba(10,8,40,.45)'; ctx.shadowOffsetY = 2 * scale }
      ctx.fillText(text, x, y); ctx.shadowColor = 'transparent'; ctx.shadowOffsetY = 0
    },
    get fillStyle() { return style }, set fillStyle(v) { style = v },
    get strokeStyle() { return edge }, set strokeStyle(v) { edge = v },
    get font() { return ctx.font }, set font(v) { ctx.font = v.replace('800', '700').replace('system-ui', 'Fredoka, system-ui') },
  }
  const styles = []
  g.save = () => { styles.push(style, edge); ctx.save() }
  g.restore = () => { edge = styles.pop() ?? edge; style = styles.pop() ?? style; ctx.restore() }
  for (const k of ['closePath', 'translate', 'rotate', 'scale', 'setLineDash', 'clip', 'createLinearGradient', 'createRadialGradient', 'drawImage']) g[k] = (...a) => ctx[k](...a)
  for (const k of ['lineWidth', 'lineCap', 'lineJoin', 'globalAlpha', 'textAlign']) Object.defineProperty(g, k, { get: () => ctx[k], set: (v) => { ctx[k] = v } })
  g.beginPath()
  return g
}

// Sparks, pop-up text and shake. Positions are board positions.
export function effects(calm, V) {
  let bits = [], words = [], power = 0
  const self = {
    map: null, // turns game positions into board positions in 3D games
    clear() { bits = []; words = []; power = 0 },
    burst(x, y, color = '#ffd166', n = 14) {
      if (self.map) [x, y] = self.map(x, y)
      if (calm) n = 4
      for (let i = 0; i < n && bits.length < 160; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 230; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 2.5 + Math.random() * 5, t: 0.45 + Math.random() * 0.4, color: i % 3 ? color : '#ffffff', spin: Math.random() * 6 }) }
      bits.push({ ring: true, x, y, r: 10, t: 0.35, color })
    },
    puff(x, y, color = '#ffffff', n = 3) { if (self.map) [x, y] = self.map(x, y); if (!calm) for (let i = 0; i < n && bits.length < 160; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 40, r: 3 + Math.random() * 5, t: 0.35 + Math.random() * 0.25, color, soft: true, spin: 0 }) },
    pop(text, x, y) { if (self.map) [x, y] = self.map(x, y); words.push({ text, x: Math.max(50, Math.min(550, x)), y: Math.max(70, y), t: 0.85 }) },
    shake(k) { if (!calm) power = Math.max(power, k) },
    busy: () => bits.length > 0 || words.length > 0 || power > 0.3,
    offset: () => (power > 0.3 ? [(Math.random() - 0.5) * power, (Math.random() - 0.5) * power] : [0, 0]),
    update(dt) {
      power *= Math.exp(-7 * dt)
      for (const b of bits) { b.t -= dt; if (b.ring) { b.r += 190 * dt; continue } b.x += b.vx * dt; b.y += b.vy * dt; if (!b.soft) b.vy += 420 * dt; b.spin += 7 * dt }
      for (const w of words) { w.t -= dt; w.y -= 55 * dt }
      bits = bits.filter((b) => b.t > 0); words = words.filter((w) => w.t > 0)
    },
    draw(c, size) {
      for (const b of bits) {
        c.globalAlpha = Math.min(1, b.t * (b.soft ? 1.6 : 3))
        if (b.ring) { c.strokeStyle = b.color; c.lineWidth = 14 * b.t; c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke(); continue }
        c.fillStyle = b.color
        if (b.soft) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fill() } else { c.save(); c.translate(b.x, b.y); c.rotate(b.spin); c.fillRect(-b.r, -b.r * 0.6, b.r * 2, b.r * 1.2); c.restore() }
      }
      c.globalAlpha = 1
      shade ??= layer(300, (q, n) => { const v = q.createRadialGradient(n / 2, n * 0.46, n * 0.36, n / 2, n / 2, n * 0.76); v.addColorStop(0, 'rgba(10,6,40,0)'); v.addColorStop(1, 'rgba(30,8,80,.22)'); q.fillStyle = v; q.fillRect(0, 0, n, n) })
      c.drawImage(shade, V.x0, V.y0, V.w, V.h)
      c.textAlign = 'center'; c.font = '700 34px Fredoka, system-ui'; c.lineJoin = 'round'
      for (const w of words) { c.globalAlpha = Math.min(1, w.t * 3); c.lineWidth = 8; c.strokeStyle = '#1b1440'; c.strokeText(w.text, w.x, w.y); c.fillStyle = '#fff'; c.fillText(w.text, w.x, w.y) }
      c.globalAlpha = 1
    },
  }
  return self
}
