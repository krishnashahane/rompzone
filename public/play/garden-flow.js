const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]
export const spin = (pipe) => ((pipe << 1) | (pipe >> 3)) & 15

export function flow(level) {
  const { n, pipes, tap } = level
  const wet = new Set([tap]), queue = [tap]
  for (const c of queue) DIR.forEach(([dx, dy], d) => {
    const x = c % n + dx, y = Math.floor(c / n) + dy, to = y * n + x
    if (x < 0 || y < 0 || x >= n || y >= n || wet.has(to)) return
    if (pipes[c] & (1 << d) && pipes[to] & (1 << ((d + 2) % 4))) { wet.add(to); queue.push(to) }
  })
  return wet
}

export function makeLevel(n, random = Math.random) {
  const pipes = Array(n * n).fill(0)
  const tap = Math.floor(n / 2) * n + Math.floor(n / 2)
  const open = [tap], seen = new Set(open)
  while (open.length) {
    const i = random() < 0.6 ? open.length - 1 : Math.floor(random() * open.length)
    const c = open[i]
    const ways = DIR.map(([dx, dy], d) => ({ x: c % n + dx, y: Math.floor(c / n) + dy, d })).filter(({ x, y }) => x >= 0 && y >= 0 && x < n && y < n && !seen.has(y * n + x))
    if (!ways.length || pipes[c].toString(2).replaceAll('0', '').length > 2) { open.splice(i, 1); if (!open.length && seen.size < n * n) return makeLevel(n, random); continue }
    const { x, y, d } = ways[Math.floor(random() * ways.length)], to = y * n + x
    pipes[c] |= 1 << d; pipes[to] |= 1 << ((d + 2) % 4)
    seen.add(to); open.push(to)
  }
  const level = { n, tap, pipes, answer: [...pipes] }
  do level.pipes = level.answer.map((p) => { for (let k = Math.floor(random() * 4); k > 0; k--) p = spin(p); return p }); while (flow(level).size === n * n)
  return level
}

export default function gardenFlow({ art, calm, W, score, end, beep, say }) {
  let level, wet, solved, time, won, cursor, keys, size, ox, oy

  function next() { level = makeLevel(Math.min(7, 4 + Math.floor(solved / 2))); wet = flow(level); won = 0; size = 480 / level.n; ox = 60; oy = 84; cursor = [0, 0]; say(`Garden ${solved + 1}`) }
  function turn(c) {
    if (won) return
    level.pipes[c] = spin(level.pipes[c]); wet = flow(level); beep(300 + wet.size * 8, 0.07)
    if (wet.size === level.n ** 2) { solved++; score(solved); time = Math.min(120, time + level.n ** 2 * 1.3); won = 1; beep(820, 0.35) }
  }

  return {
    at: () => [300, 324],
    start() { solved = 0; time = 80; keys = false; next() },
    update(dt) { if (won) { won -= dt; if (won <= 0) next(); return } time -= dt; if (time <= 0) { time = 0; end('The garden dried out. Start from the edges, where pipes have fewer ways to go.') } },
    draw(g) {
      const c = g.raw, n = level.n, B = n * size
      art.sky(g, '#b8ec62', '#6cc858', '#3aa05c')
      for (let i = 0; i < 26; i++) art.flower(g, i % 2 ? 14 + art.noise(i) * 22 : 566 + art.noise(i) * 22, 110 + i * 19, 1.1, ['#ff8fc0', '#ffffff', '#ffb03d', '#b89aff'][i % 4])
      art.frame(g, ox, oy, B, B, '#c47a42', '#7a4a34')
      art.bar(g, 46, 24, 508, 28, time / 120, time > 15 ? '#2fb8f0' : '#ff5a5a', 'Time')
      for (let k = 0; k < n * n; k++) {
        const x = ox + (k % n) * size, y = oy + Math.floor(k / n) * size, m = size / 2, on = wet.has(k), p = level.pipes[k], end = [1, 2, 4, 8].includes(p)
        c.fillStyle = art.down(c, y, y + size, ...(on ? ['#9be86a', '#4fb858'] : ['#b88058', '#94603f'])); c.beginPath(); c.roundRect(x + 2, y + 2, size - 4, size - 4, 10); c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.stroke()
        for (let i = 0; i < 4; i++) { c.fillStyle = on ? 'rgba(230,255,150,.5)' : 'rgba(80,40,30,.3)'; c.beginPath(); c.arc(x + 8 + art.noise(k * 4 + i) * (size - 16), y + 8 + art.noise(k * 7 + i) * (size - 16), 2.6, 0, 7); c.fill() }
        c.save(); c.translate(x + m, y + m); c.lineCap = 'butt'
        const pipe = (hex, w) => { c.strokeStyle = hex; c.lineWidth = w; c.beginPath(); DIR.forEach(([dx, dy], d) => { if (p & (1 << d)) { c.moveTo(-dx * w / 2, -dy * w / 2); c.lineTo(dx * (m - 1), dy * (m - 1)) } }); c.stroke() }
        pipe('#4a2a6e', size * 0.34); pipe(on ? '#e8f4ff' : '#d8c8e0', size * 0.27); pipe(on ? '#1f9cf0' : '#8a7a9c', size * 0.17); pipe(on ? '#7fdcff' : '#a698b8', size * 0.07)
        if (on && !calm) { c.fillStyle = '#ffffff'; DIR.forEach(([dx, dy], d) => { if (p & (1 << d)) { const t = art.mod(art.T() * 0.9 + k * 0.3, 1) * m; c.beginPath(); c.arc(dx * t, dy * t, size * 0.028, 0, 7); c.fill() } }) }
        if (k === level.tap) { g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(0, 0, size * 0.27, 0, 7); g.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -size * 0.17); c.bezierCurveTo(size * 0.2, size * 0.05, size * 0.1, size * 0.17, 0, size * 0.17); c.bezierCurveTo(-size * 0.1, size * 0.17, -size * 0.2, size * 0.05, 0, -size * 0.17); c.fill() } else if (end) {
          const r = on ? 0.17 : 0.1; if (on) { c.rotate(Math.sin(art.T() * 2 + k) * 0.12); art.glow(g, 0, 0, size * 0.55, '#fff0a0', 0.6) }
          g.fillStyle = on ? ['#ff6fa8', '#ff9a3d', '#b07aff'][k % 3] : '#6fae5a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * 1.047) * size * r * 1.25, Math.sin(i * 1.047) * size * r * 1.25, size * r * 0.85, 0, 7); g.fill() } g.fillStyle = on ? '#ffe04a' : '#4f8a48'; g.beginPath(); g.arc(0, 0, size * (on ? 0.17 : 0.1), 0, 7); g.fill(); if (on) { art.eyes(g, 0, -size * 0.03, size * 0.065, size * 0.042); art.smile(g, 0, size * 0.07, size * 0.08) }
        }
        c.restore()
      }
      if (keys) art.pick(g, ox + cursor[0] * size, oy + cursor[1] * size, size)
    },
    down(px, py) { keys = false; const x = Math.floor((px - ox) / size), y = Math.floor((py - oy) / size); if (x >= 0 && y >= 0 && x < level.n && y < level.n) turn(y * level.n + x) },
    key(k, isDown) {
      if (!isDown) return
      keys = true
      const m = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k], n = level.n
      if (m) cursor = [(cursor[0] + m[0] + n) % n, (cursor[1] + m[1] + n) % n]
      if (k === ' ') turn(cursor[1] * n + cursor[0])
    },
  }
}
