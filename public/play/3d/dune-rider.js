// 3D view of Dune Rider. The rules live in ../dune-rider.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, { ground } = game.state(), noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  const WX = (x) => x * K, WY = (y) => (300 - y) * K
  // The hill in front is the exact ground of the game. Behind it more dunes roll away, and the near side falls towards the player.
  const COLS = 130, ROWS = [26, 17, 11, 7, 4.2, 2.2, 0.9, 0, -1.2, -3, -5.5, -9, -14, -21, -31, -46, -70]
  const height = (x, z) => { const at = WY(ground(x / K)); if (z >= 0) return at - z * 0.1 - z * z * 0.021 + Math.sin(x * 0.5 + z) * Math.min(0.3, z * 0.05); const far = Math.min(1, -z / 26); return at * (1 - far * 0.75) + far * (Math.sin(x * 0.13 + z * 0.21) * 1.9 + Math.sin(x * 0.047 - z * 0.1 + 2) * 2.6 - 3.4) - Math.min(1.1, -z * 0.35) }
  const geo = new T.BufferGeometry(), n = COLS * ROWS.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = []
  for (let r = 0; r < ROWS.length - 1; r++) for (let i = 0; i < COLS - 1; i++) { const a = r * COLS + i, b = a + COLS; idx.push(a, a + 1, b, a + 1, b + 1, b) }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setIndex(idx)
  const dunes = w.mesh(geo, w.sand('#f7a552')); dunes.frustumCulled = false; dunes.castShadow = false; scene.add(dunes)
  let made = null
  function shape(cx) {
    const step = 0.62, from = Math.round(cx / step) - COLS / 2; if (from === made) return; made = from
    for (let r = 0, k = 0; r < ROWS.length; r++) for (let i = 0; i < COLS; i++, k += 3) {
      const z = ROWS[r], x = (from + i) * step, y = height(x, z), e = 0.25, a = height(x - e, z) - height(x + e, z), b = height(x, z - e) - height(x, z + e), d = Math.hypot(a, 2 * e, b)
      pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; nor[k] = a / d; nor[k + 1] = 2 * e / d; nor[k + 2] = b / d
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true
  }
  const cactus = w.bake((g) => { const hex = '#3fa66a'; w.put(g, new T.Mesh(new T.CapsuleGeometry(0.34, 2.1, 6, 14), w.mat(hex)), 0, 1.2); for (const [s, y] of [[-1, 1.1], [1, 1.5]]) { w.put(g, new T.Mesh(new T.CapsuleGeometry(0.2, 0.5, 5, 10), w.mat(hex)), s * 0.55, y, 0, 0, 0, Math.PI / 2); w.put(g, new T.Mesh(new T.CapsuleGeometry(0.21, 0.7, 5, 10), w.mat(hex)), s * 0.86, y + 0.42) } for (let i = 0; i < 5; i++) w.put(g, w.ball(0.13, '#ff6fb0'), Math.cos(i * 1.257) * 0.16, 2.62, Math.sin(i * 1.257) * 0.16); w.put(g, w.ball(0.1, '#ffe27a'), 0, 2.7) })
  const stone = w.bake((g) => { w.put(g, w.gem(0.9, '#c26a78'), 0, 0.2); w.put(g, w.gem(0.55, '#d8808a'), 0.8, 0.1, 0.3) }, 0.9), arch = w.bake((g) => { w.put(g, w.ring(3.2, 0.95, '#c9606a', Math.PI)); w.put(g, w.gem(1.5, '#b8525e'), -3.2, 0); w.put(g, w.gem(1.3, '#d8707a'), 3.2, 0) }, 0.9), pyramid = w.bake((g) => { w.put(g, w.rod(0.05, 9, 9, '#e08a58', 4), 0, 3, 0, 0, 0.8); w.put(g, w.rod(0.02, 1.7, 1.7, '#ffd97a', 4), 0, 6.75, 0, 0, 0.8) }, 0.9)
  const props = [], add = (make, gap, z, size, hide) => { for (let i = 0; i < Math.ceil(110 / gap); i++) { const o = make(); scene.add(o); props.push({ o, i, gap, z, size, count: Math.ceil(110 / gap), hide }) } }
  add(cactus, 7, -3.4, 0.9); add(stone, 9, -2, 0.8); add(cactus, 11, 5, 0.75); add(stone, 13, 8, 1); add(arch, 50, -17, 1); add(pyramid, 55, -44, 1)
  for (let i = 0; i < 5; i++) { const o = w.cloud()(); o.castShadow = false; o.scale.setScalar(1.6); scene.add(o); props.push({ o, sky: true, i }) }

  const car = w.group(), body = w.group(); scene.add(car); car.add(body)
  w.put(body, w.bake((g) => { w.put(g, w.block(1.5, 0.5, 1.5, '#5a3a9c', 0.12), -0.35, 1.42); w.put(g, w.block(0.3, 0.34, 1.66, '#ffffff', 0.08), 1.98, 0.92); w.put(g, w.block(0.3, 0.34, 1.66, '#ffffff', 0.08), -1.98, 0.92); for (const z of [-0.72, 0.72]) for (const [x, y, a, h] of [[-1.12, 2.15, 0.35, 1.3], [0.72, 2.1, -0.38, 1.35]]) w.put(g, w.rod(0.07, 0.07, h, '#3a2a6e', 8), x, y, z, 0, 0, a * -1); for (const z of [-0.72, 0.72]) w.put(g, w.rod(0.07, 0.07, 1.45, '#3a2a6e', 8), -0.2, 2.74, z, 0, 0, Math.PI / 2); for (const x of [-0.9, 0.5]) w.put(g, w.rod(0.07, 0.07, 1.45, '#3a2a6e', 8), x, 2.74, 0, Math.PI / 2); w.put(g, w.block(0.5, 0.35, 1.2, '#4a4a78'), -2, 1.45); w.put(g, w.ball(0.4, '#ffd3a6'), -0.15, 2.05); w.put(g, w.ball(0.46, '#ffffff', 1, 0.8, 1), -0.17, 2.24); w.put(g, w.block(0.4, 0.2, 0.62, '#3a2a6e'), 0.14, 2.1); w.put(g, w.rod(0.32, 0.45, 0.6, '#ff5a7a'), -0.15, 1.6) })())
  w.put(body, w.block(3.9, 0.62, 1.56, w.skin, 0.26), 0, 1.02); w.put(body, w.block(1.5, 0.42, 1.44, w.skin, 0.2), 1.2, 1.45)
  for (const z of [-0.5, 0.5]) { w.put(body, w.ball(0.17, w.lamp('#fff3b0', 3)), 2, 1.32, z); w.put(body, w.ball(0.12, w.lamp('#ff4a5a', 2.4)), -2.02, 1.3, z) }
  const tyre = w.bake((g) => { w.put(g, w.ring(0.46, 0.24, '#2b1d55')); w.put(g, w.rod(0.34, 0.34, 0.34, '#ffd166', 18), 0, 0, 0, Math.PI / 2); for (let i = 0; i < 12; i++) w.put(g, w.block(0.2, 0.13, 0.42, '#3d2b70', 0.03), Math.cos(i * 0.5236) * 0.68, Math.sin(i * 0.5236) * 0.68, 0, 0, 0, i * 0.5236 + Math.PI / 2); for (let i = 0; i < 3; i++) w.put(g, w.block(0.6, 0.1, 0.4, '#a8681a', 0.02), 0, 0, 0, 0, 0, i * 1.047) })
  const wheels = [[-1.19, 0.86], [1.28, 0.86], [-1.19, -0.86], [1.28, -0.86]].map(([x, z]) => { const o = tyre(); w.put(car, o, x, 0.62, z); return o })
  const flame = w.rod(0.03, 0.22, 1.1, w.lamp('#ffa030', 3), 10); flame.castShadow = false; w.put(body, flame, -2.7, 1.1, 0, 0, 0, Math.PI / 2)
  const cans = w.crowd(() => { const o = w.group(); w.put(o, w.bake((g) => { w.put(g, w.block(1.3, 1.6, 0.8, '#2fd08a', 0.16)); w.put(g, w.block(0.7, 0.4, 0.5, '#2fd08a'), 0.2, 0.95); w.put(g, w.block(0.75, 0.22, 0.84, '#ffffff', 0.03)); w.put(g, w.block(0.22, 0.75, 0.84, '#ffffff', 0.03)) })()); const halo = w.ring(1.4, 0.06, w.lamp('#8affc0', 2)); halo.castShadow = false; w.put(o, halo); return o })
  w.mood('sunset', true); scene.fog.near = 32; scene.fog.far = 92
  let lift = 0, was = 0

  return {
    draw() {
      const s = game.state(), q = s.car, cx = WX(q.x) - (190 - 300) * K, cy = -Math.min(0, q.y - 170) * K, x = WX(q.x), y = WY(q.y)
      shape(cx)
      for (const p of props) {
        if (p.sky) { p.o.position.set(cx + ((p.i * 23 - cx * 0.05) % 115 + 115) % 115 - 57, 17 + (p.i % 3) * 4 + cy * 0.6, -58); continue }
        const span = p.gap * p.count, slot = Math.floor((cx - span / 2 - p.i * p.gap) / span) + 1, id = slot * p.count + p.i, px = id * p.gap + noise(id + p.z) * p.gap * 0.6
        p.o.position.set(px, height(px, p.z) - 0.1, p.z); p.o.visible = px > 9; p.o.scale.setScalar(p.size * (0.75 + noise(id + 5) * 0.55)); p.o.rotation.y = p.gap > 40 ? 0.2 : noise(id) * 6
      }
      car.position.set(x, y, 0); car.rotation.z = -q.a
      lift += ((s.gas ? 0.07 : 0) - lift) * 0.12; body.rotation.z = lift + Math.sin(w.time * 24) * 0.004 * Math.min(4, Math.abs(q.vx) / 90); body.position.y = Math.min(0.12, q.air * 0.3)
      for (const o of wheels) o.rotation.z = -q.x / 19
      flame.visible = s.gas; flame.scale.y = 0.7 + Math.random() * 0.7
      if (was > 0.15 && q.air === 0) w.burst(x, y + 0.2, 0.4, '#ffd9a0', 26, { speed: 5, shine: 1, fall: 9 })
      if (s.gas && q.air === 0 && Math.random() < 0.6) w.burst(x - 1.4, y + 0.2, Math.random() * 1.6 - 0.8, '#ffc98a', 1, { speed: 2.6, size: 0.2, shine: 0.9, fall: 3 })
      was = q.air
      cans(s.cans, (o, v) => { o.position.set(WX(v), WY(s.ground(v)) + 1.8 + Math.sin(w.time * 3) * 0.2, 0); o.rotation.y = Math.sin(w.time * 1.6) * 0.6 })
      w.side(cx, cy, 2.6, 0); w.aim(cx, -2, 19, y)
    },
  }
}
