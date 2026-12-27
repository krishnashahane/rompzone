// Shared player: canvas, input, score, sound, pause and full screen.
const $ = (id) => document.getElementById(id)
const stage = document.querySelector('[data-game]')
const slug = stage.dataset.game
const canvas = $('board')
const ctx = canvas.getContext('2d')
const SIZE = 600

const store = {
  get(key) { try { return localStorage.getItem('rompzone:' + key) } catch { return null } },
  set(key, value) { try { localStorage.setItem('rompzone:' + key, value) } catch { /* storage is off */ } },
}

let state = 'loading'
let score = 0
let best = Number(store.get('best:' + slug)) || 0
let muted = store.get('muted') === '1'
let audio = null
let last = 0
let game

const api = {
  W: SIZE,
  H: SIZE,
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  rnd: (a, b) => a + Math.random() * (b - a),
  score(value) { score = Math.floor(value); $('score').textContent = score },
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
  end(message) {
    if (state !== 'playing') return
    state = 'over'
    const record = score > best
    if (record) { best = score; store.set('best:' + slug, best); $('best').textContent = best }
    api.beep(150, 0.35, 'triangle')
    show(record ? 'New best: ' + score : 'Score: ' + score, message, 'Play again')
    // A short pause stops a last-moment tap from restarting the game.
    $('play').disabled = true
    setTimeout(() => { $('play').disabled = false; $('play').focus({ preventScroll: true }) }, 500)
  },
}

function show(title, message, button) {
  $('overlay-title').textContent = title
  $('overlay-text').textContent = message
  $('play').textContent = button
  $('overlay').hidden = false
  $('pause').disabled = state !== 'playing'
  stage.classList.remove('is-playing')
  api.say(title + '. ' + message)
}

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 2)
  canvas.width = canvas.height = SIZE * ratio
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  if (game) draw()
}

function draw() {
  ctx.save()
  ctx.fillStyle = '#0f2438'
  ctx.fillRect(0, 0, SIZE, SIZE)
  game.draw(ctx)
  ctx.restore()
}

function frame(now) {
  if (state !== 'playing') return
  const dt = Math.min((now - last) / 1000, 1 / 30)
  last = now
  game.update?.(dt)
  draw()
  requestAnimationFrame(frame)
}

function play() {
  if (state === 'playing' || state === 'loading') return
  const resume = state === 'paused'
  try {
    audio ??= new AudioContext()
    audio.resume()
  } catch { /* the game works without sound */ }
  if (!resume) { api.score(0); game.start() }
  state = 'playing'
  $('overlay').hidden = true
  $('pause').disabled = false
  stage.classList.add('is-playing')
  canvas.focus({ preventScroll: true })
  const box = stage.getBoundingClientRect()
  if (box.top < 0 || box.bottom > innerHeight) stage.scrollIntoView({ block: 'center', behavior: 'instant' })
  last = performance.now()
  requestAnimationFrame(frame)
}

function pause() {
  if (state !== 'playing') return
  game.up?.()
  state = 'paused'
  show('Paused', 'Your game is waiting for you.', 'Keep playing')
}

function point(event) {
  const box = canvas.getBoundingClientRect()
  return [(event.clientX - box.left) * SIZE / box.width, (event.clientY - box.top) * SIZE / box.height]
}

canvas.addEventListener('pointerdown', (event) => {
  if (state !== 'playing' || !event.isPrimary || event.button !== 0) return
  event.preventDefault()
  canvas.focus({ preventScroll: true })
  canvas.setPointerCapture(event.pointerId)
  game.down?.(...point(event))
})
canvas.addEventListener('pointermove', (event) => { if (state === 'playing' && event.isPrimary) game.move?.(...point(event)) })
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { if (state === 'playing') game.up?.() })

const GAME_KEYS = new Set(['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', ' ', 'enter', '1', '2', '3', '4', 'm'])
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
addEventListener('resize', resize)

function showSound() { $('sound').textContent = muted ? 'Sound: off' : 'Sound: on' }
$('sound').addEventListener('click', () => { muted = !muted; store.set('muted', muted ? '1' : '0'); showSound() })
$('play').addEventListener('click', play)
$('pause').addEventListener('click', pause)
if (stage.requestFullscreen) {
  $('full').hidden = false
  $('full').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else stage.requestFullscreen().catch(() => {})
  })
}

showSound()
$('best').textContent = best
try {
  const module = await import(`./${slug}.js?v=${stage.dataset.version}`)
  game = module.default(api)
  game.start()
  state = 'ready'
  $('play').disabled = false
  resize()
} catch (error) {
  console.error(error)
  $('overlay-text').textContent = 'The game could not load. Check your connection and refresh the page.'
}
