const C = 60, TOP = 60, COLS = 10, ROWS = 7
// Corner points of each garden path, in squares.
export const PATHS = [
  [[-1, 1], [7, 1], [7, 3], [2, 3], [2, 5], [10, 5]],
  [[1, -1], [1, 4], [4, 4], [4, 1], [7, 1], [7, 5], [10, 5]],
  [[-1, 5], [2, 5], [2, 2], [5, 2], [5, 5], [8, 5], [8, 1], [10, 1]],
]
export const PLANTS = [
  { name: 'Pea pot', cost: 50, range: 128, rate: 0.55, hit: 9, hex: '#4fc05a', note: 'Quick shots' },
  { name: 'Mint', cost: 70, range: 105, rate: 0.9, hit: 4, slow: 0.45, hex: '#5fd8e8', note: 'Slows a group' },
  { name: 'Pumpkin', cost: 110, range: 150, rate: 1.9, hit: 30, blast: 62, hex: '#ff9a3d', note: 'Hits a group' },
  { name: 'Bee box', cost: 130, range: 205, rate: 1.15, hit: 26, pierce: true, hex: '#ffc93c', note: 'Beats shells' },
]
export const PESTS = {
  ant: { hp: 24, speed: 74, coins: 5, r: 12, hex: '#8a4b3a' },
  snail: { hp: 62, speed: 36, coins: 8, r: 17, hex: '#c98a5a' },
  beetle: { hp: 70, speed: 48, coins: 11, r: 16, armor: 8, hex: '#5a5ad0' },
  slug: { hp: 560, speed: 27, coins: 60, r: 27, hex: '#b06ad8' },
}
const HARD = [{ hp: 0.72, coins: 170, lives: 15 }, { hp: 1, coins: 140, lives: 10 }, { hp: 1.3, coins: 130, lives: 6 }]

export function squares(path) {
  const set = new Set()
  for (let i = 1; i < path.length; i++) { let [x, y] = path[i - 1]; const [a, b] = path[i]; for (;;) { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) set.add(y * COLS + x); if (x === a && y === b) break; x += Math.sign(a - x); y += Math.sign(b - y) } }
  return set
}
const mid = ([x, y]) => [(x + 0.5) * C, TOP + (y + 0.5) * C]
export function walk(path, far) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = mid(path[i - 1]), [c, d] = mid(path[i]), len = Math.abs(c - a) + Math.abs(d - b)
    if (far <= len) return [a + (c - a) * far / len, b + (d - b) * far / len, Math.atan2(d - b, c - a)]
    far -= len
  }
  return null
}
export function makeWave(n) {
  const list = []
  const add = (kind, count, gap) => { for (let i = 0; i < count; i++) list.push({ kind, gap }) }
  if (n % 5 === 0) { add('slug', Math.ceil(n / 10), 2.2); add('ant', n, 0.4) } else {
    if (n % 3 !== 2) add('ant', 5 + n, 0.5)
    if (n > 1) add('snail', 2 + Math.floor(n * 0.7), 0.95)
    if (n > 3 && n % 2 === 0) add('beetle', 1 + Math.floor(n * 0.6), 0.9)
  }
  return list
}
export const upgradeCost = (t) => Math.round(PLANTS[t.kind].cost * (t.level === 1 ? 0.9 : 1.6))

