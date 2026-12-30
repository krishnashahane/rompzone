// One bar is four beats. A number is a tap, [start, length] is a hold.
export const BARS = [
  [[0, 2], [0, 2], [0, 1, 2], [[0, 1.5], 2]],
  [[0, 1, 2], [0, 2, 3], [[0, 1.5], 2, 3], [0, 1, 2, 3]],
  [[0, 1, 2, 3], [0, 1.5, 3], [[0, 1.5], [2, 1.5]], [0, 1, 2, 2.5], [0, 0.5, 2, 3]],
  [[0, 0.5, 1, 2, 3], [0, 1.5, 2, 3], [0, 1, 1.5, 2.5, 3], [[0, 1], 1.5, 2, 3], [0, 0.5, 1.5, 2, 3]],
  [[0, 0.5, 1, 1.5, 2, 3], [0, 0.5, 1.5, 2, 2.5, 3], [[0, 1], 1.5, 2, 2.5, 3.5], [0, 1, 1.5, 2, 2.5, 3, 3.5]],
]
const SET = [{ bpm: 92, near: 0.2, exact: 0.09, hearts: 5 }, { bpm: 108, near: 0.16, exact: 0.065, hearts: 4 }, { bpm: 126, near: 0.13, exact: 0.05, hearts: 3 }]
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16], CHORDS = [0, -3, -7, -5]
const hz = (n) => 220 * 2 ** (n / 12)
export const stageOf = (bar) => Math.min(BARS.length - 1, Math.floor((bar - 1) / 4))
export function makeBar(bar, random = Math.random) {
  const set = BARS[stageOf(bar)]
  return set[Math.floor(random() * set.length)].map((q) => ({ at: bar * 4 + (Array.isArray(q) ? q[0] : q), long: Array.isArray(q) ? q[1] : 0, hit: 0 }))
}

