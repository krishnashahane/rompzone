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

export default function buttonBox({ W, score, end, beep, say }) {
  let cards, open, found, tries, level, points, wait, cursor, keys, cols, rows, size, ox, oy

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
    open.push(i); say(NAMES[cards[i]]); beep(340 + cards[i] * 40, 0.08)
    if (open.length < 2) return
    tries--
    if (cards[open[0]] === cards[open[1]]) { open.forEach((c) => found.add(c)); open = []; points++; score(points); beep(780, 0.2); if (found.size === cards.length) { points += tries; score(points); wait = 1 } } else wait = 0.85
  }

  return {
    start() { level = 0; points = 0; keys = false; next() },
    update(dt) {
      if (wait <= 0) return
      wait -= dt
      if (wait > 0) return
      open = []
      if (found.size === cards.length) next(); else if (tries <= 0) end(`You reached box ${level}. Try remembering one row at a time.`)
    },
    draw(g) {
      g.fillStyle = '#6b3f52'; g.fillRect(0, 0, W, W)
      g.fillStyle = '#fff'; g.font = '600 20px system-ui'; g.fillText('Box ' + level, 50, 48); g.textAlign = 'right'; g.fillText('Tries left: ' + tries, W - 50, 48)
      cards.forEach((k, i) => {
        const x = ox + (i % cols) * size, y = oy + Math.floor(i / cols) * size, up = open.includes(i) || found.has(i)
        g.globalAlpha = found.has(i) ? 0.45 : 1
        g.fillStyle = up ? '#fff4e0' : '#a3647d'; g.beginPath(); g.roundRect(x + 5, y + 5, size - 10, size - 10, 14); g.fill()
        if (up) shape(g, k, x + size / 2, y + size / 2, size * 0.29)
        else { g.strokeStyle = '#c98fa5'; g.lineWidth = 3; g.setLineDash([7, 6]); g.beginPath(); g.roundRect(x + 14, y + 14, size - 28, size - 28, 9); g.stroke(); g.setLineDash([]) }
        g.globalAlpha = 1
        if (keys && i === cursor) { g.strokeStyle = '#ffd166'; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, size - 6, size - 6) }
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
