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

export default function meadowDuel({ W, score, end, beep, say }) {
  const S = 74, OX = 78, OY = 112
  let board, turn, wait, cursor, keys, done, fresh
  let friend = false

  function place(c) {
    if (done || board[c] !== 0) return
    board[c] = turn
    fresh = false
    beep(turn === 1 ? 480 : 360, 0.1)
    say(`${turn === 1 ? 'Sun' : 'Berry'} planted row ${Math.floor(c / N) + 1}, column ${c % N + 1}.`)
    score(patch(board, 1))
    turn = 3 - turn
    wait = 0.45
    if (!board.includes(0)) { done = true; wait = 1 }
  }
  function toggle() { if (fresh) { friend = !friend; say(friend ? 'Two players' : 'Against the computer') } }

  return {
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
      g.fillStyle = '#174238'; g.fillRect(0, 0, W, W)
      g.font = '800 22px system-ui'
      g.fillStyle = '#ffd166'; g.fillText('● Sun ' + patch(board, 1), OX, 42)
      g.textAlign = 'right'; g.fillStyle = '#ff9d92'; g.fillText('Berry ' + patch(board, 2) + ' ◆', OX + N * S, 42)
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '600 17px system-ui'
      if (fresh) { g.beginPath(); g.roundRect(W / 2 - 135, 58, 270, 40, 20); g.fill(); g.fillStyle = '#17324d'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', W / 2, 84) } else g.fillText(done ? 'The meadow is full' : (turn === 1 ? 'Sun' : 'Berry') + ' to plant', W / 2, 84)
      for (let c = 0; c < N * N; c++) {
        const x = OX + (c % N) * S, y = OY + Math.floor(c / N) * S, v = board[c]
        g.fillStyle = ['#2d6b58', '#ffd166', '#ff7a6b', '#6d8791'][v]
        g.beginPath(); g.roundRect(x + 3, y + 3, S - 6, S - 6, 12); g.fill()
        g.fillStyle = '#17324d'
        if (v === 1) { g.beginPath(); g.arc(x + S / 2, y + S / 2, 13, 0, 7); g.fill() }
        if (v === 2) { g.save(); g.translate(x + S / 2, y + S / 2); g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.restore() }
      }
      if (keys) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(OX + cursor[0] * S + 4, OY + cursor[1] * S + 4, S - 8, S - 8) }
    },
    down(px, py) {
      keys = false
      if (py < 104) { if (Math.abs(px - W / 2) < 140 && py > 50) toggle(); return }
      const x = Math.floor((px - OX) / S), y = Math.floor((py - OY) / S)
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
