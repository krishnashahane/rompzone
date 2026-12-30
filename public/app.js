// Header, search, filters, favorites and saved data. Pages still work as plain links without this file.
import { MEDALS, bestOf, favorite, favorites, forget, medalsOf, recent, store, streak } from './me.js'
const $ = (id) => document.getElementById(id)
const version = document.documentElement.dataset.version
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const stage = document.querySelector('[data-game]')

// Tapping a card counts as the tap to play.
document.addEventListener('click', (event) => {
  const card = event.target.closest?.('.card, [data-go]')
  if (!card || event.ctrlKey || event.metaKey || event.shiftKey || !event.target.closest('a')) return
  try { sessionStorage.setItem('rompzone:go', card.dataset.slug ?? card.dataset.go) } catch { /* storage is off */ }
})

// ---- Cards: medals, hearts and previews
function dress(card) {
  if (card.dataset.dressed) return
  card.dataset.dressed = '1'
  const { slug, medals } = card.dataset, won = medals ? medalsOf(slug, JSON.parse(medals)) : 0
  if (won) {
    const badge = document.createElement('span')
    badge.className = 'medal ' + MEDALS[won - 1]
    badge.textContent = MEDALS[won - 1][0].toUpperCase() + MEDALS[won - 1].slice(1)
    card.querySelector('a').append(badge)
  }
}
const dressAll = () => { for (const card of document.querySelectorAll('.card')) dress(card) }

if (!still && matchMedia('(hover: hover)').matches) {
  let wait = 0
  document.addEventListener('pointerover', (event) => {
    const card = event.pointerType === 'mouse' && event.target.closest?.('.card')
    if (!card || card.contains(event.relatedTarget) || !card.dataset.peek) return
    clearTimeout(wait)
    wait = setTimeout(() => {
      const picture = new Image()
      picture.src = card.dataset.peek
      picture.decode().then(() => {
        if (!card.matches(':hover') || card.querySelector('.peek')) return
        const peek = document.createElement('span')
        peek.className = 'peek'
        peek.style.backgroundImage = `url("${picture.src}")`
        card.querySelector('.art').append(peek)
      }).catch(() => { /* no preview, the cover stays */ })
    }, 140)
  })
  document.addEventListener('pointerout', (event) => {
    const card = event.target.closest?.('.card')
    if (!card || card.contains(event.relatedTarget)) return
    clearTimeout(wait)
    card.querySelector('.peek')?.remove()
  })
}

// ---- Favorites
function showFavorite(button) {
  const on = favorites().includes(button.dataset.fav)
  button.setAttribute('aria-pressed', String(on))
  button.title = on ? 'Remove from favorites' : 'Add to favorites'
}
for (const button of document.querySelectorAll('[data-fav]')) {
  showFavorite(button)
  button.addEventListener('click', () => { favorite(button.dataset.fav); showFavorite(button) })
}

// ---- Streak
function showStreak() {
  const s = streak()
  for (const el of document.querySelectorAll('[data-streak]')) el.textContent = s.run
  for (const el of document.querySelectorAll('[data-streak-name]')) el.textContent = s.run ? s.run + ' day streak' : 'Start a streak'
  for (const el of document.querySelectorAll('[data-streak-text]')) el.textContent = !s.run ? 'Finish one round of any game to start a streak.' : s.today ? 'Done for today. Come back tomorrow to keep it going.' : 'Finish one round today to keep it going.'
  document.documentElement.classList.toggle('streak-on', s.today)
}
showStreak()
document.addEventListener('rompzone:day', showStreak)

