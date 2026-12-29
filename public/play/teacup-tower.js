const HALF = 44, TALL = 46
const COLORS = ['#ff7a6b', '#7be0b5', '#ffd166', '#b79cff', '#8ab4ff']

// How far the cups above each cup lean to one side. Over 1 means the tower tips.
export function lean(cups) {
  let worst = 0, sum = 0
  for (let i = cups.length - 1; i > 0; i--) {
    sum += cups[i]
    const off = (sum / (cups.length - i) - cups[i - 1]) / HALF
    if (Math.abs(off) > Math.abs(worst)) worst = off
  }
  return worst
}

export default function teacupTower({ W, H, score, end, beep, say }) {
  let cups, points, time, falling, camera, over, note, noteTime

  const top = () => 540 - cups.length * TALL
  const hook = () => 300 + Math.sin(time * (1.3 + Math.min(1.5, cups.length * 0.05))) * 190
  function drop() { if (!falling && !over) falling = { x: hook(), y: camera + 90, v: 0 } }
  function cup(g, x, y, i) {
    g.fillStyle = COLORS[i % 5]
    g.beginPath(); g.moveTo(x - HALF, y); g.lineTo(x + HALF, y); g.quadraticCurveTo(x + HALF - 4, y + 36, x + 22, y + 40); g.lineTo(x - 22, y + 40); g.quadraticCurveTo(x - HALF + 4, y + 36, x - HALF, y); g.fill()
    g.strokeStyle = COLORS[i % 5]; g.lineWidth = 7; g.beginPath(); g.arc(x + HALF + 2, y + 15, 10, -1.4, 1.7); g.stroke()
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 34, y + 38, 68, 8, 4); g.fill()
    g.fillStyle = '#ffffff70'; for (const k of [-22, 0, 22]) { g.beginPath(); g.arc(x + k, y + 16, 5, 0, 7); g.fill() }
  }

  return {
    start() { cups = [300]; points = 0; time = 0; falling = null; camera = 0; over = null; note = ''; noteTime = 0 },
    update(dt) {
      time += dt; noteTime -= dt
      if (over) { over.t += dt; if (over.t > 0.9) end(over.why); return }
      camera += (Math.min(0, top() - 330) - camera) * Math.min(1, dt * 4)
      if (!falling) return
      falling.v += 1700 * dt; falling.y += falling.v * dt
      if (falling.y < top()) return
      const gap = falling.x - cups.at(-1)
      if (Math.abs(gap) > HALF) { over = { t: 0, why: 'The cup missed the tower.', dir: Math.sign(gap), lone: falling.x }; falling = null; return beep(140, 0.4, 'sawtooth') }
      const neat = Math.abs(gap) < 6
      cups.push(neat ? cups.at(-1) : falling.x)
      falling = null
      points += neat ? 2 : 1; score(points)
      if (neat) { note = 'Perfect! +2'; noteTime = 0.9; say(note) }
      beep(neat ? 880 : 420, 0.14)
      const l = lean(cups)
      if (Math.abs(l) > 1) { over = { t: 0, why: 'The tower tipped over. Lean back the other way to balance it.', dir: Math.sign(l) }; beep(130, 0.5, 'sawtooth') }
    },
    draw(g) {
      g.fillStyle = '#7a4d68'; g.fillRect(0, 0, W, H)
      g.fillStyle = '#8a5b77'; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(x * 110 + (y % 2) * 55, (((y * 90 - camera * 0.4) % 720) + 720) % 720 - 40, 13, 0, 7); g.fill() }
      g.save(); g.translate(0, -camera)
      g.fillStyle = '#e2b47c'; g.fillRect(0, 540, W, 80); g.fillStyle = '#a86a3d'; g.fillRect(0, 540, W, 10)
      cups.forEach((x, i) => { g.save(); if (over && i) { const k = over.lone === undefined ? over.t : 0; g.translate(over.dir * k * k * i * 60, k * k * 300); g.rotate(over.dir * k * 0.5) } cup(g, x, 540 - (i + 1) * TALL, i); g.restore() })
      if (over?.lone !== undefined) cup(g, over.lone + over.dir * over.t * 60, 540 - cups.length * TALL + over.t * over.t * 900, cups.length)
      if (falling) cup(g, falling.x, falling.y, cups.length)
      g.restore()
      if (!falling && !over) { const x = hook(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 82); g.stroke(); cup(g, x, 90, cups.length) }
      const l = Math.max(-1, Math.min(1, lean(cups)))
      g.fillStyle = '#17324d'; g.beginPath(); g.roundRect(200, 566, 200, 18, 9); g.fill()
      g.fillStyle = Math.abs(l) > 0.65 ? '#ff7a6b' : '#7be0b5'; g.beginPath(); g.arc(300 + l * 90, 575, 12, 0, 7); g.fill()
      g.textAlign = 'center'; g.fillStyle = '#17324d'; g.font = '600 15px system-ui'; g.fillText('Balance', 160, 580)
      if (noteTime > 0) { g.fillStyle = '#fff'; g.font = '800 32px system-ui'; g.fillText(note, 300, 210) }
    },
    down: drop,
    key(k, isDown) { if (isDown && (k === ' ' || k === 'arrowdown')) drop() },
  }
}
