const FLOWERS = [
  { x: 180, y: 215, color: '#ffd166', petals: 5, tone: 330 },
  { x: 420, y: 215, color: '#ff7a6b', petals: 6, tone: 415 },
  { x: 180, y: 435, color: '#7be0b5', petals: 8, tone: 494 },
  { x: 420, y: 435, color: '#b79cff', petals: 4, tone: 622 },
]

export default function echoGarden({ W, rnd, score, end, beep, say }) {
  let song, answer, step, phase, wait, lit, glow, round

  function sing() {
    song.push(Math.floor(rnd(0, 4)))
    round = song.length
    const backwards = round % 3 === 0
    answer = backwards ? [...song].reverse() : [...song]
    step = 0; phase = 'listen'; wait = 0.9
    say(`Round ${round}. ${backwards ? 'Repeat it backwards.' : 'Repeat it in order.'}`)
  }
  function light(i, length) { lit = i; glow = length; beep(FLOWERS[i].tone, length + 0.1) }
  function pick(i) {
    if (phase !== 'repeat') return
    light(i, 0.25)
    if (i !== answer[step]) return end(`The next flower was number ${answer[step] + 1}.`)
    if (++step === answer.length) { score(round); phase = 'rest'; wait = 0.7 }
  }

  return {
    start() { song = []; lit = -1; glow = 0; sing() },
    update(dt) {
      glow -= dt
      if (glow <= 0) lit = -1
      if (phase === 'repeat') return
      wait -= dt
      if (wait > 0) return
      if (phase === 'rest') return sing()
      if (step === song.length) { phase = 'repeat'; step = 0; return }
      const pace = Math.max(0.25, 0.5 - round * 0.015)
      light(song[step], pace)
      say(`Flower ${song[step] + 1}`)
      step++
      wait = pace + 0.18
    },
    draw(g) {
      const backwards = round % 3 === 0
      g.fillStyle = backwards ? '#2b2450' : '#174238'; g.fillRect(0, 0, W, W)
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 28px system-ui'
      g.fillText(phase === 'repeat' ? (backwards ? 'Now play it backwards' : 'Your turn') : phase === 'rest' ? 'Lovely!' : 'Listen', W / 2, 58)
      g.font = '600 18px system-ui'
      g.fillText(backwards ? 'Moon round: last note first' : 'Sun round: same order', W / 2, 90)
      FLOWERS.forEach((f, i) => {
        const on = lit === i
        const size = on ? 1.15 : 1
        g.globalAlpha = on ? 1 : 0.72
        g.fillStyle = f.color
        for (let p = 0; p < f.petals; p++) {
          const a = p / f.petals * Math.PI * 2
          g.beginPath(); g.ellipse(f.x + Math.cos(a) * 44 * size, f.y + Math.sin(a) * 44 * size, 36 * size, 22 * size, a, 0, 7); g.fill()
        }
        g.globalAlpha = 1
        g.fillStyle = on ? '#fff' : '#17324d'; g.beginPath(); g.arc(f.x, f.y, 26, 0, 7); g.fill()
        g.fillStyle = on ? '#17324d' : '#fff'; g.font = '800 24px system-ui'; g.fillText(i + 1, f.x, f.y + 9)
      })
      g.fillStyle = '#fff'; g.font = '600 18px system-ui'; g.fillText('Round ' + round, W / 2, 572)
    },
    down(x, y) { const i = FLOWERS.findIndex((f) => Math.hypot(f.x - x, f.y - y) < 95); if (i >= 0) pick(i) },
    key(k, isDown) { if (isDown && '1234'.includes(k)) pick(Number(k) - 1) },
  }
}
