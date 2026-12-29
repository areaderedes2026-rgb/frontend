import { getApiBase } from '../utils/apiConfig.js'
import { getAuthHeaders, jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

const url = (path) => `${getApiBase()}/api/works${path}`

/** Obras publicadas. Si falla, avisa: no es lo mismo que no tener obras. */
export async function fetchPublicWorks() {
  const res = await fetch(url(''))
  if (!res.ok) throw new Error('No se pudieron cargar las obras.')
  const { items } = await res.json()
  return Array.isArray(items) ? items : []
}

/** `null` si la obra no existe o ya no está publicada. */
export async function fetchWorkBySlug(slug) {
  const res = await fetch(url(`/${encodeURIComponent(slug)}`))
  if (res.status === 404) return null
  if (!res.ok) throw new Error('No se pudo cargar la obra.')
  return (await res.json()).item || null
}

export async function fetchWorksByNeighborhood(neighborhoodId) {
  try {
    const res = await fetch(url(`/neighborhood/${encodeURIComponent(neighborhoodId)}`))
    if (!res.ok) return []
    const { items } = await res.json()
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

async function request(path, fallback, { method = 'GET', body } = {}) {
  const res = await fetch(url(path), {
    method,
    headers: body ? jsonAuthHeaders() : getAuthHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw await errorFromApiResponse(res, fallback)
  return res.json()
}

export const fetchAdminWorks = async () => (await request('/admin', 'No se pudieron cargar las obras.')).items || []

export const fetchAdminWork = async (id) => (await request(`/admin/${id}`, 'No se pudo cargar la obra.')).item

const SAVE_ERROR = 'No se pudo guardar la obra.'

export const createWork = async (payload) => (await request('', SAVE_ERROR, { method: 'POST', body: payload })).item

export const updateWork = async (id, payload) => (await request(`/${id}`, SAVE_ERROR, { method: 'PUT', body: payload })).item

export const setWorkVisible = async (id, isVisible) =>
  (await request(`/${id}/visible`, SAVE_ERROR, { method: 'PUT', body: { isVisible } })).item

export const deleteWork = (id) => request(`/${id}`, 'No se pudo eliminar la obra.', { method: 'DELETE' })

/** Crea un avance o corrige uno (con `updateId`). Devuelve la obra ya actualizada. */
export const saveWorkProgress = async (id, updateId, payload) =>
  (
    await request(`/${id}/progress${updateId ? `/${updateId}` : ''}`, 'No se pudo guardar el avance.', {
      method: updateId ? 'PUT' : 'POST',
      body: payload,
    })
  ).item

export const deleteWorkProgress = async (id, updateId) =>
  (await request(`/${id}/progress/${updateId}`, 'No se pudo eliminar el avance.', { method: 'DELETE' })).item
