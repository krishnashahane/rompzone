// Shared 3D stage: sky, sun, shadows, reflections, water, glow and simple toy-like models.
import * as T from './three.js'
export { T }

const MOODS = {
  day: { top: '#1f86f0', low: '#c4ecff', fog: '#b9e4fb', sun: '#fff0cf', power: 3.3, fill: 0.95, land: '#58b04a', sea: '#0a9be8', deep: '#0560b4', star: 0, high: 0.62 },
  sunset: { top: '#4a2fa8', low: '#ff9d6a', fog: '#f59a86', sun: '#ffb070', power: 3.2, fill: 0.85, land: '#86a848', sea: '#3a78e0', deep: '#3a2a9a', star: 0.15, high: 0.26 },
  night: { top: '#070b38', low: '#3a3fa8', fog: '#2a3184', sun: '#a9bcff', power: 2.3, fill: 0.9, land: '#2f7f72', sea: '#2348b8', deep: '#101c68', star: 1, high: 0.5 },
  snow: { top: '#5fa4ec', low: '#eef7ff', fog: '#dcecfb', sun: '#fff4e0', power: 2.7, fill: 0.9, land: '#e9f2ff', sea: '#4fb0dc', deep: '#1f6ea8', star: 0, high: 0.45 },
  room: { top: '#d85a8c', low: '#ffc9b8', fog: '#ffb9b9', sun: '#ffedd0', power: 2.8, fill: 1, land: '#cf8049', sea: '#1f9fd8', deep: '#125f9c', star: 0, high: 0.6 },
  space: { top: '#080526', low: '#4a1f86', fog: '#22115a', sun: '#ffe3c0', power: 3, fill: 0.7, land: '#6a5ac8', sea: '#3a48d0', deep: '#140c50', star: 1.2, high: 0.55 },
  dusk: { top: '#1a1660', low: '#e0609c', fog: '#8a3f98', sun: '#ffb28a', power: 2.8, fill: 0.85, land: '#4a8f68', sea: '#4a50c8', deep: '#221a70', star: 0.7, high: 0.2 },
}
const TONES = ['top', 'low', 'fog', 'sun', 'land', 'sea', 'deep'], LEVELS = ['power', 'fill', 'star', 'high']

