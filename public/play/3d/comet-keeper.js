// 3D view of Comet Keeper. The rules live in ../comet-keeper.js.
export default function view(w, game) {
  const { T, scene } = w, noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  const moon = w.group(); scene.add(moon)
  const p = document.createElement('canvas'); p.width = 512; p.height = 256; const c = p.getContext('2d'); c.fillStyle = '#dfe2ff'; c.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 60; i++) { const x = noise(i) * 512, y = 20 + noise(i + 90) * 216, r = 5 + noise(i + 200) ** 3 * 30; if (Math.abs(x - 128) < 92 && Math.abs(y - 128) < 62) continue; c.fillStyle = 'rgba(110,110,190,.42)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x + r * 0.2, y + r * 0.25, r * 0.78, 0, 7); c.fill() }
  const map = new T.CanvasTexture(p); map.colorSpace = T.SRGBColorSpace
  const skin = w.dress(new T.MeshStandardMaterial({ map, roughness: 0.8 }), 1.4), globe = w.mesh(new T.SphereGeometry(1.67, 44, 32), skin); globe.rotation.y = Math.PI; moon.add(globe)
  const face = w.eyes(0.46, 0.31); w.put(moon, face, 0, 0.2, 1.52); const smile = w.ring(0.34, 0.06, '#231a4d', Math.PI * 0.8); w.put(moon, smile, 0, -0.42, 1.62, 0, 0, Math.PI * 1.1); for (const s of [-1, 1]) w.put(moon, w.ball(0.2, '#ff9fc0', 1, 0.6, 0.3), s * 0.86, -0.3, 1.36)
  const arc = game.state().HALF * 2, shield = w.group(); scene.add(shield)
  const bar = (r, t, m) => { const o = w.ring(r, t, m, arc); o.castShadow = o.receiveShadow = false; o.rotation.z = -arc / 2; shield.add(o); return o }
  bar(3.33, 0.13, w.lamp('#7dffe0', 2.6)); bar(3.33, 0.34, new T.MeshBasicMaterial({ color: '#4fffd2', transparent: true, opacity: 0.22, depthWrite: false })); bar(3.62, 0.045, w.lamp('#d8fff4', 2))
  const track = w.ring(3.33, 0.012, w.mat('#8fd8ff', 0.6, { transparent: true, opacity: 0.35 })); track.castShadow = false; scene.add(track)
  const comets = w.crowd((kind) => {
    const o = w.group()
    if (kind === 'seed') { const s = w.gem(0.46, w.lamp('#ffd23d', 2.4)); o.add(s); o.userData.spin = s; const h = w.ring(0.78, 0.035, w.lamp('#ffe9a0', 1.8)); h.castShadow = false; o.add(h); return o }
    const rock = w.bake((g) => { w.put(g, w.gem(0.56, '#e0603f')); w.put(g, w.gem(0.36, '#ff8a4a'), -0.25, 0.2, 0.2); w.put(g, w.gem(0.3, '#b83a4a'), 0.2, -0.25, 0.2) }, 0.8)(); o.add(rock); o.userData.spin = rock
    for (const [r, l, hex, a] of [[0.52, 3.6, '#ff8a3a', 0.55], [0.34, 2.8, '#ffd27a', 0.75], [0.7, 4.6, '#ff3f86', 0.22]]) { const t = new T.Mesh(new T.ConeGeometry(r, l, 18, 1, true).translate(0, l / 2, 0).rotateZ(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(1.5), transparent: true, opacity: a, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); o.add(t) }
    return o
  }, (it) => it.kind)
  const giant = w.group(); w.put(giant, w.mesh(new T.SphereGeometry(5.4, 40, 28), w.dress(new T.MeshStandardMaterial({ color: '#d8559a', roughness: 0.7 }), 1.5))); const hoop = new T.Mesh(new T.RingGeometry(7, 9.6, 70), new T.MeshStandardMaterial({ color: '#ffd0a8', transparent: true, opacity: 0.6, side: T.DoubleSide })); w.put(giant, hoop, 0, 0, 0, -1.2, 0.35); w.put(scene, giant, 12.5, -13, -17)
  const rock = w.bake((g) => { w.put(g, w.gem(0.5, '#7a6ac0')); w.put(g, w.gem(0.3, '#9a8ae0'), 0.35, 0.1) }, 0.95), rocks = Array.from({ length: 30 }, (_, i) => { const o = rock(); o.scale.setScalar(0.4 + noise(i) * 1.3); scene.add(o); return o })
  const soft = document.createElement('canvas'); soft.width = soft.height = 128; const sc = soft.getContext('2d'), q = sc.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); sc.fillStyle = q; sc.fillRect(0, 0, 128, 128); const puff = new T.CanvasTexture(soft)
  for (const [x, y, hex, s] of [[-26, 24, '#e0409a', 60], [28, 6, '#2f9ae8', 56], [-10, -30, '#7a4aff', 64], [34, 42, '#ff7a4a', 40]]) { const o = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: puff, color: hex, transparent: true, opacity: 0.4, depthWrite: false, fog: false, blending: T.AdditiveBlending })); w.put(scene, o, x, y, -70) }
  const light = new T.PointLight('#7dffe0', 10, 8, 1.5); scene.add(light)
  w.mood('space', true); scene.fog.near = 50; scene.fog.far = 180
  let lives = 3

  return {
    draw() {
      const s = game.state(), t = w.time
      moon.rotation.set(Math.sin(s.angle) * 0.24, Math.cos(s.angle) * 0.34, 0); moon.position.y = Math.sin(t * 1.3) * 0.05; skin.color.set(s.flash > 0 ? '#ff8a80' : '#ffffff'); smile.scale.y = s.flash > 0 ? -1 : 1
      if (s.lives < lives) w.burst(0, 0, 1, '#ff7a5a', 40, { speed: 8, fall: 0 }); lives = s.lives
      shield.rotation.z = -s.angle; shield.scale.setScalar(1 + Math.sin(t * 6) * 0.006); light.position.set(Math.cos(s.angle) * 3.2, -Math.sin(s.angle) * 3.2, 1.2)
      comets(s.items, (o, it) => { const d = it.d / 30; o.position.set(Math.cos(it.a) * d, -Math.sin(it.a) * d, 0); o.rotation.z = it.away ? Math.PI - it.a : -it.a; o.userData.spin.rotation.set(t * 2 + it.a, t * 3, 0); if (it.away && !it.lit) { it.lit = true; w.burst(Math.cos(it.a) * 3.5, -Math.sin(it.a) * 3.5, 0, '#7dffe0', 18, { speed: 6, fall: 0, life: 0.5 }) } })
      giant.rotation.y = t * 0.05
      rocks.forEach((o, i) => { const a = i * 0.21 + t * 0.02 * (1 + i % 3), r = 13 + noise(i) * 9; o.position.set(Math.cos(a) * r, Math.sin(a) * r, -5 - noise(i + 9) * 14); o.rotation.set(t * 0.3 + i, t * 0.2, 0) })
      w.side(0, 0, 0); w.aim(0, 0, 17, 0)
    },
  }
}