// ---- Search, on every page
const box = $('search-box')
let index = null
async function openSearch() {
  if (box.open) return
  box.showModal()
  $('search').focus()
  try { index ??= await (await fetch(`/games.json?v=${version}`)).json() } catch { $('found').textContent = 'Search needs a connection.'; return }
  results()
}
function results() {
  if (!index) return
  const words = $('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const rank = (g) => (g.name.toLowerCase().startsWith(words[0] ?? '') ? 0 : g.name.toLowerCase().includes(words[0] ?? '') ? 1 : 2)
  const list = index.filter((g) => words.every((w) => g.find.includes(w))).sort((a, b) => (words.length ? rank(a) - rank(b) : 0)).slice(0, words.length ? 12 : 8)
  $('found').textContent = !list.length ? 'No game matches that.' : words.length ? (list.length === 1 ? '1 game' : list.length + ' games') : 'Try one of these'
  $('results').replaceChildren(...list.map((g) => {
    const li = document.createElement('li'), a = document.createElement('a'), img = new Image(64, 48), text = document.createElement('span'), name = document.createElement('b'), line = document.createElement('small')
    a.href = '/games/' + g.slug; a.dataset.go = g.slug; img.src = `/covers/${g.slug}.webp?v=${version}`; img.alt = ''
    name.textContent = g.name; line.textContent = g.line; text.append(name, line); a.append(img, text); li.append(a)
    return li
  }))
}
if (box?.showModal) {
  for (const b of document.querySelectorAll('[data-search]')) { b.hidden = false; b.addEventListener('click', openSearch) }
  $('search').addEventListener('input', results)
  $('search-close').addEventListener('click', () => box.close())
  box.addEventListener('click', (event) => { if (event.target === box) box.close() })
  box.addEventListener('keydown', (event) => {
    const links = [...$('results').querySelectorAll('a')], at = links.indexOf(document.activeElement)
    if (event.key === 'Enter' && document.activeElement === $('search')) { event.preventDefault(); links[0]?.click() }
    if (event.key === 'ArrowDown') { event.preventDefault(); links[Math.min(links.length - 1, at + 1)]?.focus() }
    if (event.key === 'ArrowUp') { event.preventDefault(); (at > 0 ? links[at - 1] : $('search')).focus() }
  })
  addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.target.closest?.('input, textarea') || stage?.classList.contains('is-playing')) return
    event.preventDefault(); openSearch()
  })
}

