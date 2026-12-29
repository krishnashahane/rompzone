// Shared player: canvas, input, score, sound, pause and full screen.
// The game itself loads when someone is about to play, so pages open fast.
import { markDay, medalsOf, played, store, streak } from '../me.js'
const $ = (id) => document.getElementById(id)
const stage = document.querySelector('[data-game]')
const slug = stage.dataset.game
const canvas = $('board')
const ctx = canvas.getContext('2d')
const SIZE = 600
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
let pen, fx, art // these arrive with the game
const SKINS = ['#ffbe1a', '#19b8a6', '#ff5fa8', '#8f5cff'] // the last three open with bronze, silver and gold
const medals = JSON.parse(stage.dataset.medals)
const MEDAL = ['bronze', 'silver', 'gold']

const how = $('overlay-text').textContent
// Speeds change the clock. Difficulty levels are handled by the game. Each keeps its own best score.
const LEVELS = stage.dataset.paces === 'level'
const PACES = LEVELS ? [{ rate: 1, key: ':easy' }, { rate: 1, key: '' }, { rate: 1, key: ':hard' }] : [{ rate: 0.7, key: ':relaxed' }, { rate: 1, key: '' }, { rate: 1.35, key: ':turbo' }]
let pace3 = 1
let state = 'loading'
let wanted = false
let score = 0
let bestKey = 'best:' + slug
let best = 0
let muted = store.get('muted') === '1'
let audio = null
let hiss = null
let last = 0
let game
let world = null // set when the 3D view is running
let view = null

