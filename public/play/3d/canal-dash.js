// 3D view of Canal Dash. The rules live in ../canal-dash.js.
export default function view(w, game) {
  const { T, scene } = w, D = 0.6, side = (l) => (l - 1) * 2.7
  const river = w.water(11.5, 96, 34); river.position.set(0, 0, -36); river.userData.high = 0.07
  for (const s of [-1, 1]) {
    const bank = w.block(40, 1.6, 100, w.land, 0.3); w.put(scene, bank, s * 25, -0.35, -38)
    const beach = w.block(1.1, 1.2, 100, '#ffe0a0', 0.2); w.put(scene, beach, s * 5.35, -0.4, -38)
  }
  const kinds = { pine: w.pine('#2f9a62'), snowy: w.pine('#4f9a90', true), bush: w.bush('#6fd05a'), rockTop: w.bake((g) => { w.put(g, w.gem(0.8, '#9aa6cc'), 0, 0.3); w.put(g, w.gem(0.45, '#8490b8'), 0.8, 0.15) }, 0.9),
    lamp: w.bake((g) => { w.put(g, w.rod(0.07, 0.09, 1.8, '#5a4a8c', 8), 0, 0.9); w.put(g, w.block(0.42, 0.5, 0.42, '#ffd95a'), 0, 2); w.put(g, w.rod(0.05, 0.36, 0.3, '#5a4a8c', 4), 0, 2.38) }),
    hut: w.bake((g) => { w.put(g, w.block(2.2, 1.6, 2, '#fff0d8'), 0, 0.8); w.put(g, w.rod(0.05, 1.95, 1.2, '#ff6a5a', 4), 0, 2.2, 0, 0, Math.PI / 4); w.put(g, w.block(0.5, 0.9, 0.1, '#8a5434'), 0, 0.45, 1.02); w.put(g, w.block(0.4, 0.4, 0.1, '#7fd0ff'), 0.7, 0.95, 1.02) }) }
  const noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }
  const props = Array.from({ length: 40 }, (_, i) => { const s = i % 2 ? 1 : -1, near = i % 4 < 2, k = i % 10 === 4 ? 'hut' : near && i % 8 < 2 ? 'lamp' : noise(i) > 0.8 ? 'rockTop' : noise(i) > 0.55 ? 'bush' : 'pine'; const o = kinds[k](); const size = k === 'lamp' || k === 'hut' ? 1 : 0.9 + noise(i + 5) * 0.8; o.scale.setScalar(size); scene.add(o); return { o, x: s * (near && k !== 'hut' ? 6.8 + noise(i + 9) : 9.6 + noise(i + 9) * 7), z: i * 2.4 } })
  const clouds = Array.from({ length: 6 }, (_, i) => { const o = w.cloud()(); o.castShadow = false; o.position.set(-30 + i * 12, 13 + noise(i) * 6, -52 - noise(i + 2) * 10); scene.add(o); return o })

  const make = {
    log: w.bake((g) => { w.put(g, w.rod(0.4, 0.4, 2.4, '#a8623a', 14), 0, 0.3, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) w.put(g, w.rod(0.33, 0.33, 0.04, '#f5cf9a', 14), s * 1.21, 0.3, 0, 0, 0, Math.PI / 2); w.put(g, w.rod(0.09, 0.12, 0.45, '#8a4f2c', 7), 0.5, 0.75, 0, 0, 0, -0.4); w.put(g, w.ball(0.17, '#6fd05a'), 0.62, 1) }),
    rock: w.bake((g) => { w.put(g, w.gem(1.05, '#8e9ac4'), 0, 0.55, 0, 0.3, 0.6); w.put(g, w.gem(0.6, '#a8b4d8'), 0.65, 0.2, 0.4); w.put(g, w.gem(0.5, '#7884b0'), -0.7, 0.2, 0.3) }, 0.9),
    branch: w.bake((g) => { for (const s of [-1, 1]) w.put(g, w.rod(0.11, 0.13, 2.7, '#8a5434', 10), s * 1.2, 1.2); for (let i = 0; i < 6; i++) w.put(g, w.block(0.42, 0.75, 0.2, i % 2 ? '#ffffff' : '#ff4f5e', 0.04), -1.03 + i * 0.412, 2.05); w.put(g, w.block(2.6, 0.1, 0.26, '#ffc93d', 0.03), 0, 2.48) }),
    star: () => w.prize('star'), shield: () => w.prize('shield'), magnet: () => w.prize('magnet'),
  }
  const crowd = w.crowd((k) => make[k](), (it) => it.kind)

  const boat = w.group()
  const hull = w.ball(1, w.skin, 0.62, 0.36, 1.75); w.put(boat, hull, 0, 0.28)
  w.put(boat, w.block(0.09, 0.06, 2.6, '#ffffff', 0.02), 0, 0.62)
  w.put(boat, w.ball(0.46, '#4a2468', 1, 0.3, 1.25), 0, 0.58, 0.15)
  const body = w.group(); w.put(boat, body, 0, 0.55, 0.15)
  w.put(body, w.bake((g) => { w.put(g, w.rod(0.24, 0.34, 0.75, '#2f7be0'), 0, 0.35); w.put(g, w.rod(0.31, 0.36, 0.48, '#ff4f5e'), 0, 0.42); w.put(g, w.rod(0.37, 0.37, 0.09, '#ffe27a'), 0, 0.42); w.put(g, w.ball(0.31, '#ffcf9f'), 0, 1.02); w.put(g, w.ball(0.34, '#ff4f5e', 1, 0.85, 1), 0, 1.13); w.put(g, w.block(0.1, 0.12, 0.62, '#ffffff'), 0, 1.38, 0); w.put(g, w.block(0.6, 0.08, 0.26, '#ffffff'), 0, 1.06, -0.3) })())
  const paddle = w.bake((g) => { w.put(g, w.rod(0.045, 0.045, 2.7, '#8a5434', 8), 0, 0, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) w.put(g, w.ball(0.3, '#ffffff', 1.1, 0.7, 0.16), s * 1.45) })(); w.put(body, paddle, 0, 0.55, -0.42)
  const bubble = w.mesh(new T.SphereGeometry(1.75, 24, 18), new T.MeshStandardMaterial({ color: '#8fdcff', transparent: true, opacity: 0.28, roughness: 0.05, emissive: '#2a8fe0', emissiveIntensity: 0.35, depthWrite: false })); bubble.castShadow = false; w.put(boat, bubble, 0, 0.9)
  scene.add(boat)
  const zones = ['day', 'sunset', 'night', 'snow']
  let camX = 0
  w.mood('day', true)

  return {
    map: () => w.spot(boat.position.x, boat.position.y + 1.4, 0),
    draw() {
      const s = game.state(), run = s.distance * D
      w.mood(zones[Math.floor(s.distance / 900) % 4])
      river.userData.flow = run % 1000
      for (const p of props) p.o.position.set(p.x, 0.4, ((p.z + run) % 96) - 84)
      clouds.forEach((o, i) => { o.position.x = -36 + ((i * 12 + w.time * 0.5) % 72) })
      crowd(s.items.filter((it) => it.z > -9), (o, it) => {
        const prize = !(it.kind in { log: 1, rock: 1, branch: 1 })
        o.position.set(side(it.l), prize ? 1.05 + Math.sin(w.time * 4 + it.l) * 0.12 : Math.sin(w.time * 2 + it.l) * 0.05, -it.z * D)
        if (prize) o.rotation.y = w.time * 2.6
        if (it.z < -50) o.visible = false; else o.visible = true
      })
      const up = s.hop > 0 ? Math.sin((1 - s.hop / 0.68) * Math.PI) * 2.1 : 0, low = s.duck > 0 ? 1 : 0
      const x = side(s.x)
      boat.position.set(x, up + Math.sin(w.time * 4) * 0.05, 0)
      boat.rotation.set(up ? (s.hop > 0.34 ? 0.22 : -0.15) : 0, (s.x - s.lane) * 0.45, (s.lane - s.x) * -0.35)
      body.scale.y += ((low ? 0.5 : 1) - body.scale.y) * 0.35
      body.rotation.x = body.scale.y < 0.8 ? -0.35 : 0
      paddle.rotation.z = Math.sin(w.time * 7) * 0.55
      bubble.visible = s.shield
      camX += (x * 0.55 - camX) * 0.12
      w.look(camX, 5.1, 8.2, camX * 0.8, 0.9, -7)
      w.aim(0, -7, 17)
    },
  }
}