export default function drumbeetle(api) {
  const { V, art, fx, W, score, end, beep, say } = api
  const BX = 165, GY = 430, GAP = 150
  let beat, bpm, bars, events, hearts, points, combo, top, hop, glide, lock, played, note, noteTime, melody, hurt, exact, count
  const rules = () => SET[api.level]
  const secs = (b) => b * 60 / bpm
  function tell(text) { note = text; noteTime = 0.55 }
  function miss(why) { hearts--; combo = 0; hurt = 0.5; glide = null; fx.shake(12); api.drum('snare'); tell(why); if (hearts <= 0) end(`You kept the beat for ${Math.max(1, Math.floor(beat / 4))} bars. Longest chain: ${top}.`) }
  // The band. Notes are placed a moment ahead, so they land exactly on the beat.
  function band() {
    while (played < beat + 0.12) {
      const b = played, wait = Math.max(0, secs(b - beat)), step = Math.round(b * 2), bar = Math.floor(b / 4), root = CHORDS[bar % 4], late = stageOf(bar)
      if (step % 2 === 0) api.drum('kick', wait, step % 4 ? 0.6 : 1)
      if (step % 4 === 2) api.drum('snare', wait, 0.7)
      api.drum('hat', wait, step % 2 ? 0.5 : 0.3)
      if (step % 8 !== 3 && (step % 2 === 0 || late > 1)) api.note(hz(root - 12 + (step % 8 === 6 ? 7 : 0)), wait, 0.2, 'triangle', 0.16)
      if (step % 8 === 0) for (const n of [0, 4, 7]) api.note(hz(root + n + (n === 4 && root === -3 ? -1 : 0)), wait, 0.7, 'sine', 0.035)
      played += 0.5
    }
  }

  return {
    music: true, // this game plays its own tune
    state: () => ({ beat, events, bpm, hearts, combo, points, glide, near: rules().near }),
    start() { beat = -0.5; bpm = rules().bpm; bars = 1; events = []; hearts = rules().hearts; points = 0; combo = 0; top = 0; hop = 0; glide = null; lock = 0; played = 0; note = ''; noteTime = 0; melody = 2; hurt = 0; exact = 0; count = 0; while (bars < 4) events.push(...makeBar(bars++)) },
    update(dt) {
      beat += dt * bpm / 60; hop = Math.max(0, hop - dt * bpm / 60 / 0.85); lock -= dt; noteTime -= dt; hurt -= dt
      if (beat < 4 && Math.floor(beat) >= count) { count = Math.floor(beat) + 1; say(['One', 'Two', 'Three', 'Go'][count - 1] ?? '') }
      if (bars * 4 < beat + 9) { events.push(...makeBar(bars)); bars++; if (bars % 4 === 1) { bpm += 3; tell('Faster!') } }
      band()
      if (glide && beat >= glide.at + glide.long - 0.12) { points += 2; combo++; top = Math.max(top, combo); score(points); glide.done = true; glide = null; hop = 0.45; api.note(hz(SCALE[melody] + 12), 0, 0.2, 'square', 0.05) }
      for (const e of events) if (!e.hit && secs(beat - e.at) > rules().near) { e.hit = -1; miss('Missed the drum'); if (hearts <= 0) return }
      events = events.filter((e) => e.at + e.long > beat - 2)
    },
    draw(g) {
      const c = g.raw, look = Math.floor(Math.max(0, bars - 4) / 8) % 4, [a, b, d, hill, soil] = [['#ffb86a', '#ff8fa0', '#ffd9a0', '#d8607a', '#8a3f5a'], ['#4fc3f0', '#a8e8ff', '#e8fbff', '#4fae7a', '#2f7a5a'], ['#241a5e', '#5a3a9a', '#a85aa8', '#3a2a7a', '#241a52'], ['#1a4a6a', '#2f8f9a', '#8fe0c0', '#1f6a6a', '#123f4a']][look]
      const pulse = calmPulse(), run = beat * GAP
      art.sky(g, a, b, d); art.sun(g, 450, 130, 46 + pulse * 5, look > 1 ? '#e8ecff' : '#fff0a8')
      if (look === 2) art.stars(g, 0, 50)
      art.ridge(g, art.mix(hill, d, 0.5), 330, 60, run * 0.12); art.ridge(g, hill, 385, 46, run * 0.3)
      for (let i = 0; i < 6; i++) { const x = art.mod(i * 130 - run * 0.55, 780) - 90; art.pine(g, x, 436, 1.5 + art.noise(i) * 0.7, art.mix(hill, '#1a5a4a', 0.35)) }
      g.fillStyle = soil; g.fillRect(V.x0, GY + 26, V.w, V.y1 - GY - 26); c.fillStyle = art.mix(soil, '#ffffff', 0.35); c.fillRect(V.x0, GY + 26, V.w, 7)
      for (let i = 0; i < 12; i++) { const x = art.mod(i * 75 - run, 900) - 60; c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.ellipse(x, GY + 66 + art.noise(i) * 70, 18, 7, 0, 0, 7); c.fill() }
      const X = (at) => BX + (at - beat) * GAP
      for (const e of events) {
        const x = X(e.at); if (x > 700 || x + e.long * GAP < -80) continue
        if (e.long) { const w = (e.long - 0.25) * GAP; c.fillStyle = look > 1 ? '#5fe0ff' : '#2f9fe8'; c.beginPath(); c.roundRect(x + 34, GY + 22, w - 20, 46, 18); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i * 26 < w - 50; i++) { c.beginPath(); c.ellipse(x + 54 + i * 26 + Math.sin(art.T() * 3 + i) * 3, GY + 34, 9, 3, 0, 0, 7); c.fill() } } else { g.fillStyle = '#5a3a8a'; for (const s of [0, 1, 2]) { g.beginPath(); g.moveTo(x + 32 + s * 13, GY + 28); g.lineTo(x + 38 + s * 13, GY - 2 - (s === 1 ? 10 : 0)); g.lineTo(x + 45 + s * 13, GY + 28); g.closePath(); g.fill() } }
        // The mushroom drum: tap exactly here.
        const near = Math.max(0, 1 - Math.abs(e.at - beat)), k = e.hit > 0 ? 0.7 : 1 + pulse * 0.08
        if (!e.hit && near > 0) { c.strokeStyle = `rgba(255,255,255,${near})`; c.lineWidth = 5; c.beginPath(); c.arc(x, GY + 6, 26 + Math.abs(e.at - beat) * 60, 0, 7); c.stroke() }
        g.fillStyle = '#fff0d8'; g.beginPath(); g.roundRect(x - 9, GY + 6, 18, 23, 6); g.fill(); g.fillStyle = e.hit < 0 ? '#8a8aa8' : e.long ? '#38b8ff' : '#ff5a6e'; g.beginPath(); g.ellipse(x, GY + 6 + (1 - k) * 14, 27, 16 * k, 0, Math.PI, 0); g.closePath(); g.fill(); c.fillStyle = '#ffffff'; for (const [q, r] of [[-13, 3.5], [1, 5], [14, 3]]) { c.beginPath(); c.arc(x + q, GY + 1 + (1 - k) * 14 - (q === 1 ? 5 : 0), r, 0, 7); c.fill() }
      }
      // Beetle
      const up = glide ? 74 + Math.sin(art.T() * 9) * 5 : Math.sin(hop * Math.PI) * 96, y = GY + 4 - up - (up ? 0 : Math.abs(Math.sin(beat * Math.PI)) * 5), leg = beat * Math.PI * 4
      art.shadow(g, BX, GY + 25, 30 - up * 0.12, 7); c.save(); c.translate(BX, y); c.rotate(glide ? -0.12 : hop ? (hop - 0.5) * -0.5 : 0); if (hurt > 0 && Math.floor(hurt * 16) % 2) c.globalAlpha = 0.4
      c.strokeStyle = '#2b1f55'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 12, 12); c.lineTo(i * 14 + (up ? -7 : Math.sin(leg + i * 2) * 8), 24); c.stroke() }
      if (glide || hop > 0.2) for (const s of [0, 1]) { c.fillStyle = 'rgba(220,245,255,.75)'; c.beginPath(); c.ellipse(-14 - s * 8, -26, 11, 28, -0.7 - s * 0.35 + Math.sin(art.T() * 50) * 0.3, 0, 7); c.fill() }
      g.fillStyle = '#ffc93c'; g.beginPath(); g.ellipse(-3, -2, 29, 23, 0, 0, 7); g.fill(); c.strokeStyle = '#8a4a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-31, -3); c.lineTo(14, -6); c.stroke(); c.fillStyle = '#e8702e'; for (const [q, r] of [[-15, -12], [1, -14], [-13, 8], [4, 8]]) { c.beginPath(); c.arc(q, r, 5, 0, 7); c.fill() }
      g.fillStyle = '#3a2a6e'; g.beginPath(); g.arc(25, -6, 15, 0, 7); g.fill(); art.eyes(g, 30, -9, 5, 5.5, 2); c.strokeStyle = '#3a2a6e'; c.lineWidth = 4; for (const s of [0, 1]) { c.beginPath(); c.moveTo(27 + s * 6, -19); c.quadraticCurveTo(30 + s * 9, -34, 40 + s * 9, -36 + s * 6 - pulse * 4); c.stroke() }
      c.restore()
      const s = rules(); for (let i = 0; i < s.hearts; i++) { const q = 26 + i * 30; c.fillStyle = i < hearts ? '#ff4f6d' : 'rgba(20,12,60,.45)'; c.strokeStyle = 'rgba(27,16,70,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(q, 40); c.bezierCurveTo(q - 20, 26, q - 10, 14, q, 23); c.bezierCurveTo(q + 10, 14, q + 20, 26, q, 40); c.stroke(); c.fill() }
      if (combo > 4) art.text(g, `${combo} in a row${combo >= 10 ? '  x' + times() : ''}`, W - 18, 42, 26, 'right', '#ffe27a')
      if (beat < 4) { art.text(g, beat < 0 ? '' : ['1', '2', '3', 'Go!'][Math.floor(beat)], 300, 230, 90); art.text(g, 'Tap when you reach a drum. Hold on blue ones.', 300, 530, 25) }
      else if (noteTime > 0) art.text(g, note, 300, 200, 38, 'center', note === 'Perfect' ? '#8ff0c0' : '#ffe27a')
      art.text(g, `${Math.round(bpm)} beats a minute`, 300, 585, 16, 'center', 'rgba(255,255,255,.75)')
    },
    down() {
      if (lock > 0 || beat < 3) return
      const e = events.find((q) => !q.hit && Math.abs(secs(q.at - beat)) <= rules().near)
      if (!e) { if (!glide) { hop = Math.max(hop, 0.5); combo = 0; lock = 0.16; beep(180, 0.05, 'triangle') } return }
      const off = Math.abs(secs(e.at - beat)), sharp = off <= rules().exact
      e.hit = 1; combo++; top = Math.max(top, combo); if (sharp) exact++
      points += (sharp ? 3 : 1) * times(); score(points); tell(sharp ? 'Perfect' : e.at > beat ? 'Early' : 'Late')
      melody = Math.max(0, Math.min(SCALE.length - 1, melody + [-2, -1, 1, 2][Math.floor(Math.random() * 4)])); const root = CHORDS[Math.floor(Math.max(0, beat) / 4) % 4]
      api.note(hz(SCALE[melody] + 12 + (root === -7 ? 5 : 0)), 0, 0.24, 'square', sharp ? 0.07 : 0.04); api.drum('tom')
      fx.burst(BX, GY, sharp ? '#ffe27a' : '#ffffff', sharp ? 12 : 6)
      if (e.long) { glide = e; hop = 0 } else { glide = null; hop = 1 }
    },
    up(cancelled) { if (!glide) return; const left = glide.at + glide.long - beat; if (cancelled || secs(left) < rules().near + 0.04) { if (!cancelled) { points += 1; score(points) } glide = null; hop = 0.5 } else { glide = null; miss('Hold on to the end') } },
    key(k, isDown) { if (k !== ' ' && k !== 'arrowup') return; if (isDown) this.down(); else this.up() },
  }
  function times() { return Math.min(4, 1 + Math.floor(combo / 10)) }
  function calmPulse() { return api.calm ? 0 : Math.max(0, 1 - art.mod(beat, 1) * 3) }
}
