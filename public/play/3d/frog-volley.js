// 3D view of Frog Volley. The rules live in ../frog-volley.js.
export default function view(w, game) {
  const { T, scene, X, Y } = w, { FLOOR, NET } = game.state(), GROUND = Y(FLOOR + 7), noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  const pond = w.water(170, 100, 54); pond.position.set(0, GROUND - 0.55, -36); pond.userData.high = 0.05
  for (const s of [-1, 1]) {
    const pad = w.group(); w.put(pad, w.rod(4.75, 4.5, 0.34, '#43c25c', 44), 0, -0.2).scale.z = 0.72; w.put(pad, w.rod(4.4, 4.4, 0.06, '#66db6e', 44), 0, 0).scale.z = 0.7; for (let i = 0; i < 9; i++) { const a = i * 0.698; w.put(pad, w.block(3.9, 0.05, 0.09, '#a5f08a', 0.02), Math.cos(a) * 2, 0.02, -Math.sin(a) * 1.4, 0, a) } w.put(scene, pad, s * 5, GROUND, 0)
  }
  const lily = w.bake((g) => { w.put(g, w.rod(1.2, 1.1, 0.12, '#3fb85a', 22)); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = i * 0.898 + r * 0.4; w.put(g, w.ball(0.3, r ? '#ffd0e4' : '#ff8fc0', 0.55, 1.25, 0.3), Math.cos(a) * (0.42 - r * 0.2), 0.35 + r * 0.12, Math.sin(a) * (0.42 - r * 0.2), 0.5, -a + Math.PI / 2) } w.put(g, w.ball(0.16, '#ffe27a'), 0, 0.42) }), lilies = [[-11, -7], [11.5, -6], [-5.5, -11], [6, -13], [0, -17], [-15, -16], [15, -17], [-8, 7.5], [8.5, 7], [1, 9.5], [-3, 12], [13, 9]].map(([x, z], i) => { const o = lily(); o.scale.setScalar(0.8 + noise(i) * 0.7); w.put(scene, o, x, GROUND - 0.42, z, 0, i); return o })
  const reed = w.bake((g) => { for (let i = 0; i < 6; i++) { const x = noise(i) * 1.8 - 0.9, z = noise(i + 8) * 1.4 - 0.7, h = 3 + noise(i + 3) * 1.8; w.put(g, w.rod(0.05, 0.08, h, '#55a84e', 6), x, h / 2, z); w.put(g, new T.Mesh(new T.CapsuleGeometry(0.17, 0.75, 5, 10), w.mat('#a05c34')), x, h, z) } }, 0.9), reeds = [[-11.5, -2], [11.6, -2.4], [-14.5, -5], [15, -6], [-18, 2], [18, 1]].map(([x, z]) => { const o = reed(); w.put(scene, o, x, GROUND - 0.6, z); return o })
  // The far bank with trees and hills.
  w.put(scene, w.block(180, 1.2, 26, w.land, 0.3), 0, GROUND - 0.5, -58); const trees = [w.oak(), w.pine(), w.oak('#7ac84a')]; for (let i = 0; i < 26; i++) w.put(scene, trees[i % 3](), -52 + i * 4.2 + noise(i) * 2, GROUND, -47 - noise(i + 7) * 9, 0, i).scale.setScalar(2 + noise(i + 4) * 1.4)
  for (let i = 0; i < 7; i++) w.put(scene, w.ball(13, i % 2 ? '#74cf74' : '#5cc088', 1.4, 0.62, 0.7), -54 + i * 18, GROUND - 1, -74).castShadow = false
  const clouds = [0, 1, 2, 3, 4].map((i) => { const o = w.cloud()(); o.castShadow = false; o.scale.setScalar(1.6 + (i % 2)); scene.add(o); return o })
  // The post between the pads, with a net of leaves.
  const top = Y(NET); w.put(scene, w.rod(0.22, 0.28, top - GROUND + 1.4, '#b8743f', 14), 0, (top + GROUND) / 2 - 0.7); w.put(scene, w.rod(0.2, 0.24, top - GROUND + 1, '#b8743f', 14), 0, (top + GROUND) / 2 - 0.5, -2.6); w.put(scene, w.rod(0.2, 0.24, top - GROUND + 1, '#b8743f', 14), 0, (top + GROUND) / 2 - 0.5, 2.6)
  for (const y of [0.3, 1.2, 2.1]) { const v = w.rod(0.05, 0.05, 5.2, '#7ad86a', 7); w.put(scene, v, 0, top - y, 0, Math.PI / 2) } for (let i = 0; i < 10; i++) w.put(scene, w.ball(0.2, i % 3 ? '#7ad86a' : '#ff8fc0', 0.6, 1, 1), 0, top - 0.3 - (i % 3) * 0.9, -2.3 + i * 0.5); w.put(scene, w.ball(0.38, '#ff7fb8'), 0, top)

  const frog = (hex, belly, band) => {
    const o = w.group(), b = w.group(); o.add(b)
    w.put(b, w.bake((g) => { w.put(g, w.ball(1.36, hex, 1, 0.86, 0.95), 0, 0.72); w.put(g, w.ball(1.02, belly, 0.95, 0.8, 0.6), 0, 0.5, 0.78); for (const s of [-1, 1]) { w.put(g, w.ball(0.5, hex), s * 0.66, 1.78, 0.35); w.put(g, w.ball(0.28, '#ff9fb4', 1, 0.6, 0.35), s * 0.86, 0.95, 1.05); w.put(g, w.ball(0.35, hex, 0.9, 0.6, 1.3), s * 0.75, 0.12, 1.05) } })())
    w.put(b, w.ring(1.2, 0.17, band), 0, 1.38, 0.02, Math.PI / 2); const tail = w.flat([[0, 0.2], [0.9, 0.35], [0.8, -0.3], [0, -0.05]], 0.08, band); w.put(b, tail, 0, 1.4, -1.2)
    const smile = w.ring(0.52, 0.055, '#1f3a2a', Math.PI * 0.8); w.put(b, smile, 0, 1.08, 1.24, -0.25, 0, Math.PI * 1.1)
    const eyes = [-1, 1].map((s) => { const e = w.group(); w.put(e, w.ball(0.37, '#ffffff')); const q = w.ball(0.22, '#231a4d'); w.put(e, q, 0, 0, 0.24); w.put(e, w.ball(0.075, '#ffffff'), -0.07, 0.1, 0.43); w.put(b, e, s * 0.66, 1.86, 0.62); return e })
    const legs = [-1, 1].map((s) => { const l = w.ball(0.55, hex, 0.8, 1, 1.5); w.put(o, l, s * 1.15, 0.35, 0.1); return l })
    scene.add(o); return { o, b, eyes, legs, tail }
  }
  const frogs = [frog('#5fd452', '#e6ffc4', w.mat('#ffc93c', 0.4)), frog('#2fc4a8', '#d4fff0', w.mat('#ff5f56', 0.4))]
  const beach = document.createElement('canvas'); beach.width = 384; beach.height = 64; const c = beach.getContext('2d'); ['#ff5a6e', '#ffffff', '#ffc23d', '#ffffff', '#3fa8ff', '#ffffff'].forEach((h, i) => { c.fillStyle = h; c.fillRect(i * 64, 0, 64, 64) })
  const map = new T.CanvasTexture(beach); map.colorSpace = T.SRGBColorSpace; const ball = w.mesh(new T.SphereGeometry(25 / 30, 36, 26), w.dress(new T.MeshStandardMaterial({ map, roughness: 0.25 }))); scene.add(ball)
  const mark = w.ring(0.6, 0.05, w.mat('#ffffff', 0.6, { transparent: true, opacity: 0.55 })); mark.castShadow = false; mark.rotation.x = Math.PI / 2; scene.add(mark)
  const flies = Array.from({ length: 5 }, (_, i) => { const o = w.bake((g) => { for (const s of [-1, 1]) w.put(g, w.block(0.5, 0.04, 0.2, '#d8f4ff'), 0, 0.06, s * 0.2, 0, s * 0.3); w.put(g, w.rod(0.04, 0.06, 0.7, ['#ff6f9a', '#5a9aff', '#ffb040'][i % 3], 7), -0.1, 0, 0, 0, 0, Math.PI / 2) })(); scene.add(o); return o })
  w.mood('day', true); scene.fog.near = 44; scene.fog.far = 130
  let spin = 0, vy = 0

  return {
    draw() {
      const s = game.state(), t = w.time, b = s.ball
      s.frogs.forEach((f, i) => {
        const q = frogs[i], air = s.FLOOR - f.y, x = X(f.x); q.o.position.set(x, GROUND + air / 30, 0)
        const k = air > 0 ? 1.1 - Math.max(-0.05, f.vy / 5000) : 1 + Math.sin(t * 4 + i) * 0.02; q.b.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); q.b.rotation.y += ((i ? -0.35 : 0.35) - q.b.rotation.y) * 0.1
        const a = Math.atan2(Y(b.y) - q.o.position.y - 1.8, X(b.x) - x); for (const e of q.eyes) { e.rotation.y = Math.cos(a) * 0.75 - q.b.rotation.y; e.rotation.x = -Math.sin(a) * 0.6 }
        q.legs.forEach((l, j) => { l.position.y = air > 0 ? -0.35 : 0.35; l.rotation.x = air > 0 ? 0.9 : 0; l.position.x = (j ? 1 : -1) * (air > 0 ? 0.8 : 1.15) }); q.tail.rotation.y = 0.8 + Math.sin(t * 7 + i) * 0.3
      })
      spin += b.vx * 0.0006; ball.position.set(X(b.x), Y(b.y), 0); ball.rotation.set(0.5, 0, -spin); mark.position.set(X(b.x), GROUND + 0.05, 0); mark.scale.setScalar(1 + (s.FLOOR - b.y) / 500)
      if (vy > 60 && b.vy < 0) w.burst(X(b.x), Y(b.y) - 0.7, 0.3, '#ffffff', 10, { speed: 4, size: 0.1 }); vy = b.vy
      lilies.forEach((o, i) => { o.position.y = GROUND - 0.42 + Math.sin(t * 1.4 + i) * 0.05 }); reeds.forEach((o, i) => { o.rotation.z = Math.sin(t * 1.1 + i) * 0.04 })
      clouds.forEach((o, i) => o.position.set(((t * 0.5 + i * 24) % 120) - 60, 15 + (i % 3) * 5, -66)); flies.forEach((o, i) => { o.position.set(Math.sin(t * 0.7 + i * 2) * (6 + i), 1 + i * 1.1 + Math.sin(t * 2 + i) * 0.5, -4 - i); o.rotation.y = Math.cos(t * 0.7 + i * 2) > 0 ? 0 : Math.PI; o.scale.y = 1 + Math.sin(t * 60) * 0.6 })
      w.side(0, 0, 1.5); w.aim(0, 0, 17, GROUND + 5)
    },
  }
}