const api = {
  W: SIZE,
  H: SIZE,
  calm,
  get level() { return LEVELS ? pace3 : 1 }, // 0 easy, 1 normal, 2 hard
  rnd: (a, b) => a + Math.random() * (b - a),
  score(value) {
    const before = score
    score = Math.floor(value)
    if (score === before) return
    $('score').textContent = score
    if (state !== 'playing' || !game.at || score - before < (game.step ?? 1)) return
    const [x, y] = game.at()
    fx.burst(x, y); fx.pop('+' + (score - before), x, y - 26)
  },
  say(text) { $('status').textContent = text },
  beep(freq, length = 0.12, type = 'sine') {
    if (muted || !audio) return
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    const now = audio.currentTime
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + length)
    osc.connect(gain).connect(audio.destination)
    osc.start(now)
    osc.stop(now + length)
  },
  // For music: a tone or a drum, `wait` seconds from now.
  note(freq, wait = 0, length = 0.2, type = 'sine', loud = 0.1) {
    if (muted || !audio) return
    const osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + wait
    osc.type = type; osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, at); gain.gain.linearRampToValueAtTime(loud, at + 0.012); gain.gain.exponentialRampToValueAtTime(0.0005, at + length)
    osc.connect(gain).connect(audio.destination); osc.start(at); osc.stop(at + length)
  },
  drum(kind, wait = 0, loud = 1) {
    if (muted || !audio) return
    const at = audio.currentTime + wait, gain = audio.createGain(), [peak, length] = { kick: [0.34, 0.16], tom: [0.2, 0.14], snare: [0.12, 0.13], hat: [0.05, 0.04] }[kind]
    gain.gain.setValueAtTime(peak * loud, at); gain.gain.exponentialRampToValueAtTime(0.0005, at + length); gain.connect(audio.destination)
    if (kind === 'kick' || kind === 'tom') {
      const osc = audio.createOscillator(), high = kind === 'kick' ? 150 : 260
      osc.frequency.setValueAtTime(high, at); osc.frequency.exponentialRampToValueAtTime(high / 3, at + length)
      osc.connect(gain); osc.start(at); osc.stop(at + length)
    } else {
      if (!hiss) { hiss = audio.createBuffer(1, audio.sampleRate * 0.2, audio.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
      const source = audio.createBufferSource(), cut = audio.createBiquadFilter()
      cut.type = 'highpass'; cut.frequency.value = kind === 'hat' ? 7000 : 1500
      source.buffer = hiss; source.connect(cut).connect(gain); source.start(at); source.stop(at + length)
    }
  },
  save(data) { store.set('save:' + slug, JSON.stringify(data)) },
  load() { try { return JSON.parse(store.get('save:' + slug)) } catch { return null } },
  end(message) {
    if (state !== 'playing') return
    state = 'over'
    $('hint').hidden = true
    const record = keepBest()
    const first = markDay()
    document.dispatchEvent(new Event('rompzone:day'))
    api.beep(150, 0.35, 'triangle')
    fx.shake(16)
    const won = pace3 ? medals.filter((m) => score >= m).length : 0
    const next = !pace3 ? LEVELS ? ' Medals need Normal or Hard.' : ' Medals need Normal or Turbo.' : won < 3 ? ` ${MEDAL[won][0].toUpperCase() + MEDAL[won].slice(1)} at ${medals[won].toLocaleString('en')}.` : ''
    $('medal').className = 'medal ' + (MEDAL[won - 1] ?? '')
    if (view) paintSkins()
    show(record ? 'New best: ' + score : 'Score: ' + score, message + (won ? ` You earned ${MEDAL[won - 1]}!` : '') + next + (first && streak().run > 1 ? ` ${streak().run} days in a row!` : ''), 'Play again')
    // A short pause stops a last-moment tap from restarting the game.
    $('play').disabled = true
    setTimeout(() => { $('play').disabled = false; $('play').focus({ preventScroll: true }) }, 350)
    last = performance.now()
    requestAnimationFrame(settle)
  },
}

function setPace(i) {
  pace3 = i
  bestKey = 'best:' + slug + PACES[i].key
  best = Number(store.get(bestKey)) || 0
  $('best').textContent = best
  for (const b of $('paces').children) b.setAttribute('aria-pressed', String(Number(b.dataset.pace) === i))
}
function keepBest() {
  if (score <= best) return false
  best = score
  store.set(bestKey, best)
  if (game.bestKey && best > (Number(store.get('best:' + slug)) || 0)) store.set('best:' + slug, best) // daily games count for medals too
  $('best').textContent = best
  return true
}

function show(title, message, button) {
  $('overlay-title').textContent = title
  $('overlay-text').textContent = message
  $('play').textContent = button
  $('overlay').hidden = false
  $('pause').disabled = state !== 'playing'
  $('share').hidden = state !== 'over'
  $('medal').hidden = state !== 'over'
  $('paces').hidden = !stage.dataset.paces || state === 'paused'
  stage.classList.remove('is-playing')
  api.say(title + '. ' + message)
}

// Slow phones get a softer picture instead of a slower game.
let sharp = 2
let pace = 1 / 60
function resize() {
  if (!pen) return
  const ratio = Math.min(devicePixelRatio || 1, sharp)
  canvas.width = canvas.height = SIZE * ratio
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  pen.scale1(ratio)
  world?.size(ratio, sharp < 1.3)
  if (game) draw()
}

let drawn = 0
function draw() {
  if (view) {
    const now = performance.now()
    world.shake = fx.offset()
    view.draw()
    world.render(Math.min(0.05, (now - drawn) / 1000))
    drawn = now
    ctx.clearRect(0, 0, SIZE, SIZE)
    pen.save(); game.hud(pen); view.hud?.(pen); pen.restore()
    ctx.save(); fx.draw(ctx, SIZE); ctx.restore()
    return
  }
  ctx.save()
  ctx.translate(...fx.offset())
  pen.fillStyle = game.sky ?? '#1a2350'
  pen.fillRect(0, 0, SIZE, SIZE)
  pen.save()
  game.draw(pen)
  pen.restore()
  ctx.restore()
  ctx.save()
  fx.draw(ctx, SIZE)
  ctx.restore()
}

// Let the last sparks and shake play out behind the result.
function settle(now) {
  if (state !== 'over') return
  fx.update(Math.max(0, Math.min((now - last) / 1000, 1 / 30)))
  last = now
  draw()
  if (fx.busy()) requestAnimationFrame(settle)
}

function frame(now) {
  if (state !== 'playing') return
  // The first frame can carry a time from just before the start, so never go backwards.
  const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30))
  last = now
  pace += (dt - pace) * 0.08
  if (pace > 1 / 48 && sharp > 0.75) { sharp = Math.max(0.75, Math.min(sharp, devicePixelRatio || 1) * 0.7); pace = 1 / 60; pen.plain = sharp < 1.3; resize() }
  // Still slow at the softest setting: use the flat version from now on.
  if (view && sharp <= 0.75 && pace > 1 / 36) { store.set('flat', '1'); close3d(); sharp = 1; pace = 1 / 60; resize() }
  const step = dt * PACES[pace3].rate
  if (step > dt) game.update?.(step / 2)
  if (state === 'playing') game.update?.(step > dt ? step / 2 : step)
  fx.update(dt)
  draw()
  requestAnimationFrame(frame)
}

