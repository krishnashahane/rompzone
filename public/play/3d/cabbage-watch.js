// 3D view of Cabbage Watch. The rules live in ../cabbage-watch.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, X = (x) => (x - 300) * K, Z = (y) => (y - 270) * K, noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  w.put(scene, w.block(190, 1, 190, w.land, 0.2), 0, -0.62)
  const yard = w.group(); scene.add(yard)
  // Raised garden with a checked lawn, a sandy path and a low fence.
  function build(s) {
    yard.clear()
    const p = document.createElement('canvas'); p.width = 1000; p.height = 700; const c = p.getContext('2d'), at = ([x, y]) => [(x + 0.5) * 100, (y + 0.5) * 100]
    for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) { c.fillStyle = (x + y) % 2 ? '#6fce4c' : '#80da5a'; c.fillRect(x * 100, y * 100, 100, 100) }
    for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? 'rgba(30,110,40,.16)' : 'rgba(220,255,150,.16)'; c.fillRect(noise(i) * 1000, noise(i + 3000) * 700, 3, 9) }
    c.lineJoin = c.lineCap = 'round'; for (const [size, hex] of [[92, '#4a9440'], [82, '#b98550'], [68, '#f0cf92']]) { c.strokeStyle = hex; c.lineWidth = size; c.beginPath(); s.path.forEach((q) => c.lineTo(...at(q))); c.stroke() }
    for (let i = 0; i < 700; i++) { const k = 1 + Math.floor(noise(i) * (s.path.length - 1)), a = at(s.path[k - 1]), b = at(s.path[k]), t = noise(i + 60); c.fillStyle = i % 2 ? 'rgba(150,95,45,.28)' : 'rgba(255,245,210,.4)'; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * t + (noise(i + 9) - 0.5) * 60, a[1] + (b[1] - a[1]) * t + (noise(i + 19) - 0.5) * 60, 1.5 + noise(i + 2) * 3, 0, 7); c.fill() }
    const map = new T.CanvasTexture(p); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
    const top = new T.Mesh(new T.PlaneGeometry(20, 14).rotateX(-Math.PI / 2), w.dress(new T.MeshStandardMaterial({ map, roughness: 0.95 }), 0.1)); top.receiveShadow = true; yard.add(top); top.position.y = 0.01; w.put(yard, w.block(20.5, 0.7, 14.5, '#a8683a', 0.15), 0, -0.36)
    const paling = w.bake((g) => { w.put(g, w.block(0.3, 0.95, 0.14, '#fff6e6', 0.05), 0, 0.45); w.put(g, w.rod(0.01, 0.2, 0.22, '#fff6e6', 4), 0, 1.02, 0, 0, Math.PI / 4) }), rails = [], gates = s.path.filter(([x, y]) => x < 0 || y < 0 || x > 9 || y > 6)
    const open = (x, z) => gates.some(([a, b]) => Math.hypot(X((a + 0.5) * 60) - x, Z(60 + (b + 0.5) * 60) - z) < 2.1)
    for (let i = 0; i <= 34; i++) for (const zz of [-7.25, 7.25]) { const x = -10.2 + i * 0.6; if (!open(x, zz)) rails.push([x, 0, zz]) } for (let i = 1; i < 24; i++) for (const xx of [-10.25, 10.25]) { const z = -7.2 + i * 0.6; if (!open(xx, z)) rails.push([xx, 0, z, 1, Math.PI / 2]) }
    yard.add(w.field(paling, rails))
    const [ex, ey] = s.path.at(-1), hx = Math.min(8.6, X((ex + 0.5) * 60) - 1.4), hz = Z(60 + (ey + 0.5) * 60); patch.position.set(hx, 0, hz)
  }
  const cabbage = w.bake((g) => { w.put(g, w.ball(0.55, '#a8f08a'), 0, 0.5); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + r * 0.5; w.put(g, w.ball(0.46, r ? '#8ae078' : '#5cc060', 0.95, 1, 0.24), Math.cos(a) * (0.6 - r * 0.16), 0.42 + r * 0.1, Math.sin(a) * (0.6 - r * 0.16), -0.5, -a + Math.PI / 2) } })
  const patch = w.group(), heads = [[-0.4, 0.7], [0.75, 0.6], [0.2, -0.5]].map(([x, z], i) => { const o = cabbage(); o.scale.setScalar(i === 2 ? 1.15 : 0.92); w.put(patch, o, x, 0, z); const e = w.eyes(0.17, 0.14); w.put(o, e, 0, 0.72, 0.46, 0, 0); return o }); scene.add(patch)
  // Around the garden.
  const ring = (n, seed, from, deep) => Array.from({ length: n }, (_, i) => { const a = noise(i + seed) * 6.283, d = from + noise(i + seed + 50) * deep; return [Math.cos(a) * d * 1.15, -0.12, Math.sin(a) * d - (Math.sin(a) > 0 ? -1 : 2), 0.9 + noise(i + seed + 90) * 0.8, i] })
  w.field(w.oak(), ring(36, 1, 16, 22)); w.field(w.pine(), ring(34, 200, 17, 24)); w.field(w.bush('#5cc04c'), ring(26, 400, 13.5, 14)); w.field(w.flowers('#ff8fc8'), ring(60, 600, 11.6, 9)); w.field(w.flowers('#ffffff'), ring(60, 800, 11.6, 9)); w.field(w.tuft(), ring(130, 1000, 11.4, 14))
  w.put(scene, w.bake((g) => { w.put(g, w.block(4, 2.8, 3.4, '#ffeccc'), 0, 1.4); w.put(g, w.rod(0.05, 3.5, 2.2, '#ff6a5a', 4), 0, 3.8, 0, 0, Math.PI / 4); w.put(g, w.block(0.9, 1.6, 0.1, '#8a5434'), 0, 0.8, 1.72); for (const s of [-1, 1]) w.put(g, w.block(0.7, 0.7, 0.1, '#8fdcff'), s * 1.3, 1.6, 1.72); w.put(g, w.block(0.6, 1.6, 0.6, '#c9786a'), 1.2, 4) })(), -7, -0.12, -13.5, 0, 0.25)

  const pot = (g) => { w.put(g, w.rod(0.62, 0.44, 0.7, '#d8704a', 20), 0, 0.35); w.put(g, w.rod(0.7, 0.68, 0.2, '#f0906a', 20), 0, 0.72); w.put(g, w.rod(0.58, 0.58, 0.05, '#5a3424', 20), 0, 0.82) }, pots = w.bake(pot)
  const tops = [
    () => { const o = w.group(); w.put(o, w.bake((g) => { w.put(g, w.ball(0.55, '#4fce58'), 0, 0.55); w.put(g, w.rod(0.22, 0.28, 0.6, '#3aa848', 16), 0, 0.58, 0.62, Math.PI / 2); w.put(g, w.ring(0.25, 0.08, '#8af07a'), 0, 0.58, 0.92); for (const s of [-1, 1]) w.put(g, w.ball(0.3, '#7ae068', 1.4, 0.3, 0.7), s * 0.5, 0.2, -0.2, 0, 0, s * 0.5) })()); w.put(o, w.eyes(0.22, 0.15), 0, 0.88, 0.4, -0.3); return o },
    () => { const o = w.group(); w.put(o, w.bake((g) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + r * 0.52; w.put(g, w.ball(0.38, r ? '#a8fff0' : '#58dcd0', 0.5, 1.35, 0.2), Math.cos(a) * (0.42 - r * 0.2), 0.5 + r * 0.16, Math.sin(a) * (0.42 - r * 0.2), 0.45 - r * 0.2, -a + Math.PI / 2) } w.put(g, w.ball(0.2, w.lamp('#c8fff8', 1.8)), 0, 0.85) })()); return o },
    () => { const o = w.group(); w.put(o, w.bake((g) => { for (let i = 0; i < 8; i++) { const a = i * 0.785; w.put(g, w.ball(0.42, i % 2 ? '#ff9a30' : '#f07f1e', 0.8, 1.05, 0.8), Math.cos(a) * 0.3, 0.52, Math.sin(a) * 0.3) } w.put(g, w.rod(0.08, 0.13, 0.34, '#4a9a4a', 8), 0, 1.05, 0, 0.2); w.put(g, w.rod(0.24, 0.2, 0.36, '#c85a14', 14), 0, 0.6, 0.62, Math.PI / 2) })()); w.put(o, w.eyes(0.24, 0.15), 0, 0.9, 0.52, -0.3); return o },
    () => { const o = w.group(); w.put(o, w.bake((g) => { [0.72, 0.68, 0.56, 0.38].forEach((r, i) => w.put(g, w.ring(r * 0.62, r * 0.34, i % 2 ? '#f0b02e' : '#ffcf4a'), 0, 0.2 + i * 0.3, 0, Math.PI / 2)); w.put(g, w.ball(0.4, '#ffcf4a', 1, 1.6, 1), 0, 0.6); w.put(g, w.ball(0.2, '#4a2a1a'), 0, 0.52, 0.62) })()); const bees = [0, 1].map(() => { const b = w.bake((g) => { w.put(g, w.ball(0.14, '#ffc93c', 1.3, 1, 1)); w.put(g, w.block(0.09, 0.27, 0.27, '#3a2a1a', 0.04)); w.put(g, w.ball(0.14, '#ffffff', 0.6, 0.25, 1.4), 0, 0.15) })(); o.add(b); return b }); o.userData.bees = bees; return o },
  ]
  const plants = w.crowd((kind) => { const o = w.group(), top = tops[kind](); o.add(pots()); top.position.y = 0.75; o.add(top); o.userData.top = top; const stars = [0, 1].map((i) => { const m = w.ball(0.13, w.lamp('#ffe04a', 2)); w.put(o, m, -0.2 + i * 0.4, 0.38, 0.62); return m }); o.userData.stars = stars; return o }, (t) => t.kind)

  const bugs = {
    ant: () => w.bake((g) => { for (const [x, r] of [[-0.42, 0.34], [0, 0.25], [0.42, 0.33]]) w.put(g, w.ball(r, '#b05a40'), x, 0.36); for (let i = -1; i < 2; i++) for (const s of [-1, 1]) w.put(g, w.rod(0.035, 0.035, 0.6, '#5a2a24', 5), i * 0.24, 0.2, s * 0.3, s * 0.9); for (const s of [-1, 1]) { w.put(g, w.ball(0.1, '#ffffff'), 0.62, 0.5, s * 0.14); w.put(g, w.ball(0.06, '#231a4d'), 0.7, 0.5, s * 0.15); w.put(g, w.rod(0.02, 0.02, 0.4, '#5a2a24', 5), 0.62, 0.78, s * 0.12, 0, 0, -0.5) } }),
    snail: () => w.bake((g) => { w.put(g, w.ball(0.42, '#ffd9a0', 2, 0.5, 0.9), 0.1, 0.2); w.put(g, w.ball(0.28, '#ffd9a0'), 0.8, 0.45); w.put(g, w.ball(0.58, '#d8804a', 1, 1, 0.7), -0.12, 0.72); for (const s of [-1, 1]) { w.put(g, w.ring(0.33, 0.09, '#8a4524', 5), -0.12, 0.72, s * 0.36); w.put(g, w.rod(0.03, 0.04, 0.4, '#ffd9a0', 6), 0.9, 0.8, s * 0.13); w.put(g, w.ball(0.11, '#ffffff'), 0.92, 1.02, s * 0.14); w.put(g, w.ball(0.065, '#231a4d'), 1, 1.03, s * 0.15) } }),
    beetle: () => w.bake((g) => { w.put(g, w.ball(0.6, '#6a6af0', 1.12, 0.78, 0.95), -0.05, 0.42); w.put(g, w.block(1.3, 0.06, 0.06, '#231a4d', 0.02), -0.05, 0.89); w.put(g, w.ball(0.32, '#2f2a5a'), 0.6, 0.38); w.put(g, w.rod(0.02, 0.09, 0.46, '#ffc93c', 8), 0.88, 0.62, 0, 0, 0, -0.8); for (const s of [-1, 1]) { w.put(g, w.ball(0.1, '#ffffff'), 0.8, 0.56, s * 0.16); w.put(g, w.ball(0.055, '#231a4d'), 0.88, 0.57, s * 0.17); for (const [x, z] of [[-0.3, 0.3], [0.15, 0.36]]) w.put(g, w.ball(0.1, '#b8b8ff', 1, 0.4, 1), x, 0.83, s * z) } }, 0.3),
    slug: () => w.bake((g) => { w.put(g, w.ball(0.95, '#c07ae8', 1.5, 0.75, 0.95), -0.1, 0.6); w.put(g, w.ball(0.6, '#d89aff'), 1, 0.85); w.put(g, w.ball(0.9, '#e8c0ff', 1.6, 0.25, 0.95), 0, 0.12); for (let i = 0; i < 5; i++) w.put(g, w.ball(0.2, '#8a4ac0', 1, 0.5, 1), -1 + i * 0.36, 1.2 - Math.abs(i - 2) * 0.1, (i % 2 ? 1 : -1) * 0.25); for (const s of [-1, 1]) { w.put(g, w.rod(0.05, 0.06, 0.5, '#d89aff', 7), 1.2, 1.45, s * 0.24); w.put(g, w.ball(0.2, '#ffffff'), 1.24, 1.72, s * 0.26); w.put(g, w.ball(0.12, '#231a4d'), 1.37, 1.72, s * 0.27) } }),
  }
  const made = Object.fromEntries(Object.entries(bugs).map(([k, f]) => [k, f()])), pests = w.crowd((k) => { const o = w.group(); o.add(made[k]()); const b = w.group(), back = w.block(1.2, 0.17, 0.08, '#231a4d', 0.03), on = w.block(1.14, 0.12, 0.12, w.lamp('#6fe08a', 0.8), 0.03); b.add(back, on); o.add(b); o.userData = { b, on, frost: w.ball(0.9, w.glass('#a8f4ff', 0.4)) }; o.userData.frost.castShadow = false; o.userData.frost.position.y = 0.45; o.add(o.userData.frost); return o }, (e) => e.kind)
  const pea = w.lamp('#7aff70', 1.7), gourd = w.lamp('#ff8f2f', 1.6), bee = w.lamp('#ffd23d', 1.7), shots = w.crowd((k) => { const o = w.ball([0.2, 0, 0.36, 0.22][k], [pea, null, gourd, bee][k]); return o }, (q) => q.kind)
  const waves = w.crowd(() => { const o = w.ring(1, 0.045, w.lamp('#a8fbff', 2)); o.rotation.x = Math.PI / 2; o.castShadow = o.receiveShadow = false; return o })
  const reach = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false })); reach.position.y = 0.05; scene.add(reach)
  const cursor = w.group(); for (const [x, z, a, b] of [[0, -0.95, 2, 0.12], [0, 0.95, 2, 0.12], [-0.95, 0, 0.12, 2], [0.95, 0, 0.12, 2]]) w.put(cursor, w.block(a, 0.12, b, w.lamp('#ffffff', 1.2), 0.03), x, 0.08, z); scene.add(cursor)
  let built = null
  const cell = (c) => [-9 + (c % 10) * 2, -6 + Math.floor(c / 10) * 2]
  w.mood('day', true); scene.fog.near = 44; scene.fog.far = 90

  return {
    map: (x, y) => w.spot(X(x), 0.6, Z(y)),
    // Taps on the garden are matched to the ground. The bars above and below stay as they are.
    pick(px, py) { if (py < 60 || py >= 480) return [px, py]; const [x, z] = w.under(px, py, 0.1); return [x / K + 300, Math.max(60, Math.min(479, z / K + 270))] },
    draw() {
      const s = game.state(), t = w.time
      if (s.path !== built) { built = s.path; build(s) }
      heads.forEach((o, i) => { o.scale.y = o.scale.x * (1 + Math.sin(t * 2.4 + i) * 0.04) })
      plants(s.plants, (o, p) => {
        const [x, z] = cell(p.c), top = o.userData.top, k = 1 + (p.level - 1) * 0.12; o.position.set(x, 0, z); p.grow = Math.min(1, (p.grow ?? 0) + 0.07); o.scale.setScalar(k * p.grow * 1.06)
        const to = p.kind === 1 ? t * 0.4 : Math.PI / 2 - p.turn; top.rotation.y += Math.atan2(Math.sin(to - top.rotation.y), Math.cos(to - top.rotation.y)) * 0.3; top.scale.set(1 + p.kick * 0.4, 1 - p.kick * 0.55 + Math.sin(t * 3 + p.c) * 0.02, 1 + p.kick * 0.4)
        o.userData.stars.forEach((m, i) => { m.visible = p.level > i + 1 }); top.userData.bees?.forEach((b, i) => { const a = t * 3 + i * 3.1; b.position.set(Math.cos(a) * 0.9, 0.9 + Math.sin(a * 2) * 0.15, Math.sin(a) * 0.9); b.rotation.y = -a })
      })
      pests(s.pests.filter((e) => e.x > -90), (o, e) => { o.position.set(X(e.x), e.kind === 'ant' ? Math.abs(Math.sin(t * 12 + e.far)) * 0.06 : 0, Z(e.y)); o.children[0].rotation.y = -e.turn; const wob = Math.sin(t * 7 + e.far * 0.05) * 0.06, hit = e.flash > 0 ? 1.18 : 1; o.children[0].scale.set((1 + wob) * hit, (1 - wob) * hit, hit); const d = o.userData; d.b.visible = e.hp < e.full; d.b.position.set(0, e.kind === 'slug' ? 2.5 : 1.6, 0); d.on.scale.x = Math.max(0.02, e.hp / e.full); d.on.position.x = -(1 - d.on.scale.x) * 0.57; d.frost.visible = e.cold > 0; d.frost.scale.setScalar(e.kind === 'slug' ? 1.7 : 0.85) })
      shots(s.shots.filter((q) => !q.ring), (o, q) => { o.position.set(X(q.x), q.kind === 2 ? 1.2 + Math.sin(Math.min(1, q.age * 2.2) * Math.PI) * 2 : 1.1, Z(q.y + 15)) })
      waves(s.shots.filter((q) => q.ring), (o, q) => { o.position.set(X(q.x), 0.5, Z(q.y)); o.scale.setScalar(Math.max(0.05, q.r / 30 * Math.min(1, q.age * 3.2))) })
      const spot = s.chosen ? s.chosen.c : s.keys ? s.cursor : -1; reach.visible = spot >= 0; cursor.visible = spot >= 0; if (spot >= 0) { const [x, z] = cell(spot); reach.position.set(x, 0.05, z); reach.scale.setScalar(s.range / 30); cursor.position.set(x, 0, z) }
      w.look(0, 24.5, 15.2, 0, 0, 1.15); w.aim(0, 0, 17)
    },
  }
}
