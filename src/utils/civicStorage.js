const REPORTS_KEY = 'trancas-mis-reportes'
const FALLBACK_KEY = 'trancas-civic-fallback-reports'
const POLL_PREFIX = 'trancas-poll-vote-'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* quota */
  }
}

export function listMyReports() {
  const list = readJson(REPORTS_KEY, [])
  return Array.isArray(list) ? list : []
}

export function saveMyReport(entry) {
  const list = listMyReports().filter((r) => r.code !== entry.code)
  list.unshift({ code: entry.code, categoryName: entry.categoryName || '', savedAt: new Date().toISOString() })
  writeJson(REPORTS_KEY, list.slice(0, 40))
}

export function getPollVote(pollId) {
  try {
    return localStorage.getItem(`${POLL_PREFIX}${pollId}`) || ''
  } catch {
    return ''
  }
}

export function setPollVote(pollId, optionId) {
  try {
    localStorage.setItem(`${POLL_PREFIX}${pollId}`, String(optionId))
  } catch {
    /* ignore */
  }
}

export function listFallbackReports() {
  const list = readJson(FALLBACK_KEY, [])
  return Array.isArray(list) ? list : []
}

export function saveFallbackReport(report) {
  const list = listFallbackReports().filter((r) => r.code !== report.code)
  list.unshift(report)
  writeJson(FALLBACK_KEY, list.slice(0, 80))
}

export function findFallbackReport(code) {
  const needle = String(code || '').trim().toUpperCase()
  return listFallbackReports().find((r) => String(r.code).toUpperCase() === needle) || null
}

export function nextFallbackCode() {
  const year = new Date().getFullYear()
  const list = listFallbackReports().filter((r) => String(r.code).startsWith(`R-${year}-`))
  const max = list.reduce((n, r) => Math.max(n, Number(String(r.code).split('-')[2] || 0)), 0)
  return `R-${year}-${String(max + 1).padStart(5, '0')}`
}
