// Finds a real sequence of moves for each step of each room's plan.
export function solve(m, room, { plan = room.plan, limit } = {}) {
  const place = m.build(room), runs = [], end = limit ?? place.limit
  for (const steps of plan) {
    let b = m.body(place), t = 0, log = [[b.x, b.y, 1, 0]]
    for (const step of steps) {
      if (typeof step === 'number') { for (let i = 0; i < step * 60; i++) { t++; m.tick(place, b, t, runs, 0, false, false); log.push([b.x, b.y, b.face, 0]) } continue }
      const done = (q) => step === 'E' ? q.home : Array.isArray(step) ? q.ground && Math.abs(q.x + 10 - step[0] * 30 - 15) < 7 && Math.abs(q.y + 26 - step[1] * 30 - 30) < 6 : q.ground && place.map[Math.floor((q.y + 25) / 30)][Math.floor((q.x + 10) / 30)] === step
      let list = [{ b, t, up: null, path: [] }], seen = new Set(), found = done(b) ? list[0] : null
      while (list.length && !found) { const next = []
        for (const s of list) { if (found) break; for (const d of [1, -1, 0]) for (const j of [0, 1]) { if (j && !s.b.ground && s.b.vy > 0) continue; const q = { ...s.b }, path = []; let k = s.t; for (let i = 0; i < (d || j || !s.b.ground ? 4 : 24) && !q.dead && k < end; i++) { k++; m.tick(place, q, k, runs, d, !!j, !!j && !i && s.b.ground); path.push([q.x, q.y, q.face, d ? 1 : 0]); if (done(q)) break }
          if (q.dead || k >= end) continue; const key = [q.x / 5 | 0, q.y / 6 | 0, q.vy / 70 | 0, q.held, k / 24 | 0].join(); if (seen.has(key)) continue; seen.add(key); const o = { b: q, t: k, up: s, path }; if (done(q)) { found = o; break } next.push(o) } }
        list = next }
      if (!found) return { ok: false, at: [runs.length, step] }
      const chain = []; for (let s = found; s; s = s.up) chain.unshift(...s.path); log.push(...chain); b = found.b; t = found.t
    }
    runs.push(log)
  }
  return { ok: true, runs, seconds: runs.map((r) => +(r.length / 60).toFixed(1)) }
}
