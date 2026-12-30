// 3D view of Puffin Pucks. The rules live in ../puffin-pucks.js.
import { RINK } from '../puffin-pucks.js'
export default function view(w, game) {
  const { T, scene } = w, { L, RT, T: TOP, B, GOAL } = RINK, K = 1 / 30, X = (x) => (x - 300) * K, Z = (y) => (y - 300) * K, wide = (RT - L) * K, deep = (B - TOP) * K
  const sea = w.water(110, 110, 40); sea.position.y = -1.5; sea.userData.high = 0.14
  // The floe: a wide shelf of snow with a wavy edge and a darker rim in the water, big enough for every fan.
  const edge = (grow) => Array.from({ length: 44 }, (_, i) => { const a = i / 44 * 6.2832, r = 1 + Math.sin(a * 3 + 1) * 0.035 + Math.sin(a * 7) * 0.025, f = (v) => Math.sign(v) * Math.abs(v) ** 0.62; return [f(Math.cos(a)) * (13.2 + grow) * r, f(Math.sin(a)) * (12.6 + grow) * r] })
  w.put(scene, w.flat(edge(0), 1.1, w.mat('#f2f8ff', 0.8)), 0, -1.12, 0, -Math.PI / 2); w.put(scene, w.flat(edge(0.7), 0.5, w.mat('#8fdcf4', 0.4)), 0, -1.55, 0, -Math.PI / 2)
  const paint = document.createElement('canvas'); paint.width = 512; paint.height = 634
  const c = paint.getContext('2d'), q = c.createLinearGradient(0, 0, 512, 634); q.addColorStop(0, '#eefaff'); q.addColorStop(0.5, '#c4e8fc'); q.addColorStop(1, '#eefaff'); c.fillStyle = q; c.fillRect(0, 0, 512, 634)
  c.strokeStyle = '#ff5a7a'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 317); c.lineTo(512, 317); c.stroke(); c.beginPath(); c.arc(256, 317, 74, 0, 7); c.stroke(); c.strokeStyle = '#3f8ff0'; c.lineWidth = 7; for (const y of [0, 634]) { c.beginPath(); c.arc(256, y, 118, 0, 7); c.stroke() }
  c.strokeStyle = 'rgba(120,170,225,.4)'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { const x = (i * 197) % 512, y = (i * 331) % 634; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y + 20, x + 60, y + 60); c.stroke() }
  const map = new T.CanvasTexture(paint); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
  const ice = new T.Mesh(new T.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map, roughness: 0.15 })); ice.receiveShadow = true; scene.add(ice); w.put(scene, w.block(wide + 1.6, 0.9, deep + 1.6, '#7f9ae8', 0.2), 0, -0.47)
  const wall = (x, z, a, b) => { w.put(scene, w.block(a, 0.8, b, '#5a6fe0', 0.14), x, 0.35, z); w.put(scene, w.block(a * 0.98, 0.14, b * 0.98, '#ffffff', 0.05), x, 0.78, z) }
  const long = (wide - GOAL * 2 * K) / 2
  for (const s of [-1, 1]) { wall(s * (wide / 2 + 0.35), 0, 0.7, deep + 1.4); for (const e of [-1, 1]) wall(e * (wide / 2 - long / 2), s * (deep / 2 + 0.35), long, 0.7); const net = w.group(); for (const e of [-1, 1]) w.put(net, w.rod(0.1, 0.1, 1.2, s < 0 ? '#ff5a55' : '#ffbe1a', 10), e * GOAL * K, 0.6); w.put(net, w.rod(0.1, 0.1, GOAL * 2 * K, s < 0 ? '#ff5a55' : '#ffbe1a', 10), 0, 1.2, 0, 0, 0, Math.PI / 2); w.put(scene, net, 0, 0, s * (deep / 2 + 0.2)) }
  const berg = w.gem(1, w.mat('#e4f4ff', 0.6, { flatShading: true })); berg.visible = false
  for (const [x, z, s] of [[-17, -12, 4], [18, -15, 5], [-22, -26, 7], [6, -30, 6], [24, 4, 3.5], [-19, 6, 3]]) { const o = w.gem(1, w.mat('#e4f4ff', 0.6, { flatShading: true })); o.scale.set(s, s * 1.1, s); w.put(scene, o, x, -1.2, z, 0, x) }
  const bird = (paintHex, look) => {
    const o = w.group(), tilt = w.group(); o.add(tilt); w.put(tilt, w.rod(0.98, 1.05, 0.3, paintHex, 30), 0, 0.17)
    w.put(tilt, w.bake((g) => { w.put(g, w.ball(0.66, '#2b2350', 1, 1.15, 0.95), 0, 1); w.put(g, w.ball(0.55, '#ffffff', 0.92, 1.05, 0.7), 0, 0.92, 0.3); w.put(g, w.ball(0.5, '#2b2350'), 0, 1.86); for (const s of [-1, 1]) { w.put(g, w.ball(0.3, '#ffffff', 1, 1, 0.6), s * 0.2, 1.86, 0.32); w.put(g, w.ball(0.1, '#231a4d'), s * 0.2, 1.92, 0.49); w.put(g, w.ball(0.3, '#2b2350', 0.35, 1.3, 0.8), s * 0.68, 1.02, 0, 0, 0, s * 0.35); w.put(g, w.ball(0.2, '#ff8a2e', 1, 0.35, 1.4), s * 0.26, 0.36, 0.4) } w.put(g, w.rod(0.02, 0.2, 0.55, '#ff8a2e', 10), 0, 1.76, 0.68, Math.PI / 2); w.put(g, w.ring(0.42, 0.11, look ? '#ff5a55' : '#ffbe1a'), 0, 1.5, 0, Math.PI / 2) })())
    o.rotation.y = look ? 0 : Math.PI; scene.add(o); return { o, tilt, size: 1 }
  }
  const birds = [bird('#ffbe1a', 0), bird('#ff5a55', 1)]
  const pucks = w.crowd(() => { const o = w.group(); w.put(o, w.rod(0.63, 0.63, 0.28, '#3a2a7e', 28), 0, 0.16); w.put(o, w.rod(0.42, 0.42, 0.3, '#ff5fa8', 24), 0, 0.17); return o })
  const prizes = w.crowd((k) => w.prize(k), (p) => p.kind)
  const fans = Array.from({ length: 12 }, (_, i) => { const s = i % 2 ? 1 : -1, o = w.bake((g) => { w.put(g, w.ball(0.5, '#2b2350', 1, 1.2, 1), 0, 0.5); w.put(g, w.ball(0.4, '#ffffff', 0.9, 1.1, 0.7), 0, 0.45, 0.22); w.put(g, w.ball(0.34, '#ffffff'), 0, 1.15, 0.06); w.put(g, w.rod(0.02, 0.12, 0.35, '#ff8a2e', 8), 0, 1.1, 0.42, Math.PI / 2); for (const e of [-1, 1]) w.put(g, w.ball(0.06, '#231a4d'), e * 0.14, 1.22, 0.36) })(); w.put(scene, o, s * (9.2 + (i % 3) * 0.7), -0.55, -6 + Math.floor(i / 2) * 2.2, 0, -s * Math.PI / 2); return o })
  w.mood('snow', true)

  return {
    team: true,
    map: (x, y) => w.spot(X(x), 0.6, Z(y)),
    pick(px, py) { const [x, z] = w.under(px, py, 0.3); return [x / K + 300, z / K + 300] },
    draw() {
      const s = game.state()
      w.mood(['snow', 'sunset', 'night', 'day'][Math.floor((s.goals[0] + s.goals[1]) / 3) % 4])
      birds.forEach((b, i) => { const m = s.mallets[i]; b.size += (s.sizes[i] / RINK.MR - b.size) * 0.2; b.o.scale.setScalar(b.size); b.o.position.set(X(m.x), 0, Z(m.y)); const side = i ? 1 : -1; b.tilt.rotation.set(Math.max(-0.3, Math.min(0.3, m.vy / 2200 * side)), 0, Math.max(-0.3, Math.min(0.3, -m.vx / 2200 * side))) })
      pucks(s.pucks, (o, p) => { o.position.set(X(p.x), p.y < TOP - 8 || p.y > B + 8 ? -0.25 : 0, Z(p.y)); o.rotation.y = (p.x + p.y) / 40 })
      prizes(s.prize ? [s.prize] : [], (o, p) => { o.position.set(X(p.x), 0.85 + Math.sin(w.time * 4) * 0.1, Z(p.y)); o.rotation.y = w.time * 2.4 })
      fans.forEach((o, i) => { o.position.y = -0.55 + Math.abs(Math.sin(w.time * (s.wait > 0.1 ? 9 : 2.5) + i)) * (s.wait > 0.1 ? 0.6 : 0.12) })
      w.look(0, 18.6, 13.2, 0, 0, 0.55); scene.fog.near = 36; scene.fog.far = 90; w.aim(0, 0, 13)
    },
  }
}
