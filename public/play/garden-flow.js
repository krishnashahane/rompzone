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

export default function gardenFlow({ W, score, end, beep, say }) {
  let level, wet, solved, time, won, cursor, keys, size, ox, oy

  function next() { level = makeLevel(Math.min(7, 4 + Math.floor(solved / 2))); wet = flow(level); won = 0; size = 480 / level.n; ox = 60; oy = 84; cursor = [0, 0]; say(`Garden ${solved + 1}`) }
  function turn(c) {
    if (won) return
    level.pipes[c] = spin(level.pipes[c]); wet = flow(level); beep(300 + wet.size * 8, 0.07)
    if (wet.size === level.n ** 2) { solved++; score(solved); time = Math.min(120, time + level.n ** 2 * 1.3); won = 1; beep(820, 0.35) }
  }

  return {
    start() { solved = 0; time = 80; keys = false; next() },
    update(dt) { if (won) { won -= dt; if (won <= 0) next(); return } time -= dt; if (time <= 0) { time = 0; end('The garden dried out. Start from the edges, where pipes have fewer ways to go.') } },
    draw(g) {
      g.fillStyle = '#5d4632'; g.fillRect(0, 0, W, W)
      g.fillStyle = '#ffffff33'; g.fillRect(60, 34, 480, 16); g.fillStyle = time > 15 ? '#6fd3e8' : '#ff7a6b'; g.fillRect(60, 34, 480 * time / 120, 16)
      const n = level.n
      for (let c = 0; c < n * n; c++) {
        const x = ox + (c % n) * size, y = oy + Math.floor(c / n) * size, m = size / 2, on = wet.has(c), p = level.pipes[c]
        g.fillStyle = on ? '#3f8a5f' : '#7a5f45'; g.beginPath(); g.roundRect(x + 2, y + 2, size - 4, size - 4, 9); g.fill()
        g.save(); g.translate(x + m, y + m)
        for (const [color, w] of [['#17324d', size * 0.3], [on ? '#6fd3e8' : '#b9a48c', size * 0.17]]) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); DIR.forEach(([dx, dy], d) => { if (p & (1 << d)) { g.moveTo(-dx * w / 2, -dy * w / 2); g.lineTo(dx * (m - 2), dy * (m - 2)) } }); g.stroke() }
        if (c === level.tap) { g.fillStyle = '#ff7a6b'; g.beginPath(); g.arc(0, 0, size * 0.23, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, size * 0.09, 0, 7); g.fill() } else if ([1, 2, 4, 8].includes(p)) { g.fillStyle = on ? '#ffd166' : '#a08a70'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(Math.cos(k * 1.257) * size * 0.14, Math.sin(k * 1.257) * size * 0.14, size * 0.11, 0, 7); g.fill() } g.fillStyle = on ? '#fff' : '#5d4632'; g.beginPath(); g.arc(0, 0, size * 0.09, 0, 7); g.fill() }
        g.restore()
      }
      if (keys) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(ox + cursor[0] * size + 3, oy + cursor[1] * size + 3, size - 6, size - 6) }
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
