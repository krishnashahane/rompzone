// Three small goals a day, the same for everyone. Progress stays in this browser.
import { LIST } from './quest-list.js'
import { store } from './me.js'

const today = () => new Date().toISOString().slice(0, 10)
const round = (n) => (n < 20 ? Math.max(1, Math.ceil(n)) : Math.round(n / 5) * 5)

// The UTC date picks three different games: finish a round, reach half of bronze, win bronze.
export function questsFor(date, list = LIST) {
  let seed = Number(date.replaceAll('-', ''))
  const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const pool = [...list]
  return [0, 1, 2].map((kind) => {
    const [slug, name, bronze] = pool.splice(Math.floor(random() * pool.length), 1)[0], goal = kind === 0 ? 0 : kind === 1 ? round(bronze / 2) : bronze
    return { slug, name, goal, text: goal ? `Score ${goal.toLocaleString('en')} in ${name}` : `Finish a round of ${name}` }
  })
}
function saved() {
  try { const s = JSON.parse(store.get('quests')); if (s?.day === today() && Array.isArray(s.done)) return s.done.filter((i) => i === 0 || i === 1 || i === 2) } catch { /* start again */ }
  return []
}
export const quests = () => { const done = saved(); return questsFor(today()).map((q, i) => ({ ...q, done: done.includes(i) })) }
// Days on which all three were done. Each one hangs a lantern on the island.
export const lanterns = () => Math.max(0, Math.floor(Number(store.get('lanterns')) || 0))
// Called after each round. Easier settings only count for "finish a round". Returns what was just completed.
export function report(slug, score, easy = false) {
  const done = saved(), list = questsFor(today()), i = list.findIndex((q) => q.slug === slug)
  if (i < 0 || done.includes(i) || (list[i].goal && (easy || score < list[i].goal))) return null
  done.push(i)
  store.set('quests', JSON.stringify({ day: today(), done }))
  if (done.length === 3) store.set('lanterns', lanterns() + 1)
  return { ...list[i], left: 3 - done.length }
}
