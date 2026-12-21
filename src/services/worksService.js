import { getApiBase } from '../utils/apiConfig.js'
import {
  getAuthHeaders,
  jsonAuthHeaders,
  notifyUnauthorizedIfNeeded,
} from '../utils/authStorage.js'

function base() {
  const b = getApiBase()
  if (!b) throw new Error('Configurá VITE_API_URL.')
  return b
}

async function apiErrorMessage(res) {
  const data = await res.json().catch(() => ({}))
  return typeof data.error === 'string' ? data.error : null
}

export async function fetchPublicWorks() {
  try {
    const res = await fetch(`${base()}/api/works`)
    if (!res.ok) return []
    const data = await res.json().catch(() => ({}))
    return Array.isArray(data.items) ? data.items : []
  } catch {
    return []
  }
}

export async function fetchHomeWorks() {
  try {
    const res = await fetch(`${base()}/api/works/home`)
    if (!res.ok) return []
    const data = await res.json().catch(() => ({}))
    return Array.isArray(data.items) ? data.items : []
  } catch {
    return []
  }
}

export async function fetchWorkBySlug(slug) {
  const res = await fetch(`${base()}/api/works/${encodeURIComponent(slug)}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo cargar la obra.')
  const data = await res.json()
  return data.item || null
}

export async function fetchWorksByNeighborhood(neighborhoodId) {
  try {
    const res = await fetch(
      `${base()}/api/works/neighborhood/${encodeURIComponent(neighborhoodId)}`,
    )
    if (!res.ok) return []
    const data = await res.json().catch(() => ({}))
    return Array.isArray(data.items) ? data.items : []
  } catch {
    return []
  }
}

export async function fetchAdminWorks() {
  const res = await fetch(`${base()}/api/works/admin`, { headers: { ...getAuthHeaders() } })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudieron cargar las obras.')
  const data = await res.json().catch(() => ({}))
  return Array.isArray(data.items) ? data.items : []
}

export async function fetchAdminWork(id) {
  const res = await fetch(`${base()}/api/works/admin/${id}`, { headers: { ...getAuthHeaders() } })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo cargar la obra.')
  const data = await res.json()
  return data.item
}

export async function createWork(payload) {
  const res = await fetch(`${base()}/api/works`, {
    method: 'POST',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo crear la obra.')
  const data = await res.json()
  return data.item
}

export async function updateWork(id, payload) {
  const res = await fetch(`${base()}/api/works/${id}`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo guardar la obra.')
  const data = await res.json()
  return data.item
}

export async function deleteWork(id) {
  const res = await fetch(`${base()}/api/works/${id}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() },
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo eliminar la obra.')
  return true
}

export async function addWorkProgress(id, payload) {
  const res = await fetch(`${base()}/api/works/${id}/progress`, {
    method: 'POST',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo cargar el avance.')
  const data = await res.json()
  return data.item
}
