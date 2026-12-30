// 3D view of Spring Goat. The rules live in ../spring-goat.js.
export default function view(w, game) {
  const { T, scene, X } = w, up = (y) => -y / 30, noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  // Floating islands, one model for each kind.
  const isle = (rock, dark, turf, extra) => w.bake((g) => {
    w.put(g, w.rod(1.72, 1.55, 0.34, turf, 26), 0, -0.17); w.put(g, w.rod(1.6, 1.15, 0.6, rock, 11), 0, -0.6); w.put(g, w.rod(1.1, 0.2, 1.15, dark, 9), 0.06, -1.4)
    for (let i = 0; i < 11; i++) { const a = i * 0.571; w.put(g, w.ball(0.3, turf, 1, 0.8 + (i % 3) * 0.3, 1), Math.cos(a) * 1.5, -0.3, Math.sin(a) * 1.5) }
    extra?.(g)
  }, 0.85)
  const flowers = (hex) => (g) => { for (const [x, z] of [[1.05, 0.7], [-1.15, 0.5], [0.5, -0.9]]) { w.put(g, w.rod(0.03, 0.03, 0.45, '#3f9c4a', 5), x, 0.2, z); for (let i = 0; i < 5; i++) w.put(g, w.ball(0.09, hex), x + Math.cos(i * 1.257) * 0.12, 0.46, z + Math.sin(i * 1.257) * 0.12); w.put(g, w.ball(0.08, '#ffe37a'), x, 0.5, z) } }
  const kinds = {
    rock: isle('#9a83b0', '#6d5a88', '#62d04c'), rockA: isle('#9a83b0', '#6d5a88', '#62d04c', flowers('#ff8fc8')), rockB: isle('#a88aa0', '#77607e', '#74d850', flowers('#ffffff')),
    loose: isle('#c07a45', '#8a5230', '#f2b25a', (g) => { for (let i = 0; i < 5; i++) w.put(g, w.block(0.1, 0.08, 0.7, '#5a2a1a', 0.02), -0.6 + i * 0.3, 0.02, (i % 2 ? 0.25 : -0.2) + 0.2, 0, 0.6 * (i % 2 ? 1 : -1)) }),
    cart: isle('#7a56d0', '#4f34a0', '#c9b0ff', (g) => { for (const s of [-1, 1]) w.put(g, w.ball(0.36, w.lamp('#ffe27a', 2)), s * 1.75, -0.25) }),
    spring: isle('#9a83b0', '#6d5a88', '#62d04c', (g) => { w.put(g, w.rod(0.36, 0.44, 0.7, '#fff0d8', 16), 0, 0.3); const cap = w.ball(1, '#ff4f5e', 1, 0.72, 1); w.put(g, cap, 0, 0.42); for (const [x, y, z, q] of [[0, 1.05, 0.35, 0.2], [-0.6, 0.85, 0.35, 0.17], [0.6, 0.8, 0.45, 0.19], [0.1, 0.72, 0.86, 0.15]]) w.put(g, w.ball(q, '#ffffff', 1, 0.6, 1), x, y, z) }),
  }
  const crowd = w.crowd((k) => kinds[k](), (l) => (l.kind === 'rock' ? ['rock', 'rockA', 'rockB'][Math.floor(noise(l.base) * 3)] : l.kind))
  const base = w.group(); w.put(base, w.rod(16, 15, 1.4, w.land, 40), 0, -0.72, -3); w.put(base, w.rod(15, 4, 12, '#8a769c', 14), 0, -7.4, -3); for (let i = 0; i < 9; i++) w.put(base, (i % 2 ? w.pine() : w.oak())(), -12 + i * 3, 0, -5 - noise(i) * 5).scale.setScalar(0.9 + noise(i + 3) * 0.7); for (let i = 0; i < 16; i++) w.put(base, w.flowers(['#ff8fc8', '#ffffff', '#ffd95a'][i % 3])(), -11 + noise(i) * 22, 0, -3 + noise(i + 40) * 6).scale.setScalar(1.4); scene.add(base)
  // Mountains far behind drift down slowly as the goat climbs.
  const peak = w.bake((g) => { w.put(g, w.rod(0.05, 9, 17, '#7f95d8', 7), 0, 0); w.put(g, w.rod(0.05, 3.3, 6.2, '#ffffff', 7), 0, 5.5) }, 0.95), peaks = [0, 1, 2, 3, 4, 5, 6].map((i) => { const o = peak(); o.castShadow = false; o.scale.setScalar(1.2 + noise(i) * 1.1); o.userData = { x: -48 + i * 16, z: -44 - (i % 2) * 14 }; scene.add(o); return o })
  const clouds = Array.from({ length: 12 }, (_, i) => { const o = w.cloud()(); o.castShadow = false; o.scale.setScalar(0.7 + noise(i) * 1.1); scene.add(o); return o })
  const birds = [0, 1, 2].map(() => { const o = w.bake((g) => { w.put(g, w.ball(0.2, '#ff8f5a', 1.6, 0.9, 0.8)); for (const s of [-1, 1]) w.put(g, w.block(0.3, 0.05, 0.9, '#ffb07a'), 0, 0.1, s * 0.5, s * 0.3) })(); scene.add(o); return o })

  // The goat.
  const goat = w.group(), frame = w.group(); goat.add(frame); scene.add(goat)
  w.put(frame, w.bake((g) => { w.put(g, w.ball(0.62, '#ffffff', 1.5, 0.98, 1), 0, 1.05); for (const [x, y, z, r] of [[-0.6, 1.45, 0.2, 0.32], [0, 1.6, 0, 0.36], [-0.3, 1.5, -0.3, 0.32], [0.45, 1.45, 0.2, 0.3], [-0.85, 1.15, 0, 0.32]]) w.put(g, w.ball(r, '#f4f0ff'), x, y, z); w.put(g, w.ball(0.2, '#ffffff'), -1.05, 1.45); w.put(g, w.ball(0.5, '#ffffff', 1.12, 0.95, 0.9), 1.05, 1.85); w.put(g, w.ball(0.3, '#ffe4ec', 1, 0.75, 0.9), 1.5, 1.72); w.put(g, w.ball(0.08, '#ff7f9f'), 1.76, 1.82); for (const z of [-0.2, 0.2]) { w.put(g, w.ring(0.36, 0.095, '#e8a030', 2.4), 0.72, 2.3, z, 0, 0, 0.3); w.put(g, w.ball(0.22, '#e8dcff', 1.5, 0.5, 0.7), 0.68, 1.98, z * 2.8, 0, z * 3) } w.put(g, w.rod(0.02, 0.16, 0.42, '#f0eaff', 8), 1.32, 1.28, 0, Math.PI) })())
  w.put(frame, w.ring(0.36, 0.13, w.skin), 0.68, 1.45, 0, 0, 0, 0.5).rotation.set(Math.PI / 2, 0.75, 0); w.put(frame, w.ball(0.15, w.lamp('#ffd23d', 1)), 0.92, 1.16, 0.2)
  for (const z of [-1, 1]) { w.put(frame, w.ball(0.13, '#ffffff'), 1.32, 2.02, z * 0.3); w.put(frame, w.ball(0.09, '#231a4d'), 1.39, 2.03, z * 0.35) }
  const legs = [[-0.55, 0.28], [-0.55, -0.28], [0.5, 0.28], [0.5, -0.28]].map(([x, z]) => { const o = w.group(); w.put(o, w.rod(0.12, 0.1, 0.7, '#f0eaff', 9), 0, -0.3); w.put(o, w.rod(0.13, 0.14, 0.18, '#4a3a6e', 9), 0, -0.66); w.put(frame, o, x, 0.75, z); return o })
  // The mist that follows: many soft puffs.
  const soft = document.createElement('canvas'); soft.width = soft.height = 128; const sc = soft.getContext('2d'), sq = sc.createRadialGradient(64, 64, 4, 64, 64, 64); sq.addColorStop(0, 'rgba(255,255,255,1)'); sq.addColorStop(0.45, 'rgba(255,255,255,.72)'); sq.addColorStop(1, 'rgba(255,255,255,0)'); sc.fillStyle = sq; sc.fillRect(0, 0, 128, 128)
  const softMap = new T.CanvasTexture(soft), mist = ['#ffffff', '#e2d9ff', '#cdd8ff'].map((color) => new T.MeshBasicMaterial({ map: softMap, color, transparent: true, opacity: 0.8, depthWrite: false, fog: false })), square = new T.PlaneGeometry(1, 1)
  const puffs = Array.from({ length: 54 }, (_, i) => { const o = new T.Mesh(square, mist[i % 3]), row = i % 3; o.scale.set(9 + noise(i) * 5, 4.4 + noise(i + 70) * 2.4, 1); o.userData = { x: -27 + Math.floor(i / 3) * 3.2 + row, z: [-5, 3, 11][row], r: noise(i + 9) * 6 }; scene.add(o); return o })
  const sheets = [-5.2, 2.8, 10.8].map((z, i) => { const o = new T.Mesh(new T.PlaneGeometry(220, 60), new T.MeshBasicMaterial({ color: ['#cdd8ff', '#e2d9ff', '#f3efff'][i], fog: false })); o.position.z = z; scene.add(o); return o })
  w.mood('day', true); scene.fog.near = 40; scene.fog.far = 130
  let was = 0

  return {
    map: (x, y) => [x, y],
    draw() {
      const s = game.state(), cy = up(s.camera + 300), t = w.time, q = s.goat
      const list = s.ledges.filter((l) => !l.gone && l.w < 300)
      crowd(list, (o, l) => { o.position.set(X(l.x), up(l.y), 0); const k = (l.w / 2 + 6) / 30 / 1.72; o.scale.set(k, k, k); o.rotation.z = l.kind === 'cart' ? Math.sin(s.time * 1.6 + l.phase) * 0.06 : 0; o.position.y += l.kind === 'cart' ? 0 : Math.sin(t * 1.1 + l.phase) * 0.03 })
      base.visible = s.camera > -1600; base.position.y = 0
      peaks.forEach((o) => o.position.set(o.userData.x, cy - 6 - (cy + 6) * 0.05, o.userData.z))
      clouds.forEach((o, i) => { const span = 60; o.position.set(((i * 13 + t * (i % 2 ? 0.5 : -0.4)) % 70 + 70) % 70 - 35, cy + (((i * 7.3 - cy * 0.45) % span) + span) % span - 30, -14 - (i % 4) * 6) })
      birds.forEach((o, i) => { o.position.set(((t * 2.4 + i * 19) % 60) - 30, cy + 5 - i * 4 + Math.sin(t + i) * 0.7, -9 - i * 2); o.scale.y = 1 + Math.sin(t * 11 + i) * 0.8 })
      const k = Math.max(-1, Math.min(1, q.vy / 660))
      goat.position.set(X(q.x), up(q.y), 0); frame.scale.set(0.98, 0.98 * (1 - k * 0.07), 0.98); goat.rotation.y += ((q.face > 0 ? -0.35 : Math.PI + 0.35) - goat.rotation.y) * 0.25; frame.rotation.z = -k * 0.22
      legs.forEach((o, i) => { o.rotation.z = (i < 2 ? -1 : 1) * (q.vy < 0 ? 0.25 : 0.9 - Math.abs(k) * 0.3) })
      if (was > 0 && q.vy < 0) w.burst(X(q.x), up(q.y) + 0.1, 0.4, q.vy < -800 ? '#ff7a8a' : '#ffffff', q.vy < -800 ? 22 : 9, { speed: 3.4, size: 0.14, shine: 1.2 }); was = q.vy
      const m = up(s.mist); puffs.forEach((o, i) => o.position.set(o.userData.x + Math.sin(t * 0.7 + i) * 0.5, m - 1.5 + Math.sin(t * 1.3 + o.userData.r) * 0.35, o.userData.z)); sheets.forEach((o) => { o.position.y = m - 31.2 })
      w.side(0, cy, 1.8); w.aim(0, 0, 17, cy)
    },
  }
}