function play() {
  if (state === 'playing') return
  if (state === 'loading') {
    if (wanted) return
    wanted = true
    try { audio ??= new AudioContext(); audio.resume() } catch { /* the game works without sound */ }
    $('play').textContent = 'Loading...'
    load().then(() => { if (state === 'ready') play() })
    return
  }
  const resume = state === 'paused'
  try {
    audio ??= new AudioContext()
    audio.resume()
  } catch { /* the game works without sound */ }
  if (!resume) { played(slug); fx.clear(); api.score(0); game.start() }
  if (!store.get('seen:' + slug)) {
    store.set('seen:' + slug, '1')
    $('hint').textContent = how
    $('hint').hidden = false
    setTimeout(() => { $('hint').hidden = true }, 5000)
  }
  state = 'playing'
  $('overlay').hidden = true
  $('pause').disabled = false
  $('poster').hidden = true
  stage.classList.add('is-playing')
  canvas.focus({ preventScroll: true })
  const box = stage.getBoundingClientRect()
  if (box.top < 0 || box.bottom > innerHeight) stage.scrollIntoView({ block: 'center', behavior: 'instant' })
  last = performance.now()
  requestAnimationFrame(frame)
}

function pause() {
  if (state !== 'playing') return
  game.up?.(true)
  keepBest()
  state = 'paused'
  show('Paused', 'Your game is waiting for you.', 'Keep playing')
}

function point(event) {
  const box = canvas.getBoundingClientRect()
  const x = (event.clientX - box.left) * SIZE / box.width, y = (event.clientY - box.top) * SIZE / box.height
  return view?.pick ? [x, y, ...view.pick(x, y)] : [x, y]
}

canvas.addEventListener('pointerdown', (event) => {
  if (state !== 'playing' || !(event.isPrimary || game.multi) || event.button !== 0) return
  event.preventDefault()
  canvas.focus({ preventScroll: true })
  try { canvas.setPointerCapture(event.pointerId) } catch { /* the finger has already left */ }
  game.pointer = event.pointerId
  game.down?.(...point(event))
})
canvas.addEventListener('pointermove', (event) => { if (state !== 'playing' || !(event.isPrimary || game.multi)) return; game.pointer = event.pointerId; game.move?.(...point(event)) })
canvas.addEventListener('pointerup', (event) => { if (state === 'playing') { game.pointer = event.pointerId; game.up?.() } })
canvas.addEventListener('pointercancel', () => { if (state === 'playing') game.up?.(true) })

const GAME_KEYS = new Set(['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', ' ', 'enter', '1', '2', '3', '4', 'm', 'l'])
const ALIAS = { w: 'arrowup', a: 'arrowleft', s: 'arrowdown', d: 'arrowright', enter: ' ' }
function onKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (event.target.closest?.('input, button, a, summary')) return
  const key = event.key.toLowerCase()
  const isDown = event.type === 'keydown'
  if (key === 'p' && isDown && !event.repeat) { state === 'paused' ? play() : pause(); return }
  if (state !== 'playing' || !GAME_KEYS.has(key)) return
  event.preventDefault()
  if (event.repeat) return
  game.key?.(game.rawKeys ? key : ALIAS[key] ?? key, isDown)
}
addEventListener('keydown', onKey)
addEventListener('keyup', onKey)
addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
addEventListener('pagehide', pause)
addEventListener('resize', resize)

// Start the 3D view. If the device cannot run it, the flat drawing is used instead.
async function open3d() {
  const deep = document.createElement('canvas')
  deep.className = 'deep'
  try {
    const [{ makeWorld }, module] = await Promise.all([import(`./world.js?v=${stage.dataset.version}`), import(`./3d/${slug}.js?v=${stage.dataset.version}`)])
    world = makeWorld(deep, calm)
    view = module.default(world, game)
    fx.map = view.map
    canvas.before(deep)
    deep.addEventListener('webglcontextlost', close3d)
    paintSkins()
  } catch (error) {
    console.info('3D is not available here, so the flat version is used.', error.message)
    view = null; world = null; fx.map = null
  }
}
function close3d() { view = null; world = null; fx.map = null; $('skins').hidden = true; document.querySelector('.deep')?.remove() }
function paintSkins() {
  if (view.team) return // two-player games keep yellow against red
  const won = medalsOf(slug, medals), saved = Number(store.get('skin')) || 0
  const chosen = saved <= won ? saved : 0
  world?.skin.color.set(SKINS[chosen])
  const row = $('skins')
  row.hidden = false
  row.replaceChildren(...SKINS.map((hex, i) => {
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'skin'; b.style.background = hex; b.disabled = i > won
    b.setAttribute('aria-pressed', String(i === chosen))
    b.setAttribute('aria-label', i > won ? `Colour locked: win ${MEDAL[i - 1]}` : `Colour ${i + 1}`)
    b.title = i > won ? `Win ${MEDAL[i - 1]} to unlock` : 'Use this colour'
    b.addEventListener('click', () => { store.set('skin', i); paintSkins(); draw(); row.children[i].focus() })
    return b
  }))
}

