// 3D view of Pebble Tilt. The rules live in ../pebble-tilt.js.
import { SIZE } from '../pebble-tilt.js'
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, H = SIZE * K / 2
  const lawn = w.rod(60, 60, 0.4, w.land, 48); w.put(scene, lawn, 0, -3.4)
  const pine = w.pine('#2f9a62'), bush = w.bush('#6fd05a'), noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  for (let i = 0; i < 40; i++) { const a = i * 2.399, d = 15 + noise(i) * 20, o = i % 3 ? pine() : bush(); o.scale.setScalar(1.2 + noise(i + 3)); w.put(scene, o, Math.cos(a) * d, -3.2, Math.sin(a) * d) }
  w.put(scene, w.rod(1.6, 3, 2.6, '#a8b2d4', 12), 0, -2.2)
  const board = w.group(), parts = w.group(); scene.add(board); board.add(parts)
  w.put(board, w.block(H * 2 + 1.2, 0.8, H * 2 + 1.2, '#b8703a', 0.2), 0, -0.45)
  const paint = document.createElement('canvas'); paint.width = paint.height = 768
  const c = paint.getContext('2d'), map = new T.CanvasTexture(paint); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
  const floor = new T.Mesh(new T.PlaneGeometry(H * 2, H * 2).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map, roughness: 0.7 })); floor.receiveShadow = true; w.put(board, floor, 0, 0.0); floor.rotation.set(0, 0, 0)
  const ball = w.group(); w.put(ball, w.ball(1, w.skin)); w.put(ball, w.ring(1, 0.09, '#ffffff'), 0, 0, 0, 0.6); w.put(ball, w.ball(0.3, '#ffffff'), 0.5, 0.6, 0.55); board.add(ball)
  const home = w.group(); w.put(home, w.rod(0.05, 0.05, 1.5, '#ffffff', 8), 0, 0.75); w.put(home, w.flat([[0, 0], [0.75, 0.25], [0, 0.5]], 0.04, '#1fc27a'), 0.04, 1); w.put(home, w.ring(0.42, 0.07, '#1fc27a'), 0, 0.03, 0, Math.PI / 2); board.add(home)
  const stars = Array.from({ length: 3 }, () => { const o = w.prize('star'); board.add(o); return o })
  let shown = null, walls = null
  function build(s) {
    shown = s.maze; const n = s.maze.n, k = 768 / n
    for (let i = 0; i < n * n; i++) { c.fillStyle = (i + Math.floor(i / n) * (n % 2 ? 0 : 1)) % 2 ? '#ffd89a' : '#f5c078'; c.fillRect(i % n * k, Math.floor(i / n) * k, k, k) }
    for (const q of s.maze.holes) { const x = (q % n + 0.5) * k, y = (Math.floor(q / n) + 0.5) * k, g = c.createRadialGradient(x, y, 0, x, y, k * 0.3); g.addColorStop(0, '#1f0f33'); g.addColorStop(0.8, '#3a1f52'); g.addColorStop(1, '#8a5a4a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, k * 0.29, 0, 7); c.fill() }
    map.needsUpdate = true
    if (walls) { parts.remove(walls); walls.geometry.dispose() }
    walls = w.bake((g) => { for (const [a, b, d, e] of s.walls) w.put(g, w.block((d - a) * K + 0.34, 0.75, (e - b) * K + 0.34, '#2fa88a', 0.08), ((a + d) / 2) * K - H, 0.36, ((b + e) / 2) * K - H) })(); parts.add(walls)
  }

  return {
    map: (x, y) => { const s = game.state(); return w.spot((x - s.OX) * K - H, 0.6, (y - s.OY) * K - H) },
    draw() {
      const s = game.state(), b = s.ball, r = b.r * K, at = (q) => [((q % s.maze.n) + 0.5) * s.S * K - H, (Math.floor(q / s.maze.n) + 0.5) * s.S * K - H]
      if (s.maze !== shown) { build(s); w.mood(['day', 'sunset', 'snow', 'night'][Math.floor(Math.random() * 4)]) }
      board.rotation.x += (s.tilt.y * 0.2 - board.rotation.x) * 0.15; board.rotation.z += (-s.tilt.x * 0.2 - board.rotation.z) * 0.15
      ball.scale.setScalar(r * (s.fell > 0 ? Math.max(0.01, s.fell / 0.8) : 1)); ball.position.set(b.x * K - H, r - (s.fell > 0 ? (0.8 - s.fell) * 1.2 : 0), b.y * K - H); ball.rotation.set(b.y / b.r, 0, -b.x / b.r)
      const [gx, gz] = at(s.maze.goal); home.position.set(gx, 0, gz); home.scale.setScalar(Math.min(1.1, s.S / 80))
      stars.forEach((o, i) => { const q = s.maze.stars[i]; o.visible = q !== undefined; if (o.visible) { const [x, z] = at(q); o.position.set(x, 0.6 + Math.sin(w.time * 4 + i) * 0.08, z); o.rotation.y = w.time * 2.4; o.scale.setScalar(Math.min(0.9, s.S / 95)) } })
      w.look(0, 18.6, 11.6, 0, 0, 0.05); scene.fog.near = 34; scene.fog.far = 80; w.aim(0, 0, 13)
    },
  }
}
