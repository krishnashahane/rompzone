const NAMES = ['circle', 'triangle', 'square', 'star', 'cross', 'flower', 'moon', 'drop', 'hexagon', 'bow']
const COLORS = ['#ffd166', '#ff7a6b', '#7be0b5', '#b79cff', '#8ab4ff']

export function deal(pairs, random = Math.random) {
  const kinds = NAMES.map((_, i) => i)
  const cards = []
  while (cards.length < pairs * 2) { const k = kinds.splice(Math.floor(random() * kinds.length), 1)[0]; cards.push(k, k) }
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]] }
  return cards
}

function shape(g, k, x, y, r) {
  g.fillStyle = COLORS[k % 5]; g.strokeStyle = '#17324d'; g.lineWidth = 4; g.lineJoin = 'round'
  const poly = (points, r2 = r, turn = -Math.PI / 2) => { g.beginPath(); for (let i = 0; i < points; i++) { const a = turn + i / points * Math.PI * 2, q = i % 2 ? r2 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.closePath() }
  if (k === 0) { g.beginPath(); g.arc(x, y, r, 0, 7) }
  if (k === 1) poly(3)
  if (k === 2) poly(4, r, Math.PI / 4)
  if (k === 3) poly(10, r * 0.45)
  if (k === 4) { const t = r * 0.36; g.beginPath(); for (const [a, b] of [[-t, -r], [t, -r], [t, -t], [r, -t], [r, t], [t, t], [t, r], [-t, r], [-t, t], [-r, t], [-r, -t], [-t, -t]]) g.lineTo(x + a, y + b); g.closePath() }
  if (k === 5) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, q = r * (0.76 + 0.24 * Math.cos(a * 6)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.closePath() }
  if (k === 6) { g.beginPath(); g.arc(x, y, r, 0.7, 5.6); g.quadraticCurveTo(x - r * 0.35, y, x + Math.cos(0.7) * r, y + Math.sin(0.7) * r); g.closePath() }
  if (k === 7) { g.beginPath(); g.moveTo(x, y - r); g.bezierCurveTo(x + r * 1.3, y + r * 0.4, x + r * 0.5, y + r, x, y + r); g.bezierCurveTo(x - r * 0.5, y + r, x - r * 1.3, y + r * 0.4, x, y - r) }
  if (k === 8) poly(6)
  if (k === 9) { g.beginPath(); for (const [a, b] of [[-r, -r * 0.7], [0, -r * 0.2], [r, -r * 0.7], [r, r * 0.7], [0, r * 0.2], [-r, r * 0.7]]) g.lineTo(x + a, y + b); g.closePath() }
  g.fill(); g.stroke()
  g.fillStyle = '#17324d'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.17, y + (k === 1 ? 6 : 0), 3.5, 0, 7); g.fill() }
}

export default function buttonBox({ V, art, W, score, end, beep, say }) {
  let cards, open, found, tries, level, points, wait, cursor, keys, cols, rows, size, ox, oy, hot = 0

  function next() {
    const pairs = Math.min(10, 6 + level * 2)
    level++; cards = deal(pairs); open = []; found = new Set(); wait = 0; cursor = 0
    tries = pairs * 2 + 2
    cols = pairs === 4 ? 4 : pairs === 6 ? 4 : pairs === 8 ? 4 : 5; rows = cards.length / cols
    size = Math.min(500 / cols, 480 / rows); ox = (W - cols * size) / 2; oy = 84 + (490 - rows * size) / 2
    say(`Box ${level}. ${pairs} pairs, ${tries} tries.`)
  }
  function flip(i) {
    if (wait > 0 || found.has(i) || open.includes(i) || i >= cards.length) return
    open.push(i); hot = i; say(NAMES[cards[i]]); beep(340 + cards[i] * 40, 0.08)
    if (open.length < 2) return
    tries--
    if (cards[open[0]] === cards[open[1]]) { open.forEach((c) => found.add(c)); open = []; points++; score(points); beep(780, 0.2); if (found.size === cards.length) { points += tries; score(points); wait = 1 } } else wait = 0.85
  }

  return {
    at: () => [ox + (hot % cols + 0.5) * size, oy + (Math.floor(hot / cols) + 0.5) * size],
    start() { level = 0; points = 0; keys = false; next() },
    update(dt) {
      if (wait <= 0) return
      wait -= dt
      if (wait > 0) return
      open = []
      if (found.size === cards.length) next(); else if (tries <= 0) end(`You reached box ${level}. Try remembering one row at a time.`)
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#ffb37a', '#f0776a', '#c24a7c')
      for (let i = Math.floor((V.y0 + 10) / 78); i * 78 - 10 < V.y1; i++) { c.fillStyle = i % 2 === 0 ? 'rgba(120,20,80,.07)' : i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(120,20,80,.07)'; c.fillRect(V.x0, i * 78 - 10, V.w, 78) }
      for (const [x, y, hex] of [[40, 566, '#3fc8c0'], [566, 560, '#ffd23d']]) { art.shadow(g, x + 4, y + 26, 30, 8); g.fillStyle = '#fff0d8'; g.beginPath(); g.roundRect(x - 24, y - 28, 48, 10, 4); g.roundRect(x - 24, y + 18, 48, 10, 4); g.fill(); g.fillStyle = hex; g.beginPath(); g.roundRect(x - 18, y - 20, 36, 40, 5); g.fill(); c.strokeStyle = 'rgba(60,20,90,.25)'; c.lineWidth = 2; for (let k = -14; k < 18; k += 6) { c.beginPath(); c.moveTo(x - 18, y + k + 3); c.lineTo(x + 18, y + k - 2); c.stroke() } }
      const rows = Math.ceil(cards.length / cols)
      art.frame(g, ox, oy, cols * size, rows * size, '#d9793f', '#5a2a6e')
      art.text(g, 'Box ' + level, 40, 46, 28, 'left', '#ffe27a'); art.text(g, 'Tries left: ' + tries, W - 40, 46, 28, 'right', tries < 4 ? '#ffb0a0' : '#ffffff')
      cards.forEach((k, i) => {
        const x = ox + (i % cols) * size, y = oy + Math.floor(i / cols) * size, done = found.has(i), up = open.includes(i) || done, m = size / 2
        g.fillStyle = done ? '#a8f0c0' : up ? '#fff6e4' : (i + Math.floor(i / cols)) % 2 ? '#8f62e0' : '#a878f0'
        g.beginPath(); g.roundRect(x + 5, y + 5, size - 10, size - 10, 16); g.fill()
        if (up) { if (!done) art.glow(g, x + m, y + m, size * 0.5, '#ffd84a', 0.4); shape(g, k, x + m, y + m, size * 0.31) } else { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.beginPath(); c.roundRect(x + 13, y + 13, size - 26, size - 26, 10); c.stroke(); c.setLineDash([]); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(x + m, y + m, size * 0.17, 0, 7); g.fill(); c.fillStyle = '#8a4a1a'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x + m + a * size * 0.05, y + m + b * size * 0.05, size * 0.021, 0, 7); c.fill() } }
        if (keys && i === cursor) art.pick(g, x, y, size)
      })
    },
    down(px, py) { keys = false; const x = Math.floor((px - ox) / size), y = Math.floor((py - oy) / size); if (x >= 0 && y >= 0 && x < cols && y < rows) flip(y * cols + x) },
    key(k, isDown) {
      if (!isDown) return
      keys = true
      const m = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]
      if (m) cursor = (Math.floor(cursor / cols) + m[1] + rows) % rows * cols + (cursor % cols + m[0] + cols) % cols
      if (k === ' ') flip(cursor)
    },
  }
}
