// 3D view of Tidy Twister. The rules live in ../tidy-twister.js.
import { RADIUS } from '../tidy-twister.js'
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30
  const sea = w.water(150, 150, 40); sea.position.y = -1.3; sea.userData.high = 0.16
  w.put(scene, w.rod(RADIUS * K + 3.2, RADIUS * K + 4.4, 1.6, '#ffe0a0', 72), 0, -0.86); const lawn = w.rod(RADIUS * K + 1.4, RADIUS * K + 1.6, 0.4, w.land, 72); w.put(scene, lawn, 0, -0.2)
  const road = w.mat('#e8d4b0', 0.95); for (const [r, t] of [[13, 1.5], [27, 1.7]]) { const o = new T.Mesh(new T.RingGeometry(r, r + t, 72).rotateX(-Math.PI / 2), road); o.position.y = 0.012; o.receiveShadow = true; scene.add(o) }
  for (let i = 0; i < 6; i++) { const o = new T.Mesh(new T.PlaneGeometry(1.5, 37).rotateX(-Math.PI / 2), road), a = i * 1.047; o.position.set(Math.sin(a) * 18.5, 0.01, Math.cos(a) * 18.5); o.rotation.y = a; o.receiveShadow = true; scene.add(o) }
  const wheel = (g, x, z) => w.put(g, w.rod(0.3, 0.3, 0.22, '#2b2348', 14), x, 0.3, z, Math.PI / 2)
  const make = {
    flower: w.bake((g) => { w.put(g, w.rod(0.04, 0.05, 0.5, '#3fae5a', 6), 0, 0.25); for (let i = 0; i < 5; i++) w.put(g, w.ball(0.14, '#ff7fb8', 1, 0.6, 1), Math.cos(i * 1.257) * 0.17, 0.55, Math.sin(i * 1.257) * 0.17); w.put(g, w.ball(0.11, '#ffd23d'), 0, 0.6) }),
    box: w.bake((g) => { w.put(g, w.block(0.75, 0.62, 0.75, '#e8a862'), 0, 0.31); w.put(g, w.block(0.78, 0.64, 0.15, '#c97a3a', 0.02), 0, 0.31) }),
    chair: w.bake((g) => { w.put(g, w.block(0.8, 0.1, 0.8, '#ff6f7d'), 0, 0.5); w.put(g, w.block(0.8, 0.75, 0.1, '#ff6f7d'), 0, 0.88, -0.36); for (const x of [-1, 1]) for (const z of [-1, 1]) w.put(g, w.rod(0.05, 0.05, 0.5, '#ffffff', 6), x * 0.32, 0.25, z * 0.32) }),
    bush: w.bush('#4fc05a'), pine: w.pine('#2f9a62'),
    car: w.bake((g) => { w.put(g, w.block(2, 0.55, 1.05, '#3f9aff', 0.14), 0, 0.55); w.put(g, w.block(1.1, 0.5, 0.92, '#d8f2ff', 0.14), -0.1, 1); w.put(g, w.block(0.9, 0.1, 0.9, '#3f9aff', 0.04), -0.1, 1.26); for (const x of [-0.62, 0.62]) for (const z of [-0.5, 0.5]) wheel(g, x, z); for (const z of [-0.3, 0.3]) w.put(g, w.ball(0.11, '#fff3a8'), 1, 0.6, z) }),
    stall: w.bake((g) => { w.put(g, w.block(2.2, 0.9, 1.2, '#ffffff'), 0, 0.45); for (const x of [-1, 1]) w.put(g, w.rod(0.06, 0.06, 2.1, '#8a5434', 6), x, 1.05, 0.5); for (let i = 0; i < 6; i++) w.put(g, w.block(0.42, 0.12, 1.7, i % 2 ? '#ffffff' : '#ff9a2e', 0.02), -1.05 + i * 0.42, 2.1, 0.1, 0.2); for (let i = 0; i < 4; i++) w.put(g, w.ball(0.2, ['#ff5a6e', '#ffc21f', '#6fd05a', '#a070ff'][i]), -0.75 + i * 0.5, 1.03, 0.2) }),
    boat: w.bake((g) => { w.put(g, w.ball(1.3, '#ff5a6e', 1, 0.45, 0.5), 0, 0.45); w.put(g, w.block(1.7, 0.1, 0.8, '#ffe0b0'), 0, 0.85); w.put(g, w.rod(0.05, 0.06, 2.6, '#8a5434', 6), 0, 2); w.put(g, w.flat([[0, 0], [1.05, 0], [0, 1.9]], 0.05, '#ffffff'), 0.08, 1.2); w.put(g, w.flat([[0, 0], [-0.75, 0], [0, 1.5]], 0.05, '#ffd23d'), -0.08, 1.2) }),
    house: w.bake((g) => { w.put(g, w.block(3, 2.1, 2.6, '#fff0d8'), 0, 1.05); w.put(g, w.rod(0.05, 2.55, 1.6, '#ff7a4a', 4), 0, 2.9, 0, 0, Math.PI / 4); w.put(g, w.block(0.65, 1.2, 0.1, '#8a5434'), 0, 0.6, 1.31); for (const x of [-0.95, 0.95]) w.put(g, w.block(0.6, 0.6, 0.1, '#7fd0ff'), x, 1.25, 1.31); w.put(g, w.block(0.4, 1.1, 0.4, '#c96a4a'), 0.9, 3) }),
    tower: w.bake((g) => { w.put(g, w.rod(1.15, 1.5, 4.6, '#c4b4ee', 16), 0, 2.3); w.put(g, w.rod(1.5, 1.4, 0.4, '#a08ad8', 16), 0, 4.6); w.put(g, w.rod(0.05, 1.5, 1.7, '#7a5ae0', 16), 0, 5.6); for (let i = 0; i < 4; i++) { const a = i * 1.571; w.put(g, w.ball(0.52, '#ffffff', 1, 1, 0.3), Math.sin(a) * 1.18, 3.8, Math.cos(a) * 1.18, 0, a) } w.put(g, w.block(0.8, 1.3, 0.2, '#6a4a9c'), 0, 0.65, 1.42) }),
    clock: () => w.bake((g) => { w.put(g, w.rod(0.55, 0.55, 0.2, '#ffc21f', 26), 0, 0, 0, Math.PI / 2); w.put(g, w.rod(0.45, 0.45, 0.24, '#ffffff', 26), 0, 0, 0, Math.PI / 2); w.put(g, w.block(0.07, 0.32, 0.28, '#3a2a6e', 0.01), 0, 0.12); w.put(g, w.block(0.24, 0.07, 0.28, '#3a2a6e', 0.01), 0.1, 0) })(),
    dash: () => w.prize('dash'),
  }
  const crowd = w.crowd((k) => make[k](), (t) => t.kind), air = w.crowd((k) => make[k](), (t) => t.kind)
  const wind = w.group(), hoops = Array.from({ length: 11 }, (_, i) => { const k = i / 10, m = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.78 - k * 0.3, roughness: 0.5, emissive: '#a8dcff', emissiveIntensity: 0.35 }); const o = w.ring(1, 0.17, m, 5.2); o.castShadow = i % 3 === 0; o.userData.k = k; wind.add(o); return o }); scene.add(wind)
  const face = w.eyes(0.3, 0.24); scene.add(face)
  const glow = new T.Mesh(new T.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false })); scene.add(glow)
  w.skin.emissive?.set('#000000')
  let back = 15

  return {
    map: (x, y) => w.spot(x * K, 1, y * K),
    draw() {
      const s = game.state(), x = s.me.x * K, z = s.me.y * K, r = s.me.r * K, tall = 2.2 + s.size * 0.75
      w.mood(s.time > 50 ? 'day' : s.time > 22 ? 'sunset' : 'night')
      const near = 24 + s.size * 4
      crowd(s.things.filter((t) => Math.abs(t.x * K - x) < near && t.y * K - z > -near * 1.25 && t.y * K - z < near * 0.7), (o, t) => { const prize = t.kind === 'clock' || t.kind === 'dash', q = t.shake > 0 ? Math.sin(w.time * 60) * 0.06 : 0; o.position.set(t.x * K + q, prize ? 1.1 + Math.sin(w.time * 4) * 0.12 : 0, t.y * K); o.rotation.set(0, prize ? w.time * 2.4 : t.turn, q) })
      air(s.flying, (o, f) => { const k = f.age / 0.9, a = f.from + k * 11, d = (f.far * K) * (1 - k) + r * (0.45 + k * 0.5); o.position.set(x + Math.cos(a) * d, k * tall * 1.15, z + Math.sin(a) * d); o.rotation.set(k * 7, k * 9, k * 5); o.scale.setScalar(Math.max(0.05, 1 - k * 0.85)) })
      wind.position.set(x, 0, z)
      hoops.forEach((o, i) => { const k = o.userData.k, wide = r * (0.32 + k * 0.85); o.scale.set(wide, wide, wide * 1.2); o.position.set(Math.sin(w.time * 3 + k * 4) * 0.22 * k * r - s.me.vx * 0.0016 * k, 0.15 + k * tall, Math.cos(w.time * 3 + k * 4) * 0.22 * k * r - s.me.vy * 0.0016 * k); o.rotation.set(Math.PI / 2 + Math.sin(w.time * 4 + i) * 0.1, 0, -w.time * (9 - k * 3) + i); if (i % 2) o.material.color.copy(w.skin.color); else o.material.color.set(s.surge > 0 ? '#8ff0ff' : '#ffffff') })
      face.position.set(x, tall * 0.68, z + r * 0.86); face.scale.setScalar(0.65 + s.size * 0.22); face.rotation.x = -0.45
      glow.position.set(x, 0.04, z); glow.scale.setScalar(r)
      back += (12.5 + s.size * 2.1 - back) * 0.04
      w.look(x, back * 0.98, z + back * 0.78, x, 0.6, z - 0.8); scene.fog.near = back * 1.6; scene.fog.far = back * 1.6 + 45; w.aim(x, z, 12 + s.size * 2)
    },
  }
}
