export const N = 8
const SHAPES = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]]
const COLORS = ['#ffd166', '#ff7a6b', '#7be0b5', '#b79cff', '#8ab4ff']

export const spin = (cells) => { const t = cells.map(([x, y]) => [-y, x]), mx = Math.min(...t.map((c) => c[0])), my = Math.min(...t.map((c) => c[1])); return t.map(([x, y]) => [x - mx, y - my]) }
export const fits = (board, cells, x, y) => cells.every(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < N && y + b < N && !board[(y + b) * N + x + a])
export function anyFit(board, cells) {
  for (let r = 0; r < 4; r++, cells = spin(cells)) for (let i = 0; i < N * N; i++) if (fits(board, cells, i % N, Math.floor(i / N))) return true
  return false
}
export function clear(board) {
  const full = new Set()
  let lines = 0
  for (let i = 0; i < N; i++) {
    const row = Array.from({ length: N }, (_, k) => i * N + k), col = row.map((_, k) => k * N + i)
    for (const line of [row, col]) if (line.every((c) => board[c])) { lines++; line.forEach((c) => full.add(c)) }
  }
  for (const c of full) board[c] = 0
  return { lines, full }
}

export default function quiltFit({ V, art, fx, W, score, end, beep, say }) {
  const S = 52, OX = 92, OY = 24, TRAY = [150, 300, 450], TY = 520
  let board, pieces, points, drag, pick, cursor, flash, hot = [300, 230]

  const make = () => ({ cells: SHAPES[Math.floor(Math.random() * SHAPES.length)], color: 1 + Math.floor(Math.random() * 5) })
  const size = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1]
  function place(i, x, y) {
    const p = pieces[i]
    if (!p || !fits(board, p.cells, x, y)) { beep(150, 0.08); return false }
    for (const [a, b] of p.cells) board[(y + b) * N + x + a] = p.color
    hot = [OX + (x + 1) * S, OY + (y + 0.7) * S]; points += p.cells.length; pieces[i] = null; beep(380, 0.08)
    const { lines, full } = clear(board)
    if (lines) { points += lines * lines * 10; flash = { cells: full, t: 0.35 }; fx.shake(5 * lines); for (const c of full) fx.burst(OX + (c % N + 0.5) * S, OY + (Math.floor(c / N) + 0.5) * S, COLORS[c % 5], 3); beep(640 + lines * 80, 0.25); say(`${lines} ${lines === 1 ? 'line' : 'lines'} cleared`) }
    score(points)
    if (pieces.every((q) => !q)) pieces = [make(), make(), make()]
    if (!pieces.some((q) => q && anyFit(board, q.cells))) end('No patch fits any more. Keep a corner open for the big ones.')
    return true
  }
  function patch(g, x, y, s, color) { g.fillStyle = COLORS[color - 1]; g.beginPath(); g.roundRect(x + 2, y + 2, s - 4, s - 4, s * 0.16); g.fill(); if (s > 26) { const c = g.raw, mx = x + s / 2, my = y + s / 2; c.fillStyle = 'rgba(255,255,255,.55)'; if (color % 3 === 0) { c.beginPath(); c.arc(mx, my, s * 0.13, 0, 7); c.fill() } else if (color % 3 === 1) { for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(mx + Math.cos(i * 1.571) * s * 0.1, my + Math.sin(i * 1.571) * s * 0.1, s * 0.08, 0, 7); c.fill() } } else { c.beginPath(); c.moveTo(mx, my + s * 0.15); c.bezierCurveTo(mx - s * 0.28, my - s * 0.05, mx - s * 0.1, my - s * 0.22, mx, my - s * 0.06); c.bezierCurveTo(mx + s * 0.1, my - s * 0.22, mx + s * 0.28, my - s * 0.05, mx, my + s * 0.15); c.fill() } }
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 2; g.setLineDash([s * 0.1, s * 0.09]); g.beginPath(); g.roundRect(x + s * 0.16, y + s * 0.16, s * 0.68, s * 0.68, s * 0.08); g.stroke(); g.setLineDash([]) }
  function under() { const [w, h] = size(pieces[drag.i].cells); return [Math.round((drag.x - w * S / 2 - OX) / S), Math.round((drag.y - 70 - h * S / 2 - OY) / S)] }

  return {
    at: () => hot,
    start() { board = Array(N * N).fill(0); pieces = [make(), make(), make()]; points = 0; drag = null; pick = -1; cursor = [3, 3]; flash = null },
    update(dt) { if (flash && (flash.t -= dt) <= 0) flash = null },
    draw(g) {
      const c = g.raw, B = N * S
      art.sky(g, '#7fd8d8', '#4aa8c8', '#3a6fb0')
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(i * 76 - 14, -20, 32, 480) }
      c.fillStyle = art.down(c, 446, 610, '#e8a860', '#b8683a'); c.fillRect(V.x0, 452, V.w, 170); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(V.x0, 452, V.w, 4); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(120,50,30,.16)'; c.fillRect(V.x0, 484 + i * 34, V.w, 3) }
      for (const [x, hex] of [[42, '#ff6f8a'], [558, '#ffd23d']]) { art.shadow(g, x, 452, 30, 7); g.fillStyle = hex; g.beginPath(); g.arc(x, 424, 27, 0, 7); g.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; for (const q of [-12, 0, 12]) { c.beginPath(); c.ellipse(x, 424 + q * 0.4, 25, 9, 0.5, 0.3, 2.8); c.stroke() } }
      art.frame(g, OX, OY, B, B, '#d98a4a', '#fff0dc', 12)
      for (let i = 0; i < N * N; i++) { const x = OX + (i % N) * S, y = OY + Math.floor(i / N) * S; if (board[i]) patch(g, x, y, S, board[i]); else { c.fillStyle = flash?.cells.has(i) ? '#ffffff' : (i + Math.floor(i / N)) % 2 ? '#f5dcc0' : '#fbe9d2'; c.beginPath(); c.roundRect(x + 2, y + 2, S - 4, S - 4, 8); c.fill(); if (flash?.cells.has(i)) art.glow(g, x + S / 2, y + S / 2, S * 0.7, '#ffe27a', 0.6); else { c.strokeStyle = 'rgba(200,140,100,.35)'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.strokeRect(x + 8, y + 8, S - 16, S - 16); c.setLineDash([]) } } }
      let ghost = null
      if (drag?.moved) ghost = { p: pieces[drag.i], at: under() }
      if (pick >= 0 && pieces[pick]) ghost = { p: pieces[pick], at: cursor, keys: true }
      if (ghost) { const ok = fits(board, ghost.p.cells, ...ghost.at); if (ok || ghost.keys) for (const [a, b] of ghost.p.cells) { g.globalAlpha = ok ? 0.6 : 0.3; patch(g, OX + (ghost.at[0] + a) * S, OY + (ghost.at[1] + b) * S, S, ok ? ghost.p.color : 2); g.globalAlpha = 1 } }
      pieces.forEach((p, i) => {
        if (drag?.i !== i || !drag.moved) { c.fillStyle = 'rgba(110,45,30,.28)'; c.beginPath(); c.roundRect(TRAY[i] - 66, TY - 60, 132, 126, 18); c.fill(); if (pick === i) { c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke() } }
        if (!p) return
        const [w, h] = size(p.cells), lifted = drag?.i === i && drag.moved, s = lifted ? S : 28
        const x = lifted ? drag.x - w * s / 2 : TRAY[i] - w * s / 2, y = lifted ? drag.y - 70 - h * s / 2 : TY + 3 - h * s / 2
        g.globalAlpha = anyFit(board, p.cells) ? 1 : 0.35
        for (const [a, b] of p.cells) patch(g, x + a * s, y + b * s, s, p.color)
        g.globalAlpha = 1
      })
    },
    down(x, y) { pick = -1; if (y < 450) return; const i = TRAY.findIndex((t) => Math.abs(t - x) < 74); if (pieces[i]) drag = { i, x, y, sx: x, sy: y, moved: false } },
    move(x, y) { if (!drag) return; drag.x = x; drag.y = y; if (Math.hypot(x - drag.sx, y - drag.sy) > 14) drag.moved = true },
    up(cancelled) { if (!drag) return; const d = drag; if (!cancelled) { if (d.moved) { const at = under(); drag = null; if (d.y < 480) place(d.i, ...at) } else { pieces[d.i] = { ...pieces[d.i], cells: spin(pieces[d.i].cells) }; beep(300, 0.05) } } drag = null },
    key(k, isDown) {
      if (!isDown) return
      if ('123'.includes(k)) { const i = Number(k) - 1; if (!pieces[i]) return; if (pick === i) pieces[i] = { ...pieces[i], cells: spin(pieces[i].cells) }; pick = i }
      if (pick < 0 || !pieces[pick]) return
      const m = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k], [w, h] = size(pieces[pick].cells)
      if (m) cursor = [cursor[0] + m[0], cursor[1] + m[1]]
      cursor = [Math.max(0, Math.min(N - w, cursor[0])), Math.max(0, Math.min(N - h, cursor[1]))]
      if (k === ' ' && place(pick, ...cursor)) pick = -1
    },
  }
}
