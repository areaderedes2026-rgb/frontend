import { getApiBase } from '../utils/apiConfig.js'
import { getAuthHeaders, jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

const CATALOGS = { gastronomia: '/api/catalogo-gastronomico', hospedajes: '/api/catalogo-hospedajes' }
const PLACES = '/api/tourism-places'
const GUIDE = '/api/tourism-guide'
const list = (value) => (Array.isArray(value) ? value : [])

async function read(path) {
  const res = await fetch(`${getApiBase()}${path}`)
  if (!res.ok) throw Object.assign(new Error('No se pudo cargar la información de turismo.'), { status: res.status })
  return res.json()
}

export const fetchPlaces = async () => list((await read(PLACES)).places)

/** `null` si el lugar no existe o ya no está publicado. */
export async function fetchPlace(slug) {
  try {
    return (await read(`${PLACES}/${encodeURIComponent(slug)}`)).place || null
  } catch (error) {
    if (error.status === 404) return null
    throw error
  }
}

export const fetchVenues = async (kind) =>
  list((await read(CATALOGS[kind])).content?.venues).filter((venue) => venue?.name && venue.isActive !== false)

export async function fetchGuide() {
  const content = (await read(GUIDE)).content || {}
  return {
    heroImageUrl: content.heroImageUrl || '',
    howToArrive: content.howToArrive || '',
    contact: { name: '', phone: '', whatsapp: '', email: '', hours: '', ...content.contact },
    useful: list(content.useful),
    itineraries: list(content.itineraries),
    updatedAt: content.updatedAt || null,
  }
}

async function request(path, fallback, { method = 'GET', body } = {}) {
  const res = await fetch(`${getApiBase()}${path}`, {
    method,
    headers: body ? jsonAuthHeaders() : getAuthHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw await errorFromApiResponse(res, fallback)
  return res.json()
}

const SAVE_ERROR = 'No se pudo guardar.'
const LOAD_ERROR = 'No se pudo cargar la lista.'
const DELETE_ERROR = 'No se pudo eliminar.'

/** Mismas operaciones para atractivos y locales: el panel usa una sola lista y un solo flujo. */
export const placesAdmin = {
  list: async () => ({ items: list((await request(`${PLACES}/admin/list`, LOAD_ERROR)).places) }),
  create: async (body) => (await request(PLACES, SAVE_ERROR, { method: 'POST', body })).place,
  update: async (id, body) => (await request(`${PLACES}/id/${id}`, SAVE_ERROR, { method: 'PUT', body })).place,
  show: async (id, isActive) => (await request(`${PLACES}/id/${id}/visible`, SAVE_ERROR, { method: 'PUT', body: { isActive } })).place,
  sort: async (ids) => list((await request(`${PLACES}/order`, SAVE_ERROR, { method: 'PUT', body: { ids } })).places),
  remove: (id) => request(`${PLACES}/id/${id}`, DELETE_ERROR, { method: 'DELETE' }),
}

const venuesAdmin = (kind) => {
  const base = `${CATALOGS[kind]}/locales`
  return {
    list: async () => {
      const { items, categories } = await request(`${base}/admin`, LOAD_ERROR)
      return { items: list(items), categories: list(categories) }
    },
    create: async (body) => (await request(base, SAVE_ERROR, { method: 'POST', body })).item,
    update: async (id, body) => (await request(`${base}/${encodeURIComponent(id)}`, SAVE_ERROR, { method: 'PUT', body })).item,
    show: async (id, isActive) =>
      (await request(`${base}/${encodeURIComponent(id)}/visible`, SAVE_ERROR, { method: 'PUT', body: { isActive } })).item,
    sort: async (ids) => list((await request(`${base}/order`, SAVE_ERROR, { method: 'PUT', body: { ids } })).items),
    remove: (id) => request(`${base}/${encodeURIComponent(id)}`, DELETE_ERROR, { method: 'DELETE' }),
  }
}

export const tourismAdmin = {
  atractivos: placesAdmin,
  gastronomia: venuesAdmin('gastronomia'),
  hospedajes: venuesAdmin('hospedajes'),
}

export async function saveGuide(body) {
  await request(GUIDE, SAVE_ERROR, { method: 'PUT', body })
  return fetchGuide()
}
