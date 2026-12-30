// 3D view of Frost Paths and Daily Paths. The rules live in ../frost-paths.js.
export default function view(w, game) {
  const { T, scene } = w, { N } = game.state(), S = 2, at = (x, y) => [(x - (N - 1) / 2) * S, (y - (N - 1) / 2) * S], noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  const snow = w.block(170, 1, 170, w.mat('#c9dcff', 0.95), 0.2); w.put(scene, snow, 0, -0.75)
  // Ice: checked tiles, pale cracks and a frame of packed snow.
  const p = document.createElement('canvas'); p.width = p.height = 1024; const c = p.getContext('2d')
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = c.createLinearGradient(x * 128, y * 128, x * 128 + 128, y * 128 + 128), odd = (x + y) % 2; q.addColorStop(0, odd ? '#8fd4fa' : '#b8ecff'); q.addColorStop(1, odd ? '#6cbcf0' : '#98dcfa'); c.fillStyle = q; c.fillRect(x * 128, y * 128, 128, 128); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124) }
  c.lineCap = 'round'; for (let i = 0; i < 34; i++) { let x = noise(i) * 1024, y = noise(i + 60) * 1024, a = noise(i + 90) * 6.3; c.strokeStyle = `rgba(255,255,255,${0.25 + noise(i + 3) * 0.4})`; c.lineWidth = 1.5 + noise(i + 4) * 2; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (noise(i * 7 + k) - 0.5) * 1.6; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y) } c.stroke() }
  const map = new T.CanvasTexture(p); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
  const ice = new T.Mesh(new T.PlaneGeometry(N * S, N * S).rotateX(-Math.PI / 2), w.dress(new T.MeshStandardMaterial({ map, roughness: 0.07, metalness: 0.12 }), 0.5)); ice.receiveShadow = true; scene.add(ice); w.put(scene, w.block(N * S + 0.2, 0.6, N * S + 0.2, '#5fb0e8'), 0, -0.32)
  const bank = w.bake((g) => { for (let i = 0; i < 9; i++) w.put(g, w.ball(0.62 + noise(i) * 0.2, '#ffffff', 1.25, 0.72, 0.9), -7.8 + i * 1.95, 0.05) }, 0.95); for (let i = 0; i < 4; i++) w.put(scene, bank(), [0, 8.6, 0, -8.6][i], 0, [-8.6, 0, 8.6, 0][i], 0, i * Math.PI / 2)
  const around = (n, seed, from, deep) => Array.from({ length: n }, (_, i) => { const a = noise(i + seed) * 6.283, d = from + noise(i + seed + 50) * deep; return [Math.cos(a) * d, -0.25, Math.sin(a) * d, 0.8 + noise(i + seed + 90) * 0.9, i] })
  w.field(w.pine('#2f8a86', true), around(95, 1, 13.4, 24)); w.field(w.pine('#3f9a78', true), around(60, 300, 14, 26)); w.field(w.bake((g) => { w.put(g, w.gem(0.8, '#a8b8e8'), 0, 0.2); w.put(g, w.ball(0.7, '#ffffff', 1, 0.4, 1), 0, 0.75) }), around(22, 600, 11.5, 12))
  const lantern = w.bake((g) => { w.put(g, w.rod(0.08, 0.1, 1.9, '#5a4a8c', 8), 0, 0.95); w.put(g, w.block(0.5, 0.6, 0.5, w.lamp('#ffc95a', 2.8)), 0, 2.1); w.put(g, w.rod(0.04, 0.45, 0.35, '#ffffff', 4), 0, 2.55, 0, 0, Math.PI / 4) }); for (const [x, z] of [[-9.6, -9.6], [9.6, -9.6], [-9.6, 9.6], [9.6, 9.6]]) { w.put(scene, lantern(), x, 0, z); w.put(scene, new T.PointLight('#ffb84a', 26, 11, 1.7), x, 2.3, z) }
  // Northern lights.
  const glow = document.createElement('canvas'); glow.width = 8; glow.height = 128; const gc = glow.getContext('2d'), gq = gc.createLinearGradient(0, 0, 0, 128); gq.addColorStop(0, 'rgba(255,255,255,0)'); gq.addColorStop(0.75, 'rgba(255,255,255,.75)'); gq.addColorStop(1, 'rgba(255,255,255,0)'); gc.fillStyle = gq; gc.fillRect(0, 0, 8, 128)
  const veil = new T.CanvasTexture(glow), lights = ['#4affc0', '#a07aff', '#4ac8ff'].map((hex, i) => { const g = new T.PlaneGeometry(120, 26, 40, 1), o = new T.Mesh(g, new T.MeshBasicMaterial({ map: veil, color: new T.Color(hex).multiplyScalar(1.3), transparent: true, opacity: 0.6, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending })); w.put(scene, o, 0, 26 + i * 7, -62 - i * 8); return o })

  const peak = (k) => w.bake((g) => { w.put(g, w.rod(0.24, 0.98, 1.7, '#7488d0', 6), 0, 0.75, 0, 0, k); w.put(g, w.rod(0.05, 0.6, 1, '#ffffff', 6), 0.02, 1.5, 0, 0, k); w.put(g, w.rod(0.05, 0.5, 0.85, '#8a9ce0', 5), 0.55, 0.4, 0.4, 0, k + 1); w.put(g, w.rod(0.02, 0.26, 0.42, '#ffffff', 5), 0.55, 0.72, 0.4, 0, k + 1); w.put(g, w.ball(0.95, '#ffffff', 1, 0.16, 1), 0, 0.02) }, 0.9), peaks = [0, 0.7, 1.5].map(peak)
  const rocks = w.crowd((k) => peaks[k](), (r) => r.r % 3)
  const home = w.group(); w.put(home, w.bake((g) => { w.put(g, w.ball(0.95, '#f4fbff', 1, 0.92, 1), 0, 0.02); for (let r = 0; r < 3; r++) w.put(g, w.ring(0.95 * Math.cos(r * 0.42 + 0.1), 0.025, '#a8d4f4'), 0, 0.9 * Math.sin(r * 0.42 + 0.1), 0, Math.PI / 2); w.put(g, w.rod(0.5, 0.5, 0.6, '#e8f6ff', 20), 0, 0.12, 0.85, Math.PI / 2) })()); w.put(home, w.rod(0.37, 0.37, 0.04, w.lamp('#ffc040', 2.6), 20), 0, 0.12, 1.15, Math.PI / 2); const beacon = new T.PointLight('#ffb040', 16, 6, 1.5); w.put(home, beacon, 0, 0.9, 1.7); const flag = w.flat([[0, 0.5], [0.8, 0.25], [0, 0]], 0.04, w.skin); w.put(home, w.rod(0.03, 0.03, 1.1, '#8a5434', 6), 0, 1.35); w.put(home, flag, 0.02, 1.4); scene.add(home)
  const fox = w.group(), body = w.group(); fox.add(body); scene.add(fox)
  w.put(body, w.bake((g) => { const o = '#ff7f2a'; w.put(g, w.ball(0.46, o, 0.85, 0.82, 1.35), 0, 0.55); w.put(g, w.ball(0.32, '#ffffff', 0.85, 0.9, 0.8), 0, 0.5, 0.45); w.put(g, w.ball(0.42, o, 1.12, 0.92, 0.95), 0, 1.02, 0.62); w.put(g, w.ball(0.27, '#ffffff', 1.25, 0.7, 1), 0, 0.88, 0.86); w.put(g, w.rod(0.03, 0.17, 0.34, '#ffffff', 10), 0, 0.92, 1.1, Math.PI / 2); w.put(g, w.ball(0.08, '#231a4d'), 0, 0.95, 1.28); for (const s of [-1, 1]) { w.put(g, w.rod(0.02, 0.18, 0.44, o, 4), s * 0.27, 1.46, 0.55, 0, 0, -s * 0.18); w.put(g, w.rod(0.01, 0.1, 0.28, '#5a2a3e', 4), s * 0.27, 1.43, 0.61, 0, 0, -s * 0.18); w.put(g, w.ball(0.1, '#ffffff'), s * 0.2, 1.1, 0.96); w.put(g, w.ball(0.07, '#231a4d'), s * 0.2, 1.1, 1.02); for (const z of [0.38, -0.38]) { w.put(g, w.rod(0.1, 0.09, 0.45, o, 8), s * 0.24, 0.26, z); w.put(g, w.rod(0.1, 0.11, 0.15, '#4a2a3e', 8), s * 0.24, 0.08, z) } } }, 0.75)())
  w.put(body, w.ring(0.33, 0.1, w.skin), 0, 0.78, 0.42, 1.2); const tail = w.group(); w.put(tail, w.bake((g) => { w.put(g, w.ball(0.24, '#ff7f2a', 0.9, 0.9, 1.5), 0, 0.05, -0.3); w.put(g, w.ball(0.28, '#ff7f2a', 1, 1, 1.4), 0, 0.2, -0.68); w.put(g, w.ball(0.2, '#ffffff', 1, 1, 1.3), 0, 0.34, -1.02) }, 0.8)()); w.put(body, tail, 0, 0.62, -0.5)
  const flakes = new T.InstancedMesh(new T.IcosahedronGeometry(0.05, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), 130), pose = new T.Object3D(); flakes.frustumCulled = false; scene.add(flakes)
  let level = null, list = [], ox = 0, oz = 0, face = 0, won = false
  w.mood('night', true); scene.fog.near = 34; scene.fog.far = 92

  return {
    map(x, y) { const s = game.state(); const [a, b] = at((x - s.OX) / s.S - 0.5, (y - s.OY) / s.S - 0.5); return w.spot(a, 0.8, b) },
    draw() {
      const s = game.state(), t = w.time
      if (s.level !== level) { level = s.level; list = [...level.rocks].map((r) => ({ r })); [ox, oz] = at(...s.show) }
      rocks(list, (o, q) => { const [x, z] = at(q.r % N, Math.floor(q.r / N)); o.position.set(x, 0, z); q.grow = Math.min(1, (q.grow ?? 0) + 0.06); o.scale.setScalar(q.grow * (0.86 + noise(q.r) * 0.2)) })
      const [gx, gz] = at(level.goal % N, Math.floor(level.goal / N)); home.position.set(gx, 0, gz); flag.rotation.y = Math.sin(t * 3) * 0.35; beacon.intensity = 14 + Math.sin(t * 4) * 5
      const [x, z] = at(...s.show), dx = x - ox, dz = z - oz, v = Math.hypot(dx, dz); ox = x; oz = z
      if (v > 0.02 && v < 3) { face += Math.atan2(Math.sin(Math.atan2(dx, dz) - face), Math.cos(Math.atan2(dx, dz) - face)) * 0.45; if (v > 0.12) w.burst(x, 0.1, z, '#ffffff', 2, { speed: 2, size: 0.08, floor: 0.03, shine: 1.2 }) }
      fox.position.set(x, s.won ? Math.abs(Math.sin(t * 9)) * 0.5 : 0, z); fox.rotation.y = face; body.rotation.x = Math.min(0.28, v * 0.8); body.scale.y = 1 + Math.sin(t * 3) * 0.025; tail.rotation.y = Math.sin(t * 5) * 0.4
      if (s.won && !won) w.burst(gx, 1.2, gz, '#ffd95a', 36, { speed: 6, floor: 0.05 }); won = s.won
      for (let i = 0; i < 130; i++) { pose.position.set((noise(i) - 0.5) * 36 + Math.sin(t * 0.6 + i) * 0.8, 15 - ((t * (0.8 + noise(i + 3)) + noise(i + 9) * 16) % 16), (noise(i + 5) - 0.5) * 40); pose.updateMatrix(); flakes.setMatrixAt(i, pose.matrix) } flakes.instanceMatrix.needsUpdate = true
      lights.forEach((o, i) => { const q = o.geometry.attributes.position; for (let k = 0; k < q.count; k++) { const a = q.getX(k); q.setZ(k, Math.sin(a * 0.09 + t * 0.35 + i * 2) * 7 + Math.sin(a * 0.21 - t * 0.2) * 3) } q.needsUpdate = true; o.material.opacity = 0.42 + Math.sin(t * 0.5 + i * 2) * 0.16 })
      w.look(0, 21, 13.6, 0, 0, 0.5); w.aim(0, 0, 15)
    },
  }
}
