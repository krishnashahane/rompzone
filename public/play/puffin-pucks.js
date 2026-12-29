const L = 90, RT = 510, T = 40, B = 560, MID = 300, GOAL = 85, MR = 32, PR = 19
const KEYS = [{ w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }, { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }]
export const RINK = { L, RT, T, B, MID, GOAL, MR, PR }

// Side 0 plays at the bottom, side 1 at the top.
export default function puffinPucks({ art, fx, W, score, end, beep, say }) {
  let mallets, pucks, goals, touch, held, fresh, wait, note, prize, prizeIn, rally, aimSide, note7 = 0, id = 0
  let friend = false

  const puck = (side) => ({ x: MID + (Math.random() - 0.5) * 60, y: MID + (side ? -70 : 70), vx: 0, vy: 0, slow: 0 })
  function serve(side) { pucks = [puck(side)]; mallets = [{ x: MID, y: 490, vx: 0, vy: 0, big: 0 }, { x: MID, y: 110, vx: 0, vy: 0, big: 0 }]; prize = null; prizeIn = 6; wait = 0.6; rally = 0; aimSide = 1 }
  function toggle() { if (fresh) { friend = !friend; touch.clear(); say(friend ? 'Two players' : 'Against the computer') } }
  const size = (m) => (m.big > 0 ? MR * 1.45 : MR)
  function hud(g) {
    art.text(g, goals[0], 40, 545, 54, 'center', '#ffd84a'); art.text(g, goals[1], 40, 95, 54, 'center', '#ff9a8a')
    if (fresh) { g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(158, 8, 284, 44, 22); g.fill(); g.textAlign = 'center'; g.fillStyle = '#3a2a6e'; g.font = '700 18px system-ui'; g.fillText(friend ? 'Two players (tap to change)' : 'Computer (tap to change)', 300, 36); art.text(g, friend ? 'Yellow: WASD or bottom half. Red: arrows or top half.' : 'Drag to move. Red scores 3 and it is over.', 300, 582, 19) }
    if (note7 > 0 && !fresh) art.text(g, '7 seconds: puck changes sides', 300, 250, 28, 'center', '#ffe27a')
    if (note && wait > 0) art.text(g, note, 300, 250, 44, 'center', '#ffe27a')
  }

  return {
    state: () => ({ mallets, pucks, prize, goals, wait, sizes: mallets.map(size) }),
    hud,
    rawKeys: true,
    multi: true,
    start() { goals = [0, 0]; touch = new Map(); held = new Set(); fresh = true; note = ''; serve(0) },
    update(dt) {
      if (fresh) return
      if (wait > 0) { wait -= dt; if (wait <= 0) { note = ''; if (!friend && goals[1] === 3) return end(`You scored ${goals[0]} ${goals[0] === 1 ? 'goal' : 'goals'}.`); if (friend && Math.max(...goals) === 5) return end(`${goals[0] > goals[1] ? 'Yellow' : 'Red'} wins, ${Math.max(...goals)} to ${Math.min(...goals)}.`) } return }
      prizeIn -= dt; rally += dt; note7 -= dt
      // Long rallies get faster, so a match can never go on for ever.
      const fast = 820 + Math.min(420, rally * 14), kick = 1.75 + Math.min(0.35, rally * 0.012)
      if (!prize && prizeIn <= 0) prize = { x: L + 60 + Math.random() * (RT - L - 120), y: MID, kind: Math.random() < 0.5 ? 'star' : 'heavy' }
      const steps = 4, h = dt / steps
      mallets.forEach((m, i) => {
        m.big = Math.max(0, m.big - dt)
        const r = size(m), low = i ? T + r : MID + r, high = i ? MID - r : B - r
        let tx = m.x, ty = m.y, top = 900
        const sets = friend ? [KEYS[i]] : i ? [] : KEYS
        for (const set of sets) for (const [k, d] of Object.entries(set)) if (held.has(k)) { tx += d[0] * 60; ty += d[1] * 60; top = 460 }
        const finger = [...touch.values()].find((f) => f.side === i); if (finger) { tx = finger.x; ty = finger.y }
        if (i && !friend) {
          const p = pucks.reduce((a, q) => (q.y < a.y ? q : a)), skill = Math.min(1, 0.2 + goals[0] * 0.07)
          top = 170 + skill * 330
          if (Math.random() < dt) aimSide = mallets[0].x > MID ? 1 : -1
          // Hit the puck a little off centre, so the shot goes past the other puffin.
          if (p.y < MID + 10 && p.vy > -200) { tx = p.x + aimSide * 12; ty = p.y > m.y + 10 ? p.y : T + r } else { tx = MID + (p.x - MID) * (0.35 + skill * 0.4); ty = 105 }
        }
        tx = Math.max(L + r, Math.min(RT - r, tx)); ty = Math.max(low, Math.min(high, ty))
        const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), go = Math.min(1, top * dt / (d || 1))
        m.vx = dx * go / dt; m.vy = dy * go / dt
      })
      for (let n = 0; n < steps; n++) {
        for (const m of mallets) { m.x += m.vx * h; m.y += m.vy * h }
        for (const p of pucks) {
          const drag = Math.exp(-0.22 * h); p.vx *= drag; p.vy *= drag; p.x += p.vx * h; p.y += p.vy * h
          const gate = Math.abs(p.x - MID) < GOAL - PR * 0.4
          let wall = false
          if (p.x < L + PR) { p.x = L + PR; p.vx = Math.abs(p.vx) * 0.92; wall = true } else if (p.x > RT - PR) { p.x = RT - PR; p.vx = -Math.abs(p.vx) * 0.92; wall = true }
          if (!gate && p.y < T + PR) { p.y = T + PR; p.vy = Math.abs(p.vy) * 0.92; wall = true } else if (!gate && p.y > B - PR) { p.y = B - PR; p.vy = -Math.abs(p.vy) * 0.92; wall = true }
          if (wall && Math.hypot(p.vx, p.vy) > 120) { beep(200, 0.04, 'triangle'); fx.puff(p.x, p.y, '#ffffff', 3) }
          for (const m of mallets) {
            const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1, near = size(m) + PR
            if (d >= near) continue
            const nx = dx / d, ny = dy / d, into = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny
            p.x = m.x + nx * near; p.y = m.y + ny * near
            if (into < 0) { p.vx -= kick * into * nx; p.vy -= kick * into * ny; const v = Math.hypot(p.vx, p.vy); if (v > fast) { p.vx *= fast / v; p.vy *= fast / v } if (-into > 60) { beep(340, 0.05); fx.puff(p.x, p.y, '#ffe27a', 5); p.by = mallets.indexOf(m) } }
            p.x = Math.max(L + PR, Math.min(RT - PR, p.x)); if (Math.abs(p.x - MID) >= GOAL - PR * 0.4) p.y = Math.max(T + PR, Math.min(B - PR, p.y))
          }
        }
      }
      if (prize) for (const p of pucks) if (prize && Math.hypot(p.x - prize.x, p.y - prize.y) < PR + 22) {
        if (prize.kind === 'star') { pucks.push({ x: p.x, y: p.y, vx: -p.vx * 0.8, vy: p.vy * 0.9, slow: 0 }); say('Two pucks!') } else { mallets[p.by ?? 0].big = 8; say('Big puffin!') }
        fx.burst(prize.x, prize.y); beep(760, 0.25); prize = null; prizeIn = 9; break
      }
      for (const p of [...pucks]) {
        // Seven seconds on one side and the puck goes to the other puffin, so nobody can stall.
        const half = p.y < MID ? 1 : 0
        p.slow = half === p.half ? p.slow + dt : 0; p.half = half
        if (p.slow > 7) { Object.assign(p, puck(1 - half), { vy: half ? 90 : -90, half: 1 - half }); say('Seven seconds: the puck changes sides'); note7 = 1.6; beep(420, 0.2) }
        const side = p.y < T - PR ? 0 : p.y > B + PR ? 1 : -1
        if (side < 0) continue
        goals[side]++; score(friend ? Math.max(...goals) : goals[0]); fx.burst(p.x, side ? B : T, side ? '#ff7a6b' : '#ffd166', 26); fx.shake(10); beep(side && !friend ? 170 : 820, 0.4)
        note = `${side ? 'Red' : 'Yellow'} scores!`; say(note)
        const won = friend ? goals[side] === 5 : goals[1] === 3
        serve(side ? 0 : 1); wait = won ? 1.4 : 1.1
        return
      }
    },
    draw(g) {
      const c = g.raw; art.sky(g, '#7fd0ff', '#4a8ae0'); art.frame(g, L, T, RT - L, B - T, '#5a6fd0', '#e8f7ff', 14)
      c.fillStyle = '#4a8ae0'; c.fillRect(MID - GOAL, T - 16, GOAL * 2, 16); c.fillRect(MID - GOAL, B, GOAL * 2, 16)
      c.strokeStyle = '#ff6f8a'; c.lineWidth = 5; c.beginPath(); c.moveTo(L, MID); c.lineTo(RT, MID); c.stroke(); c.beginPath(); c.arc(MID, MID, 62, 0, 7); c.stroke()
      if (prize) art.prize(g, prize.x, prize.y, 19, prize.kind === 'star' ? 'crate' : 'heavy')
      for (const p of pucks) { g.fillStyle = '#3a2a6e'; g.beginPath(); g.arc(p.x, p.y, PR, 0, 7); g.fill() }
      mallets.forEach((m, i) => { g.fillStyle = i ? '#ff5a55' : '#ffbe1a'; g.beginPath(); g.arc(m.x, m.y, size(m), 0, 7); g.fill(); art.eyes(g, m.x, m.y - 4, 10, 8, 0, i ? 1 : -1) })
      hud(g)
    },
    down(x, y, wx = x, wy = y) { if (fresh && y < 60) return toggle(); fresh = false; id = this.pointer ?? 0; touch.set(id, { x: wx, y: wy, side: friend && wy < MID ? 1 : 0 }) },
    move(x, y, wx = x, wy = y) { const f = touch.get(this.pointer ?? id); if (f) { f.x = wx; f.y = wy } },
    up(cancelled) { if (cancelled || this.pointer === undefined) { touch.clear(); held.clear() } else touch.delete(this.pointer) },
    key(k, isDown) { if (k === 'm') { if (isDown) toggle(); return } if (!KEYS.some((s) => k in s)) return; if (isDown) { held.add(k); fresh = false } else held.delete(k) },
  }
}
