// 3D view of Acorn Storm. The rules live in ../acorn-storm.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, first = game.state(), HALF = first.SIZE / 2, X = (x) => (x - HALF) * K, FOES = first.FOES, noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  w.put(scene, w.block(170, 1, 170, w.land, 0.2), 0, -0.5)
  // The wood: trees round the edge, plants, mushrooms and fallen leaves inside.
  const spots = (n, seed, size = 1, room = 48) => Array.from({ length: n }, (_, i) => [(noise(i + seed) - 0.5) * room, 0, (noise(i + seed + 500) - 0.5) * room, size * (0.7 + noise(i + seed + 900) * 0.6), i])
  const edge = (n, seed, from, deep) => Array.from({ length: n }, (_, i) => { const a = i / n * 4, side = Math.floor(a), t = (a - side) * 2 - 1, d = from + noise(i + seed) * deep, q = t * (from + 4); return [side === 0 ? q : side === 1 ? d : side === 2 ? -q : -d, 0, side === 0 ? -d : side === 1 ? q : side === 2 ? d : -q, 1 + noise(i + seed + 40) * 0.9, i] })
  w.field(w.oak('#d8743a'), edge(54, 1, 27.5, 5)); w.field(w.oak('#e8a83a'), edge(60, 70, 29, 9)); w.field(w.oak('#b84a3a'), edge(50, 130, 28, 7)); w.field(w.pine('#2f8a6a'), edge(70, 200, 30, 14))
  w.field(w.tuft('#7fd858'), spots(150, 3, 1.5)); w.field(w.flowers('#ffd95a'), spots(26, 11, 1.2)); w.field(w.flowers('#ff9fd0'), spots(26, 17, 1.2)); w.field(w.bush('#4fae58'), spots(16, 23, 0.8))
  w.field(w.bake((g) => { w.put(g, w.rod(0.09, 0.13, 0.4, '#fff0d8', 10), 0, 0.2); w.put(g, w.ball(0.36, '#ff5a4a', 1, 0.62, 1), 0, 0.42); for (let i = 0; i < 4; i++) w.put(g, w.ball(0.07, '#ffffff'), Math.cos(i * 1.6) * 0.2, 0.6, Math.sin(i * 1.6) * 0.2) }), spots(24, 31, 1.2))
  for (const [i, hex] of ['#ff9a3d', '#e8553a', '#ffc93c'].entries()) w.field(w.bake((g) => { w.put(g, w.flat([[0, -0.2], [0.14, 0], [0, 0.22], [-0.14, 0]], 0.01, hex), 0, 0.05, 0, -1.45) }), spots(70, 50 + i * 31, 1.1))
  const log = w.bake((g) => { w.put(g, w.rod(0.42, 0.42, 5.6, '#9a6238', 12), 0, 0.4, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) w.put(g, w.rod(0.35, 0.35, 0.04, '#f0c890', 12), s * 2.82, 0.4, 0, 0, 0, Math.PI / 2) }, 0.9), fence = []
  for (let i = -4; i < 5; i++) for (const s of [-1, 1]) { fence.push([i * 5.8, 0, s * 25.6, 1, 0], [s * 25.6, 0, i * 5.8, 1, Math.PI / 2]) } w.field(log, fence)

  const cloudFoe = (hex, dark, kind) => w.bake((g) => {
    for (const [x, y, z, r] of [[0, 0.1, 0, 0.82], [-0.62, -0.1, 0, 0.6], [0.62, -0.1, 0, 0.6], [0, -0.15, 0.4, 0.62], [0.2, 0.5, -0.05, 0.5], [-0.35, 0.4, 0, 0.45]]) w.put(g, w.ball(r, y < 0 ? dark : hex), x, y, z)
    for (const s of [-1, 1]) { w.put(g, w.ball(0.25, '#ffffff'), s * 0.32, 0.22, 0.76); w.put(g, w.ball(0.14, '#231a4d'), s * 0.3, 0.2, 0.93); w.put(g, w.block(0.46, 0.13, 0.14, '#231a4d', 0.03), s * 0.32, 0.5, 0.86, 0, 0, s * 0.45) }
    if (kind === 'gust') for (const s of [-1, 1]) w.put(g, w.ring(0.4, 0.08, '#ffffff', 4), s * 1, -0.35, 0, 0, 0, s)
    if (kind === 'hail') for (let i = 0; i < 6; i++) w.put(g, w.gem(0.22, '#e8f8ff'), Math.cos(i) * 0.8, -0.55 - (i % 2) * 0.2, Math.sin(i) * 0.5)
    if (kind === 'boss') { for (const s of [-1, 0, 1]) w.put(g, w.flat([[0.1, 0.5], [-0.28, -0.06], [-0.02, -0.06], [-0.1, -0.6], [0.28, 0.1], [0.03, 0.1]], 0.1, w.lamp('#ffe85a', 2.6)), s * 0.6, -0.75, 0.3); for (const s of [-1, 1]) w.put(g, w.rod(0.02, 0.18, 0.7, '#ffc93c', 8), s * 0.55, 1.05, 0, 0, 0, -s * 0.4) }
  }, 0.85)
  const looks = { puff: cloudFoe('#b9c8f8', '#8898d8', 'puff'), gust: cloudFoe('#9ff4e8', '#58c0c0', 'gust'), hail: cloudFoe('#7f90e8', '#4f5cb8', 'hail'), boss: cloudFoe('#7a62c8', '#46347e', 'boss') }
  const foes = w.crowd((k) => looks[k](), (f) => f.kind)
  const nuts = w.crowd(w.bake((g) => { w.put(g, w.ball(0.24, '#d8843a', 1, 1.25, 1)); w.put(g, w.ball(0.29, '#7a4624', 1, 0.62, 1), 0, 0.2); w.put(g, w.rod(0.03, 0.03, 0.2, '#7a4624', 6), 0, 0.44) }))
  const gems = w.crowd(() => { const o = w.gem(0.26, w.lamp('#ffe04a', 2.3)); o.castShadow = false; return o })
  const leaves = w.crowd(w.bake((g) => { w.put(g, w.flat([[0, -0.5], [0.32, 0], [0, 0.55], [-0.32, 0]], 0.05, w.lamp('#ff8f2f', 1.4)), 0, 0, 0, -Math.PI / 2); w.put(g, w.rod(0.03, 0.03, 0.9, '#a84a2a', 5), 0, 0.05, 0, Math.PI / 2) })), bolts = w.crowd(() => { const o = w.group(), m = w.lamp('#fff3a0', 5); for (let i = 0; i < 6; i++) w.put(o, w.rod(0.1, 0.1, 2.3, m, 6), i % 2 ? 0.35 : -0.35, 1 + i * 2, 0, 0, 0, i % 2 ? 0.45 : -0.45).castShadow = false; return o })
  const bars = w.crowd(() => { const o = w.group(); w.put(o, w.block(3, 0.3, 0.1, '#231a4d', 0.04)); const b = w.block(2.8, 0.2, 0.14, w.lamp('#ff5a5a', 1)); o.add(b); o.userData.b = b; return o })

  const me = w.group(), body = w.group(); me.add(body); scene.add(me)
  w.put(body, w.bake((g) => { const fur = '#e07a34', pale = '#ffe6c0'; w.put(g, w.ball(0.46, fur, 0.95, 1.1, 0.9), 0, 0.5); w.put(g, w.ball(0.33, pale, 0.85, 1.1, 0.6), 0, 0.45, 0.2); w.put(g, w.ball(0.42, fur, 1.06, 0.95, 1), 0, 1.16, 0.08); for (const s of [-1, 1]) { w.put(g, w.rod(0.02, 0.15, 0.36, fur, 8), s * 0.26, 1.6, 0, 0, 0, -s * 0.2); w.put(g, w.ball(0.13, '#ffffff'), s * 0.17, 1.22, 0.42); w.put(g, w.ball(0.085, '#231a4d'), s * 0.17, 1.22, 0.5); w.put(g, w.ball(0.14, pale), s * 0.11, 1.03, 0.42); w.put(g, w.ball(0.16, fur, 1, 0.6, 1.5), s * 0.24, 0.1, 0.14) } w.put(g, w.ball(0.07, '#4a2320'), 0, 1.12, 0.53); for (const [y, z, r] of [[0.45, -0.55, 0.28], [0.85, -0.78, 0.36], [1.32, -0.82, 0.4], [1.7, -0.62, 0.3]]) w.put(g, w.ball(r, y > 1.2 ? '#f09a4a' : '#d0662a'), 0, y, z) }, 0.75)())
  w.put(body, w.ring(0.33, 0.1, w.skin), 0, 0.86, 0.04, Math.PI / 2)
  const aura = w.ring(0.8, 0.04, w.lamp('#fff3a0', 1.6)); aura.rotation.x = Math.PI / 2; aura.castShadow = false; me.add(aura)
  const rain = new T.InstancedMesh(new T.CylinderGeometry(0.012, 0.012, 1.1, 4), new T.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.45 }), 160), pose = new T.Object3D(); rain.frustumCulled = false; rain.castShadow = false; scene.add(rain)
  w.mood('dusk', true); w.mood('day', true); scene.fog.near = 34; scene.fog.far = 66
  let px = 0, pz = 0, face = 0, cam = [X(first.me.x), X(first.me.y)], hearts = first.me.hearts, seen = 0

  return {
    map(x, y) { const s = game.state(), cx = Math.max(0, Math.min(s.SIZE - 600, s.me.x - 300)), cy = Math.max(0, Math.min(s.SIZE - 600, s.me.y - 300)); return w.spot(X(x + cx), 0.8, X(y + cy)) },
    draw() {
      const s = game.state(), t = w.time, x = X(s.me.x), z = X(s.me.y), dx = x - px, dz = z - pz; px = x; pz = z
      w.mood(s.time > 120 ? 'night' : s.time > 60 ? 'dusk' : 'day')
      if (Math.hypot(dx, dz) > 0.004 && Math.hypot(dx, dz) < 2) face += Math.atan2(Math.sin(Math.atan2(dx, dz) - face), Math.cos(Math.atan2(dx, dz) - face)) * 0.3
      me.position.set(x, 0, z); me.rotation.y = face; body.position.y = s.me.moving ? Math.abs(Math.sin(s.time * 12)) * 0.32 : 0; body.scale.y = 1 + Math.sin(s.time * (s.me.moving ? 24 : 4)) * 0.04
      body.visible = !(s.me.safe > 0 && s.me.safe < 1.1 && Math.floor(s.me.safe * 12) % 2); aura.visible = s.me.safe > 0; aura.scale.setScalar(1 + Math.sin(t * 8) * 0.08)
      if (s.me.hearts < hearts) w.burst(x, 1, z, '#ff5a6e', 26, { floor: 0.1 }); hearts = s.me.hearts
      foes(s.foes, (o, f) => { f.grow = Math.min(1, (f.grow ?? 0) + 0.05); const r = FOES[f.kind].r / 30 * 1.12 * f.grow * (f.flash > 0 ? 1.22 : 1); o.scale.set(r, r * (1 + Math.sin(t * 5 + f.seed) * 0.07), r); o.position.set(X(f.x), r * 1.15 + 0.2 + Math.sin(t * 4 + f.seed) * 0.12, X(f.y)); o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z) * 0.55 })
      bars(s.foes.filter((f) => f.kind === 'boss'), (o, f) => { o.position.set(X(f.x), 4.6, X(f.y)); o.userData.b.scale.x = Math.max(0.01, f.hp / f.full) })
      nuts(s.nuts, (o, q) => { o.position.set(X(q.x), 0.85, X(q.y)); o.rotation.set(q.life * 14, 0, q.life * 9) })
      gems(s.sparks, (o, q) => { o.position.set(X(q.x), 0.42 + Math.sin(t * 4 + q.x) * 0.1, X(q.y)); o.rotation.y = t * 3 + q.x })
      s.leaves.forEach((q, i) => { ring[i] ??= {}; ring[i].x = q[0]; ring[i].y = q[1] }); leaves(ring.slice(0, s.leaves.length), (o, q) => { o.position.set(X(q.x), 0.8, X(q.y)); o.rotation.y = s.turn * 7 })
      bolts(s.bolts, (o, b) => { o.position.set(X(b.x), 0, X(b.y)); o.scale.set(1 - b.age * 3, 1, 1); if (b.age < 0.03) w.burst(X(b.x), 0.6, X(b.y), '#fff3a0', 16, { floor: 0.1 }) })
      if (s.points > seen + 0.5 && s.foes.length) seen = s.points
      const many = w.calm ? 0 : Math.min(160, Math.round(20 + s.time)); rain.count = many; for (let i = 0; i < many; i++) { pose.position.set(cam[0] + (noise(i) - 0.5) * 34, 13 - ((t * 17 + noise(i + 9) * 16) % 16), cam[1] + (noise(i + 4) - 0.5) * 30); pose.rotation.z = 0.12; pose.updateMatrix(); rain.setMatrixAt(i, pose.matrix) } rain.instanceMatrix.needsUpdate = true
      cam[0] += (Math.max(-18, Math.min(18, x)) - cam[0]) * 0.12; cam[1] += (Math.max(-17, Math.min(18, z)) - cam[1]) * 0.12; if (Math.hypot(cam[0] - x, cam[1] - z) > 30) cam = [x, z]
      w.look(cam[0], 17.4, cam[1] + 12.6, cam[0], 0.4, cam[1] - 0.6); w.aim(cam[0], cam[1] - 2, 20)
    },
  }
}
const ring = []
