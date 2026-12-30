const RULES = [
  { key: 'round', yes: 'Circles', no: 'Squares' },
  { key: 'solid', yes: 'Filled', no: 'Outlined' },
  { key: 'big', yes: 'Big', no: 'Small' },
]
const coin = () => Math.random() < 0.5

export default function ruleFlip({ V, art, fx, W, H, rnd, score, end, beep, say }) {
  let rule, leftIsYes, until, card, time, limit, lives, points, note

  function newRule() {
    const others = RULES.filter((r) => r !== rule)
    rule = others[Math.floor(rnd(0, others.length))]
    leftIsYes = coin()
    until = Math.floor(rnd(4, 8))
    note = 1.2
    say(`New rule. Left: ${leftIsYes ? rule.yes : rule.no}. Right: ${leftIsYes ? rule.no : rule.yes}.`)
  }
  function deal() {
    card = { round: coin(), solid: coin(), big: coin(), color: ['#ffd166', '#7be0b5', '#b79cff'][Math.floor(rnd(0, 3))], slide: 0 }
    if (--until < 0) newRule()
    limit = Math.max(0.95, 3 - points * 0.035) + (note > 0 ? 1 : 0)
    time = limit
  }
  function miss(why) {
    lives--; fx.shake(12); fx.burst(300, 350, '#ff7a6b', 10)
    beep(140, 0.25, 'sawtooth')
    if (lives <= 0) end(why)
    else deal()
  }
  function choose(left) {
    if (card[rule.key] === (left === leftIsYes)) { points++; score(points); beep(500 + (points % 10) * 40, 0.1); deal() } else miss('That one belonged on the other side.')
  }

  return {
    at: () => [300, 350],
    start() { rule = null; points = 0; lives = 3; note = 0; newRule(); deal() },
    update(dt) {
      note = Math.max(0, note - dt)
      card.slide = Math.min(1, card.slide + dt * 7)
      time -= dt
      if (time <= 0) miss('Time ran out on that card.')
    },
    draw(g) {
      const c = g.raw
      art.sky(g, '#ff8a5a', '#e8456a', '#a82f8a'); c.fillStyle = art.down(c, 0, H, '#3fd0d8', '#2f8ae0', '#4a4ac8'); c.fillRect(W / 2, V.y0, V.x1 - W / 2, V.h)
      c.save(); c.translate(W / 2, 350); c.rotate(art.T() * 0.08); for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,0)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 700, i * 0.349, (i + 1) * 0.349); c.fill() } c.restore(); art.glow(g, W / 2, 350, 260, '#fff6c0', 0.5)
      g.textAlign = 'center'; g.fillStyle = '#fff'
      g.font = '600 20px system-ui'; art.text(g, '← Left', W / 4, 96, 23); art.text(g, 'Right →', W * 0.75, 96, 23)
      g.font = '800 38px system-ui'; g.fillStyle = '#ffd166'
      art.text(g, leftIsYes ? rule.yes : rule.no, W / 4, 146, 48, 'center', '#ffe95a'); art.text(g, leftIsYes ? rule.no : rule.yes, W * 0.75, 146, 48, 'center', '#ffe95a')
      const y = 350 - (1 - card.slide) * 60
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(W / 2 - 115, y - 130, 230, 260, 26); g.fill()
      const r = card.big ? 80 : 36
      g.fillStyle = card.color; g.strokeStyle = '#17324d'; g.lineWidth = 9
      g.beginPath()
      if (card.round) g.arc(W / 2, y, r, 0, 7); else g.roundRect(W / 2 - r, y - r, r * 2, r * 2, 8)
      if (card.solid) g.fill(); g.stroke()
      g.fillStyle = '#ffffff33'; g.fillRect(40, 545, W - 80, 16)
      g.fillStyle = time / limit > 0.3 ? '#7be0b5' : '#ff7a6b'; g.fillRect(40, 545, (W - 80) * Math.max(0, time / limit), 16)
      g.fillStyle = '#fff'; g.font = '600 18px system-ui'
      art.hearts(g, lives, W / 2 - 30, 520)
      if (note > 0) { g.fillStyle = '#ff7a6b'; g.beginPath(); g.roundRect(W / 2 - 80, 18, 160, 42, 21); g.fill(); g.fillStyle = '#17324d'; g.font = '800 20px system-ui'; g.fillText('New rule!', W / 2, 46) }
    },
    down(x) { choose(x < W / 2) },
    key(k, isDown) { if (isDown && k === 'arrowleft') choose(true); if (isDown && k === 'arrowright') choose(false) },
  }
}
