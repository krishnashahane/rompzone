import frostPaths, { makeLevel } from './frost-paths.js'

// The date in UTC picks the boards, so everyone gets the same three.
export function dailyLevels(date) {
  let seed = Number(date.toISOString().slice(0, 10).replaceAll('-', ''))
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return [4, 6, 8].map((target) => makeLevel(target, random))
}

export default function dailyPaths(api) {
  const today = new Date()
  const date = today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })
  return {
    ...frostPaths(api, dailyLevels(today)),
    bestKey: 'daily:' + today.toISOString().slice(0, 10),
    shareText: (score) => `I got ${score} of 9 stars on rompzone's Daily Paths for ${date}. Can you beat it?`,
  }
}
