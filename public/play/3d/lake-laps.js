// 3D view of Lake Laps. The rules live in ../lake-laps.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 26, CX = 300, CY = 315, HALF = 46, X = (x) => (x - CX) * K, Z = (y) => (y - CY) * K
  const lake = w.water(24, 24, 46); lake.position.y = -0.1; lake.userData.high = 0.05
  const sand = w.mat('#ffe0a0', 0.95), shore = w.group(); scene.add(shore)
  let built = null, props = []
  const models = [w.pine('#2f9a62'), w.pine('#45b070'), w.bush('#6fd05a'), w.bake((g) => { w.put(g, w.gem(0.7, '#a8b2d4'), 0, 0.25) }, 0.9), w.bake((g) => { w.put(g, w.block(1.8, 1.3, 1.6, '#fff0d8'), 0, 0.65); w.put(g, w.rod(0.05, 1.6, 1, '#5a9aff', 4), 0, 1.8, 0, 0, Math.PI / 4); w.put(g, w.block(0.4, 0.8, 0.1, '#8a5434'), 0, 0.4, 0.82) })]
  const noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  // A band of ground between two distances from the middle of the lake.
  function band(track, r0, y0, r1, y1, m) {
    const pos = [], idx = [], n = 120
    for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; for (const [r, y] of [[r0, y0], [r1, y1]]) { const q = (typeof r === 'number' ? track(t) + r : r.far) * K; pos.push(Math.cos(t) * q, y, Math.sin(t) * q) } if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
    const o = w.mesh(g, m); o.material.side = T.DoubleSide; o.castShadow = false; shore.add(o)
  }
  function build(track) {
    built = track
    for (const o of shore.children) o.geometry.dispose()
    shore.clear(); props.forEach((o) => scene.remove(o)); props = []
    band(track, HALF - 3, -0.3, HALF + 12, 0.32, sand); band(track, HALF + 12, 0.32, { far: 2400 }, 0.34, w.land)
    band(track, -HALF + 3, -0.3, -HALF - 12, 0.32, sand); band(track, -HALF - 12, 0.32, { far: 1 }, 0.5, w.land)
    for (let i = 0; i < 70; i++) { const t = i * 2.399, r = track(t), d = i % 3 === 0 ? (r - HALF - 48) * Math.sqrt(noise(i)) * 0.85 : r + HALF + 46 + noise(i + 3) * 330, k = i % 17 === 5 ? 4 : i % 9 === 4 ? 3 : i % 5 === 2 ? 2 : i % 2, o = models[k](); o.scale.setScalar(i % 3 === 0 ? 0.42 + noise(i + 7) * 0.2 : 0.7 + noise(i + 7) * 0.6); w.put(scene, o, Math.cos(t) * d * K, 0.32, Math.sin(t) * d * K, 0, i); props.push(o) }
    const r = track(-Math.PI / 2), gate = w.bake((g) => { for (const s of [-1, 1]) w.put(g, w.rod(0.13, 0.15, 3, '#ff5a6e', 10), 0, 1.4, s * 2.05); for (let i = 0; i < 10; i++) for (const j of [0, 1]) w.put(g, w.block(0.14, 0.36, 0.41, (i + j) % 2 ? '#ffffff' : '#2b1f55', 0.01), 0, 2.45 + j * 0.36, -1.85 + i * 0.41) })(); w.put(scene, gate, 20 * K, 0, -r * K); props.push(gate)
  }
  const makeBoat = (paint) => {
    const o = w.group(), tilt = w.group(); o.add(tilt)
    const hull = w.flat([[-0.85, -0.42], [0.35, -0.42], [1.1, 0], [0.35, 0.42], [-0.85, 0.42]], 0.34, paint); w.put(tilt, hull, 0, 0.22, 0, Math.PI / 2)
    w.put(tilt, w.bake((g) => { w.put(g, w.block(1.5, 0.05, 0.14, '#ffffff', 0.01), 0, 0.44); w.put(g, w.block(0.5, 0.2, 0.52, '#3a2a6e'), -0.25, 0.48); w.put(g, w.block(0.08, 0.3, 0.56, '#8fe0ff'), 0.12, 0.58, 0, 0, 0, 0.35); w.put(g, w.rod(0.13, 0.17, 0.35, '#2f7be0', 10), -0.28, 0.68); w.put(g, w.ball(0.2, '#ffffff'), -0.28, 1); w.put(g, w.block(0.12, 0.09, 0.3, '#3a2a6e', 0.03), -0.14, 1.01); w.put(g, w.block(0.25, 0.35, 0.3, '#4a4a78'), -0.95, 0.35) })())
    const flame = w.rod(0.02, 0.17, 0.9, new T.MeshBasicMaterial({ color: '#ffb52e' }), 8); flame.castShadow = false; w.put(tilt, flame, -1.5, 0.32, 0, 0, 0, Math.PI / 2)
    const wake = new T.Mesh(new T.CircleGeometry(1, 3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false })); wake.scale.set(1.3, 1, 0.55); w.put(o, wake, -1.1, 0.1)
    scene.add(o); return { o, tilt, flame, wake }
  }
  const boats = [w.skin, '#ff5a55', '#4fd07a', '#a070ff'].map((p) => makeBoat(typeof p === 'string' ? w.mat(p, 0.4) : p))
  const rings = [0, 1].map(() => { const o = w.ring(0.72, 0.13, new T.MeshStandardMaterial({ color: '#ffc21f', emissive: '#ff9a1f', emissiveIntensity: 0.5, roughness: 0.3 })); scene.add(o); return o })
  const crates = w.crowd(() => w.prize('crate'))
  const whirls = w.crowd(() => { const o = w.group(); for (let i = 0; i < 4; i++) w.put(o, w.ring(0.22 + i * 0.2, 0.045, '#ffffff', 4.4), 0, 0.1 + i * 0.03, 0, Math.PI / 2, 0, i * 1.3); return o })
  for (let i = 0; i < 6; i++) { const o = w.cloud()(); o.castShadow = false; w.put(scene, o, Math.cos(i * 1.05) * 44, 13 + (i % 3) * 2, Math.sin(i * 1.05) * 44) }
  scene.fog.near = 22; scene.fog.far = 62
  const cam = { x: 0, z: 0, h: 0, on: false }
  let races = 0

  return {
    team: true,
    map: (x, y) => w.spot(X(x), 0.6, Z(y)),
    draw() {
      const s = game.state()
      if (s.track !== built) { build(s.track); cam.on = false; w.mood(['day', 'sunset', 'night', 'snow'][races++ % 4]) }
      boats.forEach((b, i) => {
        const q = s.boats[i]; b.o.visible = !!q; if (!q) return
        const slide = Math.sin(q.h) * q.vx - Math.cos(q.h) * q.vy, v = Math.hypot(q.vx, q.vy)
        b.o.position.set(X(q.x), 0.02 + Math.sin(w.time * 5 + i) * 0.03, Z(q.y)); b.o.rotation.y = -q.h + (q.spin > 0 ? q.spin * 14 : 0)
        b.tilt.rotation.set(Math.max(-0.4, Math.min(0.4, slide / 260)), 0, Math.min(0.13, v / 2200)); b.flame.visible = q.boost > 0; b.flame.scale.y = 0.8 + Math.random() * 0.5; b.wake.visible = v > 40; b.wake.scale.x = 0.6 + v / 220
      })
      s.pads.forEach((p, i) => { rings[i].position.set(X(p.x), 0.6, Z(p.y)); rings[i].rotation.y = -Math.atan2(p.y - CY, p.x - CX) + Math.sin(w.time * 2) * 0.2 })
      crates(s.crates.filter((c) => c.off <= 0), (o, c) => { o.position.set(X(c.x), 0.6 + Math.sin(w.time * 3 + c.x) * 0.1, Z(c.y)); o.rotation.y = w.time * 1.6 })
      whirls(s.whirls, (o, q) => { o.position.set(X(q.x), 0, Z(q.y)); o.rotation.y = w.time * 7 })
      if (s.friend) { w.look(0, 19, 11.5, 0, 0, 0.4); w.aim(0, 0, 14); return }
      const b = s.boats[0]
      if (!cam.on) { cam.on = true; cam.x = X(b.x); cam.z = Z(b.y); cam.h = b.h }
      cam.x += (X(b.x) - cam.x) * 0.25; cam.z += (Z(b.y) - cam.z) * 0.25; cam.h += Math.atan2(Math.sin(b.h - cam.h), Math.cos(b.h - cam.h)) * 0.07
      const dx = Math.cos(cam.h), dz = Math.sin(cam.h), back = 6 + (b.boost > 0 ? 0.9 : 0)
      w.look(cam.x - dx * back, 5.6, cam.z - dz * back, cam.x + dx * 2.6, 0.2, cam.z + dz * 2.6); w.aim(cam.x, cam.z, 12)
    },
    // Small map of the lake in the corner.
    hud(g) {
      const s = game.state(), c = g.raw; if (s.friend) return
      c.save(); c.translate(528, 530); c.fillStyle = 'rgba(27,16,70,.55)'; c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fill()
      c.strokeStyle = '#5fd0ff'; c.lineWidth = 15; c.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI * 2, r = s.track(t) * 0.21; c.lineTo(Math.cos(t) * r, Math.sin(t) * r) } c.stroke()
      for (let i = s.boats.length - 1; i >= 0; i--) { const b = s.boats[i]; c.fillStyle = b.color; c.strokeStyle = '#1b1046'; c.lineWidth = 2; c.beginPath(); c.arc((b.x - CX) * 0.21, (b.y - CY) * 0.21, i ? 5 : 7, 0, 7); c.fill(); c.stroke() }
      c.restore()
    },
  }
}