// ---- Home: filters and the saved row
const all = $('all')
if (all) {
  const cards = [...all.children], tabs = [...document.querySelectorAll('.cats a')]
  const choose = (value, move) => {
    if (!tabs.some((t) => t.dataset.filter === value)) value = 'all'
    let count = 0
    for (const card of cards) {
      card.hidden = !(value === 'all' || card.dataset.kind === value || (value === 'two' && card.dataset.two) || (value === '3d' && card.dataset.deep))
      if (!card.hidden) count++
    }
    for (const t of tabs) { if (t.dataset.filter === value) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current') }
    $('all-title').textContent = value === 'all' ? 'All games' : tabs.find((t) => t.dataset.filter === value).textContent + ' games'
    $('count').textContent = count
    if (move) $('games').scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
  }
  for (const t of tabs) t.addEventListener('click', (event) => { event.preventDefault(); history.replaceState(null, '', t.hash); choose(t.dataset.filter, true) })
  const start = decodeURIComponent(location.hash.slice(1))
  if (tabs.some((t) => t.dataset.filter === start)) choose(start, true)
  $('surprise').hidden = false
  $('surprise').addEventListener('click', () => { cards[Math.floor(Math.random() * cards.length)].querySelector('a').click() })

  const list = recent().map((slug) => cards.find((c) => c.dataset.slug === slug)).filter(Boolean)
  $('recent-list').append(...list.map((c) => { const copy = c.cloneNode(true); copy.hidden = false; return copy }))
  $('recent').hidden = !list.length
}

// ---- Home: today's quests
if ($('quest-list')) import('./quests.js').then(({ quests }) => {
  const list = quests(), done = list.filter((q) => q.done).length
  $('quest-note').textContent = done === 3 ? 'All done. A new lantern stands on your island. Come back tomorrow for three more.' : `${done} of 3 done. Finish all three to light a lantern on your island.`
  $('quest-list').replaceChildren(...list.map((q) => {
    const li = document.createElement('li'), a = document.createElement('a'), img = new Image(72, 54), b = document.createElement('b'), small = document.createElement('small')
    a.href = '/games/' + q.slug; a.dataset.go = q.slug; img.src = `/covers/${q.slug}.webp?v=${version}`; img.alt = ''
    b.textContent = q.text; small.textContent = q.done ? 'Done' : 'Play'; li.classList.toggle('done', q.done)
    a.append(img, b, small); li.append(a); return li
  }))
}).catch(() => { $('quests').hidden = true })

// ---- Home: the island. The still picture shows first; the live one starts when the visitor does something.
const hero = $('isle')
if (hero) {
  const won = Object.fromEntries([...document.querySelectorAll('#all .card')].map((c) => [c.dataset.slug, medalsOf(c.dataset.slug, JSON.parse(c.dataset.medals))])), total = Object.values(won).reduce((a, b) => a + b, 0)
  const gifts = [[1, 'a sailing boat'], [3, 'a hot-air balloon'], [6, 'a windmill'], [10, 'a village'], [20, 'fireworks'], [40, 'a rainbow'], [80, 'a golden statue']], next = gifts.find(([n]) => n > total)
  $('gift').textContent = total ? `Your island has ${total} ${total === 1 ? 'medal' : 'medals'}.` + (next ? ` Next at ${next[0]}: ${next[1]}.` : '') : 'Win a medal and a sailing boat arrives at your island.'
  const wakes = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll']
  const start = async () => {
    for (const n of wakes) removeEventListener(n, start)
    try { const [{ mount }, { lanterns }] = await Promise.all([import('./island.js'), import('./quests.js')]); mount(hero, { calm: still, medals: won, total, lanterns: lanterns() }) } catch { /* the picture stays */ }
  }
  if (!navigator.connection?.saveData) for (const n of wakes) addEventListener(n, start, { passive: true })
}

// ---- My games
const mine = $('mine')
if (mine) {
  const cards = [...mine.children], favs = favorites()
  const rows = cards.map((c) => ({ c, slug: c.dataset.slug, best: bestOf(c.dataset.slug), won: medalsOf(c.dataset.slug, JSON.parse(c.dataset.medals)) }))
  $('favorite-list').append(...favs.map((s) => cards.find((c) => c.dataset.slug === s)?.cloneNode(true)).filter(Boolean))
  $('no-favorites').hidden = $('favorite-list').children.length > 0
  const done = rows.filter((r) => r.best > 0).sort((a, b) => b.won - a.won)
  $('no-scores').hidden = done.length > 0
  $('scores').hidden = !done.length
  $('score-rows').append(...done.map((r) => {
    const tr = document.createElement('tr'), name = document.createElement('th'), a = document.createElement('a')
    name.scope = 'row'; a.href = '/games/' + r.slug; a.textContent = r.c.querySelector('.name').textContent; name.append(a)
    const best = document.createElement('td'), medal = document.createElement('td')
    best.textContent = r.best.toLocaleString('en')
    if (r.won) { const m = document.createElement('span'); m.className = 'medal ' + MEDALS[r.won - 1]; m.textContent = MEDALS[r.won - 1]; medal.append(m) } else medal.textContent = `bronze at ${JSON.parse(r.c.dataset.medals)[0].toLocaleString('en')}`
    tr.append(name, best, medal)
    return tr
  }))
  $('medal-count').textContent = rows.reduce((a, r) => a + r.won, 0)
  $('medal-total').textContent = rows.length * 3
  $('top-streak').textContent = streak().top
  mine.remove()
}
dressAll()

$('forget')?.addEventListener('click', () => {
  try { forget(); $('forget-done').textContent = 'Deleted.' } catch { $('forget-done').textContent = 'Your browser is not letting us use storage, so nothing is saved.' }
})

// ---- Install, and play again without a connection
let prompt = null
addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); prompt = event; for (const b of document.querySelectorAll('[data-install]')) b.hidden = false })
for (const b of document.querySelectorAll('[data-install]')) b.addEventListener('click', async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice; prompt = null; b.hidden = true })
if ('serviceWorker' in navigator && !store.get('no-worker')) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => { /* works online without it */ }))