const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`

export function makeWorld(canvas, calm, view = { x0: 0, y0: 0, w: 600, h: 600 }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = 1.02
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(48, 1, 0.1, 400)
  const sun = new T.DirectionalLight('#ffffff', 2.4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.radius = 3
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.03
  const fill = new T.HemisphereLight('#ffffff', '#8a80b8', 1)
  scene.fog = new T.Fog('#ffffff', 26, 70)
  scene.add(sun, sun.target, fill)

  // Values shared by every shader below.
  const share = { uTime: { value: 0 }, uFlow: { value: 0 }, uHigh: { value: 0.09 }, uTop: { value: new T.Color() }, uLow: { value: new T.Color() }, uSun: { value: new T.Color() }, uDeep: { value: new T.Color() }, uDir: { value: new T.Vector3(0.4, 0.6, 0.35) }, uStar: { value: 0 } }

  // The sky: a gradient, a sun with a halo, thin moving cloud and stars.
  const skyMesh = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: share,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uTime, uStar; uniform vec3 uTop, uLow, uSun, uDir; varying vec3 vP; ${NOISE}
      void main(){ vec3 d = normalize(vP); float up = clamp(d.y, 0., 1.);
        vec3 c = mix(uLow, uTop, pow(smoothstep(0., .62, up), .8));
        float s = max(dot(d, normalize(uDir)), 0.);
        c += uSun * (pow(s, 900.) * 5. + pow(s, 60.) * .32 + pow(s, 7.) * .16);
        vec2 q = d.xz / (up + .22); float cl = vnoise(q * 1.6 + uTime * .012) * .6 + vnoise(q * 3.7 - uTime * .018) * .4;
        c = mix(c, mix(uLow, vec3(1.), .55), smoothstep(.56, .9, cl) * .42 * smoothstep(.03, .3, up) * (1. - uStar * .7));
        if (uStar > .02) { vec2 g = vec2(atan(d.x, d.z) * 34., d.y * 46.), id = floor(g); float r = h21(id); vec2 o = fract(g) - .5 - (vec2(h21(id + 3.), h21(id + 7.)) - .5) * .7; c += step(.72, r) * uStar * smoothstep(.13 * r, 0., length(o)) * (1. + .6 * sin(uTime * 2. + r * 60.)) * smoothstep(.02, .2, d.y + .1) * 1.4; }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }))
  skyMesh.renderOrder = -1
  skyMesh.frustumCulled = false
  scene.add(skyMesh)

  // A thin rim of sky light on everything, so shapes stand out from the ground.
  const RIM = 'float rimK = pow(1. - saturate(dot(normalize(normal), normalize(vViewPosition))), 3.2); outgoingLight += mix(uLow, uSun, .35) * rimK * RIMPOWER;\n#include <opaque_fragment>'
  const dress = (m, power = 0.3, extra) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, share)
      s.fragmentShader = 'uniform vec3 uLow, uSun, uDeep, uTop, uDir; uniform float uTime, uFlow;\n' + s.fragmentShader.replace('#include <opaque_fragment>', RIM.replace('RIMPOWER', power.toFixed(3)))
      extra?.(s)
    }
    m.customProgramCacheKey = () => 'rim' + power + (extra?.name ?? '')
    return m
  }
  const PLACE = (s) => { s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vWp;\n' + NOISE + s.fragmentShader }
  // Ground with soft patches and blades instead of one flat colour.
  function meadow(s) {
    PLACE(s)
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 gp = vec2(vWp.x, vWp.z - uFlow); float near = smoothstep(52., 12., vViewPosition.z);
      float big = vnoise(gp * .16 + 4.), mid = vnoise(gp * .7), blade = vnoise(vec2(gp.x * 11., gp.y * 3.4)), fine = vnoise(gp * 5.);
      diffuseColor.rgb *= .74 + big * .3 + mid * .16 + (blade - .5) * .34 * near + (fine - .5) * .14 * near;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.32, 1.12, .7), smoothstep(.45, .85, vnoise(gp * .24 + 19.)) * .55);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .88, .98), smoothstep(.5, .9, vnoise(gp * .3 + 41.)) * .6);`)
  }
  // Water: moving ripples, a deep and a bright colour, foam lines and sun glitter.
  function ocean(s) {
    PLACE(s)
    s.uniforms.uHigh = share.uHigh
    s.vertexShader = 'uniform float uTime, uFlow, uHigh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec2 wp = vec2(position.x, position.z - uFlow); transformed.y += (sin(wp.x * .9 + uTime * 1.7) + sin(wp.y * .75 + wp.x * .35 + uTime * 1.3) + sin(wp.y * 1.7 - uTime)) * uHigh;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 sp = vec2(vWp.x, vWp.z - uFlow); float t1 = uTime * .55;
        float n1 = vnoise(sp * 1.1 + vec2(t1, t1 * .6)), n2 = vnoise(sp * 2.7 - vec2(t1 * .8, t1)), line = abs(n1 - n2);
        diffuseColor.rgb = mix(uDeep, diffuseColor.rgb, .3 + n1 * .8);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), smoothstep(.045, .0, line) * .42 * smoothstep(60., 6., vViewPosition.z));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = .12; vec2 w1 = sp * 1.5 + vec2(t1, -t1), w2 = sp * 4.1 - vec2(t1 * 1.6, t1); float a = vnoise(w1) + vnoise(w2) * .4;
          vec3 bend = vec3(vnoise(w1 + vec2(e, 0.)) + vnoise(w2 + vec2(e * 2.7, 0.)) * .4 - a, 0., vnoise(w1 + vec2(0., e)) + vnoise(w2 + vec2(0., e * 2.7)) * .4 - a) / e;
          normal = normalize(normal - (viewMatrix * vec4(bend * .3, 0.)).xyz); }`)
      .replace('#include <opaque_fragment>', 'vec3 hv = normalize(normalize(vViewPosition) + normalize((viewMatrix * vec4(uDir, 0.)).xyz)); outgoingLight += uSun * pow(max(dot(normal, hv), 0.), 240.) * 3.;\n#include <opaque_fragment>')
  }

  // Sand: fine wind ripples and soft light and dark patches.
  function sandy(s) { PLACE(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 gp = vWp.xz; float bend = vnoise(gp * .5) * 3.; float rip = sin(gp.y * 7. + gp.x * 1.4 + bend * 2.) * .5 + .5; diffuseColor.rgb *= .84 + vnoise(gp * .3) * .2 + rip * .1 * smoothstep(46., 8., vViewPosition.z);') }
  const now = {}
  for (const k of TONES) now[k] = new T.Color(MOODS.day[k])
  for (const k of LEVELS) now[k] = MOODS.day[k]
  let mood = 'day', settled = false, easy = false
  const land = dress(new T.MeshStandardMaterial({ roughness: 0.95 }), 0.12, meadow)
  const sea = dress(new T.MeshStandardMaterial({ roughness: 0.16, metalness: 0.05 }), 0.45, ocean)
  const sand = (hex) => dress(new T.MeshStandardMaterial({ color: hex, roughness: 0.95, side: T.DoubleSide }), 0.2, sandy)
  const skin = dress(new T.MeshStandardMaterial({ color: '#ffbe1a', roughness: 0.28 }), 0.35)

  // Reflections come from a small copy of the sky with two bright windows in it.
  const pmrem = new T.PMREMGenerator(renderer), mirror = new T.Scene(), mirrorSky = new T.Mesh(skyMesh.geometry, skyMesh.material), floor = new T.Mesh(new T.CircleGeometry(170, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial())
  floor.position.y = -12
  mirror.add(mirrorSky, floor)
  for (const [x, y, z, s, p] of [[40, 60, 30, 34, 5], [-60, 36, -10, 22, 2.2], [10, 30, -70, 20, 1.4]]) { const o = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: new T.Color(p, p, p), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); mirror.add(o) }
  let shine = null
  function reflect() {
    floor.material.color.copy(now.land).multiplyScalar(0.55)
    const old = shine; shine = pmrem.fromScene(mirror, 0.03, 0.1, 400); scene.environment = shine.texture; scene.environmentIntensity = 0.55; old?.dispose()
  }

  function light(k) {
    const m = MOODS[mood], c = new T.Color()
    for (const n of TONES) now[n].lerp(c.set(m[n]), k)
    for (const n of LEVELS) now[n] += (m[n] - now[n]) * k
    share.uTop.value.copy(now.top); share.uLow.value.copy(now.low); share.uSun.value.copy(now.sun); share.uDeep.value.copy(now.deep); share.uStar.value = now.star
    share.uDir.value.set(0.42, now.high, -0.72).normalize()
    scene.fog.color.copy(now.fog); sun.color.copy(now.sun); sun.intensity = now.power; fill.intensity = now.fill; land.color.copy(now.land); sea.color.copy(now.sea)
    fill.color.copy(now.low).lerp(c.set('#ffffff'), 0.5); fill.groundColor.copy(now.land).lerp(c.set('#6a58b0'), 0.5)
  }

  // Glow: bright parts are blurred at a small size and added back.
  let post = null
  const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }'
  function makePost() {
    const target = (samples = 0) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples, depthBuffer: samples > 0 })
    const pass = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader: 'varying vec2 vUv;\n' + fragmentShader, uniforms, depthTest: false, depthWrite: false })
    const main = target(4), a = target(), b = target(), c = target(), d = target()
    const bright = pass('uniform sampler2D t; uniform vec2 px; void main(){ vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., mod(float(i), 2.) < .5 ? -1. : 1.) * px; s += min(texture2D(t, vUv + o).rgb, vec3(6.)); } s *= .25; float l = max(s.r, max(s.g, s.b)); gl_FragColor = vec4(s * smoothstep(.92, 1.7, l), 1.); }', { t: { value: main.texture }, px: { value: new T.Vector2() } })
    const blur = pass('uniform sampler2D t; uniform vec2 dir; void main(){ vec3 s = texture2D(t, vUv).rgb * .227; s += (texture2D(t, vUv + dir * 1.385).rgb + texture2D(t, vUv - dir * 1.385).rgb) * .316; s += (texture2D(t, vUv + dir * 3.231).rgb + texture2D(t, vUv - dir * 3.231).rgb) * .0703; gl_FragColor = vec4(s, 1.); }', { t: { value: null }, dir: { value: new T.Vector2() } })
    const mix = pass(`uniform sampler2D t, g1, g2; void main(){ vec3 c = texture2D(t, vUv).rgb + texture2D(g1, vUv).rgb * .5 + texture2D(g2, vUv).rgb * .55; float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.1); vec2 q = vUv - .5; c *= 1. - dot(q, q) * .42; gl_FragColor = vec4(max(c, 0.), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { t: { value: main.texture }, g1: { value: a.texture }, g2: { value: c.texture } })
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mix), stage = new T.Scene(), eye = new T.PerspectiveCamera(); quad.frustumCulled = false; stage.add(quad)
    const run = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(stage, eye) }
    const smear = (from, via, spread) => { blur.uniforms.t.value = from.texture; blur.uniforms.dir.value.set(spread / from.width, 0); run(blur, via); blur.uniforms.t.value = via.texture; blur.uniforms.dir.value.set(0, spread / from.height); run(blur, from) }
    return {
      size(x, y) { main.setSize(x, y); const q = (n) => [Math.max(2, Math.round(x / n)), Math.max(2, Math.round(y / n))]; a.setSize(...q(4)); b.setSize(...q(4)); c.setSize(...q(10)); d.setSize(...q(10)); bright.uniforms.px.value.set(1 / x, 1 / y) },
      render() {
        renderer.setRenderTarget(main); renderer.render(scene, camera)
        const shadows = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false
        bright.uniforms.t.value = main.texture; run(bright, a); smear(a, b, 1.2)
        bright.uniforms.t.value = main.texture; run(bright, c); smear(c, d, 1.5)
        run(mix, null); renderer.shadowMap.autoUpdate = shadows
      },
      dispose() { for (const o of [main, a, b, c, d]) o.dispose() },
    }
  }

  const mats = new Map(), shapes = new Map()
  const once = (map, key, make) => { let v = map.get(key); if (!v) map.set(key, v = make()); return v }
  const mat = (hex, rough = 0.5, more = {}) => once(mats, hex + rough + JSON.stringify(more), () => dress(new T.MeshStandardMaterial({ color: hex, roughness: rough, ...more })))
  const mesh = (geo, m) => { const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.castShadow = o.receiveShadow = true; return o }

  // Sparks that fly in the scene itself. One draw for all of them.
  const MANY = 220, bits = [], spark = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), MANY), pose = new T.Object3D(), hue = new T.Color()
  spark.frustumCulled = false; spark.count = 0; spark.instanceMatrix.setUsage(T.DynamicDrawUsage); spark.setColorAt(0, hue)
  scene.add(spark)
  function sparks(dt) {
    let n = 0
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t -= dt; if (b.t <= 0) { bits.splice(i, 1); continue } b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < b.floor && b.vy < 0) { b.y = b.floor; b.vy *= -0.4 } }
    for (const b of bits) { if (n >= MANY) break; pose.position.set(b.x, b.y, b.z); pose.rotation.set(b.t * 9, b.t * 7, 0); pose.scale.setScalar(b.r * Math.min(1, b.t * 3)); pose.updateMatrix(); spark.setMatrixAt(n, pose.matrix); spark.setColorAt(n, b.color); n++ }
    spark.count = n; spark.instanceMatrix.needsUpdate = true; if (spark.instanceColor) spark.instanceColor.needsUpdate = true
  }

  const waves = []
  const w = {
    T, scene, camera, renderer, calm, mat, mesh, land, sea, sand, skin, share, dress, time: 0, shake: [0, 0],
    // Something that shines by itself and glows.
    lamp: (hex, power = 2.2) => once(mats, 'lamp' + hex + power, () => new T.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: power, roughness: 0.4 })),
    glass: (hex, opacity = 0.35) => once(mats, 'glass' + hex + opacity, () => dress(new T.MeshStandardMaterial({ color: hex, transparent: true, opacity, roughness: 0.04, metalness: 0.1, depthWrite: false }), 1.1)),
    burst(x, y, z, hex = '#ffd166', n = 16, { speed = 5, size = 0.12, fall = 11, life = 0.75, floor = -1e3, shine = 1.9 } = {}) {
      if (calm) n = Math.min(n, 4)
      const color = new T.Color(hex).multiplyScalar(shine)
      for (let i = 0; i < n && bits.length < MANY; i++) { const a = Math.random() * 6.283, u = Math.random() * 1.7 - 0.5, s = speed * (0.35 + Math.random() * 0.8); bits.push({ x, y, z, vx: Math.cos(a) * s, vy: (u + 0.5) * s, vz: Math.sin(a) * s, r: size * (0.5 + Math.random()), t: life * (0.6 + Math.random() * 0.6), color, fall, floor }) }
    },
    ball(r, m, sx = 1, sy = 1, sz = 1) { const o = mesh(once(shapes, 'ball', () => new T.SphereGeometry(1, 28, 20)), m); o.scale.set(r * sx, r * sy, r * sz); return o },
    rod(a, b, h, m, sides = 18) { return mesh(once(shapes, `rod${a},${b},${h},${sides}`, () => new T.CylinderGeometry(a, b, h, sides)), m) },
    ring(r, t, m, arc = Math.PI * 2) { return mesh(once(shapes, `ring${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 12, t / r < 0.06 ? 72 : 36, arc)), m) },
    gem(r, m) { return mesh(once(shapes, 'gem' + r, () => new T.IcosahedronGeometry(r, 0)), typeof m === 'string' ? mat(m, 0.7, { flatShading: true }) : m) },
    turned(points, m) { return mesh(once(shapes, 'lathe' + points, () => new T.LatheGeometry(points.map(([x, y]) => new T.Vector2(x, y)), 36)), m) },
    // A box with soft edges.
    block(x, y, z, m, soft = 0.08) {
      return mesh(once(shapes, `block${x},${y},${z},${soft}`, () => {
        const b = Math.min(soft, x / 2.1, y / 2.1, z / 2.1), a = x / 2 - b, c = y / 2 - b, s = new T.Shape()
        s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath()
        const g = new T.ExtrudeGeometry(s, { depth: z - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 2, steps: 1 })
        return g.translate(0, 0, b - z / 2)
      }), m)
    },
    flat(outline, depth, m) { return mesh(once(shapes, 'flat' + depth + outline, () => { const s = new T.Shape(); outline.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new T.ExtrudeGeometry(s, { depth, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).translate(0, 0, -depth / 2) }), m) },
    put(parent, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o },
    group(...kids) { const g = new T.Group(); if (kids.length) g.add(...kids); return g },
    // Join many small parts into one coloured shape, so a whole tree costs one draw.
    bake(build, rough = 0.6) {
      const root = new T.Group(); build(root); root.updateMatrixWorld(true)
      const pos = [], nor = [], col = []
      root.traverse((o) => {
        if (!o.isMesh) return
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld)
        if (o.material.flatShading) g.computeVertexNormals()
        const { r, g: gg, b } = o.material.color, p = g.attributes.position.array, n = g.attributes.normal.array, k = o.material.emissiveIntensity > 1 ? o.material.emissiveIntensity : 1
        for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(r * k, gg * k, b * k) }
      })
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
      const m = mat('#ffffff', rough, { vertexColors: true })
      const make = () => mesh(geo, m)
      make.geo = geo; make.mat = m
      return make
    },
    // Many copies of one baked model in a single draw. Places are [x, y, z, size, turn].
    field(make, places) {
      const o = new T.InstancedMesh(make.geo, make.mat, places.length); o.castShadow = o.receiveShadow = true
      places.forEach(([x, y, z, s = 1, r = 0], i) => { pose.position.set(x, y, z); pose.rotation.set(0, r, 0); pose.scale.setScalar(s); pose.updateMatrix(); o.setMatrixAt(i, pose.matrix) })
      o.computeBoundingSphere(); scene.add(o); return o
    },
    // Keep one model for each thing in a list, reusing models that are done with.
    crowd(make, key = () => '') {
      const live = new Map(), spare = {}
      return (list, place) => {
        const keep = new Set(list)
        for (const [it, o] of live) if (!keep.has(it)) { o.visible = false; (spare[o.userData.key] ??= []).push(o); live.delete(it) }
        for (const it of list) {
          let o = live.get(it)
          if (!o) { const k = key(it); o = spare[k]?.pop() ?? scene.add(make(k)).children.at(-1); o.userData.key = k; o.visible = true; live.set(it, o) }
          place(o, it)
        }
      }
    },
    eyes(gap, r) { const g = new T.Group(); for (const s of [-1, 1]) { w.put(g, w.ball(r, '#ffffff'), s * gap, 0, 0); w.put(g, w.ball(r * 0.6, '#231a4d'), s * gap, 0, r * 0.55); w.put(g, w.ball(r * 0.2, '#ffffff'), s * gap - r * 0.2, r * 0.28, r * 1.02) } return g },
    pine(hex = '#2f9a62', snow = false) { return w.bake((g) => { w.put(g, w.rod(0.16, 0.22, 0.8, '#8a5434', 8), 0, 0.4); for (const [r, h, y, k] of [[1.05, 1.3, 1.2, 0], [0.82, 1.15, 1.95, 0.09], [0.55, 1.0, 2.65, 0.18]]) { const c = '#' + new T.Color(hex).lerp(new T.Color('#c8ff8a'), k).getHexString(); w.put(g, w.rod(0.02, r, h, mat(c, 0.9), 11), 0, y); if (snow) w.put(g, w.rod(0.02, r * 0.62, h * 0.62, mat('#ffffff', 0.9), 11), 0, y + h * 0.215) } }, 0.85) },
    // A round leafy tree.
    oak(hex = '#4fbf4a') { return w.bake((g) => { w.put(g, w.rod(0.14, 0.22, 1.2, '#8a5434', 8), 0, 0.6); for (const [x, y, z, r, k] of [[0, 1.9, 0, 0.85, 0.1], [0.55, 1.6, 0.2, 0.55, 0], [-0.55, 1.65, -0.1, 0.58, 0], [0.1, 1.55, 0.5, 0.5, 0], [-0.1, 2.4, 0, 0.5, 0.25]]) w.put(g, w.ball(r, '#' + new T.Color(hex).lerp(new T.Color('#e8ff9a'), k).getHexString()), x, y, z) }, 0.85) },
    bush: (hex) => w.bake((g) => { for (const [x, y, r] of [[0, 0.4, 0.62], [0.55, 0.28, 0.42], [-0.5, 0.3, 0.46]]) w.put(g, w.ball(r, hex), x, y) }, 0.9),
    flowers: (hex) => w.bake((g) => { for (const [x, z, h] of [[0, 0, 0.42], [0.3, 0.16, 0.3], [-0.24, 0.2, 0.34]]) { w.put(g, w.rod(0.025, 0.03, h, '#3f9c4a', 5), x, h / 2, z); for (let i = 0; i < 5; i++) w.put(g, w.ball(0.07, hex), x + Math.cos(i * 1.257) * 0.09, h, z + Math.sin(i * 1.257) * 0.09); w.put(g, w.ball(0.06, '#ffe37a'), x, h + 0.04, z) } }, 0.8),
    tuft: (hex = '#6fd84a') => w.bake((g) => { for (let i = 0; i < 6; i++) w.put(g, w.rod(0.005, 0.045, 0.4 + (i % 3) * 0.12, hex, 4), Math.cos(i) * 0.12, 0.18, Math.sin(i * 2) * 0.1, Math.sin(i * 2) * 0.4, 0, -Math.cos(i) * 0.4) }, 0.9),
    cloud: () => w.bake((g) => { for (const [x, y, r] of [[0, 0, 1.3], [1.4, -0.2, 0.95], [-1.4, -0.25, 1], [0.6, 0.6, 0.9], [2.3, -0.45, 0.6]]) w.put(g, w.ball(r, '#ffffff'), x, y) }, 1),
    water(wide, deep, cells = 30) {
      const geo = new T.PlaneGeometry(wide, deep, cells, cells).rotateX(-Math.PI / 2)
      const o = new T.Mesh(geo, sea); o.receiveShadow = true; o.userData = { flow: 0, high: 0.09 }
      waves.push(o); scene.add(o); return o
    },
    // Spinning prizes.
    prize: (kind) => w.bake((g) => {
      if (kind === 'shield') { w.put(g, w.flat([[0, -0.55], [0.42, -0.15], [0.46, 0.42], [0, 0.55], [-0.46, 0.42], [-0.42, -0.15]], 0.2, '#38a8ff')); w.put(g, w.flat([[0, -0.32], [0.25, -0.08], [0.27, 0.27], [0, 0.35], [-0.27, 0.27], [-0.25, -0.08]], 0.34, '#d8f2ff')) }
      if (kind === 'magnet') { w.put(g, w.ring(0.38, 0.15, '#ff3f55', Math.PI), 0, 0.05); for (const s of [-1, 1]) { w.put(g, w.rod(0.15, 0.15, 0.3, '#ff3f55'), s * 0.38, -0.1); w.put(g, w.rod(0.155, 0.155, 0.2, '#ffffff'), s * 0.38, -0.34) } }
      if (kind === 'heavy') { w.put(g, w.ball(0.42, '#4a4a78'), 0, -0.05); w.put(g, w.ring(0.17, 0.06, '#ffc93d'), 0, 0.46) }
      if (kind === 'ice') { w.put(g, w.gem(0.5, '#8ff0ff')); w.put(g, w.gem(0.3, '#ffffff'), 0.3, 0.3) }
      if (kind === 'dash' || kind === 'turbo') w.put(g, w.flat([[0.1, 0.62], [-0.36, -0.08], [-0.02, -0.08], [-0.12, -0.62], [0.36, 0.12], [0.03, 0.12]], 0.2, w.lamp('#ffc21f', 1.5)))
      if (kind === 'heart') { for (const s of [-1, 1]) w.put(g, w.ball(0.28, '#ff3f66'), s * 0.21, 0.14); w.put(g, w.rod(0.44, 0.02, 0.56, '#ff3f66', 20), 0, -0.24).scale.z = 0.62 }
      if (kind === 'star') { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.24 : 0.52; p.push([Math.sin(i * 0.6283) * r, Math.cos(i * 0.6283) * r]) } w.put(g, w.flat(p, 0.16, w.lamp('#ffc21f', 1.5))) }
      if (kind === 'crate') { w.put(g, w.block(0.85, 0.85, 0.85, '#ffb52e')); for (const r of [0, 1]) w.put(g, w.block(0.9, 0.16, 0.9, '#ff5a6e'), 0, 0, 0, 0, 0, r * Math.PI / 2) }
      if (kind === 'parcel') { w.put(g, w.block(0.62, 0.5, 0.62, '#e8a862')); w.put(g, w.block(0.65, 0.53, 0.14, '#ff5a8a')); w.put(g, w.block(0.14, 0.53, 0.65, '#ff5a8a')) }
    }, 0.25)(),
    mood(name, instantly) { if (instantly) { mood = name; light(1); reflect(); settled = true } else if (name !== mood && MOODS[name]) { mood = name; settled = false; w.until = w.time + 3 } },
    look(x, y, z, tx, ty, tz) { camera.position.set(x + w.shake[0] / 45, y + w.shake[1] / 45, z); camera.lookAt(tx, ty, tz) },
    // For games seen from the side: board points sit exactly on the plane z = 0, while the camera looks from a little above.
    X: (x) => (x - 300) / 30, Y: (y) => (300 - y) / 30,
    side(x, y, up = 2, right = 0) {
      const sx = w.shake[0] / 45, sy = w.shake[1] / 45
      camera.position.set(x + right + sx, y + up + sy, 10 / Math.tan(Math.PI * 24 / 180)); camera.rotation.set(0, 0, 0)
      camera.setViewOffset(600, 600, view.x0 - right * 30, view.y0 + up * 30, view.w, view.h); w.shifted = true
    },
    aim(x, z, reach = 15, y = 0) { sun.target.position.set(x, y, z); sun.position.set(x + 9, y + 20, z + 8); const c = sun.shadow.camera; if (c.right !== reach) { c.left = c.bottom = -reach; c.right = c.top = reach; c.updateProjectionMatrix() } skyMesh.position.set(x, 0, z) },
    // World point to board position, and board position to a point at height y.
    spot(x, y, z) { const v = new T.Vector3(x, y, z).project(camera); return [view.x0 + (v.x + 1) / 2 * view.w, view.y0 + (1 - v.y) / 2 * view.h] },
    under(px, py, y = 0) { const v = new T.Vector3((px - view.x0) / view.w * 2 - 1, 1 - (py - view.y0) / view.h * 2, 0.5).unproject(camera).sub(camera.position); if (v.y > -0.01) v.y = -0.01; const k = (y - camera.position.y) / v.y; return [camera.position.x + v.x * k, camera.position.z + v.z * k] },
    // The board stays a square. The picture carries on past its edges to fill the screen.
    size(box, wide, high, plain) {
      view = box; easy = plain
      renderer.setPixelRatio(1); renderer.setSize(wide, high, false)
      camera.setViewOffset(600, 600, view.x0, view.y0, view.w, view.h)
      if (easy && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null }
      if (easy) { post?.dispose(); post = null } else { try { post ??= makePost(); post.size(wide, high) } catch { post = null } }
    },
    render(dt) {
      w.time += calm ? dt * 0.25 : dt
      if (!settled) { light(Math.min(1, dt * 2)); if (w.time > w.until) { settled = true; reflect() } }
      share.uTime.value = w.time
      if (waves[0]) { share.uFlow.value = waves[0].userData.flow; share.uHigh.value = waves[0].userData.high } else share.uFlow.value = w.flow ?? 0
      sparks(dt)
      if (post) post.render(); else { renderer.setRenderTarget(null); renderer.render(scene, camera) }
    },
  }
  w.until = 0
  w.mood('day', true)
  return w
}
