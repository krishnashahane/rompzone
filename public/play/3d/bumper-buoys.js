// 3D view of Bumper Buoys. The rules live in ../bumper-buoys.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, X = (x) => (x - 300) * K, Z = (y) => (y - 330) * K
  const sea = w.water(90, 90, 44); sea.position.y = -0.75; sea.userData.high = 0.13
  const raft = w.group(); scene.add(raft)
  const wood = document.createElement('canvas'); wood.width = wood.height = 512
  const c = wood.getContext('2d')
  for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f5c98a' : '#e8b06c'; c.fillRect(i * 43, 0, 43, 512); c.fillStyle = 'rgba(120,60,30,.55)'; c.fillRect(i * 43, 0, 3, 512); for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(150,80,40,.22)'; c.fillRect(i * 43 + 8 + (k * 13) % 26, (i * 97 + k * 131) % 512, 3, 70) } }
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 9; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(256, 256, 104, 0, 7); c.stroke()
  const skin = new T.CanvasTexture(wood); skin.colorSpace = T.SRGBColorSpace; skin.anisotropy = 4
  const top = new T.Mesh(new T.CircleGeometry(1, 56), new T.MeshStandardMaterial({ map: skin, roughness: 0.8 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.005; top.receiveShadow = true
  const deck = w.group(top); w.put(deck, w.rod(1, 0.96, 0.6, '#b06a3a', 56), 0, -0.3); w.put(deck, w.ring(1, 0.028, '#ff5a6e'), 0, 0, 0, Math.PI / 2)
  raft.add(deck)
  const post = w.bake((g) => { w.put(g, w.rod(0.72, 0.8, 1.2, '#ff5a6e'), 0, 0.6); w.put(g, w.rod(0.74, 0.76, 0.34, '#ffffff'), 0, 0.65); w.put(g, w.ball(0.74, '#ffc93d', 1, 0.45, 1), 0, 1.2) })(); raft.add(post)
  const bar = w.group(); w.put(bar, w.bake((g) => { w.put(g, w.rod(0.3, 0.3, 5.9, '#ff5a6e', 16), 0, 0.5, 0, 0, 0, Math.PI / 2); for (const x of [-2, 0, 2]) w.put(g, w.rod(0.31, 0.31, 0.7, '#ffffff', 16), x, 0.5, 0, 0, 0, Math.PI / 2); for (const x of [-1, 1]) w.put(g, w.ball(0.32, '#ffc93d'), x * 2.95, 0.5); w.put(g, w.rod(0.3, 0.4, 0.9, '#8a5434'), 0, 0.3) })()); raft.add(bar)
  const buoys = [w.skin, w.mat('#ff5a55', 0.4)].map((paint) => {
    const o = w.group()
    w.put(o, w.ring(0.7, 0.3, paint), 0, 0.34, 0, Math.PI / 2)
    for (let i = 0; i < 4; i++) { const s = w.ring(0.7, 0.315, '#ffffff', 0.62); w.put(o, s, 0, 0.34, 0, Math.PI / 2, 0, i * Math.PI / 2) }
    const head = w.group(); w.put(o, head, 0, 0.35)
    w.put(head, w.ball(0.58, paint, 1, 1.05, 1), 0, 0.42); w.put(head, w.eyes(0.21, 0.17), 0, 0.6, 0.47); w.put(head, w.rod(0.03, 0.03, 0.5, '#8a5434', 6), 0, 1.2); w.put(head, w.flat([[0, 0], [0.5, 0.16], [0, 0.34]], 0.04, paint), 0.02, 1.14)
    const ice = w.mesh(new T.IcosahedronGeometry(1.25, 0), new T.MeshStandardMaterial({ color: '#b8f4ff', transparent: true, opacity: 0.5, roughness: 0.05, flatShading: true })); w.put(o, ice, 0, 0.6)
    raft.add(o); return { o, head, ice, size: 1, drop: 0 }
  })
  const gifts = w.crowd((k) => w.prize(k), (g) => g.kind)
  const isle = w.bake((g) => { w.put(g, w.ball(3, '#ffe0a0', 1, 0.25, 1)); w.put(g, w.ball(2.2, '#74cf57', 1, 0.3, 1), 0, 0.4); for (const [x, z, a] of [[0, 0, 0.2], [0.9, 0.5, -0.3]]) { w.put(g, w.rod(0.12, 0.2, 2.6, '#a8683a', 7), x, 1.9, z, 0, 0, a); for (let i = 0; i < 6; i++) { const k = i * 1.047, l = w.ball(0.75, '#3fb85a', 1, 0.1, 0.32); w.put(g, l, x - Math.sin(a) * 1.35 + Math.cos(k) * 0.6, 3.15, z + Math.sin(k) * 0.6, 0, -k, -0.35) } } })
  for (const [x, z, s] of [[-13, -13, 1.2], [14, -16, 1.5], [2, -25, 1.8], [-22, -26, 1.6]]) { const o = isle(); o.scale.setScalar(s); w.put(scene, o, x, -0.8, z) }
  for (let i = 0; i < 5; i++) { const o = w.cloud()(); o.castShadow = false; w.put(scene, o, -26 + i * 13, 11 + (i % 2) * 3, -40) }
  let edge = 7.5

  return {
    team: true,
    map: (x, y) => w.spot(X(x), 0.7, Z(y)),
    pick(px, py) { const [x, z] = w.under(px, py, 0.3); return [x / K + 300, z / K + 330] },
    draw() {
      const s = game.state()
      w.mood(['day', 'sunset', 'night'][s.arena])
      edge += (s.raft * K - edge) * 0.2; deck.scale.set(edge, 1, edge)
      raft.rotation.set(Math.sin(w.time * 0.9) * 0.012, 0, Math.sin(w.time * 1.1) * 0.012); raft.position.y = Math.sin(w.time * 1.3) * 0.05
      post.visible = s.arena === 1; bar.visible = s.arena === 2; bar.rotation.y = -s.bar
      buoys.forEach((b, i) => {
        const q = s.buoys[i], foe = s.buoys[1 - i], out = s.wait > 0 && Math.hypot(q.x - 300, q.y - 330) > s.raft
        b.drop = out ? b.drop + 0.07 : 0
        b.size += ((q.heavy > 0 ? 1.28 : 1) - b.size) * 0.15
        b.o.scale.setScalar(b.size)
        b.o.position.set(X(q.x) + (out ? (q.x - 300) * K * Math.min(0.35, b.drop * 0.3) : 0), out ? -Math.min(1.7, b.drop * b.drop * 1.5) : Math.abs(Math.sin(w.time * 6 + i)) * Math.min(0.12, Math.hypot(q.vx, q.vy) / 2500), Z(q.y) + (out ? (q.y - 330) * K * Math.min(0.35, b.drop * 0.3) : 0))
        b.o.rotation.set(q.vy / 1500, 0, -q.vx / 1500 + (out ? 0.6 : 0))
        const face = Math.atan2(foe.x - q.x, foe.y - q.y); b.head.rotation.y = Math.max(-0.9, Math.min(0.9, face > 2.2 ? 0.9 : face < -2.2 ? -0.9 : face))
        b.ice.visible = q.ice > 0
      })
      gifts(s.gift ? [s.gift] : [], (o, g) => { o.position.set(X(g.x), 0.8 + Math.sin(w.time * 4) * 0.12, Z(g.y)); o.rotation.y = w.time * 2.4 })
      w.look(0, 14, 13.4, 0, 0, 0.5); w.aim(0, 0, 11)
    },
  }
}
