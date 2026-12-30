// 3D view of Meadow Duel. The rules live in ../meadow-duel.js.
export default function view(w, game) {
  const { T, scene } = w, { N, OX, OY, S } = game.state(), Q = 2.45, at = (k) => [(k % N - (N - 1) / 2) * Q, (Math.floor(k / N) - (N - 1) / 2) * Q], noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  w.put(scene, w.block(180, 1, 180, w.land, 0.2), 0, -0.95)
  w.put(scene, w.block(N * Q + 1.5, 1, N * Q + 1.5, '#b06c38', 0.25), 0, -0.52); w.put(scene, w.block(N * Q + 0.3, 0.5, N * Q + 0.3, '#5a3422', 0.1), 0, -0.2)
  const bed = [w.block(Q - 0.2, 0.5, Q - 0.2, w.mat('#6fce4a', 0.95), 0.18), w.block(Q - 0.2, 0.5, Q - 0.2, w.mat('#85dc5c', 0.95), 0.18), w.block(Q - 0.2, 0.5, Q - 0.2, w.mat('#ffcf4a', 0.8), 0.18), w.block(Q - 0.2, 0.5, Q - 0.2, w.mat('#ff8aa4', 0.8), 0.18)]
  const beds = Array.from({ length: N * N }, (_, k) => { const [x, z] = at(k), o = w.group(); const tile = bed[(k + Math.floor(k / N)) % 2].clone(); o.add(tile); o.userData = { tile, plain: tile.material }; w.put(scene, o, x, 0, z); return o })
  const blades = w.field(w.tuft('#a8ee70'), Array.from({ length: N * N * 3 }, (_, i) => { const [x, z] = at(i % (N * N)); return [x + (noise(i) - 0.5) * 1.5, 0.2, z + (noise(i + 200) - 0.5) * 1.5, 0.8, i] })); blades.castShadow = false
  const make = [null,
    () => { const o = w.group(); w.put(o, w.bake((g) => { w.put(g, w.rod(0.08, 0.1, 0.9, '#4fae4a', 8), 0, 0.45); for (const s of [-1, 1]) w.put(g, w.ball(0.3, '#62c852', 1.4, 0.28, 0.7), s * 0.36, 0.35, 0, 0, 0, s * 0.5) })()); const h = w.group(); w.put(h, w.bake((g) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const a = i * 0.571 + r * 0.28; w.put(g, w.ball(0.3, r ? '#ffc21f' : '#ff9a1f', 1.35, 0.72, 0.28), Math.cos(a) * (0.72 - r * 0.06), Math.sin(a) * (0.72 - r * 0.06), -0.06 + r * 0.08, 0, 0, a) } w.put(g, w.ball(0.52, '#8a4a26', 1, 1, 0.42), 0, 0, 0.1) })()); const e = w.eyes(0.17, 0.12); w.put(h, e, 0, 0.1, 0.32); const m = w.ring(0.13, 0.028, '#231a4d', Math.PI * 0.8); w.put(h, m, 0, -0.08, 0.34, 0, 0, Math.PI * 1.1); w.put(o, h, 0, 1.15, 0.05, -0.72); o.userData.head = h; return o },
    () => { const o = w.group(), h = w.group(); w.put(h, w.bake((g) => { w.put(g, w.turned([[0, -0.72], [0.26, -0.56], [0.55, -0.16], [0.66, 0.2], [0.56, 0.46], [0.28, 0.58], [0, 0.6]], '#ff2f52')); for (let i = 0; i < 18; i++) { const a = i * 2.4, y = -0.45 + (i / 18) * 0.85, r = y < -0.1 ? 0.62 + y * 0.6 : 0.66 - Math.max(0, y - 0.2) * 0.4; w.put(g, w.ball(0.045, '#ffe27a', 0.8, 1.3, 0.8), Math.cos(a) * r * 0.97, y, Math.sin(a) * r * 0.97) } for (let i = 0; i < 6; i++) w.put(g, w.ball(0.24, '#4fc24a', 1.4, 0.25, 0.6), Math.cos(i * 1.047) * 0.3, 0.62, Math.sin(i * 1.047) * 0.3, 0, -i * 1.047, -0.2); w.put(g, w.rod(0.05, 0.06, 0.3, '#4fae4a', 7), 0, 0.78) }, 0.35)()); w.put(h, w.eyes(0.19, 0.13), 0, 0.14, 0.58, -0.2); const m = w.ring(0.14, 0.03, '#5a1030', Math.PI * 0.8); w.put(h, m, 0, -0.06, 0.64, -0.2, 0, Math.PI * 1.1); w.put(o, h, 0, 0.78, 0, -0.35); o.userData.head = h; return o },
    w.bake((g) => { w.put(g, w.gem(0.85, '#a8b0d4'), 0, 0.35, 0, 0.3, 0.5); w.put(g, w.gem(0.5, '#8e98c4'), 0.55, 0.15, 0.4); w.put(g, w.ball(0.4, '#7ad05a', 1.2, 0.3, 1), -0.1, 0.95) }, 0.95)]
  const things = w.crowd((v) => make[v](), (q) => q.v), known = new Map()
  const cursor = w.group(); for (const [x, z, a, b] of [[0, -1.1, 2.4, 0.14], [0, 1.1, 2.4, 0.14], [-1.1, 0, 0.14, 2.4], [1.1, 0, 0.14, 2.4]]) w.put(cursor, w.block(a, 0.14, b, w.lamp('#ffffff', 1.3), 0.04), x, 0.32, z); scene.add(cursor)
  const around = (n, seed, from, deep) => Array.from({ length: n }, (_, i) => { const a = noise(i + seed) * 6.283, d = from + noise(i + seed + 50) * deep; return [Math.cos(a) * d, -0.45, Math.sin(a) * d, 0.9 + noise(i + seed + 90) * 0.7, i] })
  w.field(w.oak(), around(44, 1, 16, 24)); w.field(w.oak('#86cc3f'), around(30, 200, 17, 24)); w.field(w.bush('#4fb84c'), around(26, 400, 12.6, 14)); for (const [i, hex] of ['#ff8fc8', '#ffffff', '#ffd95a', '#b99aff'].entries()) w.field(w.flowers(hex), around(60, 600 + i * 150, 11, 11)); w.field(w.tuft(), around(150, 1400, 10.8, 16))
  const fly = (hex) => { const o = w.group(), wings = [-1, 1].map((s) => { const q = w.ball(0.24, hex, 1, 0.08, 1.2); w.put(o, q, 0, 0, s * 0.22); return q }); o.add(w.rod(0.03, 0.03, 0.4, '#231a4d', 6)); o.children[2].rotation.z = Math.PI / 2; o.userData = wings; scene.add(o); return o }, flies = ['#ff9fd0', '#ffe27a', '#9fd8ff', '#ffffff'].map(fly)
  w.mood('day', true); scene.fog.near = 40; scene.fog.far = 84
  let board = null

  return {
    map(x, y) { return w.spot(((x - OX) / S - N / 2) * Q, 0.8, ((y - OY) / S - N / 2) * Q) },
    pick(px, py) { if (py < 104) return [px, py]; const [x, z] = w.under(px, py, 0.3); return [(x / Q + N / 2) * S + OX, Math.max(104, (z / Q + N / 2) * S + OY)] },
    draw() {
      const s = game.state(), t = w.time
      if (s.board !== board) { board = s.board; known.clear() }
      board.forEach((v, k) => { if (v && !known.has(k)) { known.set(k, { v, k, grow: 0 }); const [x, z] = at(k); if (v < 3) w.burst(x, 0.6, z, v === 1 ? '#ffc93c' : '#ff6f8f', 16, { speed: 4, floor: 0.25 }) } const o = beds[k], m = v === 1 ? bed[2].material : v === 2 ? bed[3].material : o.userData.plain; if (o.userData.tile.material !== m) o.userData.tile.material = m })
      things([...known.values()], (o, q) => { const [x, z] = at(q.k); q.grow = Math.min(1, q.grow + 0.055); const e = q.grow < 1 ? 1 + Math.sin(q.grow * Math.PI) * 0.35 : 1; o.position.set(x, 0.22, z); o.scale.setScalar(Math.max(0.01, q.grow * e) * 1.06); if (o.userData.head) { o.userData.head.rotation.z = Math.sin(t * 2 + q.k) * 0.1; o.rotation.y = Math.sin(t * 0.8 + q.k) * 0.14 } })
      cursor.visible = s.keys; const [cx, cz] = at(s.cursor[1] * N + s.cursor[0]); cursor.position.set(cx, 0, cz)
      flies.forEach((o, i) => { const a = t * 0.4 + i * 1.6; o.position.set(Math.cos(a) * (8.5 + i), 2 + Math.sin(t * 1.7 + i) * 0.6, Math.sin(a * 1.3) * 8); o.rotation.y = -a; o.userData.forEach((q, j) => { q.rotation.x = Math.sin(t * 16 + i) * 0.8 * (j ? 1 : -1) }) })
      w.look(0, 21, 12.6, 0, 0, -0.35); w.aim(0, 0, 14)
    },
  }
}
