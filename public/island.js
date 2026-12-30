// The rompzone island on the home page. Every landmark is a game, and the island grows with the player's medals.
import { makeWorld } from './play/world.js'
import { SPOTS } from './spots.js'

export function buildIsland(canvas, { calm = false, medals = {}, total = 0, lanterns = 0, box, wide, high, plain }) {
  const w = makeWorld(canvas, calm, box), { T, scene } = w, noise = (n) => { const q = Math.sin(n * 127.1) * 43758.5; return q - Math.floor(q) }, has = (n) => total >= n
  const sea = w.water(420, 420, 110); sea.position.y = -0.55; sea.userData.high = 0.1
  // Beach, meadow and a hill, each with a wavy edge.
  const shore = (r, seed) => Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 6.2832, q = r * (1 + Math.sin(a * 3 + seed) * 0.05 + Math.sin(a * 5 - seed) * 0.035 + Math.sin(a * 9 + seed * 2) * 0.012); return [Math.cos(a) * q * 1.12, Math.sin(a) * q * 0.84] })
  w.put(scene, w.flat(shore(13.4, 1), 0.7, w.mat('#8feadf', 0.35)), 0, -0.72, 0, -Math.PI / 2); w.put(scene, w.flat(shore(12.4, 1), 0.8, w.sand('#ffe0a0')), 0, -0.38, 0, -Math.PI / 2)
  w.put(scene, w.flat(shore(10.4, 1), 0.7, w.land), -0.3, 0, -0.5, -Math.PI / 2); w.put(scene, w.flat(shore(6.2, 3), 0.7, w.land), -0.9, 0.35, -3.4, -Math.PI / 2)
  // Pale paths between the landmarks.
  const stones = []; for (const [a, b, c, d] of [[2, 1.4, 0.8, 5.4], [2, 1.4, 5.8, 2], [1, 1.2, -3.2, 2], [-3.2, 2, -7.6, 1.6], [-3.2, 2, -4.6, 3.6], [1, 1.2, 0.4, -1.6]]) for (let i = 0; i <= 9; i++) stones.push([a + (c - a) * i / 9 + (noise(i + a) - 0.5) * 0.3, 0.38, b + (d - b) * i / 9 + (noise(i + c) - 0.5) * 0.3, 0.8 + noise(i * 3 + b) * 0.5, i])
  w.field(w.bake((g) => { w.put(g, w.rod(0.26, 0.28, 0.09, '#fff0cc', 9)) }), stones)

  const stands = {}, tags = {}, moving = {}
  const place = (slug, build) => {
    const [x, z] = SPOTS[slug], o = w.group(), won = medals[slug] ?? 0; w.put(scene, o, x, 0.36, z); stands[slug] = o
    w.put(o, build(o)); o.userData.full = 0.88 + won * 0.1; o.scale.setScalar(o.userData.full)
    if (won) { const hex = ['#d98a4a', '#dfe6f5', '#ffc21f'][won - 1], f = w.group(); w.put(f, w.rod(0.04, 0.05, 1.9, '#fff6e6', 8), 0, 0.95); const cloth = w.flat([[0, 0.42], [0.85, 0.2], [0, 0]], 0.05, won === 3 ? w.lamp(hex, 1.5) : w.mat(hex, 0.35)); w.put(f, cloth, 0.04, 1.42); w.put(o, f, 1.35, 0, 1); tags[slug] = cloth }
    return o
  }
  const cup = (hex, r) => (g, y, turn) => { w.put(g, w.turned([[0, 0], [r * 0.5, 0], [r * 0.62, r * 0.12], [r * 0.95, r * 0.55], [r, r * 0.95], [r * 0.9, r * 0.95], [r * 0.84, r * 0.55], [0, r * 0.2]], hex), 0, y); w.put(g, w.ring(r * 0.3, r * 0.08, hex), Math.cos(turn) * r * 1.05, y + r * 0.55, Math.sin(turn) * r * 1.05, 0, -turn); w.put(g, w.rod(r * 0.85, r * 0.8, 0.04, '#b5632f', 24), 0, y + r * 0.78) }
  place('spring-goat', () => w.bake((g) => {
    w.put(g, w.rod(0.3, 3.4, 5, '#8f86b8', 9), 0, 2.4); w.put(g, w.rod(0.32, 1.5, 1.95, '#ffffff', 9), 0, 4.02); w.put(g, w.rod(0.3, 2.1, 2.7, '#a79bcc', 7), -2.3, 1.2, 0.5); w.put(g, w.rod(0.32, 1.06, 1.05, '#ffffff', 7), -2.3, 2.1, 0.5)
    w.put(g, w.rod(0.7, 0.5, 0.35, '#5cc04c', 9), 1.5, 2.3, 1.5); w.put(g, w.ball(0.34, '#ffffff', 1.35, 0.9, 0.9), 1.5, 2.85, 1.5); w.put(g, w.ball(0.23, '#ffffff'), 1.95, 3.15, 1.6); for (const s of [-1, 1]) { w.put(g, w.ring(0.14, 0.045, '#d9a23a', 3), 1.88, 3.38, 1.6 + s * 0.12, 0, 0, 1); for (const q of [-1, 1]) w.put(g, w.rod(0.05, 0.05, 0.3, '#4a3a6e', 6), 1.5 + q * 0.24, 2.58, 1.5 + s * 0.16) }
  }, 0.85)())
  place('frost-paths', () => { const o = w.group(); w.put(o, w.bake((g) => { w.put(g, w.ball(1.9, '#ffffff', 1.2, 0.16, 1)); w.put(g, w.ball(1.05, '#eef8ff', 1, 0.92, 1), 0, 0.1); for (let r = 0; r < 3; r++) w.put(g, w.ring(1.05 * Math.cos(r * 0.42 + 0.1), 0.03, '#9accf0'), 0, 0.1 + 0.97 * Math.sin(r * 0.42 + 0.1), 0, Math.PI / 2); w.put(g, w.rod(0.55, 0.55, 0.7, '#e0f2ff', 20), 0, 0.25, 0.95, Math.PI / 2) })()); w.put(o, w.rod(0.4, 0.4, 0.05, w.lamp('#ffb83a', 2.2), 20), 0, 0.25, 1.3, Math.PI / 2); return o })
  place('orbit-hop', (o) => { const r = w.group(); w.put(r, w.bake((g) => { w.put(g, w.turned([[0, 0], [0.5, 0], [0.72, 0.7], [0.7, 1.6], [0.42, 2.5], [0, 3.1]], '#fff6f0')); w.put(g, w.turned([[0.5, 2.3], [0.36, 2.62], [0, 3.16]], '#ff5a6e')); for (let i = 0; i < 3; i++) { const a = i * 2.094; w.put(g, w.block(0.14, 1, 0.75, '#ff5a6e', 0.05), Math.cos(a) * 0.75, 0.32, Math.sin(a) * 0.75, 0, -a + Math.PI / 2) } w.put(g, w.ring(0.3, 0.08, '#ffc93c'), 0, 1.5, 0.64) }, 0.3)()); w.put(r, w.ball(0.26, w.lamp('#6fe0ff', 1.2), 1, 1, 0.4), 0, 1.5, 0.64); w.put(o, r, 0, 0.55); moving.rocket = r; return w.bake((g) => { w.put(g, w.rod(1.25, 1.5, 0.45, '#8f88b8', 24), 0, 0.2); w.put(g, w.block(0.2, 2.6, 0.2, '#5a6fe0'), -1.2, 1.5); w.put(g, w.block(0.9, 0.14, 0.2, '#5a6fe0'), -0.85, 2.4) })() })
  place('teacup-tower', (o) => { const t = w.group(); w.put(t, w.bake((g) => { cup('#ff8fae', 1.15)(g, 0.1, 0.6); cup('#7ad8d0', 1)(g, 1.05, 2.4); cup('#ffd23d', 0.85)(g, 1.9, 0.2); cup('#b99aff', 0.68)(g, 2.62, 2.9) }, 0.25)()); o.add(t); moving.cups = t; return w.bake((g) => { w.put(g, w.rod(1.7, 1.75, 0.16, '#fff4e2', 28), 0, 0.05) })() })
  place('bell-bouncer', () => { const o = w.group(); w.put(o, w.bake((g) => { for (let i = 0; i < 12; i++) { const a = i * 0.5236, hex = i % 2 ? '#fff4e2' : '#ff4f6e'; w.put(g, w.block(0.98, 1.4, 0.16, hex, 0.03), Math.sin(a) * 1.75, 0.7, Math.cos(a) * 1.75, 0, a); const s = w.flat([[-0.56, 0], [0.56, 0], [0, 2.35]], 0.05, hex); w.put(g, s, Math.sin(a) * 1.95, 1.38, Math.cos(a) * 1.95); s.rotation.set(-0.92, 0, 0); const h = w.group(); h.rotation.y = a; s.position.set(0, 1.38, 2); h.add(s); g.add(h) } w.put(g, w.rod(0.04, 0.05, 1.1, '#ffc93c', 8), 0, 3.2) }, 0.7)()); for (let i = 0; i < 12; i++) w.put(o, w.ball(0.11, w.lamp('#ffe27a', 2.2)), Math.sin(i * 0.5236 + 0.26) * 2.02, 1.42, Math.cos(i * 0.5236 + 0.26) * 2.02); return o })
  place('honey-works', (o) => { const bees = [0, 1, 2].map(() => { const b = w.bake((g) => { w.put(g, w.ball(0.16, '#ffc93c', 1.3, 1, 1)); w.put(g, w.block(0.1, 0.31, 0.31, '#3a2a1a', 0.05)); w.put(g, w.ball(0.15, '#ffffff', 0.6, 0.25, 1.5), 0, 0.17) })(); o.add(b); return b }); moving.bees = bees; return w.bake((g) => { [0.98, 0.94, 0.78, 0.52].forEach((r, i) => w.put(g, w.ring(r * 0.66, r * 0.38, i % 2 ? '#f0a92e' : '#ffcf4a'), 0, 0.34 + i * 0.44, 0, Math.PI / 2)); w.put(g, w.ball(0.62, '#ffcf4a', 1, 1.55, 1), 0, 0.9); w.put(g, w.ball(0.3, '#4a2a1a'), 0, 0.6, 0.86) }, 0.5)() })
  place('cabbage-watch', () => w.bake((g) => { w.put(g, w.block(3.5, 0.24, 2.3, '#8a5434', 0.1), 0, 0.08); for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 1.05, z = i < 3 ? -0.5 : 0.55; w.put(g, w.ball(0.36, '#a8f08a'), x, 0.48, z); for (let k = 0; k < 5; k++) { const a = k * 1.257; w.put(g, w.ball(0.3, '#5cc060', 0.95, 1, 0.28), x + Math.cos(a) * 0.36, 0.38, z + Math.sin(a) * 0.36, -0.5, -a + Math.PI / 2) } } for (let i = 0; i < 9; i++) for (const s of [-1, 1]) w.put(g, w.block(0.13, 0.6, 0.08, '#fff6e6', 0.03), -1.8 + i * 0.45, 0.3, s * 1.32) })())
  place('pudding-putt', (o) => { const f = w.flat([[0, 0.62], [0.95, 0.3], [0, 0]], 0.05, '#ff4f6e'); w.put(o, f, 0.44, 1.75, 0); moving.flag = f; return w.bake((g) => { w.put(g, w.rod(1.7, 1.75, 0.2, '#ffc8d8', 30), 0, 0.02); w.put(g, w.rod(1.45, 1.45, 0.06, '#9af0b8', 30), 0, 0.14); w.put(g, w.rod(0.2, 0.2, 0.02, '#2b2350', 16), 0.4, 0.18); w.put(g, w.rod(0.035, 0.035, 2.2, '#ffffff', 8), 0.4, 1.25); w.put(g, w.ball(0.17, '#ffffff'), -0.5, 0.32, 0.4); w.put(g, w.ring(0.5, 0.24, '#e8a862'), -0.85, 0.6, -0.8, 0, 0.5); w.put(g, w.ring(0.5, 0.21, '#ff8fc8'), -0.82, 0.62, -0.72, 0, 0.5) }, 0.4)() })
  place('dune-rider', (o) => { const car = w.bake((g) => { w.put(g, w.block(1.7, 0.36, 0.8, '#ffb52e', 0.12), 0, 0.62); w.put(g, w.block(0.6, 0.26, 0.7, '#ff7a3a', 0.1), 0.6, 0.88); for (const s of [-1, 1]) { for (const x of [-0.6, 0.62]) { w.put(g, w.rod(0.36, 0.36, 0.3, '#2b2350', 18), x, 0.36, s * 0.5, Math.PI / 2); w.put(g, w.rod(0.17, 0.17, 0.32, '#ffd95a', 12), x, 0.36, s * 0.5, Math.PI / 2) } w.put(g, w.rod(0.04, 0.04, 0.9, '#6a4ad0', 7), -0.1, 1.15, s * 0.34, 0, 0, 0.5); w.put(g, w.rod(0.04, 0.04, 0.9, '#6a4ad0', 7), -0.55, 1.15, s * 0.34, 0, 0, -0.2) } w.put(g, w.block(0.75, 0.06, 0.76, '#6a4ad0', 0.02), -0.42, 1.56) }, 0.35)(); w.put(o, car, 0, 0.1, 0.2, 0, 0.5, 0.06); moving.car = car; return w.bake((g) => { w.put(g, w.ball(1.9, '#f5c878', 1.2, 0.2, 0.9), 0, -0.2, 0.2); w.put(g, w.rod(0.18, 0.2, 1.5, '#4fae5a', 10), -1.7, 0.75, -0.6); w.put(g, w.rod(0.12, 0.12, 0.6, '#4fae5a', 8), -1.42, 0.95, -0.6, 0, 0, Math.PI / 2); w.put(g, w.ball(0.13, '#ff8fc8'), -1.7, 1.56, -0.6) }, 0.9)() })
  place('hoop-harbour', (o) => { const b = w.ball(0.36, '#ff8a2e'); o.add(b); moving.ball = b; return w.bake((g) => { for (let i = 0; i < 8; i++) w.put(g, w.block(0.56, 0.14, 1.9, i % 2 ? '#c9864a' : '#b8743c', 0.04), -0.6 + i * 0.6, 0.02); for (const x of [-0.5, 1.5, 3.4]) for (const s of [-1, 1]) w.put(g, w.rod(0.12, 0.14, 1.7, '#7a4a2c', 9), x, -0.4, s * 0.95); w.put(g, w.rod(0.09, 0.12, 3, '#5a6fe0', 10), 2.6, 1.5); w.put(g, w.block(0.14, 1.15, 1.6, '#ffffff', 0.05), 2.4, 3); w.put(g, w.block(0.16, 0.5, 0.66, '#ff5a4a', 0.03), 2.36, 2.88); w.put(g, w.ring(0.44, 0.05, '#ff5a4a'), 1.86, 2.6, 0, Math.PI / 2) })() })
  place('lantern-drift', (o) => { const h = w.group(), beam = new T.Mesh(new T.ConeGeometry(1.5, 11, 28, 1, true).translate(0, -5.5, 0).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff0a8', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); h.add(beam); w.put(o, h, 0, 4.15); moving.beam = h; w.put(o, w.rod(0.42, 0.42, 0.62, w.lamp('#ffe48a', 2.6), 16), 0, 4.15); return w.bake((g) => { w.put(g, w.gem(1.5, '#8f86b8'), 0, -0.3).scale.y = 0.6; for (let i = 0; i < 5; i++) w.put(g, w.rod(0.86 - (i + 1) * 0.08, 0.86 - i * 0.08, 0.72, i % 2 ? '#ffffff' : '#ff5a5a', 22), 0, 0.6 + i * 0.7); w.put(g, w.rod(0.72, 0.62, 0.16, '#4a3a8e', 20), 0, 3.82); w.put(g, w.rod(0.05, 0.66, 0.6, '#ff5a5a', 18), 0, 4.76) }, 0.45)() })
  place('canal-dash', (o) => { const k = w.bake((g) => { w.put(g, w.ball(0.5, '#ffb01f', 3, 0.62, 0.85), 0, 0.2); w.put(g, w.ball(0.3, '#8a4a1a', 1.2, 0.4, 0.9), 0, 0.46); w.put(g, w.ball(0.3, '#ff5a6e', 1, 1.3, 0.9), 0, 0.72); w.put(g, w.ball(0.25, '#ffd9b0'), 0, 1.22); w.put(g, w.ball(0.27, '#ff5a6e', 1, 0.6, 1), 0, 1.36); w.put(g, w.rod(0.035, 0.035, 2.4, '#fff6e6', 7), 0.25, 0.85, 0, Math.PI / 2 - 0.3); for (const s of [-1, 1]) w.put(g, w.ball(0.2, '#3ad0c0', 0.4, 1.2, 1.6), 0.25, 0.85 + s * 0.35, s * 1.15) }, 0.35)(); w.put(o, k, 0, -0.5, 0, 0, -0.5); moving.kayak = k; return w.group() })

  // Trees, bushes and flowers. More of them stand here as medals come in.
  const free = (x, z, r = 1.9) => Object.values(SPOTS).every(([a, b]) => Math.hypot(a - x, b - z) > r) && stones.every(([a, , c]) => Math.hypot(a - x, c - z) > 0.7)
  const scatter = (n, seed, reach, size = 1, gap) => { const list = []; for (let i = 0; list.length < n && i < n * 14; i++) { const a = noise(i + seed) * 6.283, r = Math.sqrt(noise(i + seed + 400)) * reach, x = Math.cos(a) * r * 1.1 - 0.3, z = Math.sin(a) * r * 0.82 - 0.5; if (free(x, z, gap)) list.push([x, Math.hypot((x + 0.9) / 1.12, (z + 3.4) / 0.84) < 5.6 ? 0.7 : 0.34, z, size * (0.75 + noise(i + seed + 800) * 0.5), i]) } return list }
  const grown = Math.min(1, total / 60), trees = Math.round(12 + grown * 26)
  w.field(w.oak(), scatter(trees, 1, 9.4, 0.62, 2.1)); w.field(w.oak('#86cc3f'), scatter(Math.round(trees / 2), 60, 9.2, 0.56, 2.1)); w.field(w.pine(), scatter(Math.round(trees / 2), 120, 8.8, 0.6, 2.1)); w.field(w.bush('#4fb84c'), scatter(16, 200, 9.6, 0.6, 1.7)); w.field(w.tuft(), scatter(80, 300, 9.8, 0.8, 1.4))
  for (const [i, hex] of ['#ff8fc8', '#ffffff', '#ffd95a'].entries()) w.field(w.flowers(hex), scatter(Math.round(14 + grown * 20), 700 + i * 90, 9.8, 0.85, 1.5))
  const palm = w.bake((g) => { for (let i = 0; i < 6; i++) w.put(g, w.rod(0.1, 0.13, 0.46, '#a8703c', 8), i * i * 0.02, 0.2 + i * 0.4, 0, 0, 0, -i * 0.05); for (let i = 0; i < 7; i++) { const a = i * 0.898; w.put(g, w.ball(0.62, i % 2 ? '#4fc05a' : '#6fd860', 1.25, 0.12, 0.32), 0.5 + Math.cos(a) * 0.62, 2.45, Math.sin(a) * 0.62, 0, -a, -0.35) } for (let i = 0; i < 3; i++) w.put(g, w.ball(0.12, '#8a5434'), 0.5 + Math.cos(i * 2) * 0.16, 2.25, Math.sin(i * 2) * 0.16) }, 0.8)
  w.field(palm, [[-5.8, 0, 8.6, 1, 0.4], [-2.4, 0, 9.1, 0.85, 2], [3.7, 0, 8.6, 1.1, 1], [11.8, 0, 1.6, 0.95, 3], [-12.2, 0, -1.6, 1, 4], [-11.6, 0, 2.6, 0.8, 5]])
  w.field(w.bake((g) => { w.put(g, w.gem(0.8, '#8f86b8')); w.put(g, w.gem(0.45, '#a79bcc'), 0.7, -0.1, 0.4) }), [[13.6, -0.6, 4.4, 1, 0], [14.8, -0.7, 5.2, 0.7, 1], [-14.4, -0.7, -3, 1.1, 2], [-3.6, -0.7, 11.8, 0.7, 3]])

  // Gifts for medals, and one lantern for every day with all three quests done.
  if (has(1)) { const b = w.bake((g) => { w.put(g, w.ball(0.7, '#ff5a5a', 1.9, 0.6, 0.8), 0, 0.2); w.put(g, w.block(2.2, 0.12, 0.9, '#fff4e2', 0.05), 0, 0.5); w.put(g, w.rod(0.05, 0.06, 2.8, '#8a5434', 8), 0, 1.9); w.put(g, w.flat([[0.1, 0], [1.4, 0], [0.1, 2.3]], 0.05, '#ffffff'), 0, 0.8); w.put(g, w.flat([[-0.1, 0], [-0.9, 0], [-0.1, 1.8]], 0.05, '#ffc93c'), 0, 0.9) })(); scene.add(b); moving.boat = b }
  if (has(3)) { const b = w.bake((g) => { for (let i = 0; i < 10; i++) { const a = i * 0.6283; w.put(g, w.ball(1, i % 2 ? '#ffc21f' : '#5a4ad8', 0.42, 1.35, 0.42), Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72, 0, -a) } w.put(g, w.ball(1.1, '#ffc21f', 1, 1.22, 1)); w.put(g, w.block(0.62, 0.5, 0.62, '#b8743c', 0.08), 0, -2.4); for (const x of [-1, 1]) for (const z of [-1, 1]) w.put(g, w.rod(0.02, 0.02, 1.2, '#fff4e2', 5), x * 0.36, -1.65, z * 0.36, z * 0.18, 0, -x * 0.18) }, 0.45)(); scene.add(b); moving.balloon = b }
  if (has(6)) { const m = w.group(); w.put(m, w.bake((g) => { w.put(g, w.rod(0.55, 0.85, 2.3, '#fff4e2', 12), 0, 1.15); w.put(g, w.rod(0.05, 0.75, 0.8, '#ff6a5a', 12), 0, 2.65); w.put(g, w.block(0.44, 0.8, 0.1, '#8a5434'), 0, 0.4, 0.82) })()); const s = w.group(); for (let i = 0; i < 4; i++) { const q = w.block(0.34, 1.5, 0.06, '#ffffff', 0.02), h = w.group(); q.position.y = 0.95; h.add(q); h.rotation.z = i * Math.PI / 2; s.add(h) } w.put(m, s, 0, 2.2, 0.85); w.put(scene, m, -5.9, 0.36, 1.4, 0, 0.3); m.scale.setScalar(0.85); moving.sails = s }
  if (has(10)) { const house = (hex) => w.bake((g) => { w.put(g, w.block(1.1, 0.9, 1, '#fff0d8'), 0, 0.45); w.put(g, w.rod(0.03, 0.95, 0.7, hex, 4), 0, 1.22, 0, 0, Math.PI / 4); w.put(g, w.block(0.28, 0.5, 0.06, '#8a5434'), 0, 0.26, 0.52); w.put(g, w.block(0.22, 0.22, 0.06, w.lamp('#ffd95a', 1.6)), 0.34, 0.55, 0.52) }); w.field(house('#ff6a5a'), [[3.4, 0.36, 3.9, 0.85, 0.2], [-1.4, 0.36, 3.6, 0.8, -0.3]]); w.field(house('#5a7ae8'), [[4.6, 0.36, 3.1, 0.75, -0.3], [-0.6, 0.36, 2.4, 0.7, 0.4]]) }
  if (has(40)) ['#ff5a6e', '#ff9a3d', '#ffe04a', '#5fe08a', '#4ab8ff', '#a07aff'].forEach((hex, i) => { const r = new T.Mesh(new T.TorusGeometry(17 - i * 0.55, 0.28, 8, 64, Math.PI), new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.5, depthWrite: false })); w.put(scene, r, 0, -1, -16) })
  if (has(80)) { const gold = w.mat('#ffc21f', 0.18, { metalness: 0.7 }); w.put(scene, w.rod(0.6, 0.75, 0.5, '#fff4e2', 20), 2, 0.6, 3); const s = w.flat(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.34 : 0.75; return [Math.sin(i * 0.6283) * r, Math.cos(i * 0.6283) * r] }), 0.25, gold); w.put(scene, s, 2, 1.7, 3); moving.statue = s }
  for (let i = 0; i < Math.min(24, lanterns); i++) { const a = 0.5 + i * 0.2618, x = Math.cos(a) * 12.4, z = Math.sin(a) * 9.4; w.put(scene, w.bake((g) => { w.put(g, w.rod(0.05, 0.07, 1.1, '#5a4a8c', 7), 0, 0.5) })(), x, 0, z); w.put(scene, w.ball(0.2, w.lamp('#ffb84a', 2.6)), x, 1.2, z) }
  const clouds = Array.from({ length: 9 }, (_, i) => { const o = w.cloud()(); o.castShadow = false; o.scale.setScalar(0.6 + noise(i) * 0.7); scene.add(o); return o }), gulls = [0, 1, 2, 3].map(() => { const o = w.group(), wings = [-1, 1].map((s) => { const q = w.ball(0.4, '#ffffff', 0.4, 0.1, 1.2); w.put(o, q, 0, 0, s * 0.42); return q }); o.add(w.ball(0.16, '#ffffff', 1.8, 0.8, 0.8)); o.userData = wings; scene.add(o); return o })
  w.mood('day', true); scene.fog.near = 52; scene.fog.far = 120
  let yaw = 0, pushed = 0, hop = null, next = 2
  if (box) w.size(box, wide, high, plain)

  return {
    w,
    size: (b, x, y, p) => w.size(b, x, y, p),
    turn(by) { pushed = Math.max(-1.1, Math.min(1.1, pushed + by)) },
    wake(slug) { hop = { slug, at: w.time } },
    mood: (name) => w.mood(name),
    // Where the names go, in the picture's own units.
    spot(slug) { const [x, z, y] = SPOTS[slug]; return w.spot(x, y * (stands[slug].userData.full ?? 1) + 0.5, z) },
    draw(dt, held = false) {
      const t = w.time; if (!held) pushed *= 1 - Math.min(1, dt * 0.5)
      yaw = Math.sin(t * 0.16) * 0.2 + pushed
      for (const [slug, o] of Object.entries(stands)) { const k = hop?.slug === slug ? Math.max(0, 1 - (t - hop.at) * 1.8) : 0; o.scale.setScalar(o.userData.full * (1 + Math.sin(k * 9) * k * 0.14)) }
      Object.values(tags).forEach((o, i) => { o.rotation.y = Math.sin(t * 3 + i) * 0.35 })
      moving.rocket.position.y = 0.55 + Math.max(0, Math.sin(t * 0.9)) * 0.7; moving.cups.rotation.z = Math.sin(t * 1.3) * 0.05; moving.flag.rotation.y = Math.sin(t * 3.2) * 0.35; moving.beam.rotation.y = t * 0.7
      moving.bees.forEach((b, i) => { const a = t * 1.8 + i * 2.1; b.position.set(Math.cos(a) * 1.5, 1.5 + Math.sin(a * 2.3) * 0.5, Math.sin(a) * 1.5); b.rotation.y = -a - Math.PI / 2 })
      const q = (t * 0.55) % 1; moving.ball.position.set(-0.4 + q * 2.26, 0.5 + q * 2.1 + Math.sin(q * Math.PI) * 1.8, 0); moving.ball.rotation.z = -t * 5
      moving.kayak.position.set(Math.sin(t * 0.5) * 0.7, -0.5 + Math.sin(t * 1.6) * 0.07, Math.cos(t * 0.5) * 0.4); moving.kayak.rotation.z = Math.sin(t * 1.4) * 0.05; moving.car.position.y = 0.1 + Math.abs(Math.sin(t * 7)) * 0.03
      if (moving.boat) { const a = t * 0.09 + 0.9; moving.boat.position.set(Math.cos(a) * 19, -0.5 + Math.sin(t * 1.2) * 0.1, Math.sin(a) * 14); moving.boat.rotation.set(Math.sin(t) * 0.05, -a - Math.PI / 2, 0) }
      if (moving.balloon) { moving.balloon.position.set(-8 + Math.sin(t * 0.13) * 4, 9.4 + Math.sin(t * 0.5) * 0.5, -6); moving.balloon.rotation.y = t * 0.12 }
      if (moving.sails) moving.sails.rotation.z = t * 0.8; if (moving.statue) moving.statue.rotation.y = t
      if (has(20) && !calm && t > next) { next = t + 1.4 + Math.random() * 1.6; w.burst(-9 + Math.random() * 18, 10 + Math.random() * 3, -9, ['#ff5a8a', '#ffd23d', '#5ae0ff', '#a07aff'][Math.floor(Math.random() * 4)], 34, { speed: 6, fall: 4, life: 1.3, size: 0.13, shine: 2.4 }) }
      clouds.forEach((o, i) => o.position.set(((i * 12 + t * 0.35) % 100) - 50, 9 + (i % 3) * 2.6, -22 - (i % 4) * 7))
      gulls.forEach((o, i) => { const a = t * 0.22 + i * 1.7; o.position.set(Math.cos(a) * (12 + i * 1.6), 7 + i * 0.7 + Math.sin(t + i) * 0.4, Math.sin(a) * 10); o.rotation.y = -a - Math.PI / 2; o.userData.forEach((g, j) => { g.rotation.x = Math.sin(t * 6 + i) * 0.5 * (j ? 1 : -1) }) })
      w.look(Math.sin(yaw) * 31, 17.5, Math.cos(yaw) * 31, 0, 0.6, 0.4); w.aim(0, 0, 17); w.render(dt)
    },
  }
}

