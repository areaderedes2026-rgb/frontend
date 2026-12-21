import { DEFAULT_REPORT_CATEGORIES } from '../data/reportCategories.js'
import { getApiBase, isApiConfigured } from '../utils/apiConfig.js'
import {
  findFallbackReport,
  getPollVote,
  listFallbackReports,
  nextFallbackCode,
  saveFallbackReport,
  saveMyReport,
  setPollVote,
} from '../utils/civicStorage.js'
import { jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'

function api() {
  return getApiBase()
}

async function readError(res) {
  const data = await res.json().catch(() => ({}))
  return typeof data.error === 'string' ? data.error : 'No se pudo completar la solicitud.'
}

export async function fetchCivicHome() {
  if (!isApiConfigured()) {
    return {
      categories: DEFAULT_REPORT_CATEGORIES.slice(0, 4),
      allCategories: DEFAULT_REPORT_CATEGORIES,
      poll: null,
      stats: null,
      mailConfigured: false,
      turnstileSiteKey: '',
    }
  }
  try {
    const res = await fetch(`${api()}/api/civic/home`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'error')
    return {
      categories: Array.isArray(data.categories) ? data.categories : DEFAULT_REPORT_CATEGORIES.slice(0, 4),
      allCategories: Array.isArray(data.allCategories) ? data.allCategories : DEFAULT_REPORT_CATEGORIES,
      poll: data.poll || null,
      stats: data.stats || null,
      mailConfigured: Boolean(data.mailConfigured),
      turnstileSiteKey: data.turnstileSiteKey || '',
    }
  } catch {
    return {
      categories: DEFAULT_REPORT_CATEGORIES.slice(0, 4),
      allCategories: DEFAULT_REPORT_CATEGORIES,
      poll: null,
      stats: null,
      mailConfigured: false,
      turnstileSiteKey: '',
    }
  }
}

export async function fetchCivicPolls() {
  if (!isApiConfigured()) return { live: [], closed: [] }
  try {
    const res = await fetch(`${api()}/api/civic/polls`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error()
    return {
      live: Array.isArray(data.live) ? data.live : [],
      closed: Array.isArray(data.closed) ? data.closed : [],
    }
  } catch {
    return { live: [], closed: [] }
  }
}

export async function fetchCivicReport(code) {
  const local = findFallbackReport(code)
  if (!isApiConfigured()) {
    if (local) return local
    throw new Error('No encontramos ese número de reporte.')
  }
  try {
    const ac = new AbortController()
    const timer = window.setTimeout(() => ac.abort(), 6000)
    const res = await fetch(`${api()}/api/civic/reports/${encodeURIComponent(String(code).trim().toUpperCase())}`, {
      signal: ac.signal,
    })
    window.clearTimeout(timer)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      if (local) return local
      throw new Error(typeof data.error === 'string' ? data.error : 'No encontramos ese número de reporte.')
    }
    return data.report
  } catch (err) {
    if (local) return local
    throw err instanceof Error ? err : new Error('No encontramos ese número de reporte.')
  }
}

export async function uploadCivicPhoto(file, onProgress) {
  if (!isApiConfigured()) {
    onProgress?.(100)
    return URL.createObjectURL(file)
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${api()}/api/civic/photos`)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}')
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          resolve(data.url)
          return
        }
        reject(new Error(data.error || 'No se pudo subir la foto.'))
      } catch {
        reject(new Error('No se pudo subir la foto.'))
      }
    }
    xhr.onerror = () => reject(new Error('Sin conexión. Revisá tu red e intentá de nuevo.'))
    const form = new FormData()
    form.append('file', file)
    xhr.send(form)
  })
}

export async function submitCivicReport(payload) {
  const persistLocal = (code) => {
    saveMyReport({ code, categoryName: payload.categoryName })
    saveFallbackReport({
      code,
      categorySlug: payload.categorySlug,
      categoryName: payload.categoryName,
      status: 'received',
      address: payload.address,
      neighborhoodId: payload.neighborhoodId,
      publicReply: '',
      resolutionPhoto: '',
      dismissedReason: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  if (!isApiConfigured() || !navigator.onLine) {
    const code = nextFallbackCode()
    persistLocal(code)
    return { code, offline: !navigator.onLine }
  }

  try {
    const ac = new AbortController()
    const timer = window.setTimeout(() => ac.abort(), 8000)
    let res
    try {
      res = await fetch(`${api()}/api/civic/reports`, {
      method: 'POST',
      signal: ac.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        categorySlug: payload.categorySlug,
        lat: payload.lat,
        lng: payload.lng,
        address: payload.address,
        neighborhoodId: payload.neighborhoodId,
        description: payload.description,
        photos: payload.photos,
        contactName: payload.contactName,
        contactPhone: payload.contactPhone,
        contactEmail: payload.contactEmail,
        consent: true,
        companyWebsite: payload.companyWebsite || '',
        turnstileToken: payload.turnstileToken || '',
      }),
    })
    } finally {
      window.clearTimeout(timer)
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      if (res.status >= 500 || !navigator.onLine) {
        const code = nextFallbackCode()
        persistLocal(code)
        return { code, offline: true }
      }
      throw new Error(data.error || 'No se pudo enviar el reporte.')
    }
    persistLocal(data.code)
    return { code: data.code }
  } catch (err) {
    if (err?.name === 'AbortError' || err instanceof TypeError || !navigator.onLine) {
      const code = nextFallbackCode()
      persistLocal(code)
      return { code, offline: true }
    }
    throw err
  }
}

export async function voteCivicPoll(pollId, optionId) {
  setPollVote(pollId, optionId)
  if (!isApiConfigured()) {
    return { votedLocal: true }
  }
  const res = await fetch(`${api()}/api/civic/polls/${encodeURIComponent(pollId)}/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ optionId, companyWebsite: '' }),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 409) {
    return { poll: data.poll, already: true }
  }
  if (!res.ok) throw new Error(data.error || 'No se pudo registrar el voto.')
  return { poll: data.poll }
}

