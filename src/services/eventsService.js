import { getApiBase } from '../utils/apiConfig.js'
import { getAuthHeaders, jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

const base = () => `${getApiBase()}/api/events`

export function normalizeEvent(item) {
  if (!item) return null
  return {
    id: String(item.id),
    slug: String(item.slug || ''),
    title: String(item.title || ''),
    eventDate: item.eventDate || item.event_date || null,
    endsAt: item.endsAt || item.ends_at || null,
    hasTime: item.hasTime !== false && item.has_time !== 0,
    // Muchos lugares se cargaron con el emoji del pin, que ya se muestra como ícono.
    place: String(item.place || '').replace(/^(?:\u{1F4CD}|\u{1F4CC}|\uFE0F|\s)+/u, ''),
    summary: String(item.summary || ''),
    flyerUrl: String(item.flyerUrl || item.flyer_url || ''),
    categorySlug: String(item.categorySlug || item.category_slug || 'cultura'),
    categoryName: item.categoryName || item.category_name || '',
    categoryColor: item.categoryColor || item.category_color || '',
    categoryIcon: item.categoryIcon || item.category_icon || '',
    mapPlaceSlug: String(item.mapPlaceSlug || item.map_place_slug || ''),
    lat: item.lat != null ? Number(item.lat) : null,
    lng: item.lng != null ? Number(item.lng) : null,
    isFeatured: Boolean(item.isFeatured ?? item.is_featured),
    ticketType: item.ticketType === 'paid' || item.ticket_type === 'paid' ? 'paid' : 'free',
    ticketUrl: String(item.ticketUrl || item.ticket_url || ''),
    externalUrl: String(item.externalUrl || item.external_url || ''),
    isActive: item.isActive !== false && item.is_active !== 0,
    sortOrder: Number(item.sortOrder ?? item.sort_order ?? 0),
    updatedAt: item.updatedAt || item.updated_at || null,
  }
}

async function getJson(path, options) {
  const res = await fetch(`${base()}${path}`, options)
  if (options?.headers) notifyUnauthorizedIfNeeded(res)
  if (!res.ok) {
    const error = await errorFromApiResponse(res, 'No se pudieron cargar los eventos.')
    error.notFound = res.status === 404
    throw error
  }
  return res.json()
}

const toEvents = (data) => (Array.isArray(data.items) ? data.items : []).map(normalizeEvent)

/** Vigentes: de hoy en adelante. */
export async function fetchPublicEvents() {
  return toEvents(await getJson(''))
}

/** Los que ya pasaron, del más reciente al más viejo. */
export async function fetchPastEvents({ q, cat, dia, offset, limit }) {
  const params = new URLSearchParams({ offset, limit })
  if (q) params.set('q', q)
  if (cat) params.set('cat', cat)
  if (dia) params.set('dia', dia)
  const data = await getJson(`/past?${params}`)
  return { items: toEvents(data), total: Number(data.total) || 0 }
}

/** Días con actividad (también pasados) para marcar el calendario. */
export async function fetchEventDays() {
  return (await getJson('/days')).items || []
}

export async function fetchPublicEventBySlug(slug) {
  return normalizeEvent((await getJson(`/slug/${encodeURIComponent(slug)}`)).item)
}

export async function fetchAdminEvents() {
  return toEvents(await getJson('/admin', { headers: getAuthHeaders() }))
}

async function send(method, path, payload, fallback) {
  const res = await fetch(`${base()}${path}`, {
    method,
    headers: payload ? jsonAuthHeaders() : getAuthHeaders(),
    body: payload ? JSON.stringify(payload) : undefined,
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw await errorFromApiResponse(res, fallback)
  return normalizeEvent((await res.json()).item)
}

export const createEvent = (payload) => send('POST', '', payload, 'No se pudo crear el evento.')

export const updateEvent = (id, payload) => send('PUT', `/${id}`, payload, 'No se pudo guardar el evento.')

export const deleteEvent = (id) => send('DELETE', `/${id}`, null, 'No se pudo eliminar el evento.')
