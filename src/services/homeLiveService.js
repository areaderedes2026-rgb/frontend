import { DEFAULT_HOME_LIVE_CONTENT, mergeHomeLiveContent } from '../data/homeLiveContent.js'
import { getApiBase } from '../utils/apiConfig.js'
import { jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

function base() {
  return getApiBase().trim()
}

async function apiErrorMessage(res) {
  const data = await res.json().catch(() => ({}))
  return typeof data.error === 'string' ? data.error : null
}

export async function fetchHomeLiveContent() {
  const b = base()
  if (!b) return mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, {})
  const res = await fetch(`${b}/api/home-live`)
  if (!res.ok) {
    throw new Error((await apiErrorMessage(res)) || 'No se pudo cargar el panel en vivo del inicio.')
  }
  const data = await res.json().catch(() => ({}))
  return mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, data.content || {})
}

export async function updateHomeLiveContent(payload) {
  const b = base()
  if (!b) throw new Error('Configurá VITE_API_URL para guardar el panel en vivo del inicio.')
  const res = await fetch(`${b}/api/home-live`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) {
    throw await errorFromApiResponse(res, 'No se pudo guardar el panel en vivo del inicio.')
  }
  const data = await res.json().catch(() => ({}))
  return mergeHomeLiveContent(DEFAULT_HOME_LIVE_CONTENT, data.content || {})
}