export { getPollVote }

export async function fetchAdminCivicReports(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v) qs.set(k, v)
  })
  const res = await fetch(`${api()}/api/civic/admin/reports?${qs}`, { headers: jsonAuthHeaders() })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : 'No se pudieron cargar los reportes.')
  return Array.isArray(data.reports) ? data.reports : []
}

export async function downloadCivicReportsCsv(params = {}) {
  const qs = new URLSearchParams({ format: 'csv', ...params })
  const res = await fetch(`${api()}/api/civic/admin/reports?${qs}`, { headers: jsonAuthHeaders() })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error('No se pudo exportar.')
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'reportes-ciudadanos.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export async function patchAdminCivicReport(id, body) {
  const res = await fetch(`${api()}/api/civic/admin/reports/${id}`, {
    method: 'PATCH',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(body),
  })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'No se pudo actualizar.')
  return data
}

export async function fetchAdminCivicCategories() {
  const res = await fetch(`${api()}/api/civic/admin/categories`, { headers: jsonAuthHeaders() })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'error')
  return data.categories || []
}

export async function saveAdminCivicCategory(body) {
  const res = await fetch(`${api()}/api/civic/admin/categories`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(body),
  })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'error')
  return data.category
}

export async function fetchAdminCivicPolls() {
  const res = await fetch(`${api()}/api/civic/admin/polls`, { headers: jsonAuthHeaders() })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'error')
  return data.polls || []
}

export async function createAdminCivicPoll(body) {
  const res = await fetch(`${api()}/api/civic/admin/polls`, {
    method: 'POST',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(body),
  })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'error')
  return data.poll
}

export async function updateAdminCivicPoll(id, body) {
  const res = await fetch(`${api()}/api/civic/admin/polls/${id}`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(body),
  })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'error')
  return data.poll
}

export async function fetchCivicNewCount() {
  if (!isApiConfigured()) return 0
  try {
    const res = await fetch(`${api()}/api/civic/admin/new-count`, { headers: jsonAuthHeaders() })
    const data = await res.json().catch(() => ({}))
    return Number(data.count) || 0
  } catch {
    return 0
  }
}

export function listLocalFallbackReports() {
  return listFallbackReports()
}
