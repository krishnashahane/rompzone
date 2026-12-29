// Shared 3D stage: camera, sun, shadows, moods and simple toy-like models.
import * as T from './three.js'
export { T }

const MOODS = {
  day: { top: '#3f9df0', low: '#d4f1ff', fog: '#c4e8fb', sun: '#fff3d6', power: 2.6, fill: 1.9, land: '#6fd848', sea: '#12a6ec' },
  sunset: { top: '#6a3fb8', low: '#ffb27a', fog: '#f7a888', sun: '#ffc489', power: 2.5, fill: 1.7, land: '#9cc648', sea: '#3f86e8' },
  night: { top: '#0f1550', low: '#4a4fb0', fog: '#343c92', sun: '#b9c8ff', power: 1.9, fill: 1.6, land: '#3a8a78', sea: '#2a50b8' },
  snow: { top: '#7fb6ee', low: '#f4faff', fog: '#e4f1fc', sun: '#fff8ea', power: 2.1, fill: 1.8, land: '#f1f7ff', sea: '#5fb4dc' },
  room: { top: '#e86f9c', low: '#ffd3c4', fog: '#ffc4c4', sun: '#fff0d6', power: 2.2, fill: 2, land: '#d98a55', sea: '#25a4dc' },
}

export function makeWorld(canvas, calm) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 0.1, 400)
  const sun = new T.DirectionalLight('#ffffff', 2.4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.03
  const fill = new T.HemisphereLight('#ffffff', '#8a80b8', 1.4)
  scene.fog = new T.Fog('#ffffff', 26, 70)
  scene.add(sun, sun.target, fill)

  // Sky dome, coloured from low to top.
  const dome = new T.SphereGeometry(180, 16, 14)
  dome.setAttribute('color', new T.BufferAttribute(new Float32Array(dome.attributes.position.count * 3), 3))
  const skyMesh = new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }))
  skyMesh.renderOrder = -1
  scene.add(skyMesh)

  const now = {}
  for (const k of ['top', 'low', 'fog', 'sun', 'land', 'sea']) now[k] = new T.Color(MOODS.day[k])
  now.power = MOODS.day.power; now.fill = MOODS.day.fill
  let mood = 'day', settled = false
  const land = new T.MeshStandardMaterial({ roughness: 0.95 })
  const sea = new T.MeshStandardMaterial({ roughness: 0.22, metalness: 0.08, flatShading: true })
  const skin = new T.MeshStandardMaterial({ color: '#ffbe1a', roughness: 0.4 })
  function light(k) {
    const m = MOODS[mood], c = new T.Color()
    for (const n of ['top', 'low', 'fog', 'sun', 'land', 'sea']) now[n].lerp(c.set(m[n]), k)
    now.power += (m.power - now.power) * k; now.fill += (m.fill - now.fill) * k
    const p = dome.attributes.position, q = dome.attributes.color
    for (let i = 0; i < p.count; i++) { c.copy(now.low).lerp(now.top, Math.max(0, Math.min(1, p.getY(i) / 95))); q.setXYZ(i, c.r, c.g, c.b) }
    q.needsUpdate = true
    scene.fog.color.copy(now.fog); sun.color.copy(now.sun); sun.intensity = now.power; fill.intensity = now.fill; land.color.copy(now.land); sea.color.copy(now.sea)
  }

  const mats = new Map(), shapes = new Map()
  const once = (map, key, make) => { let v = map.get(key); if (!v) map.set(key, v = make()); return v }
  const mat = (hex, rough = 0.55, more = {}) => once(mats, hex + rough + JSON.stringify(more), () => new T.MeshStandardMaterial({ color: hex, roughness: rough, ...more }))
  const mesh = (geo, m) => { const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.castShadow = o.receiveShadow = true; return o }
  const waves = []

  const w = {
    T, scene, camera, renderer, calm, mat, mesh, land, sea, skin, time: 0, shake: [0, 0],
    ball(r, m, sx = 1, sy = 1, sz = 1) { const o = mesh(once(shapes, 'ball', () => new T.SphereGeometry(1, 20, 14)), m); o.scale.set(r * sx, r * sy, r * sz); return o },
    rod(a, b, h, m, sides = 18) { return mesh(once(shapes, `rod${a},${b},${h},${sides}`, () => new T.CylinderGeometry(a, b, h, sides)), m) },
    ring(r, t, m, arc = Math.PI * 2) { return mesh(once(shapes, `ring${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 10, t / r < 0.06 ? 72 : 28, arc)), m) },
    gem(r, m) { return mesh(once(shapes, 'gem' + r, () => new T.IcosahedronGeometry(r, 0)), typeof m === 'string' ? mat(m, 0.8, { flatShading: true }) : m) },
    turned(points, m) { return mesh(once(shapes, 'lathe' + points, () => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)), 28)), m) },
    // A box with soft edges.
    block(x, y, z, m, soft = 0.08) {
      return mesh(once(shapes, `block${x},${y},${z},${soft}`, () => {
        const b = Math.min(soft, x / 2.1, y / 2.1, z / 2.1), a = x / 2 - b, c = y / 2 - b, s = new T.Shape()
        s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath()
        const g = new T.ExtrudeGeometry(s, { depth: z - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 2, steps: 1 })
        return g.translate(0, 0, b - z / 2)
      }), m)
    },
    flat(outline, depth, m) { return mesh(once(shapes, 'flat' + depth + outline, () => { const s = new T.Shape(); outline.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new T.ExtrudeGeometry(s, { depth, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }).translate(0, 0, -depth / 2) }), m) },
    put(parent, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o },
    group(...kids) { const g = new T.Group(); if (kids.length) g.add(...kids); return g },
    // Join many small parts into one coloured shape, so a whole tree costs one draw.
    bake(build, rough = 0.65) {
      const root = new T.Group(); build(root); root.updateMatrixWorld(true)
      const pos = [], nor = [], col = []
      root.traverse((o) => {
        if (!o.isMesh) return
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld)
        if (o.material.flatShading) g.computeVertexNormals()
        const { r, g: gg, b } = o.material.color, p = g.attributes.position.array, n = g.attributes.normal.array
        for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(r, gg, b) }
      })
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
      const m = mat('#ffffff', rough, { vertexColors: true })
      return () => mesh(geo, m)
    },
    // Keep one model for each thing in a list, reusing models that are done with.
    crowd(make, key = () => '') {
      const live = new Map(), spare = {}
      return (list, place) => {
        const keep = new Set(list)
        for (const [it, o] of live) if (!keep.has(it)) { o.visible = false; (spare[o.userData.key] ??= []).push(o); live.delete(it) }
        for (const it of list) {
          let o = live.get(it)
          if (!o) { const k = key(it); o = spare[k]?.pop() ?? scene.add(make(k)).children.at(-1); o.userData.key = k; o.visible = true; live.set(it, o) }
          place(o, it)
        }
      }
    },
    eyes(gap, r) { const g = new T.Group(); for (const s of [-1, 1]) { w.put(g, w.ball(r, '#ffffff'), s * gap, 0, 0); w.put(g, w.ball(r * 0.6, '#231a4d'), s * gap, 0, r * 0.55); w.put(g, w.ball(r * 0.2, '#ffffff'), s * gap - r * 0.2, r * 0.28, r * 1.02) } return g },
    pine(hex = '#2f9a62', snow = false) { return w.bake((g) => { w.put(g, w.rod(0.16, 0.22, 0.8, '#8a5434', 8), 0, 0.4); for (const [r, h, y] of [[1.05, 1.3, 1.2], [0.82, 1.15, 1.95], [0.55, 1.0, 2.65]]) { w.put(g, w.rod(0.02, r, h, mat(hex, 0.9), 9), 0, y); if (snow) w.put(g, w.rod(0.02, r * 0.62, h * 0.62, mat('#ffffff', 0.9), 9), 0, y + h * 0.215) } }, 0.9) },
    bush: (hex) => w.bake((g) => { for (const [x, y, r] of [[0, 0.4, 0.62], [0.55, 0.28, 0.42], [-0.5, 0.3, 0.46]]) w.put(g, w.ball(r, hex), x, y) }, 0.9),
    cloud: () => w.bake((g) => { for (const [x, y, r] of [[0, 0, 1.3], [1.4, -0.2, 0.95], [-1.4, -0.25, 1], [0.6, 0.6, 0.9], [2.3, -0.45, 0.6]]) w.put(g, w.ball(r, '#ffffff'), x, y) }, 1),
    water(wide, deep, cells = 30) {
      const geo = new T.PlaneGeometry(wide, deep, cells, cells).rotateX(-Math.PI / 2)
      const o = new T.Mesh(geo, sea); o.receiveShadow = true; o.userData = { flow: 0, high: 0.09, base: geo.attributes.position.array.slice() }
      waves.push(o); scene.add(o); return o
    },
    // Spinning prizes.
    prize: (kind) => w.bake((g) => {
      if (kind === 'shield') { w.put(g, w.flat([[0, -0.55], [0.42, -0.15], [0.46, 0.42], [0, 0.55], [-0.46, 0.42], [-0.42, -0.15]], 0.2, '#38a8ff')); w.put(g, w.flat([[0, -0.32], [0.25, -0.08], [0.27, 0.27], [0, 0.35], [-0.27, 0.27], [-0.25, -0.08]], 0.34, '#d8f2ff')) }
      if (kind === 'magnet') { w.put(g, w.ring(0.38, 0.15, '#ff3f55', Math.PI), 0, 0.05); for (const s of [-1, 1]) { w.put(g, w.rod(0.15, 0.15, 0.3, '#ff3f55'), s * 0.38, -0.1); w.put(g, w.rod(0.155, 0.155, 0.2, '#ffffff'), s * 0.38, -0.34) } }
      if (kind === 'heavy') { w.put(g, w.ball(0.42, '#4a4a78'), 0, -0.05); w.put(g, w.ring(0.17, 0.06, '#ffc93d'), 0, 0.46) }
      if (kind === 'ice') { w.put(g, w.gem(0.5, '#8ff0ff')); w.put(g, w.gem(0.3, '#ffffff'), 0.3, 0.3) }
      if (kind === 'dash' || kind === 'turbo') w.put(g, w.flat([[0.1, 0.62], [-0.36, -0.08], [-0.02, -0.08], [-0.12, -0.62], [0.36, 0.12], [0.03, 0.12]], 0.2, '#ffc21f'))
      if (kind === 'heart') { for (const s of [-1, 1]) w.put(g, w.ball(0.28, '#ff3f66'), s * 0.21, 0.14); w.put(g, w.rod(0.44, 0.02, 0.56, '#ff3f66', 20), 0, -0.24).scale.z = 0.62 }
      if (kind === 'star') { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.24 : 0.52; p.push([Math.sin(i * 0.6283) * r, Math.cos(i * 0.6283) * r]) } w.put(g, w.flat(p, 0.16, '#ffc21f')) }
      if (kind === 'crate') { w.put(g, w.block(0.85, 0.85, 0.85, '#ffb52e')); for (const r of [0, 1]) w.put(g, w.block(0.9, 0.16, 0.9, '#ff5a6e'), 0, 0, 0, 0, 0, r * Math.PI / 2) }
      if (kind === 'parcel') { w.put(g, w.block(0.62, 0.5, 0.62, '#e8a862')); w.put(g, w.block(0.65, 0.53, 0.14, '#ff5a8a')); w.put(g, w.block(0.14, 0.53, 0.65, '#ff5a8a')) }
    }, 0.35)(),
    mood(name, instantly) { if (instantly) { mood = name; light(1); settled = true } else if (name !== mood && MOODS[name]) { mood = name; settled = false; w.until = w.time + 3 } },
    look(x, y, z, tx, ty, tz) { camera.position.set(x + w.shake[0] / 45, y + w.shake[1] / 45, z); camera.lookAt(tx, ty, tz) },
    aim(x, z, reach = 15, y = 0) { sun.target.position.set(x, y, z); sun.position.set(x + 9, y + 20, z + 8); const c = sun.shadow.camera; if (c.right !== reach) { c.left = c.bottom = -reach; c.right = c.top = reach; c.updateProjectionMatrix() } skyMesh.position.set(x, y, z) },
    // World point to board position, and board position to a point at height y.
    spot(x, y, z) { const v = new T.Vector3(x, y, z).project(camera); return [(v.x + 1) * 300, (1 - v.y) * 300] },
    under(px, py, y = 0) { const v = new T.Vector3(px / 300 - 1, 1 - py / 300, 0.5).unproject(camera).sub(camera.position); if (v.y > -0.01) v.y = -0.01; const k = (y - camera.position.y) / v.y; return [camera.position.x + v.x * k, camera.position.z + v.z * k] },
    size(ratio, easy) { renderer.setPixelRatio(ratio); renderer.setSize(600, 600, false); if (easy && sun.castShadow) sun.castShadow = false },
    render(dt) {
      w.time += calm ? dt * 0.25 : dt
      if (!settled) { light(Math.min(1, dt * 2)); if (w.time > w.until) settled = true }
      for (const o of waves) {
        const p = o.geometry.attributes.position, b = o.userData.base, f = o.userData.flow, h = o.userData.high
        for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2] - f; p.setY(i, (Math.sin(x * 0.9 + w.time * 1.7) + Math.sin(z * 0.75 + x * 0.35 + w.time * 1.3) + Math.sin(z * 1.7 - w.time)) * h) }
        p.needsUpdate = true
      }
      renderer.render(scene, camera)
    },
  }
  w.until = 0
  w.mood('day', true)
  return w
}
