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

export default function teacupTower({ art, fx, W, H, score, end, beep, say }) {
  let cups, points, time, falling, camera, over, note, noteTime, neatRun, golden

  const top = () => 540 - cups.length * TALL
  const hook = () => 300 + Math.sin(time * (1.3 + Math.min(1.5, cups.length * 0.05))) * 190
  function drop() { if (!falling && !over) falling = { x: hook(), y: camera + 90, v: 0 } }
  function cup(g, x, y, i) {
    g.fillStyle = golden.has(i) ? '#ffc21f' : COLORS[i % 5]
    g.beginPath(); g.moveTo(x - HALF, y); g.lineTo(x + HALF, y); g.quadraticCurveTo(x + HALF - 4, y + 36, x + 22, y + 40); g.lineTo(x - 22, y + 40); g.quadraticCurveTo(x - HALF + 4, y + 36, x - HALF, y); g.fill()
    g.strokeStyle = COLORS[i % 5]; g.lineWidth = 7; g.beginPath(); g.arc(x + HALF + 2, y + 15, 10, -1.4, 1.7); g.stroke()
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 34, y + 38, 68, 8, 4); g.fill()
    g.fillStyle = '#ffffff70'; for (const k of [-22, 0, 22]) { g.beginPath(); g.arc(x + k, y + 16, 5, 0, 7); g.fill() }
  }

  function hud(g) {
    const l = Math.max(-1, Math.min(1, lean(cups)))
    art.text(g, 'Balance', 178, 592, 19, 'right'); g.raw.fillStyle = 'rgba(58,30,110,.75)'; g.raw.beginPath(); g.raw.roundRect(192, 573, 216, 24, 12); g.raw.fill(); g.raw.fillStyle = 'rgba(110,255,170,.5)'; g.raw.fillRect(270, 578, 60, 14); g.fillStyle = Math.abs(l) > 0.65 ? '#ff4f5e' : '#3fe08a'; g.beginPath(); g.arc(300 + l * 94, 585, 14, 0, 7); g.fill()
    if (neatRun) art.text(g, neatRun === 2 ? 'One more perfect: golden cup!' : 'Perfect 1 of 3', 300, 40, 22, 'center', '#ffe27a')
    if (noteTime > 0) art.text(g, note, 300, 210, 42, 'center', '#ffe27a')
  }

  return {
    state: () => ({ cups, falling, camera, over, golden, hook: hook(), time, tilt: lean(cups) }),
    hud,
    at: () => [cups.at(-1), 540 - cups.length * TALL - camera],
    start() { neatRun = 0; golden = new Set(); cups = [300]; points = 0; time = 0; falling = null; camera = 0; over = null; note = ''; noteTime = 0 },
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
      neatRun = neat ? neatRun + 1 : 0
      if (neat) { note = 'Perfect! +2'; noteTime = 0.9; say(note) }
      // Three perfect drops in a row: a golden cup that straightens the tower.
      if (neatRun === 3) { neatRun = 0; golden.add(cups.length - 1); points += 5; score(points); cups = cups.map((c) => c + (cups[0] - c) * 0.6); note = 'Golden cup! +5'; noteTime = 1.3; say('Golden cup. The tower is steadier.'); beep(1040, 0.35) }
      fx.puff(cups.at(-1), 540 - (cups.length - 1) * TALL - camera, '#ffffff', 6)
      beep(neat ? 880 : 420, 0.14)
      const l = lean(cups)
      if (Math.abs(l) > 1) { over = { t: 0, why: 'The tower tipped over. Lean back the other way to balance it.', dir: Math.sign(l) }; beep(130, 0.5, 'sawtooth') }
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#ff9fb8', '#e87aa8', '#a855a0')
      c.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 9; i++) c.fillRect(i * 80 - 20, -20, 36, 640)
      for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const px = x * 80 - 42 + 80 * 0.5, py = art.mod(y * 90 + (x % 2) * 45 - camera * 0.4, 720) - 50; c.fillStyle = 'rgba(255,255,255,.3)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(px + Math.cos(k * 1.257) * 6, py + Math.sin(k * 1.257) * 6, 4.5, 0, 7); c.fill() } c.fillStyle = 'rgba(255,225,130,.6)'; c.beginPath(); c.arc(px, py, 3.5, 0, 7); c.fill() }
      art.glow(g, 300, 200, 330, '#fff0c0', 0.5)
      c.save(); c.translate(0, -camera)
      c.save(); c.translate(430, 170); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-10, -10, 150, 190, 14); g.fill(); c.fillStyle = art.down(c, 0, 170, '#5fc0ff', '#d8f4ff'); c.fillRect(0, 0, 130, 170); art.cloud(g, 62 + Math.sin(art.T() * 0.3) * 14, 60, 0.6); c.fillStyle = '#8fdc70'; c.beginPath(); c.ellipse(65, 175, 95, 42, 0, Math.PI, 0); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(61, 0, 8, 170); c.fillRect(0, 82, 130, 8); c.restore()
      g.fillStyle = '#c9803f'; g.beginPath(); g.roundRect(-20, 536, 640, 90, 8); g.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-20, 538); c.lineTo(620, 538); c.lineTo(620, 556); for (let x = 620; x > -20; x -= 40) c.quadraticCurveTo(x - 20, 582, x - 40, 556); c.fill(); c.fillStyle = 'rgba(232,80,130,.5)'; for (let x = 0; x < 620; x += 40) { c.beginPath(); c.arc(x, 555, 5, 0, 7); c.fill() }
      cups.forEach((x, i) => { g.save(); if (over && i) { const k = over.lone === undefined ? over.t : 0; g.translate(over.dir * k * k * i * 60, k * k * 300); g.rotate(over.dir * k * 0.5) } cup(g, x, 540 - (i + 1) * TALL, i); if (i === cups.length - 1) art.eyes(g, x, 540 - (i + 1) * TALL + 17, 11, 7, 0, -1); g.restore() })
      if (over?.lone !== undefined) cup(g, over.lone + over.dir * over.t * 60, 540 - cups.length * TALL + over.t * over.t * 900, cups.length)
      if (falling) cup(g, falling.x, falling.y, cups.length)
      c.restore()
      if (!falling && !over) { const x = hook(); c.strokeStyle = '#7a3a7c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -10); c.lineTo(x, 66); c.stroke(); g.fillStyle = '#ffc23d'; g.beginPath(); g.roundRect(x - 42, 64, 84, 15, 7); g.fill(); cup(g, x, 90, cups.length); art.eyes(g, x, 107, 11, 7, 0, 1) }
      hud(g)
    },
    down: drop,
    key(k, isDown) { if (isDown && (k === ' ' || k === 'arrowdown')) drop() },
  }
}
