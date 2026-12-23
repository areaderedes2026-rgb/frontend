import { getApiBase } from '../utils/apiConfig.js'
import { MAP_CATEGORIES, MAP_PLACES_SEED, MAP_CENTER, MAP_ZOOM, guessPlaceCategory } from '../data/mapCatalog.js'
import { jsonAuthHeaders, getAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'

function base() {
  return getApiBase()
}

/** Lugares cargados en el mapa; si falla, avisa en vez de mostrar los de fábrica. */
export async function fetchMapPlaces() {
  const res = await fetch(`${base()}/api/map`)
  if (!res.ok) throw new Error('No se pudo cargar el mapa.')
  return res.json()
}

export async function fetchPublicMap() {
  const b = base()
  if (!b) {
    return {
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      categories: MAP_CATEGORIES,
      places: MAP_PLACES_SEED.map((p) => ({
        ...p,
        id: p.slug,
        categorySlug: p.category,
        isVisible: true,
      })),
    }
  }
  try {
    return await fetchMapPlaces()
  } catch {
    return {
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      categories: MAP_CATEGORIES,
      places: MAP_PLACES_SEED.map((p) => ({
        ...p,
        id: p.slug,
        categorySlug: p.category,
        isVisible: true,
      })),
    }
  }
}

export async function fetchAdminMap() {
  const res = await fetch(`${base()}/api/map/admin`, { headers: { ...getAuthHeaders() } })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error('No se pudo cargar el mapa.')
  return res.json()
}

export async function createMapPlace(payload) {
  const res = await fetch(`${base()}/api/map`, {
    method: 'POST',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error('No se pudo crear el lugar.')
  return (await res.json()).item
}

export async function updateMapPlace(id, payload) {
  const res = await fetch(`${base()}/api/map/${id}`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error('No se pudo guardar el lugar.')
  return (await res.json()).item
}

export async function deleteMapPlace(id) {
  const res = await fetch(`${base()}/api/map/${id}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() },
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error('No se pudo eliminar.')
}

export { guessPlaceCategory }
