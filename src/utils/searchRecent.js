const KEY = 'trancas.search.recent'
const MAX = 6

export function readRecentSearches() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw.map((s) => String(s || '').trim()).filter(Boolean).slice(0, MAX) : []
  } catch {
    return []
  }
}

export function pushRecentSearch(term) {
  const value = String(term || '').trim()
  if (value.length < 2) return readRecentSearches()
  const next = [value, ...readRecentSearches().filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(
    0,
    MAX,
  )
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  return next
}
