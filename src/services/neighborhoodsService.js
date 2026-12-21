import {
  DEFAULT_NEIGHBORHOODS_CONTENT,
  mergeNeighborhoodsContent,
} from '../data/neighborhoodsContent.js'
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

export async function fetchNeighborhoodsContent() {
  const b = base()
  if (!b) return mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, {})
  const res = await fetch(`${b}/api/home-neighborhoods`)
  if (!res.ok) {
    throw new Error((await apiErrorMessage(res)) || 'No se pudieron cargar los barrios.')
  }
  const data = await res.json().catch(() => ({}))
  return mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, data.content || {})
}

export async function updateNeighborhoodsContent(payload) {
  const b = base()
  if (!b) throw new Error('Configurá VITE_API_URL para guardar los barrios.')
  const res = await fetch(`${b}/api/home-neighborhoods`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) {
    throw await errorFromApiResponse(res, 'No se pudieron guardar los barrios.')
  }
  const data = await res.json().catch(() => ({}))
  return mergeNeighborhoodsContent(DEFAULT_NEIGHBORHOODS_CONTENT, data.content || {})
}
