// 3D view of Teacup Tower. The rules live in ../teacup-tower.js.
export default function view(w, game) {
  const { T, scene } = w, K = 1 / 30, X = (x) => (x - 300) * K, HIGH = 46 * K
  const COLORS = ['#ff6f7d', '#3fd0a8', '#ffc23d', '#a57dff', '#5fa4ff']
  w.put(scene, w.rod(7.5, 7.2, 0.5, '#d98a4a', 48), 0, -0.27); w.put(scene, w.rod(6.6, 6.6, 0.06, '#ffffff', 48), 0, 0)
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; w.put(scene, w.rod(0.62, 0.62, 0.05, i % 2 ? '#ffffff' : '#ff9fc0', 18), Math.cos(a) * 6.5, 0.005, Math.sin(a) * 6.5) }
  const paper = document.createElement('canvas'); paper.width = paper.height = 256
  const c = paper.getContext('2d'); c.fillStyle = '#ffb0c8'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ffc4d6'; c.fillRect(0, 0, 64, 256); c.fillRect(128, 0, 64, 256)
  for (const [x, y] of [[32, 60], [160, 190], [96, 150], [224, 20]]) { c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 1.257) * 11, y + Math.sin(i * 1.257) * 11, 8, 0, 7); c.fill() } c.fillStyle = '#ffd95a'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill() }
  const map = new T.CanvasTexture(paper); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(9, 46)
  const wall = new T.Mesh(new T.PlaneGeometry(56, 290), new T.MeshStandardMaterial({ map, roughness: 1 })); wall.position.set(0, 110, -9); wall.receiveShadow = true; scene.add(wall)
  const frame = w.bake((g) => { for (const [x, y, a, b] of [[0, 2.6, 4.6, 0.35], [0, -2.6, 5.2, 0.4], [-2.2, 0, 0.35, 5.4], [2.2, 0, 0.35, 5.4], [0, 0, 0.18, 5.2], [0, 0, 4.4, 0.18]]) w.put(g, w.block(a, b, 0.4, '#ffffff', 0.05), x, y); w.put(g, w.block(4.2, 5, 0.05, '#8fdcff', 0.01), 0, 0, -0.1); w.put(g, w.ball(1.6, '#74cf57', 1, 0.6, 0.02), -0.6, -2.4, -0.06); w.put(g, w.ball(0.5, '#ffffff', 1.4, 0.7, 0.05), 0.8, 1.3, -0.05) })
  const picture = (hex) => w.bake((g) => { w.put(g, w.block(3, 3, 0.25, '#c9803f'), 0, 0); w.put(g, w.block(2.5, 2.5, 0.1, '#fff6e4'), 0, 0, 0.12); w.put(g, w.turned([[0.35, -0.5], [0.6, -0.2], [0.8, 0.45], [0, 0.45]], hex), 0, 0, 0.1).scale.z = 0.12 })
  for (let i = 0; i < 16; i++) w.put(scene, i % 2 ? picture(COLORS[i % 5])() : frame(), i % 4 < 2 ? 7.3 : -7.3, 6 + i * 9.5, -8.75)

  const profile = [[0, 0], [0.62, 0], [0.66, 0.08], [0.5, 0.14], [0.62, 0.24], [1.02, 0.62], [1.32, 1.16], [1.44, 1.5], [1.36, 1.5], [1.2, 1.16], [0.9, 0.66], [0.4, 0.36], [0, 0.34]]
  const makeCup = (hex) => w.bake((g) => { w.put(g, w.turned(profile, hex)); w.put(g, w.ring(0.42, 0.12, hex, Math.PI * 1.25), 1.42, 0.92, 0, 0, 0, -Math.PI * 0.62); w.put(g, w.ring(1.4, 0.05, '#ffffff'), 0, 1.5, 0, Math.PI / 2); for (let i = 0; i < 9; i++) { const a = i * 0.698; w.put(g, w.ball(0.14, '#ffffff', 1, 1, 1), Math.cos(a) * 1.13, 0.86, Math.sin(a) * 1.13) } }, 0.25)
  const kinds = [...COLORS.map(makeCup), makeCup('#ffc21f')], stack = [], paints = []
  const cup = (i, golden) => { const k = golden ? 5 : i % 5; if (stack[i] && paints[i] === k) return stack[i]; if (stack[i]) scene.remove(stack[i]); paints[i] = k; stack[i] = kinds[k](); stack[i].userData.x = null; scene.add(stack[i]); return stack[i] }
  const face = w.eyes(0.4, 0.24); scene.add(face)
  const hand = w.group(); w.put(hand, w.rod(0.05, 0.05, 30, '#7a4a9c', 8), 0, 17.4); w.put(hand, w.block(2.9, 0.22, 0.5, w.skin), 0, 1.72); for (const s of [-1, 1]) w.put(hand, w.block(0.18, 0.7, 0.5, w.skin), s * 1.4, 1.42); scene.add(hand)
  const spare = kinds.map((k) => { const o = k(); scene.add(o); return o })
  const steam = Array.from({ length: 6 }, () => { const o = w.ball(0.2, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 })); o.castShadow = o.receiveShadow = false; scene.add(o); return o })
  scene.fog.near = 40; scene.fog.far = 120
  w.mood('room', true)
  let height = 2

  return {
    map: (x, y) => w.spot(X(x), (540 - y - game.state().camera) * K, 0),
    draw() {
      const s = game.state(), n = s.cups.length, bend = Math.sin(w.time * 1.8) * 0.004 * n
      for (let i = n; i < stack.length; i++) if (stack[i]) stack[i].visible = false
      s.cups.forEach((x, i) => {
        const o = cup(i, s.golden.has(i)); if (!o.visible) o.userData.x = null; o.visible = true
        const to = X(x); o.userData.x = o.userData.x === null ? to : o.userData.x + (to - o.userData.x) * 0.2
        const fall = s.over && s.over.lone === undefined && i ? s.over.t : 0, far = i / Math.max(1, n)
        o.position.set(o.userData.x + (bend + s.tilt * 0.12) * far * far * 3 + (fall ? s.over.dir * fall * fall * i * 1.6 : 0), Math.max(0.03, 0.03 + i * HIGH - fall * fall * 9 * far), fall * fall * i * 0.5)
        o.rotation.set(fall * i * 0.5, 0, -(bend + s.tilt * 0.05) * far - (fall ? s.over.dir * fall * (1 + i * 0.3) : 0))
      })
      const top = stack[n - 1]; face.position.set(top.position.x, top.position.y + 1.0, 1.12); face.rotation.x = -0.35; face.visible = !s.over
      steam.forEach((o, i) => { const t = (w.time * 0.5 + i / 6) % 1; o.visible = !s.over; o.position.set(top.position.x + Math.sin(t * 6 + i) * 0.35, top.position.y + 1.6 + t * 1.8, 0); o.scale.setScalar(0.1 + t * 0.28); o.material.opacity = 0.45 * (1 - t) })
      const deep = (540 - s.camera) * K, held = !s.falling && !s.over, x = X(s.hook)
      hand.visible = held; hand.position.set(x, deep - 90 * K - 1.35, 0); hand.rotation.z = Math.cos(s.time * 1.5) * 0.05
      spare.forEach((o, i) => { o.visible = (held || s.falling || s.over?.lone !== undefined) && i === n % 5; if (s.falling) o.position.set(X(s.falling.x), (540 - s.falling.y) * K - 1.35 + 1.38, 0); else if (held) o.position.copy(hand.position); else if (s.over) { const t = s.over.t; o.position.set(X(s.over.lone) + s.over.dir * t * 3, n * HIGH - t * t * 16, t * 2); o.rotation.z = -s.over.dir * t * 5 } if (!s.over) o.rotation.z = 0 })
      height += (-s.camera * K + 8.2 - height) * 0.15
      w.look(3.2, height + 2.2, 21, 0, height + 0.4, 0); w.aim(0, 0, 13, height - 4)
    },
  }
}
