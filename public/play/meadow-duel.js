export const N = 6

export function patch(board, player) {
  const seen = new Set()
  let best = 0
  for (let i = 0; i < N * N; i++) {
    if (board[i] !== player || seen.has(i)) continue
    const queue = [i]
    seen.add(i)
    for (const c of queue) for (const n of near(c)) if (board[n] === player && !seen.has(n)) { seen.add(n); queue.push(n) }
    best = Math.max(best, queue.length)
  }
  return best
}

export function near(c) {
  const x = c % N
  return [x > 0 ? c - 1 : -1, x < N - 1 ? c + 1 : -1, c - N, c + N].filter((n) => n >= 0 && n < N * N)
}

export function think(board, random = Math.random) {
  let best = -1, top = -Infinity
  for (let c = 0; c < N * N; c++) {
    if (board[c] !== 0) continue
    const value = (player) => { const copy = [...board]; copy[c] = player; return patch(copy, player) }
    const open = near(c).filter((n) => board[n] === 0).length
    const rate = value(2) + value(1) * 0.9 + open * 0.2 + random() * 0.6
    if (rate > top) { top = rate; best = c }
  }
  return best
}

export default function meadowDuel({ art, W, score, end, beep, say }) {
  const S = 74, OX = 78, OY = 112
  let board, turn, wait, cursor, keys, done, fresh
  let friend = false
  let hot = 0

  function place(c) {
    if (done || board[c] !== 0) return
    board[c] = turn; hot = c
    fresh = false
    beep(turn === 1 ? 480 : 360, 0.1)
    say(`${turn === 1 ? 'Sun' : 'Berry'} planted row ${Math.floor(c / N) + 1}, column ${c % N + 1}.`)
    score(patch(board, 1))
    turn = 3 - turn
    wait = 0.45
    if (!board.includes(0)) { done = true; wait = 1 }
  }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }

  function hud(g) {
    const B = N * S
    art.text(g, 'Sun ' + patch(board, 1), OX - 8, 46, 32, 'left', '#ffe04a'); art.text(g, 'Berry ' + patch(board, 2), OX + B + 8, 46, 32, 'right', '#ff9a9a')
    if (fresh) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(W / 2 - 135, 54, 270, 40, 20); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 17px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', W / 2, 80) } else art.text(g, done ? 'The meadow is full' : (turn === 1 ? 'Sun' : 'Berry') + ' to plant', W / 2, 84, 22)
  }

  return {
    state: () => ({ board, cursor, keys, N, OX, OY, S }),
    hud,
    at: () => [OX + (hot % N + 0.5) * S, OY + (Math.floor(hot / N) + 0.5) * S],
    start() {
      board = Array(N * N).fill(0)
      for (let rocks = 0; rocks < 4;) { const c = Math.floor(Math.random() * N * N); if (!board[c]) { board[c] = 3; rocks++ } }
      turn = 1; wait = 0; cursor = [2, 2]; keys = false; done = false; fresh = true
    },
    update(dt) {
      wait -= dt
      if (wait > 0) return
      if (done) {
        const a = patch(board, 1), b = patch(board, 2)
        return end(a === b ? `A draw, ${a} each.` : `${a > b ? 'Sun' : 'Berry'} wins, ${Math.max(a, b)} to ${Math.min(a, b)}.`)
      }
      if (turn === 2 && !friend) place(think(board))
    },
    draw(g) {
      const c = g.raw, B = N * S
      art.sky(g, '#54bdf5', '#c4f0d0', '#7fd060', '#3fa85a')
      art.sun(g, 30, 40, 24, '#fff0a0'); art.cloud(g, 548, 70, 0.6); art.grass(g, 604, '#3aa04e', 44, 15); for (let i = 0; i < 8; i++) { art.flower(g, 22 + (i % 2) * 22, 210 + i * 47, 1.2, i % 3 ? '#ff8fc0' : '#ffffff'); art.flower(g, 556 + (i % 2) * 22, 200 + i * 47, 1.2, i % 3 ? '#b89aff' : '#ffe27a') }
      art.frame(g, OX, OY, B, B, '#b8743f', '#6a4030', 12)
      hud(g)
      for (let k = 0; k < N * N; k++) {
        const x = OX + (k % N) * S, y = OY + Math.floor(k / N) * S, v = board[k], mx = x + S / 2, my = y + S / 2, odd = (k + Math.floor(k / N)) % 2
        c.fillStyle = art.down(c, y, y + S, ...[odd ? ['#8fdc62', '#5fb84e'] : ['#a4e872', '#6fc858'], ['#ffe98a', '#ffc23d'], ['#ffb8c4', '#f0708a'], ['#8fdc62', '#5fb84e']][v]); c.beginPath(); c.roundRect(x + 2, y + 2, S - 4, S - 4, 12); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.stroke()
        const bob = Math.sin(art.T() * 2 + k) * 0.07
        if (!v) { c.strokeStyle = 'rgba(30,120,50,.35)'; c.lineWidth = 3; c.lineCap = 'round'; for (const q of [-9, 0, 9]) { c.beginPath(); c.moveTo(mx + q, my + 9); c.lineTo(mx + q * 1.5, my - 3 - Math.abs(9 - Math.abs(q)) * 0.5); c.stroke() } }
        if (v === 1) { c.save(); c.translate(mx, my); c.rotate(bob); g.fillStyle = '#ff9a1f'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(Math.cos(i * 0.698) * 20, Math.sin(i * 0.698) * 20, 11, 7, i * 0.698, 0, 7); g.fill() } g.fillStyle = '#8a4a2a'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); art.eyes(g, 0, -3, 6.5, 4.8); c.restore() }
        if (v === 2) { c.save(); c.translate(mx, my); c.rotate(bob); g.fillStyle = '#e8203f'; g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(-33, 8, -27, -19, 0, -15); g.bezierCurveTo(27, -19, 33, 8, 0, 28); g.fill(); c.fillStyle = '#ffe27a'; for (const [a, b] of [[-14, 6], [14, 6], [-7, 14], [7, 14], [0, 20]]) { c.beginPath(); c.ellipse(a, b, 1.7, 2.6, 0, 0, 7); c.fill() } g.fillStyle = '#3fb84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 17; g.lineTo(Math.cos(i * 0.628 - 1.57) * r, -16 + Math.sin(i * 0.628 - 1.57) * r * 0.6) } g.closePath(); g.fill(); art.eyes(g, 0, -2, 7, 5); c.restore() }
        if (v === 3) { art.shadow(g, mx + 2, my + 18, 26, 8); g.fillStyle = '#98a0c0'; g.beginPath(); g.moveTo(mx - 26, my + 18); g.lineTo(mx - 21, my - 8); g.lineTo(mx - 4, my - 22); g.lineTo(mx + 17, my - 14); g.lineTo(mx + 26, my + 18); g.closePath(); g.fill() }
      }
      if (keys) art.pick(g, OX + cursor[0] * S, OY + cursor[1] * S, S)
    },
    down(px, py, gx = px, gy = py) {
      keys = false
      if (py < 104) { if (Math.abs(px - W / 2) < 140 && py > 50) toggle(); return }
      const x = Math.floor((gx - OX) / S), y = Math.floor((gy - OY) / S)
      if (x >= 0 && y >= 0 && x < N && y < N && (friend || turn === 1)) place(y * N + x)
    },
    key(k, isDown) {
      if (!isDown) return
      if (k === 'm') return toggle()
      keys = true
      const move = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]
      if (move) cursor = [(cursor[0] + move[0] + N) % N, (cursor[1] + move[1] + N) % N]
      if (k === ' ' && (friend || turn === 1)) place(cursor[1] * N + cursor[0])
    },
  }
}
