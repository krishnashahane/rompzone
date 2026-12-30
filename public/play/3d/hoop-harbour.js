// 3D view of Hoop Harbour. The rules live in ../hoop-harbour.js.
export default function view(w, game) {
  const { T, scene, X, Y } = w, DOCK = Y(526)
  const sea = w.water(190, 150, 60); sea.position.set(0, DOCK - 1.7, -52); sea.userData.high = 0.16
  // The dock: planks, posts and a rope rail.
  for (let i = -16; i < 17; i++) w.put(scene, w.block(1.9, 0.4, 8.4, ['#d9965a', '#c9834a', '#e2a468'][(i + 48) % 3], 0.07), i * 2, DOCK - 0.2, 0.6)
  w.put(scene, w.block(70, 0.7, 0.4, '#8a5430'), 0, DOCK - 0.75, 4.7); for (let i = -5; i < 6; i++) { w.put(scene, w.rod(0.42, 0.48, 12, '#7a4a2c', 12), i * 6.4 + 3.2, DOCK - 6, 4); w.put(scene, w.ring(0.5, 0.13, '#5cc060'), i * 6.4 + 3.2, DOCK - 1.7, 4, Math.PI / 2) }
  const post = w.bake((g) => { w.put(g, w.rod(0.3, 0.34, 2.6, '#8a5430', 12), 0, 0.2); w.put(g, w.rod(0.36, 0.36, 0.3, '#ffffff', 12), 0, 1.5); w.put(g, w.ball(0.34, '#ff5a5a', 1, 0.6, 1), 0, 1.7) })
  for (let i = -5; i < 6; i++) { w.put(scene, post(), i * 6 + 1, DOCK, -3.3); if (i < 5) { const o = w.ring(3, 0.07, '#fff0d0', Math.PI * 0.62); w.put(scene, o, i * 6 + 4, DOCK + 3.05, -3.3, 0, 0, Math.PI * 1.19) } }
  const crate = w.bake((g) => { w.put(g, w.block(1.5, 1.3, 1.5, '#e8a862')); for (const y of [-0.45, 0.45]) w.put(g, w.block(1.56, 0.2, 1.56, '#b8743f', 0.03), 0, y); for (let i = 0; i < 6; i++) w.put(g, w.ball(0.3, i % 2 ? '#ff8a3d' : '#ffc23d'), -0.4 + (i % 3) * 0.4, 0.75, i < 3 ? -0.25 : 0.3) })
  w.put(scene, crate(), -8.6, DOCK + 0.65, -2, 0, 0.3); w.put(scene, crate(), 14, DOCK + 0.65, -2, 0, -0.4)
  // Lighthouse on its rock, with a turning beam.
  const house = w.bake((g) => { w.put(g, w.gem(3.4, '#8d86b8'), 0, -1); w.put(g, w.gem(2, '#a79fd0'), 2.4, -1.2, 1); for (let i = 0; i < 5; i++) w.put(g, w.rod(1.25 - i * 0.12, 1.37 - i * 0.12, 1.5, i % 2 ? '#ff5a5a' : '#ffffff', 22), 0, 1.9 + i * 1.5); w.put(g, w.rod(1.15, 1.15, 0.2, '#3a2a6e', 22), 0, 8.8); w.put(g, w.rod(0.05, 1, 1.1, '#ff5a5a', 22), 0, 10.7) })(); w.put(scene, house, 11.5, DOCK - 1.2, -22)
  const lamp = w.ball(0.62, w.lamp('#ffe27a', 3.4)); w.put(scene, lamp, 11.5, DOCK + 8.3, -22)
  const beam = new T.Mesh(new T.ConeGeometry(2.4, 26, 24, 1, true).translate(0, -13, 0).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.13, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); w.put(scene, beam, 11.5, DOCK + 8.3, -22)
  for (const [x, z, s, hex] of [[-26, -58, 7, '#8a6ad0'], [-12, -66, 9, '#9a78dc'], [30, -64, 10, '#7a5ac8'], [48, -60, 7, '#8a6ad0'], [-46, -60, 9, '#7a5ac8']]) w.put(scene, w.gem(s, hex), x, DOCK - 2.5, z, 0.3, x).scale.y = 0.62
  const boat = w.bake((g) => { w.put(g, w.flat([[-2, 0.5], [2.4, 0.5], [1.5, -0.6], [-1.5, -0.6]], 1, '#ff4f76')); w.put(g, w.rod(0.07, 0.07, 4.4, '#8a5430', 8), 0, 2.5); w.put(g, w.flat([[0, 0], [2, 0], [0, 3.6]], 0.06, '#ffffff'), 0.15, 0.9); w.put(g, w.flat([[0, 0], [-1.3, 0], [0, 3]], 0.06, '#ffd95a'), -0.15, 0.9) })
  const boats = [0, 1, 2].map((i) => { const o = boat(); o.scale.setScalar(1 - i * 0.2); scene.add(o); return o })
  const gull = w.bake((g) => { w.put(g, w.ball(0.2, '#ffffff', 1.7, 0.8, 0.8)); for (const s of [-1, 1]) w.put(g, w.block(0.3, 0.05, 1, '#ffffff'), 0, 0.12, s * 0.55, s * 0.35) }), gulls = [0, 1, 2, 3].map(() => scene.add(gull()).children.at(-1))
  const clouds = [0, 1, 2, 3, 4].map((i) => { const o = w.cloud()(); o.castShadow = false; o.scale.setScalar(1.2 + (i % 3) * 0.5); scene.add(o); return o })

  const hoop = w.group(); scene.add(hoop)
  w.put(hoop, w.rod(0.09, 0.09, 40, '#4a3a8c', 8), 0, 23.3, -1.1); w.put(hoop, w.block(3.9, 2.75, 0.24, '#ffffff', 0.2), 0, 2.05, -1.3); w.put(hoop, w.block(4.05, 2.9, 0.16, w.skin, 0.2), 0, 2.05, -1.42)
  for (const [x, y, a, b] of [[0, 2.25, 1.7, 0.14], [0, 1.1, 1.7, 0.14], [-0.8, 1.68, 0.14, 1.25], [0.8, 1.68, 0.14, 1.25]]) w.put(hoop, w.block(a, b, 0.06, '#ff5a5a', 0.02), x, y, -1.16)
  w.put(hoop, w.ring(1.2, 0.13, w.lamp('#ff5a3a', 0.7)), 0, 0, 0, Math.PI / 2); w.put(hoop, w.block(0.3, 0.24, 0.5, '#ff5a3a'), 0, 0, -1.25)
  const net = w.group(), knots = new T.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.85 }); net.add(new T.Mesh(new T.CylinderGeometry(1.15, 0.68, 1.6, 12, 4, true), knots)); w.put(hoop, net, 0, -0.85)

  const ball = w.group(), skin = document.createElement('canvas'); skin.width = 256; skin.height = 128
  const c = skin.getContext('2d'); c.fillStyle = '#ff8a2a'; c.fillRect(0, 0, 256, 128); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(120,40,10,.16)' : 'rgba(255,220,150,.14)'; c.fillRect((i * 67) % 256, (i * 41) % 128, 2, 2) } c.strokeStyle = '#6a2612'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 64); c.lineTo(256, 64); for (const x of [2, 64, 128, 192]) { c.moveTo(x, 0); c.lineTo(x, 128) } c.stroke()
  const map = new T.CanvasTexture(skin); map.colorSpace = T.SRGBColorSpace; ball.add(w.mesh(new T.SphereGeometry(0.72, 32, 24), w.dress(new T.MeshStandardMaterial({ map, roughness: 0.6 })))); scene.add(ball)
  const dots = Array.from({ length: 10 }, (_, i) => { const o = w.ball(0.24 - i * 0.012, w.lamp('#fff2c0', 1.5)); o.castShadow = false; scene.add(o); return o })
  const trail = Array.from({ length: 9 }, (_, i) => { const o = w.ball(0.5 - i * 0.045, new T.MeshBasicMaterial({ color: '#ffb052', transparent: true, opacity: 0.32 - i * 0.03, depthWrite: false })); o.castShadow = o.receiveShadow = false; scene.add(o); return o }), past = []
  w.mood('sunset', true); scene.fog.near = 34; scene.fog.far = 105
  let lit = 0

  return {
    draw() {
      const s = game.state(), b = s.ball, x = X(b.x), y = Y(b.y), t = w.time
      hoop.position.set(X(s.hoop.x), Y(s.hoop.y), 0); if (s.noteTime > 1.05 && lit <= 0) { lit = 0.5; w.burst(X(s.hoop.x), Y(s.hoop.y), 0, '#ffd95a', 26, { speed: 6 }) } lit -= 0.016
      net.scale.set(1, 1 + Math.max(0, s.noteTime - 0.6) * 0.5, 1); net.rotation.z = s.noteTime > 0.6 ? Math.sin(t * 26) * 0.12 : Math.sin(t * 1.4) * 0.02
      ball.position.set(x, y, 0); if (b.live) { ball.rotation.z -= b.vx * 0.00045; ball.rotation.x -= b.vy * 0.0005 }
      past.unshift([x, y]); past.length = Math.min(past.length, 30); if (!b.live) past.length = 0
      trail.forEach((o, i) => { const p = past[i * 2 + 2]; o.visible = !!p; if (p) o.position.set(p[0], p[1], -0.3) })
      dots.forEach((o, i) => { const q = (i + 1) * 0.055 + (t * 0.09) % 0.055; o.visible = !b.live && s.pull.y >= 40; o.position.set(X(b.x - s.pull.x * 5 * q), Y(b.y - s.pull.y * 5 * q + s.GRAVITY * q * q / 2), 0) })
      boats.forEach((o, i) => { o.position.set(((t * (0.5 + i * 0.2) + i * 23) % 70) - 35, DOCK - 1 + Math.sin(t * 1.2 + i) * 0.16, -17 - i * 11); o.rotation.z = Math.sin(t * 0.9 + i) * 0.05 })
      gulls.forEach((o, i) => { const a = t * 0.35 + i * 1.7; o.position.set(Math.cos(a) * (9 + i * 2), 6 + i + Math.sin(t + i) * 0.6, -14 - Math.sin(a) * 6); o.rotation.y = -a - Math.PI / 2; o.scale.y = 1 + Math.sin(t * 9 + i) * 0.7 })
      clouds.forEach((o, i) => o.position.set(((t * 0.35 + i * 21) % 100) - 50, 12 + (i % 3) * 5, -52))
      beam.rotation.y = t * 0.8
      w.side(0, 0, 1.6); w.aim(0, -1, 17, DOCK + 5)
    },
  }
}
