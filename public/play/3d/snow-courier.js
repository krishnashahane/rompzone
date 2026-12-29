// 3D view of Snow Courier. The rules live in ../snow-courier.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, X = (x) => (x - 300) * K
  const snow = w.block(140, 1, 150, w.land, 0.1); w.put(scene, snow, 0, -0.5, -45)
  const noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  const pine = w.pine('#3a9a78', true), bump = w.bake((g) => w.put(g, w.ball(1, '#e2edfb', 1.6, 0.22, 1)), 1), rock = w.bake((g) => { w.put(g, w.gem(0.8, '#8e9ac4'), 0, 0.3); w.put(g, w.ball(0.62, '#ffffff', 1, 0.4, 1), 0, 0.85) }, 0.9)
  const side = Array.from({ length: 34 }, (_, i) => { const o = i % 9 === 4 ? rock() : pine(); o.scale.setScalar(1.2 + noise(i) * 0.9); scene.add(o); return { o, x: (i % 2 ? 1 : -1) * (12.2 + noise(i + 4) * 11), z: i * 1.9 } })
  const bumps = Array.from({ length: 26 }, (_, i) => { const o = bump(); o.castShadow = false; o.scale.setScalar(0.5 + noise(i + 2)); scene.add(o); return { o, x: -10 + noise(i + 8) * 20, z: i * 2.4 } })
  for (let i = 0; i < 9; i++) { const o = w.gem(9 + noise(i) * 7, w.mat(i % 2 ? '#a9bfe8' : '#bccff0', 1, { flatShading: true })); o.castShadow = false; w.put(scene, o, -52 + i * 13, 0, -66 - noise(i + 3) * 8, 0, i, 0.2) }
  const flakes = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 420 }, (_, i) => (i % 3 === 1 ? noise(i) * 12 : i % 3 ? -noise(i) * 34 + 6 : noise(i) * 30 - 15)), 3)), new T.PointsMaterial({ color: '#ffffff', size: 0.13, transparent: true, opacity: 0.9 })); flakes.frustumCulled = false; scene.add(flakes)
  const trees = w.crowd(() => pine())
  const flag = (hex) => w.bake((g) => { w.put(g, w.rod(0.07, 0.07, 2.4, '#ffffff', 8), 0, 1.2); w.put(g, w.flat([[0, 0], [1, 0.28], [0, 0.62]], 0.05, hex), 0.05, 1.7); w.put(g, w.ball(0.12, '#ffc93d'), 0, 2.45) })
  const flags = { todo: flag('#ff4f5e'), ok: flag('#1fc27a'), miss: flag('#a8a8c8') }
  const poles = w.crowd((k) => { const [a, b] = [flags[k](), flags[k]()], o = w.group(a, b), beam = w.mesh(new T.PlaneGeometry(1, 0.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: k === 'ok' ? '#5affa8' : k === 'todo' ? '#ff8a9a' : '#c0c0d8', transparent: true, opacity: 0.4, depthWrite: false })); beam.castShadow = false; beam.position.y = 0.04; o.add(beam); o.userData.parts = [a, b, beam]; return o }, (g) => g.look)
  const ramps = w.crowd(() => { const o = w.group(), k = w.flat([[-1.2, 0], [1.1, 0], [1.1, 0.95]], 2.3, '#3f9aff'); w.put(o, k, 0, 0, 0, 0, Math.PI / 2); for (const s of [-0.5, 0.5]) w.put(o, w.block(0.24, 0.05, 2.3, '#ffffff', 0.01), s, 0.52, 0, 0.392); return o })
  const prizes = w.crowd((k) => w.prize(k), (p) => p.kind)
  const sled = w.group(), rider = w.group(); scene.add(sled)
  for (const s of [-1, 1]) { w.put(sled, w.block(0.12, 0.1, 2, '#8a4b2a', 0.04), s * 0.42, 0.1); w.put(sled, w.ring(0.22, 0.05, '#8a4b2a', Math.PI / 2), s * 0.42, 0.32, -1, 0, Math.PI / 2, -Math.PI / 2) }
  w.put(sled, w.block(1.05, 0.2, 1.6, w.skin), 0, 0.4)
  w.put(sled, rider, 0, 0.5)
  w.put(rider, w.bake((g) => { w.put(g, w.block(0.78, 0.62, 0.66, '#e8a862'), 0, 0.3, 0.42); w.put(g, w.block(0.8, 0.64, 0.14, '#ff5a8a'), 0, 0.3, 0.42); w.put(g, w.block(0.14, 0.64, 0.68, '#ff5a8a'), 0, 0.3, 0.42); w.put(g, w.rod(0.26, 0.36, 0.7, '#2f7be0'), 0, 0.35, -0.3); w.put(g, w.ball(0.29, '#ffd3a6'), 0, 0.95, -0.3); w.put(g, w.ball(0.31, '#1fc27a', 1, 0.8, 1), 0, 1.07, -0.28); w.put(g, w.ball(0.12, '#ffffff'), 0, 1.38, -0.28); w.put(g, w.ring(0.25, 0.09, '#ff5a8a'), 0, 0.72, -0.3, Math.PI / 2); for (const s of [-1, 1]) w.put(g, w.rod(0.09, 0.09, 0.55, '#2f7be0', 8), s * 0.36, 0.48, -0.5, -0.9) })())
  const scarf = w.block(0.16, 0.05, 0.8, '#ff5a8a', 0.02); w.put(rider, scarf, 0.1, 0.78, 0.2)
  w.mood('snow', true)
  let camX = 0

  return {
    map: () => w.spot(sled.position.x, sled.position.y + 0.9, 0),
    pick(px, py) { return [w.under(px, Math.max(py, 330), 0)[0] / K + 300, py] },
    draw() {
      const s = game.state(), at = s.sled.y * K, Z = (y) => -(y * K - at)
      w.mood(['snow', 'sunset', 'night'][Math.floor(s.sled.y / 9000) % 3])
      for (const p of side) p.o.position.set(p.x, 0, ((p.z + at) % 64.6) - 56)
      for (const p of bumps) p.o.position.set(p.x, 0, ((p.z + at) % 62) - 54)
      flakes.position.z = (w.time * 3) % 6; flakes.position.y = -((w.time * 1.6) % 3)
      trees(s.trees, (o, t) => { o.scale.set(t.r / 19, t.r / 27, t.r / 19); o.position.set(X(t.x), 0, Z(t.y)) })
      for (const g of s.gates) { const look = g.done ? (g.ok ? 'ok' : 'miss') : 'todo'; g.look ??= look; if (g.look !== look) g.look = look }
      // A gate changes colour once passed, so each colour is its own entry.
      poles(s.gates.map((g) => (g.marks ??= {})[g.look] ??= { look: g.look, g }), (o, { g }) => { const [a, b, beam] = o.userData.parts, h = g.w * K / 2; o.position.set(X(g.x), 0, Z(g.y)); a.position.x = -h; a.rotation.y = Math.PI + Math.sin(w.time * 5) * 0.12; b.position.x = h; b.rotation.y = Math.sin(w.time * 5) * 0.12; beam.scale.x = h * 2 })
      ramps(s.ramps, (o, q) => o.position.set(X(q.x), 0, Z(q.y)))
      prizes(s.prizes, (o, q) => { o.position.set(X(q.x), 0.75 + Math.sin(w.time * 4 + q.y) * 0.1, Z(q.y)); o.rotation.y = w.time * 2.4 })
      const up = s.air > 0 ? Math.sin((1 - s.air / 0.85) * Math.PI) * 2.6 : 0, lean = s.sled.vx / 480
      sled.position.set(X(s.sled.x), up, 0); sled.rotation.set(s.air > 0 ? (s.air - 0.42) * 0.9 : 0, -lean * 0.6, -lean * 0.22); rider.rotation.z = -lean * 0.3; scarf.rotation.set(Math.sin(w.time * 14) * 0.2, lean * 0.8, 0)
      camX += (sled.position.x * 0.62 - camX) * 0.1
      w.look(camX, 7.2 + up * 0.25, 7.8, camX + (sled.position.x - camX) * 0.3, 0, -5.5); w.aim(sled.position.x * 0.5, -7, 16)
    },
  }
}
