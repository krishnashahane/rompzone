const RULES = [
  { key: 'round', yes: 'Circles', no: 'Squares' },
  { key: 'solid', yes: 'Filled', no: 'Outlined' },
  { key: 'big', yes: 'Big', no: 'Small' },
]
const coin = () => Math.random() < 0.5

export default function ruleFlip({ W, H, rnd, score, end, beep, say }) {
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
    lives--
    beep(140, 0.25, 'sawtooth')
    if (lives <= 0) end(why)
    else deal()
  }
  function choose(left) {
    if (card[rule.key] === (left === leftIsYes)) { points++; score(points); beep(500 + (points % 10) * 40, 0.1); deal() } else miss('That one belonged on the other side.')
  }

  return {
    start() { rule = null; points = 0; lives = 3; note = 0; newRule(); deal() },
    update(dt) {
      note = Math.max(0, note - dt)
      card.slide = Math.min(1, card.slide + dt * 7)
      time -= dt
      if (time <= 0) miss('Time ran out on that card.')
    },
    draw(g) {
      g.fillStyle = '#1d4163'; g.fillRect(0, 0, W / 2 - 2, H)
      g.fillStyle = '#25496b'; g.fillRect(W / 2 + 2, 0, W / 2, H)
      g.textAlign = 'center'; g.fillStyle = '#fff'
      g.font = '600 20px system-ui'; g.fillText('← Left', W / 4, 95); g.fillText('Right →', W * 0.75, 95)
      g.font = '800 38px system-ui'; g.fillStyle = '#ffd166'
      g.fillText(leftIsYes ? rule.yes : rule.no, W / 4, 140); g.fillText(leftIsYes ? rule.no : rule.yes, W * 0.75, 140)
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
      g.fillText('Lives: ' + Math.max(0, lives), W / 2, 525)
      if (note > 0) { g.fillStyle = '#ff7a6b'; g.beginPath(); g.roundRect(W / 2 - 80, 18, 160, 42, 21); g.fill(); g.fillStyle = '#17324d'; g.font = '800 20px system-ui'; g.fillText('New rule!', W / 2, 46) }
    },
    down(x) { choose(x < W / 2) },
    key(k, isDown) { if (isDown && k === 'arrowleft') choose(true); if (isDown && k === 'arrowright') choose(false) },
  }
}
