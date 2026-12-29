// What this browser remembers about the player. Nothing here leaves the device.
const PREFIX = 'rompzone:'
export const MEDALS = ['bronze', 'silver', 'gold']

export const store = {
  get(key) { try { return localStorage.getItem(PREFIX + key) } catch { return null } },
  set(key, value) { try { localStorage.setItem(PREFIX + key, value) } catch { /* storage is off */ } },
  list(key) {
    try { const list = JSON.parse(store.get(key)); return Array.isArray(list) ? list.filter((s) => typeof s === 'string') : [] } catch { return [] }
  },
}

export const recent = () => store.list('recent')
export const played = (slug) => store.set('recent', JSON.stringify([slug, ...recent().filter((s) => s !== slug)].slice(0, 12)))

export const favorites = () => store.list('favorites')
export function favorite(slug) {
  const list = favorites(), on = !list.includes(slug)
  store.set('favorites', JSON.stringify(on ? [slug, ...list] : list.filter((s) => s !== slug)))
  return on
}

// Best score that counts for medals: easier settings are left out.
export const bestOf = (slug) => Math.max(...['', ':turbo', ':hard'].map((k) => Number(store.get('best:' + slug + k)) || 0))
export const medalsOf = (slug, marks) => marks.filter((m) => bestOf(slug) >= m).length

// Days are counted in UTC, the same as the daily puzzles.
const day = (offset = 0) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10)
function days() {
  try { const d = JSON.parse(store.get('streak')); if (/^\d{4}-\d\d-\d\d$/.test(d?.last) && d.run > 0) return { last: d.last, run: Math.floor(d.run), top: Math.max(d.run, d.top || 0) } } catch { /* start again */ }
  return { last: '', run: 0, top: 0 }
}
export function streak() {
  const d = days(), today = d.last === day()
  return { run: today || d.last === day(-1) ? d.run : 0, top: d.top, today }
}
// Finishing one round of any game keeps the streak. Returns true the first time each day.
export function markDay() {
  const d = days()
  if (d.last === day()) return false
  const run = d.last === day(-1) ? d.run + 1 : 1
  store.set('streak', JSON.stringify({ last: day(), run, top: Math.max(run, d.top) }))
  return true
}

export function forget() { for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key) }
