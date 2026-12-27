// Home page tools and saved data. Pages still work as plain links without this file.
const $ = (id) => document.getElementById(id)
const PREFIX = 'rompzone:'

function recent() {
  try {
    const list = JSON.parse(localStorage.getItem(PREFIX + 'recent'))
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : []
  } catch { return [] }
}

const stage = document.querySelector('[data-game]')
if (stage) {
  $('play').addEventListener('click', () => {
    const slug = stage.dataset.game
    try { localStorage.setItem(PREFIX + 'recent', JSON.stringify([slug, ...recent().filter((s) => s !== slug)].slice(0, 4))) } catch { /* storage is off */ }
  })
}

const all = $('all')
if (all) {
  const cards = [...all.children]
  const chips = [...document.querySelectorAll('.chip')]
  let filter = 'all'

  function apply() {
    const words = $('search').value.trim().toLowerCase().split(/\s+/)
    let count = 0
    for (const card of cards) {
      const kind = filter === 'all' || card.dataset.kind === filter || (filter === 'two' && card.dataset.two === 'true')
      card.hidden = !(kind && words.every((w) => card.dataset.find.includes(w)))
      if (!card.hidden) count++
    }
    $('none').hidden = count > 0
    $('found').textContent = count === 1 ? '1 game' : count + ' games'
  }
  function choose(value) {
    filter = value
    for (const chip of chips) chip.setAttribute('aria-pressed', chip.dataset.filter === value)
    apply()
  }

  $('tools').hidden = false
  $('surprise').hidden = false
  $('search').addEventListener('input', apply)
  for (const chip of chips) chip.addEventListener('click', () => choose(chip.dataset.filter))
  $('reset').addEventListener('click', () => { $('search').value = ''; choose('all'); $('search').focus() })
  $('surprise').addEventListener('click', () => { location.href = cards[Math.floor(Math.random() * cards.length)].querySelector('a').href })

  const played = recent().map((slug) => cards.find((c) => c.dataset.slug === slug)).filter(Boolean)
  if (played.length) {
    $('recent-list').append(...played.map((c) => c.cloneNode(true)))
    $('recent').hidden = false
  }
  if ($('search').value) apply()
}

$('forget')?.addEventListener('click', () => {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key)
    $('forget-done').textContent = 'Deleted.'
  } catch { $('forget-done').textContent = 'Your browser is not letting us use storage, so nothing is saved.' }
})
