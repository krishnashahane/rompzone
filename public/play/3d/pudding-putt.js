// 3D view of Pudding Putt. The rules live in ../pudding-putt.js.
import { BALL, CUP, moverAt } from '../pudding-putt.js'
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, X = (x) => (x - 300) * K, Z = (y) => (y - 310) * K
  w.put(scene, w.rod(17, 14, 2.4, '#ffffff', 64), 0, -2); w.put(scene, w.rod(19.5, 19.5, 0.3, '#ff9fc0', 64), 0, -3.2)
  const cake = w.block(17.4, 1.1, 18.8, '#a5623a', 0.3); w.put(scene, cake, 0, -0.72); w.put(scene, w.block(17.6, 0.35, 19, '#ffb3cf', 0.16), 0, -0.24)
  const lawn = document.createElement('canvas'); lawn.width = lawn.height = 512
  const c = lawn.getContext('2d'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#a5efc0' : '#8fe5b0'; c.fillRect(x * 64, y * 64, 64, 64) } for (let i = 0; i < 260; i++) { c.fillStyle = ['#ff8fb8', '#ffd84a', '#8fc0ff', '#ffffff'][i % 4]; c.save(); c.translate((i * 197) % 512, (i * 331) % 512); c.rotate(i); c.fillRect(-5, -1.5, 10, 3); c.restore() }
  const map = new T.CanvasTexture(lawn); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
  const green = new T.Mesh(new T.PlaneGeometry(460 * K, 500 * K).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map, roughness: 0.75 })); green.position.set(0, 0.01, 0); green.receiveShadow = true; scene.add(green)
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) w.put(scene, w.rod(0.3, 0.3, 1.87, i % 2 ? '#ffffff' : '#ff5a7a', 14), s * (230 * K + 0.3), 0.22, -7.47 + i * 1.87, Math.PI / 2); for (let i = 0; i < 9; i++) w.put(scene, w.rod(0.3, 0.3, 1.77, i % 2 ? '#ff5a7a' : '#ffffff', 14), -7.09 + i * 1.77, 0.22, s * (250 * K + 0.3), 0, 0, Math.PI / 2) }
  for (const a of [-1, 1]) for (const b of [-1, 1]) w.put(scene, w.ball(0.6, '#ff3f5e'), a * 7.97, 0.6, b * 8.63)
  const donut = w.bake((g) => { w.put(g, w.ring(1.5, 0.75, '#d99a5a'), 0, 0.75, 0, Math.PI / 2); w.put(g, w.ring(1.5, 0.7, '#ff8fc0'), 0, 0.95, 0, Math.PI / 2); for (let i = 0; i < 18; i++) w.put(g, w.rod(0.05, 0.05, 0.3, ['#ffffff', '#ffd84a', '#8fc0ff'][i % 3], 6), Math.cos(i * 0.9) * (1.2 + (i % 3) * 0.3), 1.62, Math.sin(i * 0.9) * (1.2 + (i % 3) * 0.3), Math.PI / 2, 0, i) }, 0.35)
  const cupcake = w.bake((g) => { w.put(g, w.rod(1.05, 0.75, 1.2, '#7fc8ff', 14), 0, 0.6); w.put(g, w.ball(1.15, '#fff0d8', 1, 0.6, 1), 0, 1.3); w.put(g, w.ball(0.85, '#fff0d8', 1, 0.6, 1), 0, 1.8); w.put(g, w.ball(0.5, '#fff0d8', 1, 0.7, 1), 0, 2.25); w.put(g, w.ball(0.28, '#ff3f5e'), 0, 2.7) }, 0.4)
  const lolly = w.bake((g) => { w.put(g, w.rod(0.1, 0.1, 3.4, '#ffffff', 8), 0, 1.7); w.put(g, w.rod(1.1, 1.1, 0.3, '#ff6f9c', 28), 0, 3.8, 0, Math.PI / 2); for (const r of [0.35, 0.75]) w.put(g, w.ring(r, 0.09, '#ffffff'), 0, 3.8, 0.13) }, 0.3)
  for (const [m, x, z, s] of [[donut, -11.8, -6, 1], [cupcake, 11.9, -7, 1.25], [lolly, -11.2, 1.5, 1.05], [lolly, 11.3, -1, 1.15], [cupcake, -12.4, 7, 1], [donut, 12.4, 6, 0.9], [lolly, -5, -12, 1.1], [cupcake, 0, -13.2, 1.2], [donut, 6, -12.4, 0.9]]) { const o = m(); o.scale.setScalar(s); w.put(scene, o, x, -0.85, z, 0, -x * 0.04) }
  let shown = null, movers = []
  const course = w.group(); scene.add(course)
  const chocolate = (wide, deep, hex = '#7a4630') => { const g = w.group(), a = wide * K, b = deep * K; w.put(g, w.block(a, 0.7, b, hex, 0.1), 0, 0.35); const n = Math.max(1, Math.round(a / 1.2)); for (let i = 0; i < n; i++) w.put(g, w.block(a / n * 0.74, 0.12, Math.max(0.3, b * 0.68), hex === '#7a4630' ? '#94583c' : '#ff9fc0', 0.05), (i + 0.5) * a / n - a / 2, 0.72); return g }
  function build(h) {
    shown = h; course.clear(); movers = []
    for (const [x, y, a, b] of h.walls ?? []) w.put(course, chocolate(a, b), X(x + a / 2), 0, Z(y + b / 2))
    for (const [x, y, a, b] of h.syrup ?? []) { const o = w.block(a * K, 0.08, b * K, w.mat('#c9701f', 0.08), 0.03); o.castShadow = false; w.put(course, o, X(x + a / 2), 0.02, Z(y + b / 2)) }
    for (const [x, y, a, b, , push] of h.fans ?? []) { w.put(course, w.block(a * K, 0.06, b * K, '#5fc8ff', 0.02), X(x + a / 2), 0.02, Z(y + b / 2)); for (let i = 0; i < 3; i++) { const o = w.flat([[-0.55, -0.25], [0, 0.3], [0.55, -0.25], [0.55, 0.05], [0, 0.6], [-0.55, 0.05]], 0.03, '#ffffff'); w.put(course, o, X(x + a / 2), 0.1, Z(y + b / 2) + 0.55 - i * 0.6, -Math.PI / 2, 0, push > 0 ? Math.PI : 0) } }
    for (const [x, y, r] of h.bumpers ?? []) { w.put(course, w.rod(r * K, r * K * 1.06, 0.7, '#ff5a7a', 26), X(x), 0.35, Z(y)); w.put(course, w.ball(r * K * 0.98, '#fff6e4', 1, 0.42, 1), X(x), 0.7, Z(y)); w.put(course, w.ball(0.24, '#ff3f5e'), X(x), 1.2, Z(y)) }
    for (const m of h.movers ?? []) { const o = chocolate(m.w, m.h, '#ff6f9c'); course.add(o); movers.push([o, m]) }
    const hole = new T.Mesh(new T.CircleGeometry(CUP * K, 30).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#3a1a4a' })); w.put(course, hole, X(h.cup[0]), 0.03, Z(h.cup[1])); hole.rotation.set(0, 0, 0)
    w.put(course, w.ring(CUP * K, 0.06, '#ffffff'), X(h.cup[0]), 0.03, Z(h.cup[1]), Math.PI / 2)
    w.put(course, w.rod(0.05, 0.05, 2.7, '#ffffff', 8), X(h.cup[0]), 1.35, Z(h.cup[1]) - CUP * K); w.put(course, w.flat([[0, 0], [1.15, 0.36], [0, 0.72]], 0.05, '#ff3f5e'), X(h.cup[0]) + 0.05, 1.92, Z(h.cup[1]) - CUP * K)
  }
  const ball = w.ball(BALL * K, w.skin); scene.add(ball); const stripe = w.ring(BALL * K, 0.05, '#ffffff'); scene.add(stripe)
  const dots = Array.from({ length: 9 }, () => { const o = new T.Mesh(new T.CircleGeometry(0.15, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true })); scene.add(o); return o })
  let drop = 0
  w.mood('room', true)

  return {
    map: (x, y) => w.spot(X(x), 0.5, Z(y)),
    draw() {
      const s = game.state(), b = s.ball
      if (s.hole !== shown) { build(s.hole); w.mood(['room', 'day', 'sunset'][Math.floor(s.n / 3)]) }
      for (const [o, m] of movers) o.position.set(X(moverAt(m, s.time) + m.w / 2), 0, Z(m.y + m.h / 2))
      drop = s.holed ? Math.min(0.9, drop + 0.07) : 0
      ball.position.set(X(b.x), BALL * K - drop, Z(b.y)); ball.visible = drop < 0.85; stripe.position.copy(ball.position); stripe.visible = ball.visible; stripe.rotation.set(b.y / BALL, 0, -b.x / BALL)
      const aim = !s.moving && s.sunk <= 0, l = Math.hypot(s.pull.x, s.pull.y) / 160
      dots.forEach((o, i) => { o.visible = aim; o.position.set(X(b.x - s.pull.x * 0.25 * (i + 1)), 0.05, Z(b.y - s.pull.y * 0.25 * (i + 1))); o.material.color.setHSL(0.36 - l * 0.36, 0.9, 0.45); o.material.opacity = 1 - i * 0.09 })
      w.look(0, 17.8, 13.8, 0, 0, 0.7); scene.fog.near = 40; scene.fog.far = 90; w.aim(0, 0, 14)
    },
  }
}
