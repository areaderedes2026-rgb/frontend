import { getApiBase } from '../utils/apiConfig.js'
import { getAuthHeaders, jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

/** Lugares y capas del mapa público. Si falla, avisa: nunca se muestran lugares de ejemplo. */
export async function fetchMapPlaces() {
  const base = getApiBase()
  if (!base) return { categories: [], places: [] }
  const res = await fetch(`${base}/api/map`)
  if (!res.ok) throw new Error('No se pudo cargar el mapa.')
  return res.json()
}

async function request(path, fallback, { method = 'GET', body } = {}) {
  const res = await fetch(`${getApiBase()}/api/map${path}`, {
    method,
    headers: body ? jsonAuthHeaders() : getAuthHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw await errorFromApiResponse(res, fallback)
  return res.json()
}

export const fetchAdminMap = () => request('/admin', 'No se pudieron cargar los lugares.')

const SAVE_ERROR = 'No se pudo guardar el lugar.'

export const createMapPlace = async (payload) => (await request('', SAVE_ERROR, { method: 'POST', body: payload })).item

export const updateMapPlace = async (id, payload) => (await request(`/${id}`, SAVE_ERROR, { method: 'PUT', body: payload })).item

export const setMapPlaceVisible = async (id, isVisible) =>
  (await request(`/${id}/visible`, SAVE_ERROR, { method: 'PUT', body: { isVisible } })).item

export const deleteMapPlace = (id) => request(`/${id}`, 'No se pudo eliminar el lugar.', { method: 'DELETE' })

const LAYER_ERROR = 'No se pudo guardar la capa.'

/** Todas devuelven la lista de capas ya actualizada. */
export const saveMapLayer = async (id, payload) =>
  (await request(id ? `/categories/${id}` : '/categories', LAYER_ERROR, { method: id ? 'PUT' : 'POST', body: payload })).categories

export const sortMapLayers = async (ids) =>
  (await request('/categories/order', 'No se pudo guardar el orden.', { method: 'PUT', body: { ids } })).categories

export const deleteMapLayer = async (id) =>
  (await request(`/categories/${id}`, 'No se pudo eliminar la capa.', { method: 'DELETE' })).categories
