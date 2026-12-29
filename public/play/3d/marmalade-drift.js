// 3D view of Marmalade Drift: a toy car on a breakfast table. The rules live in ../marmalade-drift.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 26, X = (x) => (x - 1300) * K, Z = (y) => (y - 1000) * K
  const noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  // Checked table cloth, drawn once into a small picture.
  const pic = document.createElement('canvas'); pic.width = pic.height = 128; const p = pic.getContext('2d')
  for (const [x, y, hex] of [[0, 0, '#fff6e8'], [64, 0, '#ffc2cc'], [0, 64, '#ffc2cc'], [64, 64, '#ff8fa3']]) { p.fillStyle = hex; p.fillRect(x, y, 64, 64) }
  const cloth = new T.CanvasTexture(pic); cloth.wrapS = cloth.wrapT = T.RepeatWrapping; cloth.repeat.set(26, 26); cloth.colorSpace = T.SRGBColorSpace; cloth.anisotropy = 4
  const table = w.mesh(new T.PlaneGeometry(170, 170).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: cloth, roughness: 0.95 })); table.castShadow = false; w.put(scene, table, 0, -0.06)
  const road = w.group(); scene.add(road)
  let built = null, props = []
  const slice = (skin, flesh) => w.bake((g) => { w.put(g, w.rod(1.5, 1.5, 0.42, skin, 26), 0, 0.21); w.put(g, w.rod(1.34, 1.34, 0.46, '#fff0c8', 26), 0, 0.21); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; w.put(g, w.ball(0.42, flesh, 1.15, 0.3, 0.7), Math.cos(a) * 0.76, 0.42, Math.sin(a) * 0.76, 0, -a) } })
  const models = [
    slice('#ff8a2e', '#ffab3d'), slice('#ffd23d', '#ffe98a'),
    w.bake((g) => { w.put(g, w.ball(0.62, '#ff3f55', 1, 1.15, 1), 0, 0.7); for (let i = 0; i < 5; i++) w.put(g, w.ball(0.2, '#4fc05a', 1.6, 0.4, 0.7), Math.cos(i * 1.257) * 0.28, 1.34, Math.sin(i * 1.257) * 0.28, 0, -i * 1.257) }),
    w.bake((g) => { for (const [x, y, z, r] of [[0, 0.45, 0, 0], [1, 0.45, 0.25, 0.4], [0.45, 1.33, 0.1, 0.8]]) w.put(g, w.block(0.88, 0.88, 0.88, '#ffffff', 0.1), x, y, z, 0, r) }),
    w.bake((g) => { w.put(g, w.block(2.9, 0.5, 2.7, '#c9793a', 0.24), 0, 0.26); w.put(g, w.block(2.5, 0.54, 2.3, '#ffd9a0', 0.2), 0, 0.29); w.put(g, w.block(0.85, 0.3, 0.7, '#ffe85a', 0.1), 0.1, 0.68, 0, 0, 0.5) }),
    w.bake((g) => { w.put(g, w.rod(1.25, 1.25, 2.3, '#ff9a2e', 26), 0, 1.15); w.put(g, w.rod(1.3, 1.3, 0.9, '#fff4dc', 26), 0, 1.15); w.put(g, w.ball(0.36, '#ff8a2e', 1, 1, 0.3), 0, 1.15, 1.26); w.put(g, w.rod(1.12, 1.25, 0.22, '#ffb85a', 26), 0, 2.4); w.put(g, w.rod(1.3, 1.3, 0.42, '#5a8af0', 26), 0, 2.7) }),
    w.bake((g) => { w.put(g, w.rod(2, 2.1, 0.16, '#ffffff', 30), 0, 0.08); w.put(g, w.turned([[0.01, 0], [0.75, 0], [1.2, 0.6], [1.35, 1.5], [1.2, 1.5], [1.1, 1.2], [0.01, 1.2]], '#5fd0d8'), 0, 0.16); w.put(g, w.rod(1.12, 1.12, 0.05, '#a8683a', 26), 0, 1.4); w.put(g, w.ring(0.42, 0.11, '#5fd0d8'), 1.55, 0.95) }),
  ]
  function ribbon(line, a, ya, b, yb, m, cut) {
    const pos = [], idx = [], n = line.length
    for (let i = 0; i <= n; i++) { const [x, y, h] = line[i % n]; for (const [d, up] of [[a, ya], [b, yb]]) pos.push(X(x - Math.sin(h) * d), up, Z(y + Math.cos(h) * d)); if (i < n && (cut === undefined || (i >> 1) % 2 === cut)) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const o = w.mesh(g, m); o.material.side = T.DoubleSide; o.castShadow = false; road.add(o)
  }
  function build(line, half) {
    built = line; for (const o of road.children) o.geometry.dispose(); road.clear(); props.forEach((o) => scene.remove(o)); props = []
    ribbon(line, -half, 0.03, half, 0.03, w.mat('#5b4d86', 0.9)); ribbon(line, -2.5, 0.045, 2.5, 0.045, w.mat('#b7a9e0', 0.9), 0)
    for (const s of [-1, 1]) for (const cut of [0, 1]) { const m = w.mat(cut ? '#ffffff' : '#ff7a2e', 0.6); ribbon(line, s * half, 0.03, s * (half + 5), 0.16, m, cut); ribbon(line, s * (half + 5), 0.16, s * (half + 13), 0.0, m, cut) }
    let k = 0
    for (let i = 0; i < 260 && props.length < 74; i++) {
      const x = -300 + noise(i) * 3150, y = -250 + noise(i + 500) * 2500, d = Math.sqrt(Math.min(...line.map((q) => (q[0] - x) ** 2 + (q[1] - y) ** 2)))
      const big = k % 7 >= 4, size = 0.75 + noise(i + 9) * 0.5, need = half + (big ? 105 : 62)
      if (d < need || d > 620 || props.some((o) => Math.hypot(o.position.x - X(x), o.position.z - Z(y)) < 3.6)) continue
      const o = models[k++ % 7](); o.scale.setScalar(big ? size * 1.15 : size); w.put(scene, o, X(x), -0.05, Z(y), 0, noise(i + 77) * 6.3); props.push(o)
    }
    const [x, y, h] = line[0], wide = (half + 12) * K, gate = w.bake((g) => { for (const s of [-1, 1]) w.put(g, w.rod(0.13, 0.15, 3.2, '#5a8af0', 10), 0, 1.6, s * wide); for (let i = 0; i < 12; i++) for (const j of [0, 1]) { w.put(g, w.block(0.12, 0.34, wide / 6, (i + j) % 2 ? '#ffffff' : '#2b1f55', 0.01), 0, 2.7 + j * 0.34, -wide + (i + 0.5) * wide / 6); w.put(g, w.block(0.34, 0.02, wide / 6, (i + j) % 2 ? '#ffffff' : '#2b1f55', 0.005), j * 0.34, 0.05, -wide + (i + 0.5) * wide / 6) } })()
    w.put(scene, gate, X(x), 0, Z(y), 0, -h); props.push(gate)
  }
  function makeCar(paint, trim) {
    const o = w.group(), tilt = w.group(); o.add(tilt)
    w.put(tilt, w.block(1.9, 0.42, 0.98, paint, 0.18), 0, 0.42); w.put(tilt, w.block(0.95, 0.4, 0.82, trim ?? '#fff4dc', 0.16), -0.12, 0.8); w.put(tilt, w.block(0.99, 0.24, 0.7, trim ?? '#6fd0ff', 0.08), -0.12, 0.8)
    if (!trim) { w.put(tilt, w.block(1.6, 0.03, 0.22, '#ffffff', 0.01), 0.05, 0.64); for (const s of [-1, 1]) { w.put(tilt, w.ball(0.12, '#fff6b0'), 0.93, 0.46, s * 0.3); w.put(tilt, w.ball(0.1, '#ff3f55'), -0.93, 0.48, s * 0.32) } w.put(tilt, w.block(0.24, 0.06, 1, '#ffffff', 0.02), -0.88, 0.86) }
    const wheels = []; for (const x of [-0.58, 0.6]) for (const s of [-1, 1]) { const q = w.group(); w.put(q, w.rod(0.27, 0.27, 0.2, trim ?? '#2b1f3a', 14), 0, 0, 0, Math.PI / 2); if (!trim) w.put(q, w.rod(0.13, 0.13, 0.22, '#ffe27a', 10), 0, 0, 0, Math.PI / 2); w.put(o, q, x, 0.27, s * 0.5); wheels.push(q) }
    const flame = w.rod(0.02, 0.17, 0.9, new T.MeshBasicMaterial({ color: '#ffb52e' }), 8); flame.castShadow = false; w.put(tilt, flame, -1.4, 0.42, 0, 0, 0, Math.PI / 2); flame.visible = false
    scene.add(o); return { o, tilt, wheels, flame }
  }
  const car = makeCar(w.skin), clear = new T.MeshStandardMaterial({ color: '#8fdcff', transparent: true, opacity: 0.38, roughness: 0.3, depthWrite: false }), ghost = makeCar(clear, clear)
  ghost.o.traverse((m) => { m.castShadow = m.receiveShadow = false })
  const pats = [0, 1, 2].map(() => { const o = w.ball(1.3, w.mat('#ffe45a', 0.25), 1, 0.07, 0.8); scene.add(o); return o })
  // Tyre marks: one shared shape for all of them.
  const marks = new T.InstancedMesh(new T.CircleGeometry(0.13, 6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#2b1f45', transparent: true, opacity: 0.4, depthWrite: false }), 180), seat = new T.Object3D(); marks.frustumCulled = false; scene.add(marks)
  scene.fog.near = 26; scene.fog.far = 66
  const cam = { x: 0, z: 0, h: 0, far: 0, on: false }
  let races = 0
  return {
    map: (x, y) => w.spot(X(x), 0.6, Z(y)),
    draw() {
      const s = game.state(), b = s.car
      if (s.line !== built) { build(s.line, s.half); cam.on = false; w.mood(['day', 'sunset', 'room'][races++ % 3]); s.butter.forEach((q, i) => pats[i].position.set(X(q.x), 0.06, Z(q.y))) }
      const v = Math.hypot(b.vx, b.vy)
      car.o.position.set(X(b.x), b.off ? 0.02 + Math.random() * 0.06 : 0.02, Z(b.y)); car.o.rotation.y = -b.h; car.tilt.rotation.x = Math.max(-0.16, Math.min(0.16, b.slide / 900)); car.flame.visible = b.boost > 0; car.flame.scale.y = 0.8 + Math.random() * 0.5
      for (const q of car.wheels) q.rotation.z -= v * K * 0.05
      const g = s.ghost; ghost.o.visible = !!g && Math.hypot(g.x - b.x, g.y - b.y) > 20; if (g) { ghost.o.position.set(X(g.x), 0.02, Z(g.y)); ghost.o.rotation.y = -g.h }
      marks.count = s.marks.length * 2; s.marks.forEach(([x, y, h], i) => [-9, 9].forEach((d, k) => { seat.position.set(X(x - Math.sin(h) * d), 0.055, Z(y + Math.cos(h) * d)); seat.updateMatrix(); marks.setMatrixAt(i * 2 + k, seat.matrix) })); marks.instanceMatrix.needsUpdate = true
      const go = v > 60 ? Math.atan2(b.vy, b.vx) : b.h, aim = b.h + Math.atan2(Math.sin(go - b.h), Math.cos(go - b.h)) * 0.5
      if (!cam.on) { cam.on = true; cam.x = X(b.x); cam.z = Z(b.y); cam.h = b.h; cam.far = 0 }
      cam.x += (X(b.x) - cam.x) * 0.3; cam.z += (Z(b.y) - cam.z) * 0.3; cam.h += Math.atan2(Math.sin(aim - cam.h), Math.cos(aim - cam.h)) * 0.085; cam.far += ((b.boost > 0 ? 1.1 : 0) - cam.far) * 0.08
      const dx = Math.cos(cam.h), dz = Math.sin(cam.h), back = 6.4 + cam.far
      w.look(cam.x - dx * back, 4.7, cam.z - dz * back, cam.x + dx * 3.4, 0.3, cam.z + dz * 3.4); w.aim(cam.x + dx * 3, cam.z + dz * 3, 14)
    },
  }
}
