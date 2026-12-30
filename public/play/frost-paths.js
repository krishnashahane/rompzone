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
export default function frostPaths({ art, W, score, end, beep, say }, daily = null) {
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

  function hud(g) {
    const B = N * S
    art.text(g, (daily ? 'Slides: ' : 'Slides left: ') + moves, OX - 6, 48, 24, 'left', !daily && moves < 2 ? '#ffb0a0' : '#ffffff'); art.text(g, 'Best route: ' + level.par, W / 2, 48, 24, 'center', '#ffe27a')
    if (daily) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(OX + B - 122, 20, 122, 44, 22); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 20px system-ui'; g.fillText('Start over', OX + B - 61, 49) } else art.hearts(g, hearts, OX + B - 76, 42)
  }

  return {
    state: () => ({ level, show, won, pause, N, OX, OY, S }),
    hud,
    at: () => [OX + (at % N + 0.5) * S, OY + (Math.floor(at / N) + 0.5) * S],
    start() { solved = 0; stars = 0; hearts = 3; press = null; next() },
    update(dt) {
      const k = Math.min(1, dt * 16)
      show[0] += (at % N - show[0]) * k
      show[1] += (Math.floor(at / N) - show[1]) * k
      if (pause > 0) { pause -= dt; if (pause <= 0) { if (won && daily && solved === daily.length) end(`You got ${stars} of 9 stars. Three new boards arrive at midnight UTC.`); else if (won) next(); else if (hearts <= 0) end('The fox ran out of steps.'); else reset() } }
    },
    draw(g) {
      const c = g.raw, B = N * S
      art.sky(g, '#1f2a8c', '#4a6fd8', '#a8d8f5')
      art.stars(g, 0, 40); c.save(); c.globalAlpha = 0.5; for (const [y, hex] of [[40, '#5affc8'], [80, '#b48aff']]) { c.strokeStyle = art.soft(hex, 0.35); c.lineWidth = 34; c.beginPath(); for (let x = -20; x <= 620; x += 20) c.lineTo(x, y + Math.sin(x / 90 + art.T() * 0.5 + y) * 22); c.stroke() } c.restore()
      for (let i = 0; i < 7; i++) { art.pine(g, 14 + (i % 2) * 10, 170 + i * 75, 1, '#2f8aa0', true); art.pine(g, 588 - (i % 2) * 10, 150 + i * 75, 1, '#2f8aa0', true) }
      art.frame(g, OX, OY, B, B, '#e4f4ff', '#a8d8f5', 11)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = (x + y) % 2 ? '#b4e2fa' : '#d6f2ff'; c.fillRect(OX + x * S, OY + y * S, S, S) }
      c.save(); c.beginPath(); c.rect(OX, OY, B, B); c.clip(); c.fillStyle = 'rgba(255,255,255,.26)'; for (const [x, w] of [[60, 60], [150, 24], [380, 90]]) { c.beginPath(); c.moveTo(OX + x + w, OY); c.lineTo(OX + x, OY); c.lineTo(OX + x - 260, OY + B); c.lineTo(OX + x + w - 260, OY + B); c.fill() } c.restore()
      const mid = (x, y) => [OX + (x + 0.5) * S, OY + (y + 0.5) * S]
      for (const r of level.rocks) {
        const [x, y] = mid(r % N, Math.floor(r / N)), n = art.noise(r)
        art.shadow(g, x + 3, y + 23, 30, 9); g.fillStyle = '#6f86c8'; g.beginPath(); g.moveTo(x - 28, y + 24); g.lineTo(x - 24, y - 6 - n * 8); g.lineTo(x - 8, y - 25); g.lineTo(x + 13, y - 22 - n * 5); g.lineTo(x + 26, y - 2); g.lineTo(x + 28, y + 24); g.closePath(); g.fill()
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 25, y - 3 - n * 8); g.lineTo(x - 8, y - 27); g.lineTo(x + 13, y - 24 - n * 5); g.lineTo(x + 26, y - 1); g.quadraticCurveTo(x + 15, y + 5, x + 9, y - 6); g.quadraticCurveTo(x, y + 6, x - 7, y - 5); g.quadraticCurveTo(x - 16, y + 7, x - 25, y - 3 - n * 8); g.fill()
      }
      const [hx, hy] = mid(level.goal % N, Math.floor(level.goal / N))
      art.glow(g, hx, hy, 58, '#ffc040', 0.6 + 0.2 * Math.sin(art.T() * 3)); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(hx, hy + 6, 29, Math.PI, 0); g.lineTo(hx + 29, hy + 27); g.lineTo(hx - 29, hy + 27); g.closePath(); g.fill()
      c.strokeStyle = 'rgba(90,150,220,.5)'; c.lineWidth = 2; for (const r of [20, 29]) { c.beginPath(); c.arc(hx, hy + 6, r, Math.PI, 0); c.stroke() } c.fillStyle = '#ffb52e'; c.beginPath(); c.arc(hx, hy + 13, 14, Math.PI, 0); c.lineTo(hx + 14, hy + 27); c.lineTo(hx - 14, hy + 27); c.fill(); c.fillStyle = '#fff3a8'; c.beginPath(); c.arc(hx, hy + 17, 7, Math.PI, 0); c.lineTo(hx + 7, hy + 27); c.lineTo(hx - 7, hy + 27); c.fill()
      const [x, y] = mid(...show)
      art.shadow(g, x, y + 25, 24, 7); c.strokeStyle = '#ff7a2e'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 14, y + 18); c.quadraticCurveTo(x + 32, y + 16, x + 27 + Math.sin(art.T() * 5) * 3, y - 2); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 27 + Math.sin(art.T() * 5) * 3, y - 3, 6, 0, 7); c.fill()
      for (const s of [-1, 1]) { g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(x + s * 24, y - 6); g.lineTo(x + s * 21, y - 31); g.lineTo(x + s * 4, y - 17); g.closePath(); g.fill(); c.fillStyle = '#5a2a3e'; c.beginPath(); c.moveTo(x + s * 19, y - 14); c.lineTo(x + s * 18, y - 25); c.lineTo(x + s * 10, y - 17); c.fill() }
      g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(x - 25, y - 6); g.quadraticCurveTo(x - 16, y - 20, x, y - 19); g.quadraticCurveTo(x + 16, y - 20, x + 25, y - 6); g.quadraticCurveTo(x + 18, y + 18, x, y + 24); g.quadraticCurveTo(x - 18, y + 18, x - 25, y - 6); g.fill()
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 24, y - 2); c.quadraticCurveTo(x - 6, y + 2, x, y + 10); c.quadraticCurveTo(x + 6, y + 2, x + 24, y - 2); c.quadraticCurveTo(x + 17, y + 18, x, y + 23); c.quadraticCurveTo(x - 17, y + 18, x - 24, y - 2); c.fill(); art.eyes(g, x, y - 3, 10, 6); c.fillStyle = '#231a4d'; c.beginPath(); c.ellipse(x, y + 16, 5, 4, 0, 0, 7); c.fill()
      hud(g)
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