// How the picture sits in the banner: to the right of the text on wide screens, above it on phones.
export function frameFor(wide, high) {
  const side = wide >= 900, unit = side ? wide * 0.6 / 590 : Math.min(wide / 590, 1.05), cx = side ? wide * 0.675 : wide / 2, cy = side ? high * 0.55 : Math.min(high * 0.36, 215)
  const x0 = 300 - cx / unit, y0 = 325 - cy / unit, w = wide / unit, h = high / unit
  return { x0, y0, w, h, x1: x0 + w, y1: y0 + h, unit }
}
const hourMood = (h) => (h >= 6 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'sunset' : 'night')

// Puts the live island over its still picture and keeps the names on their landmarks.
export function mount(hero, { calm, medals, total, lanterns }) {
  const canvas = document.createElement('canvas'), names = [...hero.querySelectorAll('.places a')], touch = matchMedia('(pointer: coarse)').matches
  canvas.setAttribute('aria-hidden', 'true')
  let sharp = Math.min(devicePixelRatio || 1, 1.5), box = null, seen = true, held = null, last = 0, slow = 0, asleep = false
  const measure = () => { const r = hero.getBoundingClientRect(); box = frameFor(r.width, r.height); return [box, Math.round(r.width * sharp), Math.round(r.height * sharp), touch] }
  const [b, wide, high, plain] = measure(), isle = buildIsland(canvas, { calm, medals, total, lanterns, box: b, wide, high, plain })
  // Names stay inside the picture, and a name that would cover another one waits until there is room.
  let sizes = null
  const label = () => {
    sizes ??= names.map((a) => [a.offsetWidth, a.offsetHeight])
    const taken = [], wideNow = box.w * box.unit
    names.forEach((a, i) => {
      const [w, h] = sizes[i], [sx, sy] = isle.spot(a.dataset.go), x = Math.max(6, Math.min(wideNow - w - 6, (sx - box.x0) * box.unit - w / 2)), y = Math.max(8, (sy - box.y0) * box.unit - h), room = a.classList.contains('away') ? 5 : 1
      const away = !w || taken.some(([p, q, c, d]) => x < p + c + room && p < x + w + room && y < q + d + room && q < y + h + room)
      a.classList.toggle('away', away); if (!away) taken.push([x, y, w, h])
      a.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
    })
  }
  const show = (dt) => { isle.draw(dt, !!held); label() }
  function loop(now) {
    if (!seen || document.hidden || asleep) { last = 0; return }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60; last = now
    show(Math.min(dt, 1 / 20))
    // A device that cannot keep up gets a softer picture, then a still one.
    slow = dt > 1 / 22 ? slow + 1 : Math.max(0, slow - 0.5)
    if (slow > 24) { slow = 0; if (sharp > 0.8) { sharp = 0.75; isle.size(...measure()) } else asleep = true }
    requestAnimationFrame(loop)
  }
  const wake = () => { if (calm) show(1 / 60); else if (!last) requestAnimationFrame(loop) }
  hero.querySelector('picture').after(canvas)
  const mood = hourMood(new Date().getHours())
  if (calm) isle.w.mood(mood, true); else isle.mood(mood)
  show(1 / 60); requestAnimationFrame(() => hero.classList.add('is-live'))
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) wake() }).observe(hero)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake() })
  new ResizeObserver(() => { sizes = null; isle.size(...measure()); show(1 / 60) }).observe(hero)
  canvas.addEventListener('webglcontextlost', () => { asleep = true; hero.classList.remove('is-live'); canvas.remove() })

  // Drag to turn the island, tap a landmark to play it.
  canvas.addEventListener('pointerdown', (event) => { held = { x: event.clientX, from: event.clientX, y: event.clientY }; try { canvas.setPointerCapture(event.pointerId) } catch { /* a very quick tap */ } })
  canvas.addEventListener('pointermove', (event) => { if (!held) return; isle.turn((held.x - event.clientX) / 260); held.x = event.clientX; if (calm) show(1 / 60) })
  canvas.addEventListener('pointercancel', () => { held = null })
  canvas.addEventListener('pointerup', (event) => {
    const h = held; held = null
    if (!h || Math.hypot(event.clientX - h.from, event.clientY - h.y) > 9) return
    const r = canvas.getBoundingClientRect(), px = event.clientX - r.left, py = event.clientY - r.top
    const near = names.map((a) => { const [x, y] = isle.spot(a.dataset.go); return [Math.hypot((x - box.x0) * box.unit - px, (y - box.y0) * box.unit + 22 - py), a] }).sort((a, c) => a[0] - c[0])[0]
    if (near[0] > 48) return
    isle.wake(near[1].dataset.go); setTimeout(() => near[1].click(), calm ? 0 : 260)
  })
  return isle
}
