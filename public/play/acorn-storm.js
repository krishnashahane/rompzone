export const LONG = 180, SIZE = 1500
export const GIFTS = [
  { id: 'rate', name: 'Quick paws', note: 'Throw faster', hex: '#ffc93c' },
  { id: 'count', name: 'Extra acorn', note: 'One more each throw', hex: '#e08a4a' },
  { id: 'hit', name: 'Heavy acorns', note: 'Hit harder', hex: '#c9683f' },
  { id: 'spin', name: 'Leaf ring', note: 'Leaves circle you', hex: '#6fd05a' },
  { id: 'zap', name: 'Lightning rod', note: 'Zaps a random cloud', hex: '#ffe85a' },
  { id: 'speed', name: 'Swift feet', note: 'Run faster', hex: '#5fd0ff' },
  { id: 'reach', name: 'Long tail', note: 'Collect from further', hex: '#c890ff' },
  { id: 'pierce', name: 'Sharp tips', note: 'Acorns pass through', hex: '#8ff0dc' },
  { id: 'heart', name: 'Warm soup', note: 'One more heart, and heal', hex: '#ff6f8a' },
]
export const FOES = {
  puff: { hp: 12, speed: 62, r: 17, worth: 1, hex: '#a9b8e8' },
  gust: { hp: 8, speed: 118, r: 13, worth: 1, hex: '#8fe8e0' },
  hail: { hp: 48, speed: 44, r: 24, worth: 3, hex: '#6f7fd0' },
  boss: { hp: 520, speed: 52, r: 46, worth: 25, hex: '#5a4a9a' },
}
const MOST = 5
const HARD = [{ hearts: 6, hp: 0.75, rush: 0.75 }, { hearts: 4, hp: 1, rush: 1 }, { hearts: 3, hp: 1.25, rush: 1.3 }]
// Three different gifts that are not finished yet.
export function offer(have, random = Math.random) {
  const left = GIFTS.filter((q) => (have[q.id] ?? 0) < MOST), out = []
  while (out.length < 3 && left.length) out.push(left.splice(Math.floor(random() * left.length), 1)[0])
  return out
}

