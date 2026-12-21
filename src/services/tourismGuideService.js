import { DEFAULT_TOURISM_GUIDE, mergeTourismGuide } from '../data/discoverTrancasContent.js'
import { getApiBase, isApiConfigured } from '../utils/apiConfig.js'
import { jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'

export async function fetchTourismGuide() {
  if (!isApiConfigured()) return mergeTourismGuide(DEFAULT_TOURISM_GUIDE)
  try {
    const ac = new AbortController()
    const t = setTimeout(() => ac.abort(), 8000)
    const res = await fetch(`${getApiBase()}/api/tourism-guide`, { signal: ac.signal })
    clearTimeout(t)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return mergeTourismGuide(DEFAULT_TOURISM_GUIDE)
    return mergeTourismGuide(data.content || {})
  } catch {
    return mergeTourismGuide(DEFAULT_TOURISM_GUIDE)
  }
}

export async function saveTourismGuide(content) {
  const res = await fetch(`${getApiBase()}/api/tourism-guide`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(content),
  })
  notifyUnauthorizedIfNeeded(res)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'No se pudo guardar.')
  return mergeTourismGuide(data.content || content)
}
