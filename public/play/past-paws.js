const T = 30, COLS = 20, ROWS = 14, TOP = 48, TICK = 1 / 60
const SPEED = 150, PULL = 1100, LEAP = 410, WIDE = 20, TALL = 26
// Rooms are lists of blocks: a letter, then column, row and size. a b c are plates. A B C are doors
// that open while the plate is held, q r t are bridges that appear while it is held, x is thorns.
// `plan` is one way through, used by the tests to prove that every room can be finished.
export const ROOMS = [
  { name: 'Hold the door', time: 8, room: '#14,1,1,8 A14,9,1,3 a7,11 S2,11 E17,11', plan: [['a'], ['E']] },
  { name: 'Bridge of light', time: 8, room: '.8,12,6,1 x8,13,6,1 q8,12,6,1 #3,10,3,1 a4,9 S6,11 E17,11', plan: [['a'], ['E']] },
  { name: 'A leg up', time: 8, room: '#11,9,8,3 E17,8 S3,11', plan: [[[10, 11]], ['E']], tip: 'You can stand on your past self' },
  { name: 'Two doors', time: 9, room: '#9,1,1,8 A9,9,1,3 #15,1,1,8 B15,9,1,3 a5,11 b12,11 S2,11 E17,11', plan: [['a'], ['b'], ['E']] },
  { name: 'Two jobs', time: 10, room: '#1,10,3,1 a4,11 b2,9 #10,1,1,8 A10,9,1,3 #15,1,1,8 B15,9,1,3 S6,11 E17,11', plan: [['a', 2.6, 'b'], ['E']], tip: 'One past self can press both, one after the other' },
  { name: 'Fox tower', time: 9, room: '#12,8,7,4 E17,7 S3,11', plan: [[[11, 11]], [[11, 10]], ['E']] },
  { name: 'There and back', time: 9, room: '#4,1,1,8 B4,9,1,3 E2,11 S6,11 #7,10,2,1 a8,9 .9,12,6,1 x9,13,6,1 q9,12,6,1 b17,11', plan: [['a'], ['b'], ['E']] },
  { name: 'High switch', time: 9, room: '#5,1,1,8 A5,9,1,3 E2,11 S8,11 #13,9,6,3 a16,8', plan: [[[12, 11]], ['a'], ['E']] },
  { name: 'Island wait', time: 10, room: '.5,12,5,1 x5,13,5,1 q5,12,5,1 .12,12,5,1 x12,13,5,1 r12,12,5,1 S2,11 a1,11 #3,10,2,1 b3,9 E17,11', plan: [['a', 3.2, 'b'], ['E']] },
  { name: 'Team of four', time: 10, room: 'S2,11 a4,11 #7,1,1,8 A7,9,1,3 b10,11 #12,1,1,8 B12,9,1,3 #16,9,3,3 E17,8', plan: [['a'], ['b'], [[15, 11]], ['E']] },
  { name: 'Climb for the bridge', time: 9, room: '#1,8,3,4 a2,7 S7,11 .10,12,6,1 x10,13,6,1 q10,12,6,1 E17,11', plan: [[[4, 11]], [[4, 10]], ['a'], ['E']] },
  { name: 'All together', time: 12, room: 'S5,11 a3,11 #1,10,2,1 b1,9 #8,1,1,8 A8,9,1,3 #13,1,1,8 B13,9,1,3 #16,9,3,3 E17,8', plan: [['a', 3.2, 'b'], [[15, 11]], ['E']] },
]
export function build(room) {
  const map = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => (!x || !y || x === COLS - 1 || y > 11 ? '#' : '.')))
  let start, exit
  for (const token of room.room.split(' ')) {
    const [x, y, w = 1, h = 1] = token.slice(1).split(',').map(Number)
    if (token[0] === 'S') { start = [x, y]; continue }
    if (token[0] === 'E') { exit = [x, y]; continue }
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) map[j][i] = token[0]
  }
  return { map, start, exit, limit: Math.round(room.time * 60) }
}
const PLATE = { A: 'a', B: 'b', C: 'c', q: 'a', r: 'b', t: 'c' }
export const body = (place) => ({ x: place.start[0] * T + 5, y: place.start[1] * T + T - TALL, vy: 0, ground: true, late: 0, on: -1, face: 1, moving: false, dead: false, held: '' })
const touches = (b, x, y) => b.x < x * T + T && b.x + WIDE > x * T && b.y < y * T + T && b.y + TALL > y * T
export function isSolid(place, b, x, y) {
  const k = place.map[y]?.[x] ?? '#'
  if (k === '#') return true
  const plate = PLATE[k]
  if (!plate) return false
  const on = b.held.includes(plate)
  return k < 'a' ? !on : on
}
const ghostAt = (past, t) => past[Math.min(t, past.length - 1)]
function blocked(place, b, old) {
  for (let y = Math.floor(b.y / T); y <= Math.floor((b.y + TALL - 0.01) / T); y++) for (let x = Math.floor(b.x / T); x <= Math.floor((b.x + WIDE - 0.01) / T); x++) if (isSolid(place, b, x, y) && !(PLATE[place.map[y]?.[x]] && touches(old, x, y))) return [x, y]
  return null
}
// One sixtieth of a second. It gives the same result every time, so past runs replay exactly.
export function tick(place, b, t, runs, dir, jump, tap) {
  const old = { x: b.x, y: b.y }
  const push = (dx, dy) => {
    b.x += dx; let hit = blocked(place, b, old)
    if (hit) b.x = dx > 0 ? hit[0] * T - WIDE : hit[0] * T + T
    b.y += dy; hit = blocked(place, b, old)
    if (!hit) return false
    b.y = dy > 0 ? hit[1] * T - TALL : hit[1] * T + T
    return true
  }
  // Ride along with the past self underfoot.
  if (b.on >= 0 && runs[b.on]) { const now = ghostAt(runs[b.on], t), was = ghostAt(runs[b.on], t - 1); push(now[0] - was[0], 0); if (now[1] !== was[1]) push(0, now[1] - TALL - b.y) }
  b.late = b.ground ? 6 : b.late - 1
  if (tap && b.late > 0) { b.vy = -LEAP; b.ground = false; b.late = 0; b.on = -1; b.jumped = true }
  if (!jump && b.vy < -170) b.vy = -170
  b.vy = Math.min(620, b.vy + PULL * TICK)
  b.moving = dir !== 0; if (dir) b.face = dir
  const feet = b.y + TALL
  const hit = push(dir * SPEED * TICK, b.vy * TICK)
  b.ground = false; b.on = -1
  if (hit) { if (b.vy > 0) b.ground = true; b.vy = 0 }
  if (b.vy >= 0 && !b.ground) runs.forEach((past, i) => {
    const g = ghostAt(past, t)
    if (b.x < g[0] + WIDE && b.x + WIDE > g[0] && feet <= g[1] + 7 && b.y + TALL >= g[1] - 0.01 && !b.ground) { b.y = g[1] - TALL; b.vy = 0; b.ground = true; b.on = i }
  })
  // Plates are held by you and by every past self.
  let held = ''
  for (const [x, y] of [[b.x, b.y], ...runs.map((past) => ghostAt(past, t))]) { const k = place.map[Math.floor((y + TALL - 1) / T)]?.[Math.floor((x + WIDE / 2) / T)]; if (k && 'abc'.includes(k) && (y + TALL) % T < 1) held += k }
  b.held = held
  for (let x = Math.floor((b.x + 4) / T); x <= Math.floor((b.x + WIDE - 4) / T); x++) if (place.map[Math.floor((b.y + TALL - 1) / T)]?.[x] === 'x') b.dead = true
  b.home = touches({ x: b.x, y: b.y }, ...place.exit) && Math.abs(b.x + WIDE / 2 - place.exit[0] * T - T / 2) < 12
  return b
}

