export const ITEMS = [
  { name: 'Better jar', what: '+1 each tap', cost: 25, grow: 1.6, rate: 0 },
  { name: 'Worker bee', what: '+0.3 a second', cost: 15, grow: 1.15, rate: 0.3 },
  { name: 'Flower bed', what: '+2 a second', cost: 130, grow: 1.15, rate: 2 },
  { name: 'New hive', what: '+11 a second', cost: 1100, grow: 1.15, rate: 11 },
  { name: 'Orchard', what: '+60 a second', cost: 12000, grow: 1.15, rate: 60 },
  { name: 'Wild meadow', what: '+350 a second', cost: 130000, grow: 1.15, rate: 350 },
]
export const price = (item, owned) => Math.ceil(item.cost * item.grow ** owned)

// Only accept a saved game that makes sense.
export function clean(data) {
  const good = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0
  const ok = data && good(data.honey) && good(data.total) && Array.isArray(data.owned) && data.owned.length === ITEMS.length && data.owned.every((n) => Number.isInteger(n) && n >= 0 && n < 2000)
  return ok ? { honey: data.honey, total: data.total, owned: [...data.owned] } : { honey: 0, total: 0, owned: ITEMS.map(() => 0) }
}
export function short(n) {
  if (n < 1000) return String(Math.floor(n))
  const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi']
  const i = Math.min(units.length, Math.floor(Math.log10(n) / 3))
  return (Math.floor(n / 1000 ** i * 100) / 100).toString() + units[i - 1]
}

export default function honeyWorks({ art, fx, W, H, score, beep, save, load, calm, say }) {
  const TOP = 226, ROW = 61
  let s, squash, drops, row, keys, since, time
  const rate = () => ITEMS.reduce((sum, item, i) => sum + item.rate * s.owned[i], 0)
  const gain = (n) => { s.honey += n; s.total += n }

  function tap(x = 300, y = 120) {
    const n = 1 + s.owned[0]
    gain(n); squash = 1; fx.puff(x, y, '#ffd166', 4); beep(330 + Math.random() * 60, 0.06)
    if (!calm && drops.length < 7) drops.push({ x: 300 + (Math.random() < 0.5 ? -1 : 1) * (105 + Math.random() * 45), y: 130 - Math.random() * 40, n, t: 0.7 })
  }
  function buy(i) {
    const cost = price(ITEMS[i], s.owned[i])
    if (s.honey < cost) return beep(150, 0.06)
    s.honey -= cost; s.owned[i]++; fx.burst(300, TOP + i * ROW + 26); beep(660, 0.15); save(s)
    say(`${ITEMS[i].name}, you have ${s.owned[i]}.`)
  }

  return {
    start() { s = clean(load()); squash = 0; drops = []; row = -1; keys = false; since = 0; time = 0; score(s.total) },
    update(dt) {
      time += dt
      gain(rate() * dt)
      squash = Math.max(0, squash - dt * 6)
      for (const d of drops) d.t -= dt
      drops = drops.filter((d) => d.t > 0)
      score(s.total)
      since += dt
      if (since > 4) { since = 0; save(s) }
    },
    draw(g) {
      art.sky(g, '#4ab8f5', '#c8f0d8', '#7fd060', '#3a9a5a'); art.sun(g, 80, 150, 24, '#fff0a0'); art.cloud(g, art.mod(180 + time * 6, 760) - 80, 40, 0.7); art.cloud(g, art.mod(520 + time * 4, 760) - 80, 110, 0.55); art.ridge(g, '#6fc85a', 190, 26, 40, '#4fae5c'); for (let i = 0; i < 12; i++) if (Math.abs(i * 54 - 290) > 110) art.flower(g, 12 + i * 54, 216 - (i % 2) * 9, 1.1, ['#ff8fc0', '#ffffff', '#b89aff'][i % 3])
      art.shadow(g, 300, 196, 112, 11)
      art.text(g, short(s.honey), 22, 58, 42, 'left', '#ffe04a'); art.text(g, 'honey', 24, 84, 19, 'left')
      art.text(g, rate() < 10 ? rate().toFixed(1) : short(rate()), W - 22, 54, 32, 'right'); art.text(g, 'a second', W - 24, 82, 18, 'right')
      g.save(); g.translate(W / 2, 190); g.scale(1 + squash * 0.06, 1 - squash * 0.08)
      ;[[92, 0], [112, 38], [96, 76], [62, 112]].forEach(([w, up], i) => { g.fillStyle = i % 2 ? '#ffc247' : '#ffd166'; g.beginPath(); g.roundRect(-w, -up - 38, w * 2, 42, 20); g.fill() })
      g.fillStyle = '#17324d'; g.beginPath(); g.arc(0, -22, 20, Math.PI, 0); g.lineTo(20, 0); g.lineTo(-20, 0); g.closePath(); g.fill(); art.eyes(g, 0, -72, 24, 12, 0, 0.3); art.smile(g, 0, -50, 20); g.restore()
      for (let i = 0; i < Math.min(12, s.owned[1]); i++) { const t = calm ? i : time * (0.7 + i * 0.05) + i; const x = 300 + Math.cos(t) * (150 + i * 5), y = 115 + Math.sin(t * 1.7) * 62; g.fillStyle = '#ffd166'; g.beginPath(); g.ellipse(x, y, 9, 6, 0, 0, 7); g.fill(); g.fillStyle = '#17324d'; g.fillRect(x - 2, y - 6, 4, 12); g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(x, y - 8, 5, 6, 0, 0, 7); g.fill() }
      g.textAlign = 'center'; g.font = '800 24px system-ui'
      for (const d of drops) { g.raw.globalAlpha = Math.min(1, d.t * 2.5); art.text(g, '+' + short(d.n), d.x, d.y - (0.8 - d.t) * 70, 26, 'center', '#ffe04a'); g.raw.globalAlpha = 1 }
      ITEMS.forEach((item, i) => {
        const y = TOP + i * ROW, cost = price(item, s.owned[i]), can = s.honey >= cost
        g.fillStyle = can ? '#fff' : '#2f8a5c'; g.beginPath(); g.roundRect(18, y, W - 36, ROW - 7, 12); g.fill()
        g.fillStyle = can ? '#17324d' : '#d7e8e0'
        g.textAlign = 'left'; g.font = '800 19px system-ui'; g.fillText(item.name, 34, y + 24)
        g.font = '500 15px system-ui'; g.fillText(item.what, 34, y + 44)
        g.textAlign = 'right'; g.font = '800 19px system-ui'; g.fillText(short(cost), W - 34, y + 24)
        g.font = '500 15px system-ui'; g.fillText('you have ' + s.owned[i], W - 34, y + 44)
      })
      if (keys) { g.strokeStyle = '#ff7a6b'; g.lineWidth = 5; if (row < 0) g.strokeRect(180, 30, 240, 170); else g.strokeRect(18, TOP + row * ROW, W - 36, ROW - 7) }
    },
    down(x, y) { keys = false; if (y < TOP - 6) { if (Math.abs(x - 300) < 135) tap(x, y) } else { const i = Math.floor((y - TOP) / ROW); if (i >= 0 && i < ITEMS.length) buy(i) } },
    up(cancelled) { if (cancelled) save(s) },
    key(k, isDown) {
      if (!isDown) return
      keys = true
      if (k === 'arrowup') row = Math.max(-1, row - 1)
      if (k === 'arrowdown') row = Math.min(ITEMS.length - 1, row + 1)
      if (k === ' ') row < 0 ? tap() : buy(row)
    },
  }
}
