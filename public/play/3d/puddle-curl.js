// 3D view of Puddle Curl. The rules live in ../puddle-curl.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, X = (x) => (x - 300) * K, Z = (y) => (y - 300) * K
  const land = w.block(150, 1, 150, w.land, 0.1); w.put(scene, land, 0, -0.75, -20)
  const paint = document.createElement('canvas'); paint.width = 512; paint.height = 768
  const c = paint.getContext('2d'), k = 512 / 420, px = (x) => (x - 90) * k, py = (y) => (y - 34) * 768 / 630
  const q = c.createLinearGradient(0, 0, 512, 768); q.addColorStop(0, '#f4fbff'); q.addColorStop(0.5, '#cdebfc'); q.addColorStop(1, '#eaf7ff'); c.fillStyle = q; c.fillRect(0, 0, 512, 768)
  for (const [r, hex] of [[118, '#2f7fe8'], [80, '#ffffff'], [44, '#ff4f66'], [13, '#ffffff']]) { c.fillStyle = hex; c.beginPath(); c.ellipse(px(300), py(165), r * k, r * 768 / 630, 0, 0, 7); c.fill() }
  c.fillStyle = '#ff4f66'; c.fillRect(0, py(427), 512, 8); c.strokeStyle = 'rgba(110,160,215,.35)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = (i * 197) % 512, y = (i * 331) % 768; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y + 30, x + 20, y + 90); c.stroke() }
  const map = new T.CanvasTexture(paint); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8
  const ice = new T.Mesh(new T.PlaneGeometry(14, 21).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map, roughness: 0.18, metalness: 0.05 })); ice.position.set(0, 0, Z(349)); ice.receiveShadow = true; scene.add(ice)
  for (const s of [-1, 1]) w.put(scene, w.block(0.5, 0.75, 21.8, '#8a5cd8', 0.12), s * 7.25, 0.05, Z(349))
  w.put(scene, w.block(15, 0.75, 0.5, '#8a5cd8', 0.12), 0, 0.05, Z(34) - 0.25)
  const pine = w.pine('#3a9a78', true), noise = (n) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v) }
  for (let i = 0; i < 34; i++) { const o = pine(); o.scale.setScalar(1 + noise(i) * 0.9); const back = i > 21; w.put(scene, o, back ? -22 + (i - 22) * 4 : (i % 2 ? 1 : -1) * (9.4 + noise(i + 3) * 7), -0.25, back ? -14 - noise(i) * 6 : 10 - i * 1.15) }
  const fan = (hex) => w.bake((g) => { w.put(g, w.ball(0.5, '#ffffff', 1, 0.95, 0.9), 0, 0.42); w.put(g, w.ball(0.36, '#ffffff'), 0, 1.05); w.put(g, w.rod(0.01, 0.07, 0.32, '#ff9a3d', 8), 0, 1.03, 0.45, Math.PI / 2); for (const s of [-1, 1]) w.put(g, w.ball(0.045, '#231a4d'), s * 0.13, 1.14, 0.33); w.put(g, w.ring(0.32, 0.1, hex), 0, 0.8, 0, Math.PI / 2); w.put(g, w.rod(0.24, 0.26, 0.3, hex), 0, 1.45) })
  const fans = [[-8.7, -5, '#ffb52e'], [-8.8, 0, '#ff5a6e'], [8.7, -4, '#ff5a6e'], [8.8, 1.5, '#ffb52e'], [-3, -11.3, '#a070ff'], [3.2, -11.3, '#2fb8f0']].map(([x, z, hex], i) => { const o = fan(hex)(); w.put(scene, o, x, -0.2, z, 0, Math.abs(x) > 6 ? -Math.sign(x) * Math.PI / 2 : 0); return { o, i } })
  const stone = (handle) => { const o = w.group(); w.put(o, w.turned([[0, 0], [0.5, 0.02], [0.66, 0.16], [0.67, 0.3], [0.52, 0.45], [0, 0.47]], w.mat('#8d97bd', 0.28))); w.put(o, w.rod(0.4, 0.42, 0.06, handle, 24), 0, 0.49); w.put(o, w.rod(0.06, 0.06, 0.22, handle, 8), 0.2, 0.6); w.put(o, w.block(0.62, 0.12, 0.16, handle, 0.05), 0, 0.72); return o }
  const paints = [w.skin, w.mat('#ff4f5e', 0.4)], stones = w.crowd((s) => stone(paints[s]), (s) => s.side), next = paints.map((p) => { const o = stone(p); scene.add(o); return o })
  const dots = Array.from({ length: 9 }, () => { const o = w.mesh(new T.CircleGeometry(0.16, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1fc27a', transparent: true })); o.castShadow = false; o.position.y = 0.03; scene.add(o); return o })
  const broom = w.bake((g) => { w.put(g, w.rod(0.05, 0.05, 2.2, '#e8a862', 8), 0, 1, 0.4, 0.38); w.put(g, w.block(0.95, 0.2, 0.3, '#ff5a8a'), 0, 0.1) })(); scene.add(broom)
  w.mood('snow', true)

  return {
    team: true,
    map: (x, y) => w.spot(X(x), 0.5, Z(y)),
    draw() {
      const s = game.state(), moving = s.live ? s.stones.at(-1) : null
      stones(s.stones, (o, q) => { o.position.set(X(q.x), 0, Z(q.y)); o.rotation.y = (q.x + q.y) / 55 })
      const ready = !s.live && s.thrown < 6
      next.forEach((o, i) => { o.visible = ready && s.turn === i; o.position.set(0, 0, Z(540)) })
      const l = Math.hypot(s.pull.x, s.pull.y) / 150
      dots.forEach((o, i) => { o.visible = ready && s.mine; o.position.x = X(300 - s.pull.x * 0.22 * (i + 1)); o.position.z = Z(540 - s.pull.y * 0.22 * (i + 1)); o.material.color.setHSL(0.4 - l * 0.4, 0.8, 0.5); o.material.opacity = 1 - i * 0.09 })
      broom.visible = s.sweep && !!moving; if (moving) broom.position.set(X(moving.x) + Math.sin(w.time * 26) * 0.35, 0, Z(moving.y) - 1)
      for (const f of fans) f.o.position.y = -0.2 + (s.live ? Math.abs(Math.sin(w.time * 7 + f.i)) * 0.35 : 0)
      w.look(0, 11.2, 17.6, 0, 0, 0.1); w.aim(0, -1, 15)
    },
  }
}