function showSound() { $('sound').setAttribute('aria-pressed', String(!muted)); $('sound').title = muted ? 'Sound is off' : 'Sound is on' }
$('sound').addEventListener('click', () => { muted = !muted; store.set('muted', muted ? '1' : '0'); showSound() })
$('play').addEventListener('click', play)
$('pause').addEventListener('click', pause)

async function sendCard() {
  if (state === 'playing') pause()
  const shown = state === 'over' ? score : best
  const text = (state === 'over' && game?.shareText?.(score)) || (shown ? `I scored ${shown.toLocaleString('en')} in ${stage.dataset.name} on rompzone. Can you beat it?` : `Play ${stage.dataset.name} with me on rompzone.`)
  const won = medalsOf(slug, medals)
  try {
    const { openCard } = await import(`../share.js?v=${stage.dataset.version}`)
    await openCard({ slug, name: stage.dataset.name, score: shown ? shown.toLocaleString('en') : 'Your turn', note: shown ? (state === 'over' ? 'Can you beat my score?' : 'My best. Can you beat it?') : 'Free in your browser.', medal: MEDAL[won - 1], run: streak().run, text, version: stage.dataset.version })
  } catch (error) { console.info('No score card.', error.message); api.say('The score card could not be made.') }
}
$('share').addEventListener('click', sendCard)
$('send').addEventListener('click', sendCard)

// iPhones cannot make a page element full screen, so there the game fills the page instead.
function showFull() { $('full').setAttribute('aria-pressed', String(Boolean(document.fullscreenElement) || stage.classList.contains('big'))); resize() }
$('full').addEventListener('click', async () => {
  if (document.fullscreenElement) return document.exitFullscreen()
  if (!stage.classList.contains('big') && stage.requestFullscreen) { try { return await stage.requestFullscreen() } catch { /* fill the page instead */ } }
  document.documentElement.classList.toggle('no-scroll', stage.classList.toggle('big')); showFull()
})
document.addEventListener('fullscreenchange', showFull)

let loading = null
function load() {
  return loading ??= (async () => {
    const v = stage.dataset.version
    try {
      const [{ lit, effects }, { makeArt }, module] = await Promise.all([import(`./lit.js?v=${v}`), import(`./art.js?v=${v}`), import(`./${slug}.js?v=${v}`), document.fonts?.load('700 20px Fredoka').catch(() => {})])
      pen = lit(ctx, SIZE); fx = effects(calm); art = makeArt(calm)
      Object.assign(api, { fx, art })
      game = module.default(api)
      if (game.bestKey) { bestKey = game.bestKey; best = Number(store.get(bestKey)) || 0; $('best').textContent = best }
      game.start()
      if (stage.dataset.deep && store.get('flat') !== '1') await open3d()
      state = 'ready'
      resize()
      $('poster').hidden = true
    } catch (error) {
      console.error(error)
      wanted = false; loading = null; state = 'loading'
      $('play').textContent = 'Try again'
      $('overlay-text').textContent = 'The game could not load. Check your connection.'
    }
  })()
}

showSound()
best = Number(store.get(bestKey)) || 0
$('best').textContent = best
if (stage.dataset.paces) {
  const name = LEVELS ? 'level' : 'pace', saved = store.get(name)
  $('paces').hidden = false
  for (const b of $('paces').children) b.addEventListener('click', () => { store.set(name, b.dataset.pace); setPace(Number(b.dataset.pace)); if (LEVELS && state !== 'playing' && game) { game.start(); state = 'ready'; draw() } })
  setPace(saved === '0' || saved === '2' ? Number(saved) : 1)
}

// Arriving from a game card already was the tap to play.
let tapped = null
try { tapped = sessionStorage.getItem('rompzone:go'); sessionStorage.removeItem('rompzone:go') } catch { /* storage is off */ }
if (tapped === slug && !document.hidden) {
  $('play').textContent = 'Ready...'
  load().then(() => { if (state === 'ready') setTimeout(() => { if (state === 'ready') play() }, 700) })
} else for (const kind of ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll']) addEventListener(kind, load, { once: true, passive: true })