export default function acornStorm(api) {
  const { art, fx, W, H, rnd, score, end, beep, say } = api
  let me, foes, nuts, sparks, bolts, have, choice, xp, level, need, time, spawn, bosses, throwIn, zapIn, points, held, stick, turn, picked, ground
  const P = (x, y) => [x - camX(), y - camY()]
  const camX = () => Math.max(0, Math.min(SIZE - W, me.x - W / 2)), camY = () => Math.max(0, Math.min(SIZE - H, me.y - H / 2))
  const n = (id) => have[id] ?? 0
  const rules = () => HARD[api.level]
  function add(kind) {
    const a = rnd(0, 6.283), p = FOES[kind], hp = p.hp * rules().hp * (1 + time / 55)
    foes.push({ kind, x: Math.max(20, Math.min(SIZE - 20, me.x + Math.cos(a) * 450)), y: Math.max(20, Math.min(SIZE - 20, me.y + Math.sin(a) * 450)), hp, full: hp, flash: 0, cut: 0, seed: rnd(0, 9) })
  }
  function hurt(f, hit) {
    if (f.gone) return
    f.hp -= hit; f.flash = 0.08
    if (f.hp > 0) return
    f.gone = true; const p = FOES[f.kind]; points += p.worth; score(points); fx.puff(...P(f.x, f.y), p.hex, f.kind === 'boss' ? 20 : 5); beep(f.kind === 'boss' ? 160 : 460 + Math.random() * 100, 0.05, 'triangle')
    for (let i = 0; i < (f.kind === 'boss' ? 12 : f.kind === 'hail' ? 3 : 1); i++) sparks.push({ x: f.x + rnd(-1, 1) * p.r, y: f.y + rnd(-1, 1) * p.r })
  }
  function take(i) {
    const q = choice?.[i]; if (!q || picked > 0) return
    have[q.id] = n(q.id) + 1; if (q.id === 'heart') { me.max++; me.hearts = Math.min(me.max, me.hearts + 2) }
    choice = null; me.safe = Math.max(me.safe, 0.8); beep(780, 0.2); say(q.name)
  }
  function aim() {
    if (stick && Math.hypot(stick.x - stick.ox, stick.y - stick.oy) > 8) { const a = Math.atan2(stick.y - stick.oy, stick.x - stick.ox); return [Math.cos(a), Math.sin(a)] }
    const x = held.has('arrowright') - held.has('arrowleft'), y = held.has('arrowdown') - held.has('arrowup'), d = Math.hypot(x, y) || 1
    return [x / d, y / d]
  }
  const leaves = () => Array.from({ length: n('spin') && n('spin') + 1 }, (_, i, a = turn * 2.6 + i * 6.283 / (n('spin') + 1)) => [me.x + Math.cos(a) * 74, me.y + Math.sin(a) * 74])
  function hud(g) {
    const c = g.raw
    c.fillStyle = 'rgba(16,22,58,.72)'; c.fillRect(0, 0, W, 54); for (let i = 0; i < me.max; i++) { const q = 24 + i * 25; c.fillStyle = i < me.hearts ? '#ff4f6d' : 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(q, 36); c.bezierCurveTo(q - 18, 23, q - 9, 12, q, 20); c.bezierCurveTo(q + 9, 12, q + 18, 23, q, 36); c.fill() }
    const left = Math.max(0, Math.ceil(LONG - time)); art.text(g, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, W - 16, 36, 28, 'right'); art.text(g, `Level ${level}`, W - 110, 34, 20, 'right', '#ffe27a')
    c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(0, 48, W, 7); c.fillStyle = '#ffe85a'; c.fillRect(0, 48, W * Math.min(1, xp / need), 7)
    if (time < 5) { art.text(g, 'Drag anywhere to run', 300, 160, 32); art.text(g, 'Acorns throw themselves. Collect the sparks.', 300, 194, 22, 'center', '#ffe27a') }
    if (stick) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.beginPath(); c.arc(stick.ox, stick.oy, 44, 0, 7); c.stroke(); const [a, b] = aim(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(stick.ox + a * 32, stick.oy + b * 32, 18, 0, 7); c.fill() }
    if (choice) {
      c.fillStyle = 'rgba(12,16,46,.82)'; c.fillRect(api.V.x0, api.V.y0, api.V.w, api.V.h); art.text(g, `Level ${level}! Choose one`, 300, 110, 38, 'center', '#ffe27a')
      choice.forEach((q, i) => { const y = 150 + i * 132; g.fillStyle = '#33408a'; g.beginPath(); g.roundRect(60, y, 480, 116, 22); g.fill(); g.fillStyle = q.hex; g.beginPath(); g.arc(122, y + 58, 34, 0, 7); g.fill(); art.text(g, i + 1, 122, y + 70, 34); art.text(g, q.name, 176, y + 50, 30, 'left'); art.text(g, q.note, 176, y + 80, 20, 'left', '#c9d2f5'); for (let k = 0; k < MOST; k++) { c.fillStyle = k < n(q.id) ? q.hex : k === n(q.id) ? '#ffffff' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(420 + k * 23, y + 26, 7, 0, 7); c.fill() } })
    }
  }
  return {
    step: 20,
    wide: true,
    hud,
    state: () => ({ leaves: leaves(), bolts, turn, SIZE, FOES, me, foes, sparks, choice, have, time, level, points, nuts }),
    at: () => P(me.x, me.y),
    start() { me = { x: SIZE / 2, y: SIZE / 2, face: 1, moving: false, safe: 1, hearts: rules().hearts, max: rules().hearts }; foes = []; nuts = []; sparks = []; bolts = []; have = {}; choice = null; xp = 0; level = 1; need = 4; time = 0; spawn = 0.4; bosses = 0; throwIn = 0.5; zapIn = 2; points = 0; held = new Set(); stick = null; turn = 0; picked = 0 },
    update(dt) {
      picked -= dt
      if (choice) return
      const before = Math.floor(time); time += dt; turn += dt; me.safe -= dt
      if (time >= LONG) { points += 200 + me.hearts * 20; score(points); return end(`You outlasted the storm with ${me.hearts} ${me.hearts === 1 ? 'heart' : 'hearts'} left.`) }
      if (Math.floor(time) > before && Math.floor(time) % 5 === 0) { points += 2; score(points) }
      const [dx, dy] = aim(), pace = 158 * (1 + n('speed') * 0.1)
      me.moving = !!(dx || dy); if (dx) me.face = Math.sign(dx)
      me.x = Math.max(24, Math.min(SIZE - 24, me.x + dx * pace * dt)); me.y = Math.max(24, Math.min(SIZE - 24, me.y + dy * pace * dt))
      spawn -= dt
      if (spawn <= 0 && foes.length < 90) { spawn = Math.max(0.16, 1.05 - time * 0.0055) / rules().rush; const r = Math.random(); add(time > 45 && r < 0.16 ? 'hail' : time > 18 && r < 0.42 ? 'gust' : 'puff') }
      if (bosses < 3 && time > [55, 110, 155][bosses]) { bosses++; add('boss'); beep(110, 0.5, 'sawtooth'); say('A thunderhead is coming') }
      for (const f of foes) {
        const p = FOES[f.kind], a = Math.atan2(me.y - f.y, me.x - f.x) + (f.kind === 'gust' ? Math.sin(time * 4 + f.seed) * 0.7 : 0)
        f.flash -= dt; f.cut -= dt; f.x += Math.cos(a) * p.speed * dt; f.y += Math.sin(a) * p.speed * dt
        if (me.safe <= 0 && Math.hypot(f.x - me.x, f.y - me.y) < p.r + 12) { me.hearts--; me.safe = 1.1; fx.shake(12); beep(140, 0.25, 'sawtooth'); if (me.hearts <= 0) return end(`The storm caught you after ${Math.floor(time)} seconds. Keep moving, and circle round the crowd.`) }
      }
      // Clouds nudge each other apart, so a crowd stays readable.
      for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) { const a = foes[i], b = foes[j], x = b.x - a.x, y = b.y - a.y, gap = (FOES[a.kind].r + FOES[b.kind].r) * 0.8; if (Math.abs(x) > gap || Math.abs(y) > gap) continue; const d = Math.hypot(x, y) || 1; if (d < gap) { const k = (gap - d) / d * 0.12; a.x -= x * k; a.y -= y * k; b.x += x * k; b.y += y * k } }
      throwIn -= dt
      if (throwIn <= 0) {
        let best = null, near = 380; for (const f of foes) { const d = Math.hypot(f.x - me.x, f.y - me.y); if (d < near) { near = d; best = f } }
        if (best) { throwIn = 0.62 * 0.85 ** n('rate'); const a = Math.atan2(best.y - me.y, best.x - me.x), many = 1 + n('count'); for (let i = 0; i < many; i++) { const q = a + (i - (many - 1) / 2) * 0.17; nuts.push({ x: me.x, y: me.y, vx: Math.cos(q) * 430, vy: Math.sin(q) * 430, life: 0.95, left: 1 + n('pierce'), met: new Set() }) } }
      }
      for (const q of nuts) {
        q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt
        for (const f of foes) if (q.left > 0 && !f.gone && !q.met.has(f) && Math.hypot(f.x - q.x, f.y - q.y) < FOES[f.kind].r + 8) { q.met.add(f); q.left--; hurt(f, 10 * (1 + n('hit') * 0.35)) }
      }
      nuts = nuts.filter((q) => q.life > 0 && q.left > 0)
      for (const [x, y] of leaves()) for (const f of foes) if (f.cut <= 0 && Math.hypot(f.x - x, f.y - y) < FOES[f.kind].r + 13) { f.cut = 0.35; hurt(f, 7 + n('spin') * 3) }
      if (n('zap') && (zapIn -= dt) <= 0) { const seen = foes.filter((f) => !f.gone && Math.hypot(f.x - me.x, f.y - me.y) < 330); zapIn = 2.3 - n('zap') * 0.3; if (seen.length) { const f = seen[Math.floor(Math.random() * seen.length)]; bolts.push({ x: f.x, y: f.y, age: 0 }); for (const o of foes) if (Math.hypot(o.x - f.x, o.y - f.y) < 58) hurt(o, 24 + n('zap') * 9); beep(900, 0.06, 'square') } }
      for (const b of bolts) b.age += dt
      bolts = bolts.filter((b) => b.age < 0.25); foes = foes.filter((f) => !f.gone)
      const reach = 58 + n('reach') * 34
      for (const s of sparks) { const d = Math.hypot(me.x - s.x, me.y - s.y); if (d < reach) s.pull = true; if (s.pull) { const go = Math.min(1, 420 * dt / (d || 1)); s.x += (me.x - s.x) * go; s.y += (me.y - s.y) * go } if (d < 18) { s.gone = true; xp++ } }
      sparks = sparks.filter((s) => !s.gone); if (sparks.length > 160) sparks.splice(0, sparks.length - 160)
      if (xp >= need) { xp -= need; level++; need = Math.round(4 + level * 2.6); const list = offer(have); if (list.length) { choice = list; picked = 0.3; stick = null; beep(660, 0.12); say('Choose: ' + list.map((q) => q.name).join(', ')) } }
    },
    draw(g) {
      const c = g.raw, x0 = camX(), y0 = camY()
      if (!ground) { ground = document.createElement('canvas'); ground.width = ground.height = 600; const q = ground.getContext('2d'); q.fillStyle = '#4a8f6a'; q.fillRect(0, 0, 600, 600); for (let i = 0; i < 110; i++) { const x = 30 + art.noise(i) * 540, y = 30 + art.noise(i + 300) * 540; q.fillStyle = i % 3 ? 'rgba(130,210,130,.22)' : ['#e8924a', '#d8604a', '#f0c050'][(i / 3 | 0) % 3]; q.beginPath(); if (i % 3) q.ellipse(x, y, 26, 11, 0, 0, 7); else q.ellipse(x, y, 7, 4, art.noise(i + 7) * 6, 0, 7); q.fill() } }
      for (let y = -(y0 % 600) - 600 * Math.ceil(-api.V.y0 / 600); y < api.V.y1; y += 600) for (let x = -(x0 % 600) - 600 * Math.ceil(-api.V.x0 / 600); x < api.V.x1; x += 600) c.drawImage(ground, x, y, 601, 601)
      c.save(); c.translate(-x0, -y0)
      c.strokeStyle = '#8a5a3a'; c.lineWidth = 16; c.strokeRect(4, 4, SIZE - 8, SIZE - 8)
      for (const s of sparks) { c.fillStyle = '#ffe85a'; c.strokeStyle = '#a8681a'; c.lineWidth = 2; c.beginPath(); c.moveTo(s.x, s.y - 8); c.lineTo(s.x + 6, s.y); c.lineTo(s.x, s.y + 8); c.lineTo(s.x - 6, s.y); c.closePath(); c.fill(); c.stroke() }
      for (const f of [...foes].sort((a, b) => a.y - b.y)) {
        const p = FOES[f.kind], r = p.r, bob = Math.sin(art.T() * 5 + f.seed) * 2, hex = f.flash > 0 ? '#ffffff' : p.hex
        c.fillStyle = 'rgba(15,30,50,.25)'; c.beginPath(); c.ellipse(f.x, f.y + r, r * 0.95, r * 0.3, 0, 0, 7); c.fill()
        c.fillStyle = hex; c.beginPath(); for (const [x, y, k] of [[-0.55, 0.15, 0.6], [0.55, 0.15, 0.6], [0, -0.15, 0.8], [0, 0.3, 0.65]]) { c.moveTo(f.x + x * r + k * r, f.y + y * r + bob); c.arc(f.x + x * r, f.y + y * r + bob, k * r, 0, 7) } c.fill()
        art.eyes(g, f.x, f.y - r * 0.15 + bob, r * 0.3, r * 0.25, Math.sign(me.x - f.x) * 2, 1); c.strokeStyle = '#2b2350'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(f.x + s * r * 0.55, f.y - r * 0.6 + bob); c.lineTo(f.x + s * r * 0.15, f.y - r * 0.42 + bob); c.stroke() }
        if (f.kind === 'boss') { c.fillStyle = '#ffe85a'; c.beginPath(); c.moveTo(f.x + 6, f.y + 28); c.lineTo(f.x - 9, f.y + 48); c.lineTo(f.x + 1, f.y + 48); c.lineTo(f.x - 6, f.y + 66); c.lineTo(f.x + 13, f.y + 42); c.lineTo(f.x + 3, f.y + 42); c.fill(); c.fillStyle = 'rgba(16,12,50,.7)'; c.fillRect(f.x - 42, f.y - 66, 84, 9); c.fillStyle = '#ff7a6a'; c.fillRect(f.x - 40, f.y - 64, 80 * Math.max(0, f.hp / f.full), 5) }
      }
      for (const q of nuts) { c.save(); c.translate(q.x, q.y); c.rotate(q.life * 18); c.fillStyle = '#c9793a'; c.beginPath(); c.ellipse(0, 2, 6, 8, 0, 0, 7); c.fill(); c.fillStyle = '#6a3f24'; c.beginPath(); c.ellipse(0, -4, 7.5, 4.5, 0, 0, 7); c.fill(); c.restore() }
      for (const [x, y] of leaves()) { c.save(); c.translate(x, y); c.rotate(turn * 6); c.fillStyle = '#ff9a3d'; c.beginPath(); c.ellipse(0, 0, 14, 8, 0, 0, 7); c.fill(); c.strokeStyle = '#a84a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.stroke(); c.restore() }
      for (const b of bolts) { c.strokeStyle = `rgba(255,245,150,${1 - b.age * 4})`; c.lineWidth = 7; c.beginPath(); c.moveTo(b.x + 30, b.y - 330); for (let i = 1; i < 6; i++) c.lineTo(b.x + (i % 2 ? -14 : 16), b.y - 330 + i * 60); c.lineTo(b.x, b.y); c.stroke(); art.glow(g, b.x, b.y, 58, '#ffe85a') }
      // Squirrel
      if (!(me.safe > 0 && me.safe < 1.1 && Math.floor(me.safe * 12) % 2)) {
        const hop = me.moving ? Math.abs(Math.sin(time * 12)) * 5 : 0; art.shadow(g, me.x, me.y + 17, 18, 6); c.save(); c.translate(me.x, me.y - hop); c.scale(me.face, 1)
        g.fillStyle = '#b8562a'; g.beginPath(); g.ellipse(-17, -9, 10, 20, -0.35, 0, 7); g.fill(); g.fillStyle = '#e07a3a'; g.beginPath(); g.ellipse(-19, -15, 6, 11, -0.35, 0, 7); g.fill()
        g.fillStyle = '#d8703a'; g.beginPath(); g.ellipse(0, 4, 13, 14, 0, 0, 7); g.fill(); c.fillStyle = '#ffe8c8'; c.beginPath(); c.ellipse(4, 7, 7, 9, 0, 0, 7); c.fill()
        c.fillStyle = '#d8703a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(4 + s * 9, -16); c.lineTo(4 + s * 8, -30); c.lineTo(4 + s, -21); c.fill() } g.fillStyle = '#d8703a'; g.beginPath(); g.arc(4, -13, 12, 0, 7); g.fill(); art.eyes(g, 7, -15, 4.5, 4.5, 1); c.fillStyle = '#4a2320'; c.beginPath(); c.arc(14, -10, 2.4, 0, 7); c.fill(); c.restore()
      }
      c.restore()
      c.fillStyle = `rgba(20,20,70,${0.05 + time / LONG * 0.18})`; c.fillRect(api.V.x0, api.V.y0, api.V.w, api.V.h)
      if (!api.calm) { c.strokeStyle = 'rgba(210,230,255,.28)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 12 + time / 5; i++) { const y = art.mod(art.noise(i) * 700 + time * 620, 700) - 50, x = art.mod(art.noise(i + 80) * 700 - time * 150 - x0, 700) - 50; c.moveTo(x, y); c.lineTo(x - 5, y + 20) } c.stroke() }
      hud(g)
    },
    down(x, y) { if (choice) { const i = Math.floor((y - 150) / 132); if (x > 60 && x < 540 && i >= 0 && (y - 150) % 132 < 116) take(i); return } stick = { ox: x, oy: y, x, y } },
    move(x, y) { if (!stick) return; stick.x = x; stick.y = y; const d = Math.hypot(x - stick.ox, y - stick.oy); if (d > 60) { stick.ox = x - (x - stick.ox) / d * 60; stick.oy = y - (y - stick.oy) / d * 60 } },
    up(cancelled) { stick = null; if (cancelled) held.clear() },
    key(k, isDown) { if (isDown && choice && '123'.includes(k)) return take(Number(k) - 1); if (isDown) held.add(k); else held.delete(k) },
  }
}