export default function pastPaws(api) {
  const { art, fx, W, score, end, beep, say, save, load } = api
  let stars, n, place, me, t, runs, now, clock, held, keys, tapped, won, got, scene, sad, flash
  const total = () => stars.reduce((a, b) => a + b, 0)
  function open(i) { n = i; place = build(ROOMS[n]); runs = []; scene = null; won = 0; sad = 0; begin(); say(`Room ${n + 1}. ${ROOMS[n].name}`) }
  function begin() { me = body(place); t = 0; now = [[me.x, me.y, 1, 0]]; clock = 0; tapped = false; flash = 0.35 }
  function loop() { if (won > 0 || t < 20) return; runs.push(now); if (runs.length > 6) runs.shift(); beep(300, 0.1); beep(450, 0.2); begin(); say(`Run ${runs.length + 1}`) }
  const canGo = (d) => (d < 0 ? n > 0 : n < ROOMS.length - 1 && stars[n] > 0)
  const go = (d) => { if (canGo(d) && !(won > 0)) { open(n + d); beep(500, 0.06) } }
  const jumpNow = () => { tapped = true }
  const dir = () => { let d = 0; for (const k of [...held.values(), ...keys]) { if (k === 'left') d = -1; if (k === 'right') d = 1 } return d }
  const holds = (k) => keys.has(k) || [...held.values()].includes(k)
  const HEX = { a: '#ff7a8a', b: '#5fd0ff', c: '#8ff0a0' }
  function paint() {
    scene = document.createElement('canvas'); scene.width = scene.height = 1200; const c = scene.getContext('2d'); c.scale(2, 2)
    const sky = c.createLinearGradient(0, 0, 0, 480), look = [['#2b2d6e', '#8a5aa8', '#ffb08a'], ['#17406a', '#3a8fa0', '#c8f0c0'], ['#3a1f5e', '#a8508a', '#ffc070']][Math.floor(n / 4)]
    look.forEach((h, i) => sky.addColorStop(i / 2, h)); c.fillStyle = sky; c.fillRect(0, 0, W, W)
    c.fillStyle = 'rgba(255,246,200,.9)'; c.beginPath(); c.arc(450, 150, 38, 0, 7); c.fill()
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + art.noise(i) * 0.5})`; c.fillRect(art.noise(i + 50) * W, 80 + art.noise(i + 90) * 160, 2, 2) }
    for (const [y, hex, k] of [[330, 'rgba(40,30,90,.28)', 60], [390, 'rgba(30,20,80,.38)', 40]]) { c.fillStyle = hex; c.beginPath(); c.moveTo(0, 480); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x / 70 + y + n) * k * 0.5 + Math.sin(x / 31 + n) * k * 0.2); c.lineTo(W, 480); c.fill() }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const k = place.map[y][x], px = x * T, py = TOP + y * T
      if (k === '#') { c.fillStyle = (x * 7 + y * 3) % 5 ? '#4a3a78' : '#524184'; c.fillRect(px, py, T + 0.5, T + 0.5); c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.roundRect(px + 4 + art.noise(x + y * 20) * 8, py + 9 + art.noise(x * 3 + y) * 8, 11, 6, 3); c.fill(); if (y && place.map[y - 1][x] !== '#') { c.fillStyle = '#5fc87a'; c.fillRect(px, py, T + 0.5, 8); c.fillStyle = '#8fe89a'; c.fillRect(px, py, T + 0.5, 3); c.fillStyle = '#5fc87a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(px + 4 + i * 8, py + 8, 3.5, 0, 7); c.fill() } } }
      if (k === 'x') { c.fillStyle = '#e85a7a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px + i * 10, py + T); c.lineTo(px + i * 10 + 5, py + 8); c.lineTo(px + i * 10 + 10, py + T); c.fill() } }
    }
  }
  function fox(g, x, y, face, moving, up, time, faint) {
    const c = g.raw; c.save(); c.translate(x + WIDE / 2, TOP + y + TALL); c.scale(face, 1); if (faint) c.globalAlpha = 0.62
    const main = faint ?? '#ff8a3d', leg = moving && !up ? Math.sin(time * 22) * 4 : 0
    c.fillStyle = main; c.beginPath(); c.ellipse(-14, -10 + Math.sin(time * 6) * 2, 11, 6, 0.5, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-21, -13 + Math.sin(time * 6) * 2, 4, 0, 7); c.fill()
    c.strokeStyle = faint ? '#dff6ff' : '#4a2320'; c.lineWidth = 4; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -5); c.lineTo(s * 5 + (up ? s * 4 : s * leg), -1); c.stroke() }
    g.fillStyle = main; g.beginPath(); g.ellipse(0, -10, 11, 8, 0, 0, 7); g.fill(); g.beginPath(); g.arc(5, -17, 9.5, 0, 7); g.fill()
    c.fillStyle = main; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(5 + s * 8, -20); c.lineTo(5 + s * 7, -32); c.lineTo(5 + s, -25); c.fill() }
    c.fillStyle = '#fff4e0'; c.beginPath(); c.ellipse(9, -13.5, 6, 4, 0, 0, 7); c.fill(); c.fillStyle = '#2b1f3a'; c.beginPath(); c.arc(15, -15, 2, 0, 7); c.arc(7, -19, 2, 0, 7); c.fill(); c.restore()
  }
  const PAD = [['left', 8, 122], ['right', 138, 122], ['loop', 276, 130], ['jump', 422, 170]]
  return {
    multi: true,
    state: () => ({ n, place, me, t, runs, won, stars, now }),
    start() { stars = (load() ?? []).slice(0, ROOMS.length); while (stars.length < ROOMS.length) stars.push(0); held = new Map(); keys = new Set(); score(total()); let i = stars.indexOf(0); if (i < 0) i = Math.max(0, stars.findIndex((s) => s < 3)); open(i) },
    update(dt) {
      flash -= dt; sad -= dt
      if (won > 0) { won -= dt; if (won <= 0) { if (n === ROOMS.length - 1) return end(`You have ${total()} of ${ROOMS.length * 3} stars. Use fewer runs to earn more.`); open(n + 1) } return }
      clock += dt
      while (clock >= TICK) {
        clock -= TICK; t++
        const was = me.held
        tick(place, me, t, runs, dir(), holds('jump'), tapped)
        if (me.jumped) { me.jumped = false; tapped = false; beep(430, 0.08, 'triangle') } else if (me.late < -8) tapped = false
        if (me.held.length > was.length) beep(620, 0.08)
        now.push([me.x, me.y, me.face, me.moving ? 1 : 0])
        if (me.dead) { fx.puff(me.x + 10, TOP + me.y + 10, '#ff8a3d', 12); fx.shake(8); beep(150, 0.2, 'sawtooth'); sad = 1; begin(); return }
        if (me.home) {
          const used = runs.length + 1, par = ROOMS[n].plan.length
          got = used <= par ? 3 : used === par + 1 ? 2 : 1; stars[n] = Math.max(stars[n], got); save(stars); score(total()); won = 1.5; fx.burst(me.x + 10, TOP + me.y + 10, '#ffe27a', 24); beep(660, 0.15); beep(880, 0.35); say(`${got} of 3 stars`); return
        }
        if (t >= place.limit) { loop(); return }
      }
    },
    draw(g) {
      const c = g.raw; if (!scene) paint(); c.drawImage(scene, 0, 0, W, W)
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const k = place.map[y][x], px = x * T, py = TOP + y * T, plate = PLATE[k]
        if ('abc'.includes(k)) { const down = me.held.includes(k); c.fillStyle = 'rgba(20,12,60,.5)'; c.fillRect(px + 1, py + T - 4, T - 2, 4); g.fillStyle = HEX[k]; g.beginPath(); g.roundRect(px + 3, py + T - (down ? 4 : 9), T - 6, down ? 4 : 9, 3); g.fill() }
        else if (plate) {
          const full = isSolid(place, me, x, y)
          c.globalAlpha = full ? 1 : 0.28
          if (k < 'a') { c.fillStyle = HEX[plate]; c.fillRect(px + 7, py, 16, T); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(px + 10, py, 4, T); c.fillStyle = 'rgba(20,12,60,.3)'; c.fillRect(px + 7, py + T - 3, 16, 3) } else { c.fillStyle = HEX[plate]; c.beginPath(); c.roundRect(px + 1, py, T - 2, 11, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(px + 4, py + 2, T - 8, 3) }
          c.globalAlpha = 1
        }
      }
      const [ex, ey] = place.exit, hx = ex * T + 15, hy = TOP + ey * T + T; art.glow(g, hx, hy - 16, 48, '#ffe27a'); g.fillStyle = '#8a5a3a'; g.beginPath(); g.arc(hx, hy - 16, 19, Math.PI, 0); g.lineTo(hx + 19, hy); g.lineTo(hx - 19, hy); g.closePath(); g.fill(); c.fillStyle = '#ffd86a'; c.beginPath(); c.arc(hx, hy - 14, 12, Math.PI, 0); c.lineTo(hx + 12, hy); c.lineTo(hx - 12, hy); c.fill()
      runs.forEach((past, i) => { const p = ghostAt(past, t), was = ghostAt(past, t - 1) ?? p; fox(g, p[0], p[1], p[2], p[3] && t < past.length, p[1] < was[1] - 0.5, t / 60 + i, ['#9fe0ff', '#c8b0ff', '#a0f0d0', '#ffb8dc'][i % 4]); art.text(g, i + 1, p[0] + 10, TOP + p[1] - 12, 14) })
      if (!(won > 0 && won < 1)) fox(g, me.x, me.y, me.face, me.moving, !me.ground, t / 60)
      if (flash > 0 && !api.calm) { c.fillStyle = `rgba(200,240,255,${flash})`; c.fillRect(0, TOP, W, 420) }
      // Time bar and room details
      c.fillStyle = '#10163a'; c.fillRect(0, 0, W, TOP); c.fillRect(0, 468, W, 132)
      for (const [d, x] of [[-1, 6], [1, 46]]) { const ok = canGo(d); c.fillStyle = ok ? '#3b4892' : '#1c2452'; c.beginPath(); c.roundRect(x, 4, 36, 34, 9); c.fill(); c.fillStyle = ok ? '#ffffff' : '#56609a'; c.beginPath(); c.moveTo(x + 18 + d * 8, 21); c.lineTo(x + 18 - d * 6, 12); c.lineTo(x + 18 - d * 6, 30); c.fill() }
      art.text(g, `${n + 1}. ${ROOMS[n].name}`, 94, 29, 20, 'left'); art.text(g, `Run ${runs.length + 1}`, W - 118, 29, 19, 'right', runs.length + 1 > ROOMS[n].plan.length ? '#ffb08a' : '#ffffff'); art.text(g, `3 stars: ${ROOMS[n].plan.length}`, W - 12, 29, 18, 'right', '#ffe27a')
      const left = 1 - t / place.limit; c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(0, TOP - 7, W, 7); c.fillStyle = left < 0.25 ? '#ff7a6a' : '#5fd0ff'; c.fillRect(0, TOP - 7, W * left, 7)
      for (const [k, x, w] of PAD) { const on = holds(k); g.fillStyle = k === 'loop' ? '#ffc93c' : on ? '#5a6ad0' : '#33408a'; g.beginPath(); g.roundRect(x, 480, w, 108, 20); g.fill(); const mx = x + w / 2; c.fillStyle = k === 'loop' ? '#1a1a3a' : '#ffffff'; c.strokeStyle = c.fillStyle
        if (k === 'loop') { c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(mx, 519, 17, -0.6, 4.6); c.stroke(); c.beginPath(); c.moveTo(mx - 11, 497); c.lineTo(mx + 5, 502); c.lineTo(mx - 8, 513); c.fill(); c.font = '700 20px Fredoka, system-ui'; c.textAlign = 'center'; c.fillText('New run', mx, 570) } else { const a = { left: Math.PI, right: 0, jump: -Math.PI / 2 }[k]; c.save(); c.translate(mx, k === 'jump' ? 522 : 534); c.rotate(a); c.beginPath(); c.moveTo(22, 0); c.lineTo(-12, -20); c.lineTo(-12, 20); c.closePath(); c.fill(); c.restore(); if (k === 'jump') { c.font = '700 20px Fredoka, system-ui'; c.textAlign = 'center'; c.fillText('Jump', mx, 570) } } }
      const tip = sad > 0 ? 'Mind the thorns' : n === 0 ? (runs.length ? 'Your past self holds the door. Go!' : me.held ? 'Now press New run' : 'Stand on the pink plate') : runs.length === 0 && t < 240 ? ROOMS[n].tip : ''
      if (tip) art.text(g, tip, 300, 116, 25, 'center', '#ffe27a')
      if (won > 0) { c.fillStyle = 'rgba(16,22,58,.85)'; c.beginPath(); c.roundRect(170, 210, 260, 110, 26); c.fill(); art.text(g, '★'.repeat(got) + '☆'.repeat(3 - got), 300, 290, 70, 'center', '#ffc93c') }
    },
    down(x, y) {
      const id = this.pointer
      if (y < TOP) { if (x < 88) go(x < 44 ? -1 : 1); return }
      if (y < 470) { held.set(id, 'jump'); return jumpNow() }
      const hit = PAD.find(([, a, w]) => x >= a - 6 && x < a + w + 8)?.[0]
      if (hit === 'loop') return loop()
      if (hit) { held.set(id, hit); if (hit === 'jump') jumpNow() }
    },
    move(x, y) { const k = held.get(this.pointer); if (k !== 'left' && k !== 'right' || y < 440) return; held.set(this.pointer, x < 134 ? 'left' : 'right') },
    up(cancelled) { if (cancelled) { held.clear(); keys.clear() } else held.delete(this.pointer) },
    key(k, isDown) {
      const name = { arrowleft: 'left', arrowright: 'right', arrowup: 'jump', ' ': 'jump' }[k]
      if (name) { if (isDown) { keys.delete(name); keys.add(name); if (name === 'jump') jumpNow() } else keys.delete(name); return }
      if (!isDown) return
      if (k === '1') go(-1)
      if (k === '2') go(1)
      if (k === 'm') loop()
      if (k === 'l') { runs = []; begin() }
    },
  }
}