export default function cabbageWatch(api) {
  const { art, fx, W, score, end, beep, say } = api
  let path, way, plants, pests, shots, coins, lives, wave, queue, gap, rest, points, pick, chosen, cursor, keys, time, fast, note, noteTime, ground, placed, lastMap = -1

  const cell = (x, y) => (y >= TOP && y < TOP + ROWS * C && x >= 0 && x < W ? Math.floor((y - TOP) / C) * COLS + Math.floor(x / C) : -1)
  const at = (c) => [(c % COLS + 0.5) * C, TOP + (Math.floor(c / COLS) + 0.5) * C]
  function tell(text) { note = text; noteTime = 1.8; say(text) }
  function power(t) { const p = PLANTS[t.kind], k = t.level - 1; return { ...p, hit: p.hit * (1 + k * 0.85), range: p.range * (1 + k * 0.12), rate: p.rate * (1 - k * 0.12), slow: p.slow && p.slow + k * 0.1 } }
  function plant(c) {
    const p = PLANTS[pick]
    if (way.has(c)) return tell('Not on the path')
    if (coins < p.cost) { beep(140, 0.15); return tell(`${p.name} costs ${p.cost}`) }
    coins -= p.cost; plants.push({ kind: pick, c, level: 1, wait: 0.2, turn: 0, kick: 0, spent: p.cost }); placed++
    const [x, y] = at(c); fx.puff(x, y + 14, '#c98a5a', 8); beep(420, 0.12)
  }
  function upgrade() { const cost = upgradeCost(chosen); if (chosen.level === 3) return; if (coins < cost) { beep(140, 0.15); return tell(`You need ${cost} coins`) } coins -= cost; chosen.spent += cost; chosen.level++; const [x, y] = at(chosen.c); fx.burst(x, y); beep(760, 0.2) }
  function sell() { coins += Math.floor(chosen.spent * 0.7); plants = plants.filter((t) => t !== chosen); chosen = null; beep(300, 0.15) }
  function call() { if (rest <= 0 || queue.length) return; if (wave) { coins += Math.ceil(rest); } rest = 0; begin() }
  function begin() { wave++; queue = makeWave(wave); gap = 0; tell(wave % 5 ? `Wave ${wave}` : `Wave ${wave}: big slug!`); beep(330, 0.25) }
  function hurt(e, hit, pierce) {
    e.hp -= Math.max(2, hit - (pierce ? 0 : PESTS[e.kind].armor ?? 0)); e.flash = 0.1
    if (e.hp > 0 || e.gone) return
    e.gone = true; const p = PESTS[e.kind]; coins += p.coins; points += e.kind === 'slug' ? 10 : 1; score(points)
    fx.puff(e.x, e.y, p.hex, e.kind === 'slug' ? 16 : 7); beep(e.kind === 'slug' ? 200 : 520 + Math.random() * 120, 0.06, 'triangle')
  }
  const tap = (c) => { const t = plants.find((q) => q.c === c); if (t) { chosen = chosen === t ? null : t; return } if (chosen) { chosen = null; return } if (c >= 0) plant(c) }

  function hud(g) {
    const c = g.raw
    c.fillStyle = 'rgba(16,22,58,.86)'; c.fillRect(0, 0, W, TOP)
    g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(30, 30, 13, 0, 7); g.fill(); art.text(g, coins, 52, 39, 26, 'left', '#ffe27a')
    g.fillStyle = '#6fd05a'; g.beginPath(); g.arc(150, 30, 14, 0, 7); g.fill(); art.text(g, lives, 172, 39, 26, 'left', lives < 4 ? '#ff9a9a' : '#ffffff')
    art.text(g, wave ? `Wave ${wave}` : 'Get ready', 290, 39, 24)
    const ready = rest > 0 && !queue.length
    for (const [x, w, text, on] of [[370, 150, ready ? `Start ${Math.ceil(rest)}` : 'Coming...', ready], [530, 60, fast ? '2x' : '1x', true]]) { g.fillStyle = on ? (x === 370 ? '#ffc93c' : '#3b4892') : '#263173'; g.beginPath(); g.roundRect(x, 8, w, 44, 14); g.fill(); c.fillStyle = on && x === 370 ? '#1a1a3a' : '#ffffff'; c.font = '700 21px Fredoka, system-ui'; c.textAlign = 'center'; c.fillText(text, x + w / 2, 38) }
    c.fillStyle = 'rgba(16,22,58,.94)'; c.fillRect(0, 480, W, 120)
    const button = (x, w, hex, title, text, on, picked) => { g.fillStyle = on ? hex : '#263173'; g.beginPath(); g.roundRect(x, 490, w, 100, 16); g.fill(); if (picked) { c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.beginPath(); c.roundRect(x, 490, w, 100, 16); c.stroke() } art.text(g, title, x + w / 2, title && text ? 562 : 548, 20); if (text) art.text(g, text, x + w / 2, 583, 17, 'center', on ? '#ffe27a' : '#ff9a9a') }
    if (chosen) {
      const p = power(chosen), up = upgradeCost(chosen); art.text(g, `${p.name}, level ${chosen.level}`, 20, 530, 24, 'left'); art.text(g, `Hit ${Math.round(p.hit)}   Reach ${Math.round(p.range / C * 10) / 10}`, 20, 562, 18, 'left', '#c9d2f5')
      if (chosen.level < 3) button(290, 150, '#2f9a62', 'Upgrade', `${up} coins`, coins >= up); else art.text(g, 'Best level', 365, 548, 20, 'center', '#ffe27a')
      button(450, 135, '#a8506a', 'Sell', `${Math.floor(chosen.spent * 0.7)} coins`, true)
    } else PLANTS.forEach((p, i) => { button(8 + i * 148, 140, '#33408a', p.name, `${p.cost}`, coins >= p.cost, pick === i); drawPlant(g, 78 + i * 148, 524, i, 1, 0, 0.62) })
    if (!placed) art.text(g, 'Tap the grass beside the path to plant', 300, 462, 24, 'center', '#ffffff')
    else if (!wave) art.text(g, 'Now press Start', 445, 84, 20, 'center', '#ffe27a')
    if (noteTime > 0) art.text(g, note, 300, 270, 38, 'center', '#ffe27a')
  }
  function drawPlant(g, x, y, kind, lvl, turn, s, kick = 0) {
    const c = g.raw; c.save(); c.translate(x, y); c.scale(s, s)
    art.shadow(g, 0, 21, 25, 8); g.fillStyle = '#c9683f'; g.beginPath(); g.moveTo(-19, 3); g.lineTo(19, 3); g.lineTo(14, 23); g.lineTo(-14, 23); g.closePath(); g.fill(); g.fillStyle = '#e0855a'; g.beginPath(); g.roundRect(-22, -3, 44, 10, 4); g.fill()
    if (kind === 0) { const k = 1 - kick * 0.8; g.fillStyle = '#4fc05a'; g.beginPath(); g.arc(0, -15, 17 * k, 0, 7); g.fill(); c.save(); c.translate(0, -15); c.rotate(turn); g.fillStyle = '#3a9a48'; g.beginPath(); g.roundRect(9, -8, 17 - kick * 20, 16, 6); g.fill(); c.restore(); art.eyes(g, 0, -20, 6, 5, Math.cos(turn) * 2, Math.sin(turn) * 2) }
    if (kind === 1) { for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -8); c.rotate(-1.1 + i * 0.55 + Math.sin(art.T() * 2 + i) * 0.05); g.fillStyle = i % 2 ? '#5fd8c8' : '#8ff0dc'; g.beginPath(); g.ellipse(0, -18 - kick * 14, 8, 17, 0, 0, 7); g.fill(); c.restore() } art.eyes(g, 0, -12, 6, 5) }
    if (kind === 2) { c.scale(1 + kick * 0.4, 1 - kick * 0.4); for (const q of [-11, 11, 0]) { g.fillStyle = q ? '#f0802e' : '#ff9a3d'; g.beginPath(); g.ellipse(q, -14, 13, 16, 0, 0, 7); g.fill() } g.fillStyle = '#4a9a4a'; g.beginPath(); g.roundRect(-4, -36, 8, 11, 3); g.fill(); art.eyes(g, 0, -17, 7, 5) }
    if (kind === 3) { for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? '#e8a828' : '#ffc93c'; g.beginPath(); g.roundRect(-20 + i * 2, -10 - i * 13, 40 - i * 4, 13, 6); g.fill() } c.fillStyle = '#4a2a1a'; c.beginPath(); c.arc(0, -16, 6, 0, 7); c.fill() }
    c.restore(); for (let i = 1; i < lvl; i++) { c.fillStyle = '#ffe27a'; c.strokeStyle = '#4a2a1a'; c.lineWidth = 2; c.beginPath(); c.arc(x - 20 + i * 13, y + 21, 5, 0, 7); c.fill(); c.stroke() }
  }
  function drawPest(g, e) {
    const c = g.raw, p = PESTS[e.kind], r = p.r, t = art.T() * p.speed / 6 + e.far * 0.02, back = Math.cos(e.turn) < -0.1; c.save(); c.translate(e.x, e.y); art.shadow(g, 0, r * 0.85, r * 1.1, r * 0.35); c.scale(back ? -1 : 1, 1)
    const hex = e.flash > 0 ? '#ffffff' : e.cold > 0 ? art.mix(p.hex, '#8fe8ff', 0.55) : p.hex
    if (e.kind === 'ant') { c.strokeStyle = '#4a2320'; c.lineWidth = 3; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 7, 2); c.lineTo(i * 8 + Math.sin(t * 2 + i * 2) * 4, 13); c.stroke() } g.fillStyle = hex; for (const [x, q] of [[-11, 9], [0, 7], [11, 9]]) { g.beginPath(); g.arc(x, 0, q, 0, 7); g.fill() } art.eyes(g, 13, -3, 3.5, 3.4, 1) }
    else if (e.kind === 'beetle') { g.fillStyle = '#2f2a5a'; g.beginPath(); g.arc(13, 2, 9, 0, 7); g.fill(); g.fillStyle = hex; g.beginPath(); g.ellipse(-2, 0, 18, 15, 0, 0, 7); g.fill(); c.strokeStyle = 'rgba(20,15,60,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 0); c.lineTo(14, 0); c.stroke(); art.eyes(g, 16, -3, 3.5, 3.5, 1) }
    else { const w = 1 + Math.sin(t) * 0.07; g.fillStyle = e.kind === 'slug' ? hex : '#f0cf9a'; g.beginPath(); g.ellipse(0, r * 0.45, r * 1.35 * w, r * 0.5, 0, 0, 7); g.fill(); if (e.kind === 'snail') { g.fillStyle = hex; g.beginPath(); g.arc(-3, -3, r * 0.95, 0, 7); g.fill(); c.strokeStyle = 'rgba(90,40,30,.6)'; c.lineWidth = 3; c.beginPath(); for (let a = 0; a < 9; a += 0.4) c.lineTo(-3 + Math.cos(a) * a * 1.5, -3 + Math.sin(a) * a * 1.5); c.stroke() } else { g.fillStyle = hex; g.beginPath(); g.ellipse(-2, -4, r * 1.05, r * 0.85 * (2 - w), 0, 0, 7); g.fill() } art.eyes(g, r * 1.05, -r * 0.35, r * 0.2, r * 0.24, 1) }
    c.restore()
    if (e.hp < e.full) { c.fillStyle = 'rgba(16,12,50,.7)'; c.fillRect(e.x - 17, e.y - r - 14, 34, 6); c.fillStyle = e.hp / e.full > 0.4 ? '#6fe08a' : '#ff7a6a'; c.fillRect(e.x - 16, e.y - r - 13, 32 * Math.max(0, e.hp / e.full), 4) }
  }
  function paintGround() {
    ground = document.createElement('canvas'); ground.width = ground.height = 1200
    const c = ground.getContext('2d'); c.scale(2, 2); const g = { raw: c }
    for (let y = 0; y < 10; y++) for (let x = 0; x < COLS; x++) { c.fillStyle = (x + y) % 2 ? '#7ad25c' : '#86dc66'; c.fillRect(x * C, y * C, C, C) }
    for (let i = 0; i < 90; i++) { const x = art.noise(i) * W, y = 60 + art.noise(i + 200) * 420; if (way.has(cell(x, y))) continue; if (i % 6 === 0) art.flower(g, x, y, 0.55, ['#ffffff', '#ffb0d0', '#ffe27a'][i % 3]); else { c.strokeStyle = 'rgba(40,120,60,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x, y); c.lineTo(x + 4, y - 6); c.stroke() } }
    c.lineJoin = 'round'; c.lineCap = 'round'
    for (const [w, hex] of [[58, '#4f9a48'], [52, '#c9955a'], [44, '#efcf94']]) { c.strokeStyle = hex; c.lineWidth = w; c.beginPath(); path.forEach((p) => c.lineTo(...mid(p))); c.stroke() }
    for (let i = 0; i < 60; i++) { const q = walk(path, i * 41 + 10); if (!q) break; c.fillStyle = 'rgba(160,110,60,.35)'; c.beginPath(); c.ellipse(q[0] + (art.noise(i) - 0.5) * 30, q[1] + (art.noise(i + 9) - 0.5) * 30, 4, 3, 0, 0, 7); c.fill() }
  }

  return {
    hud,
    state: () => ({ shots, keys, cursor, range: chosen ? power(chosen).range : PLANTS[pick].range, time, path, way, plants, pests, coins, lives, wave, rest, queue, pick, chosen, points, C, TOP, COLS, ROWS }),
    start() {
      const hard = HARD[api.level]
      let m; do m = Math.floor(Math.random() * PATHS.length); while (m === lastMap); lastMap = m
      path = PATHS[m]; way = squares(path); ground = null
      plants = []; pests = []; shots = []; coins = hard.coins; lives = hard.lives; wave = 0; queue = []; gap = 0; rest = 25; points = 0; pick = 0; chosen = null; cursor = 24; keys = false; time = 0; fast = false; note = ''; noteTime = 0; placed = 0
    },
    update(step) {
      noteTime -= step
      for (let n = 0; n < (fast ? 2 : 1); n++) {
        const dt = step; time += dt
        if (queue.length) { gap -= dt; if (gap <= 0) { const q = queue.shift(), p = PESTS[q.kind], hp = p.hp * HARD[api.level].hp * 1.16 ** (wave - 1) * 1.08 ** Math.max(0, wave - 10); pests.push({ kind: q.kind, far: 0, hp, full: hp, x: -99, y: -99, turn: 0, cold: 0, slow: 0, flash: 0 }); gap = q.gap } }
        else if (rest > 0) { if (placed || wave) rest -= dt; if (rest <= 0) begin() }
        else if (!pests.length) { rest = 14; coins += 18 + wave * 3; points += 5; score(points); if (wave > 0) tell(`Wave ${wave} cleared`) }
        for (const e of pests) {
          e.cold -= dt; e.flash -= dt; if (e.cold <= 0) e.slow = 0
          e.far += PESTS[e.kind].speed * (1 - e.slow) * dt
          const q = walk(path, e.far)
          if (!q) { e.gone = true; const lost = e.kind === 'slug' ? 3 : 1; lives -= lost; fx.shake(8); beep(130, 0.2, 'sawtooth'); if (lives <= 0) return end(`The pests ate your cabbages in wave ${wave}. Mix plants, and upgrade the ones by the corners.`); continue }
          [e.x, e.y, e.turn] = q
        }
        pests = pests.filter((e) => !e.gone)
        for (const t of plants) {
          t.wait -= dt; t.kick = Math.max(0, t.kick - dt * 3)
          if (t.wait > 0) continue
          const p = power(t), [x, y] = at(t.c), near = pests.filter((e) => Math.hypot(e.x - x, e.y - y) < p.range)
          if (!near.length) continue
          const e = near.reduce((a, b) => (b.far > a.far ? b : a)); t.wait = p.rate; t.kick = 0.35; t.turn = Math.atan2(e.y - y + 15, e.x - x)
          if (p.slow) { for (const q of near) { q.slow = Math.max(q.slow, p.slow); q.cold = 1.3; hurt(q, p.hit, true) } shots.push({ ring: true, x, y, r: p.range, age: 0 }) } else shots.push({ kind: t.kind, x, y: y - 15, e, tx: e.x, ty: e.y, p, age: 0 })
        }
        for (const s of shots) {
          s.age += dt; if (s.ring) { s.done = s.age > 0.35; continue }
          if (!s.e.gone) { s.tx = s.e.x; s.ty = s.e.y }
          const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), go = [430, 0, 300, 340][s.kind] * dt
          if (d > go) { s.x += dx / d * go; s.y += dy / d * go; continue }
          s.done = true
          if (s.p.blast) { fx.puff(s.tx, s.ty, '#ffb060', 9); beep(120, 0.08, 'triangle'); for (const q of pests) if (Math.hypot(q.x - s.tx, q.y - s.ty) < s.p.blast) hurt(q, s.p.hit) } else if (!s.e.gone) hurt(s.e, s.p.hit, s.p.pierce)
        }
        shots = shots.filter((s) => !s.done); pests = pests.filter((e) => !e.gone)
      }
    },
    draw(g) {
      const c = g.raw; if (!ground) paintGround()
      c.drawImage(ground, 0, 0, W, W)
      const [ex, ey] = walk(path, 1e9) ?? mid(path.at(-1)), hx = Math.min(560, ex - 40)
      for (const [dx, dy, r] of [[-14, 8, 15], [14, 10, 15], [0, -6, 19]]) { art.shadow(g, hx + dx, ey + dy + r * 0.8, r, 5); g.fillStyle = dx ? '#5fc06a' : '#7ad87a'; g.beginPath(); g.arc(hx + dx, ey + dy, r, 0, 7); g.fill(); c.strokeStyle = 'rgba(30,110,60,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(hx + dx - 4, ey + dy, r * 0.6, -1, 1.4); c.stroke() }
      art.eyes(g, hx, ey - 8, 6, 5, -2)
      if (chosen || keys) { const q = chosen ? at(chosen.c) : at(cursor), range = chosen ? power(chosen).range : PLANTS[pick].range; c.fillStyle = 'rgba(255,255,255,.2)'; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(...q, range, 0, 7); c.fill(); c.stroke(); if (keys) { const [x, y] = at(cursor); art.pick(g, x - 30, y - 30, 60) } }
      for (const s of shots) if (s.ring) { c.strokeStyle = `rgba(160,245,255,${0.9 - s.age * 2.4})`; c.lineWidth = 7; c.beginPath(); c.arc(s.x, s.y, s.r * Math.min(1, s.age * 3.2), 0, 7); c.stroke() }
      for (const o of [...plants.map((t) => ({ y: at(t.c)[1], t })), ...pests.map((e) => ({ y: e.y, e }))].sort((a, b) => a.y - b.y)) { if (o.t) { const [x, y] = at(o.t.c); drawPlant(g, x, y, o.t.kind, o.t.level, o.t.turn, 1 + (o.t.level - 1) * 0.08, o.t.kick) } else drawPest(g, o.e) }
      for (const s of shots) if (!s.ring) { g.fillStyle = PLANTS[s.kind].hex; g.beginPath(); g.arc(s.x, s.y, [6, 0, 11, 7][s.kind], 0, 7); g.fill(); if (s.kind === 3) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(s.x, s.y - 7, 7, 4, Math.sin(s.age * 60) * 0.5, 0, 7); c.fill() } }
      hud(g)
    },
    down(x, y, gx = x, gy = y) {
      keys = false
      if (y < TOP) { if (x > 525) { fast = !fast; beep(500, 0.06) } else if (x > 365) call(); return }
      if (y >= 480) { if (chosen) { if (x > 445) sell(); else if (x > 285) upgrade() } else { pick = Math.max(0, Math.min(3, Math.floor((x - 4) / 148))); beep(500, 0.06) } return }
      tap(cell(gx, gy))
    },
    key(k, isDown) {
      if (!isDown) return
      if (k === 'm') return call()
      if ('1234'.includes(k)) { pick = Number(k) - 1; chosen = null; keys = true; return }
      if (k === 'l') { const t = plants.find((q) => q.c === cursor); if (t) { chosen = t; sell() } return }
      keys = true
      const x = cursor % COLS, y = Math.floor(cursor / COLS)
      if (k === 'arrowleft' && x) cursor--; if (k === 'arrowright' && x < COLS - 1) cursor++; if (k === 'arrowup' && y) cursor -= COLS; if (k === 'arrowdown' && y < ROWS - 1) cursor += COLS
      if (k === ' ') { const t = plants.find((q) => q.c === cursor); if (t) { chosen = t; upgrade(); chosen = null } else plant(cursor) }
    },
  }
}
