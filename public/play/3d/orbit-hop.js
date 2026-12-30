// 3D view of Orbit Hop. The rules live in ../orbit-hop.js.
export default function view(w, game) {
  const { T, scene, X } = w, up = (y) => -y / 30, noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  // Painted planets: bands, craters or continents.
  const face = (hex, kind) => {
    const p = document.createElement('canvas'); p.width = 256; p.height = 128; const c = p.getContext('2d'), base = new T.Color(hex), tone = (k) => '#' + base.clone().lerp(new T.Color(k > 0 ? '#ffffff' : '#2a1060'), Math.abs(k)).getHexString()
    c.fillStyle = hex; c.fillRect(0, 0, 256, 128)
    if (kind === 0) for (let i = 0; i < 14; i++) { c.fillStyle = tone((noise(i) - 0.45) * 0.7); c.beginPath(); c.moveTo(0, i * 10); for (let x = 0; x <= 256; x += 16) c.lineTo(x, i * 10 + Math.sin(x / 256 * 12.566 + i) * 3); c.lineTo(256, i * 10 + 7); c.lineTo(0, i * 10 + 7); c.fill() }
    if (kind === 1) for (let i = 0; i < 26; i++) { const x = noise(i) * 256, y = 14 + noise(i + 30) * 100, r = 4 + noise(i + 60) * 11; c.fillStyle = tone(-0.32); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = tone(0.18); c.beginPath(); c.arc(x + r * 0.2, y + r * 0.25, r * 0.75, 0, 7); c.fill() }
    if (kind === 2) for (let i = 0; i < 42; i++) { const x = noise(i) * 256, y = 20 + noise(i + 30) * 90, r = 6 + noise(i + 60) * 15; c.fillStyle = i % 3 ? tone(0.42) : tone(-0.3); for (const d of [-256, 0, 256]) { c.beginPath(); c.ellipse(x + d, y, r * 1.5, r * 0.75, noise(i + 5) * 3, 0, 7); c.fill() } }
    const m = new T.CanvasTexture(p); m.colorSpace = T.SRGBColorSpace; return w.dress(new T.MeshStandardMaterial({ map: m, roughness: 0.75 }), 1.3)
  }
  const HUES = ['#ffc23d', '#ff6a5a', '#4fd8a0', '#a684ff'], paints = HUES.flatMap((h) => [0, 1, 2].map((k) => face(h, k)))
  const planets = w.crowd((key) => {
    const [i, k] = key.split(',').map(Number), o = w.group(), globe = w.mesh(new T.SphereGeometry(1, 36, 26), paints[i * 3 + k]); o.add(globe); o.userData.globe = globe
    if (k === 0) { const r = new T.Mesh(new T.RingGeometry(1.45, 2.05, 56), new T.MeshStandardMaterial({ color: '#ffe9c8', transparent: true, opacity: 0.75, side: T.DoubleSide, roughness: 0.8 })); r.receiveShadow = true; w.put(o, r, 0, 0, 0, -1.22, 0.3) }
    if (k === 2) { const m = w.ball(0.2, '#e8ecff'); o.add(m); o.userData.moon = m }
    return o
  }, (p) => `${HUES.length ? game.state().planets.indexOf(p) % 4 : 0},${game.state().planets.indexOf(p) % 3}`)
  const lines = w.crowd(() => { const o = w.ring(1, 0.018, w.mat('#c8d4ff', 0.6, { transparent: true, opacity: 0.4 })); o.castShadow = o.receiveShadow = false; return o })
  const ship = w.group(); scene.add(ship)
  w.put(ship, w.turned([[0, -0.5], [0.24, -0.46], [0.33, -0.1], [0.27, 0.35], [0.12, 0.66], [0, 0.78]], '#ffffff'), 0, 0, 0, 0, 0, -Math.PI / 2)
  for (let i = 0; i < 3; i++) { const f = w.flat([[-0.55, 0.2], [-0.05, 0.24], [-0.5, 0.62]], 0.05, w.skin), h = w.group(); h.add(f); h.rotation.x = i * 2.094; ship.add(h) }
  w.put(ship, w.ball(0.17, '#3fb8f0', 1.2, 1, 1), 0.3, 0.12, 0.2); const flame = w.rod(0.02, 0.19, 0.9, w.lamp('#ffa040', 3.4), 10); flame.castShadow = false; w.put(ship, flame, -0.95, 0, 0, 0, 0, Math.PI / 2)
  const glow = new T.PointLight('#9df0ff', 14, 9, 1.6); scene.add(glow)
  const trail = Array.from({ length: 22 }, (_, i) => { const o = w.ball(0.05 + i * 0.008, new T.MeshBasicMaterial({ color: new T.Color(i % 2 ? '#7fe8ff' : '#ff8fd0').multiplyScalar(1.7), transparent: true, opacity: i / 26 })); o.castShadow = o.receiveShadow = false; scene.add(o); return o })
  // Slow rocks near and far, and soft clouds of colour behind.
  const rock = w.bake((g) => { w.put(g, w.gem(0.5, '#8a7ac8')); w.put(g, w.gem(0.32, '#a898e0'), 0.35, 0.1, 0.1) }, 0.95), rocks = Array.from({ length: 26 }, (_, i) => { const o = rock(); o.scale.setScalar(0.4 + noise(i) * 1.5); scene.add(o); return o })
  const soft = document.createElement('canvas'); soft.width = soft.height = 128; const sc = soft.getContext('2d'), q = sc.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); sc.fillStyle = q; sc.fillRect(0, 0, 128, 128); const puff = new T.CanvasTexture(soft)
  const clouds = Array.from({ length: 9 }, (_, i) => { const o = new T.Mesh(new T.PlaneGeometry(46, 46), new T.MeshBasicMaterial({ map: puff, color: ['#d8409a', '#2fa0e8', '#7a4aff'][i % 3], transparent: true, opacity: 0.36, depthWrite: false, fog: false, blending: T.AdditiveBlending })); scene.add(o); return o })
  w.mood('space', true); scene.fog.near = 40; scene.fog.far = 160
  let last = 0

  return {
    draw() {
      const s = game.state(), cy = up(s.camera + 300), t = w.time, near = s.planets.filter((p) => Math.abs(up(p.y) - cy) < 24)
      planets(near, (o, p) => { const i = s.planets.indexOf(p); o.position.set(X(p.x), up(p.y), 0); o.scale.setScalar(p.r * 1.25 / 30); o.userData.globe.rotation.set(0.3, t * 0.4 + i, 0.2); if (o.userData.moon) o.userData.moon.position.set(Math.cos(t * 1.3 + i) * 1.55, Math.sin(t * 1.3 + i) * 0.35, Math.sin(t * 1.3 + i) * 1.4); if (i === s.current && s.left < 0.3) o.position.x += Math.sin(t * 50) * 0.05 })
      lines(near, (o, p) => { o.position.set(X(p.x), up(p.y), 0); o.scale.setScalar(p.orbit / 30) })
      const v = s.ship; ship.position.set(X(v.x), up(v.y), 0); ship.rotation.z = -(v.on ? v.angle + v.dir * Math.PI / 2 : Math.atan2(v.vy, v.vx)); ship.children[0].rotation.x += 0.04; flame.scale.y = (v.on ? 0.55 : 1.3) + Math.random() * 0.4; glow.position.set(X(v.x), up(v.y), 1.6)
      if (s.current !== last) { if (s.current > last) w.burst(X(v.x), up(v.y), 0, s.planets[s.current].color, 24, { speed: 5, fall: 0, life: 0.6 }); last = s.current }
      trail.forEach((o, i) => { const p = s.trail[s.trail.length - 22 + i]; o.visible = !!p; if (p) o.position.set(X(p[0]), up(p[1]), -0.1) })
      rocks.forEach((o, i) => { const z = i < 6 ? 3 + noise(i) * 3 : -6 - noise(i) * 24, span = 60; o.position.set((noise(i + 40) - 0.5) * (i < 6 ? 30 : 56), cy + (((noise(i + 70) * span - cy * (i < 6 ? 1.2 : 0.55)) % span) + span) % span - 30, z); if (i < 6 && Math.abs(o.position.x) < 10) o.position.x += Math.sign(o.position.x || 1) * 10; o.rotation.set(t * 0.2 + i, t * 0.14, 0) })
      clouds.forEach((o, i) => { const span = 150; o.position.set((noise(i + 3) - 0.5) * 70, cy + (((i * 17 - cy * 0.12) % span) + span) % span - 75, -70 - i) })
      w.side(0, cy, 0); w.aim(0, 0, 17, cy)
    },
  }
}
