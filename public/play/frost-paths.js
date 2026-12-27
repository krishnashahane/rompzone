export const N = 8
const DIRS = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }

export function slide(level, from, [dx, dy]) {
  let x = from % N, y = Math.floor(from / N)
  for (;;) {
    const nx = x + dx, ny = y + dy
    if (nx < 0 || ny < 0 || nx >= N || ny >= N || level.rocks.has(ny * N + nx)) break
    x = nx; y = ny
    if (y * N + x === level.goal) break
  }
  return y * N + x
}

export function solve(level) {
  const seen = new Map([[level.start, 0]])
  const queue = [level.start]
  for (const at of queue) {
    if (at === level.goal) return seen.get(at)
    for (const d of Object.values(DIRS)) {
      const to = slide(level, at, d)
      if (!seen.has(to)) { seen.set(to, seen.get(at) + 1); queue.push(to) }
    }
  }
  return Infinity
}

export function makeLevel(target, random = Math.random) {
  let best = null
  for (let i = 0; i < 1500 || !best; i++) {
    const cell = () => Math.floor(random() * N * N)
    const level = { rocks: new Set(Array.from({ length: 12 }, cell)), start: cell(), goal: cell() }
    if (level.start === level.goal || level.rocks.has(level.start) || level.rocks.has(level.goal)) continue
    level.par = solve(level)
    if (level.par === Infinity) continue
    if (level.par === target) return level
    if (!best || Math.abs(level.par - target) < Math.abs(best.par - target)) best = level
  }
  return best
}

// With `daily`, play those fixed boards for stars. Otherwise play until the hearts run out.
export default function frostPaths({ W, score, end, beep, say }, daily = null) {
  const S = 62, OX = 52, OY = 78
  let level, solved, hearts, moves, at, show, press, pause, won, stars

  function reset() { at = level.start; show = [at % N, Math.floor(at / N)]; moves = daily ? 0 : level.par + 5; pause = 0; won = false }
  function next() { level = daily ? daily[solved] : makeLevel(Math.min(9, 2 + Math.floor(solved / 2))); reset(); say(`Path ${solved + 1}. Best route: ${level.par} slides.`) }
  function go(dir) {
    if (pause > 0) return
    const to = slide(level, at, dir)
    if (to === at) return beep(150, 0.06)
    at = to; moves += daily ? 1 : -1; beep(420, 0.07)
    if (at === level.goal) { solved++; stars += Math.max(1, 3 - Math.ceil((moves - level.par) / 2)); score(daily ? stars : solved); won = true; pause = 0.7; beep(760, 0.3) } else if (!daily && moves === 0) { hearts--; pause = 0.7; beep(130, 0.3, 'triangle') }
  }

  return {
    start() { solved = 0; stars = 0; hearts = 3; press = null; next() },
    update(dt) {
      const k = Math.min(1, dt * 16)
      show[0] += (at % N - show[0]) * k
      show[1] += (Math.floor(at / N) - show[1]) * k
      if (pause > 0) { pause -= dt; if (pause <= 0) { if (won && daily && solved === daily.length) end(`You got ${stars} of 9 stars. Three new boards arrive at midnight UTC.`); else if (won) next(); else if (hearts <= 0) end('The fox ran out of steps.'); else reset() } }
    },
    draw(g) {
      g.fillStyle = '#fff'; g.font = '600 20px system-ui'
      g.fillText((daily ? 'Slides: ' : 'Slides left: ') + moves, OX, 48)
      g.textAlign = 'center'; g.fillText('Best route: ' + level.par, W / 2, 48)
      g.textAlign = 'right'
      if (daily) { g.beginPath(); g.roundRect(OX + N * S - 122, 20, 122, 44, 12); g.fill(); g.fillStyle = '#17324d'; g.fillText('Start over', OX + N * S - 14, 49) } else g.fillText('Hearts: ' + hearts, OX + N * S, 48)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = (x + y) % 2 ? '#cfe8f3' : '#dff1f8'; g.fillRect(OX + x * S, OY + y * S, S, S) }
      const mid = (x, y) => [OX + (x + 0.5) * S, OY + (y + 0.5) * S]
      for (const r of level.rocks) {
        const [x, y] = mid(r % N, Math.floor(r / N))
        g.fillStyle = '#4a6a85'; g.beginPath(); g.roundRect(x - 26, y - 24, 52, 50, 14); g.fill()
        g.fillStyle = '#ffffffcc'; g.beginPath(); g.roundRect(x - 24, y - 26, 48, 18, 9); g.fill()
      }
      const [hx, hy] = mid(level.goal % N, Math.floor(level.goal / N))
      g.fillStyle = '#17324d'; g.beginPath(); g.arc(hx, hy + 4, 25, Math.PI, 0); g.lineTo(hx + 25, hy + 24); g.lineTo(hx - 25, hy + 24); g.fill()
      g.fillStyle = '#ffd166'; g.beginPath(); g.arc(hx, hy + 9, 12, 0, 7); g.fill()
      const [x, y] = mid(...show)
      g.fillStyle = '#e5603f'
      g.beginPath(); g.moveTo(x - 23, y - 24); g.lineTo(x - 5, y - 13); g.lineTo(x + 5, y - 13); g.lineTo(x + 23, y - 24); g.lineTo(x + 21, y + 6); g.lineTo(x, y + 25); g.lineTo(x - 21, y + 6); g.fill()
      g.fillStyle = '#17324d'; g.beginPath(); g.arc(x - 9, y - 2, 3.5, 0, 7); g.arc(x + 9, y - 2, 3.5, 0, 7); g.arc(x, y + 20, 4.5, 0, 7); g.fill()
    },
    down(x, y) { if (daily && y < 70) { if (x > 420 && pause <= 0) reset(); return } press = [x, y] },
    move(x, y) {
      if (!press) return
      const dx = x - press[0], dy = y - press[1]
      if (Math.hypot(dx, dy) < 32) return
      press = null
      go(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])
    },
    up() { press = null },
    key(k, isDown) { if (isDown && DIRS[k]) go(DIRS[k]); if (daily && isDown && k === ' ' && pause <= 0) reset() },
  }
}
