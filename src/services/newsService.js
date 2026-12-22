/**
 * Capa de datos de noticias: mock sin API, o backend vía VITE_API_URL.
 */
import { getApiBase } from '../utils/apiConfig.js'
import {
  getAuthHeaders,
  jsonAuthHeaders,
  notifyUnauthorizedIfNeeded,
} from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'
import {
  importMediaImageFromUrl,
  uploadMediaImage,
} from './mediaUploadService.js'

const API_BASE = getApiBase()

/** Listado público en memoria: evita recargar al volver de una nota. */
export const newsFeedCache = new Map()
export const newsOverviewCache = { value: null, at: 0 }
export const newsStoriesCache = { value: null, at: 0 }

/** Notas ya leídas y tarjetas ya vistas: permiten mostrar título y portada sin esperar a la red. */
export const newsDetailCache = new Map()
const newsCards = new Map()

export function getKnownCard(id) {
  return newsCards.get(String(id)) || null
}

function rememberCards(cards) {
  for (const card of cards) if (card) newsCards.set(String(card.id), card)
}

function clearNewsCache() {
  newsFeedCache.clear()
  newsOverviewCache.value = null
  newsStoriesCache.value = null
  newsDetailCache.clear()
  newsCards.clear()
}

async function apiErrorMessage(res) {
  const data = await res.json().catch(() => ({}))
  return typeof data.error === 'string' ? data.error : null
}

const MOCK_INITIAL = [
  {
    id: '1',
    slug: 'inicio-obras-plaza-central',
    title: 'Inicio de obras en la Plaza Central',
    summary:
      'La comuna informa el comienzo de mejoras en espacios públicos para el beneficio de todos los vecinos.',
    body: `La Municipalidad de Trancas informa que han dado inicio las obras de refacción y puesta en valor de la Plaza Central del pueblo.

Las tareas incluyen renovación de veredas, iluminación LED y mejoras en el sistema de desagües pluviales. Se estima una duración aproximada de tres meses, con prioridad en minimizar la afectación al tránsito peatonal.

Los vecinos pueden dirigir consultas a la Secretaría de Obras Públicas en el horario de atención habitual.`,
    publishedAt: '2026-03-15T10:00:00.000Z',
    category: 'Obras',
    imageUrl: null,
    galleryUrls: [],
    attachments: [],
    featured: true,
  },
  {
    id: '2',
    slug: 'campana-vacunacion',
    title: 'Campaña de vacunación antigripal',
    summary:
      'Cronograma de vacunación para adultos mayores y grupos de riesgo en el centro de salud.',
    body: `El programa de vacunación antigripal 2026 continúa en el Centro de Salud local.

Están dirigidas a adultos mayores de 65 años, embarazadas y personas con factores de riesgo. No se requiere turno previo en los días establecidos para cada barrio.

Para más información, comunicarse con el área de Epidemiología municipal.`,
    publishedAt: '2026-03-28T14:30:00.000Z',
    category: 'Salud',
    imageUrl: null,
    galleryUrls: [],
    attachments: [],
  },
  {
    id: '3',
    slug: 'inscripciones-talleres',
    title: 'Inscripciones abiertas para talleres culturales',
    summary:
      'Danza, música y artes plásticas: cupos limitados durante el segundo cuatrimestre.',
    body: `La Dirección de Cultura abre las inscripciones para los talleres gratuitos del segundo cuatrimestre.

Las disciplinas incluyen folclore, guitarra, pintura y teatro infantil. Los interesados deben presentarse en la Casa de la Cultura con documentación del participante.

Las fechas de inicio se publicarán en la página oficial y redes sociales de la municipalidad.`,
    publishedAt: '2026-04-02T09:00:00.000Z',
    category: 'Cultura',
    imageUrl: null,
    galleryUrls: [],
    attachments: [],
  },
  {
    id: '4',
    slug: 'sesion-concejo-deliberante',
    title: 'Sesión ordinaria del Concejo Deliberante',
    summary:
      'Orden del día, proyectos en tratamiento y próximas audiencias públicas.',
    body: `El Concejo Deliberante informa la agenda de la sesión ordinaria correspondiente al mes de abril.

Entre los temas se incluyen dictámenes de comisiones y consultas vecinales. La transmisión será por las redes oficiales de la municipalidad.`,
    publishedAt: '2026-04-05T18:00:00.000Z',
    category: 'Institucional',
    imageUrl: null,
    galleryUrls: [],
    attachments: [],
  },
  {
    id: '5',
    slug: 'recoleccion-diferenciada',
    title: 'Nuevo cronograma de recolección diferenciada',
    summary:
      'Actualización de días y horarios por zona para residuos reciclables y orgánicos.',
    body: `La Secretaría de Medio Ambiente publica el cronograma actualizado de recolección diferenciada por barrio.

Se solicita a los vecinos respetar los horarios de salida de contenedores y consultar el mapa interactivo en la web municipal.`,
    publishedAt: '2026-04-07T11:15:00.000Z',
    category: 'Medio ambiente',
    imageUrl: null,
    galleryUrls: [],
    attachments: [],
  },
  {
    id: '6',
    slug: 'deporte-festejos-locales',
    title: 'El municipio acompaña festejos deportivos locales',
    summary:
      'Apoyo a clubes y escuelas deportivas para torneos regionales durante el fin de semana.',
    body: `Desde la Dirección de Deportes se confirma el acompañamiento logístico a las instituciones que participan de competencias regionales.

Se destacó el trabajo de entrenadores y familias en la organización de los eventos.`,
    publishedAt: '2026-04-08T08:45:00.000Z',
    category: 'Deportes',
    imageUrl: null,
    galleryUrls: [],
    attachments: [],
  },
]

let mockStore = [...MOCK_INITIAL]

function withDefaultStats(news) {
  const current = news?.stats || {}
  const shares = current.shares || {}
  return {
    ...news,
    featured: Boolean(news?.featured ?? news?.isFeatured),
    attachments: Array.isArray(news?.attachments) ? news.attachments : [],
    stats: {
      views: Number(current.views || 0),
      shares: {
        facebook: Number(shares.facebook || 0),
        whatsapp: Number(shares.whatsapp || 0),
        instagram: Number(shares.instagram || 0),
        twitter: Number(shares.twitter || 0),
        native: Number(shares.native || 0),
        copyLink: Number(shares.copyLink || 0),
        total: Number(shares.total || 0),
      },
      usefulYes: Number(current.usefulYes || 0),
      usefulNo: Number(current.usefulNo || 0),
      lastViewedAt: current.lastViewedAt || null,
      lastSharedAt: current.lastSharedAt || null,
    },
  }
}

function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** Sube una imagen al servidor (staff o editor de servicio de área). Devuelve URL pública estable. */
export async function uploadNewsImage(file, kind = 'gallery') {
  return uploadMediaImage(file, kind)
}

/** Importa una imagen desde una URL remota y la guarda en storage propio. */
export async function importNewsImageFromUrl(url, kind = 'gallery') {
  return importMediaImageFromUrl(url, kind)
}

export async function fetchNewsList({ admin = false } = {}) {
  if (API_BASE) {
    const qs = admin ? '?all=1' : ''
    const res = await fetch(`${API_BASE}/api/news${qs}`, {
      headers: admin ? { ...getAuthHeaders() } : {},
    })
    if (!res.ok) {
      const msg = await apiErrorMessage(res)
      throw new Error(msg || 'No se pudieron cargar las noticias')
    }
    const data = await res.json()
    return Array.isArray(data) ? data.map(withDefaultStats) : []
  }
  await delay()
  return [...mockStore]
    .map(withDefaultStats)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
}

/** Tarjetas del listado público, filtradas y paginadas por el servidor. */
export async function fetchNewsFeed(params) {
  const search = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== '' && value != null),
  )
  const res = await fetch(`${API_BASE}/api/news/feed?${search}`)
  if (!res.ok) throw new Error('No se pudieron cargar las noticias.')
  const data = await res.json()
  rememberCards(data.items)
  return data
}

/** Destacadas, lo más leído, archivo, categorías y temas del listado público. */
let overviewRequest = null

export function fetchNewsOverview() {
  // Si ya hay un pedido en curso (ver AppRouter), se comparte.
  overviewRequest ??= fetch(`${API_BASE}/api/news/overview`)
    .then((res) => {
      if (!res.ok) throw new Error('No se pudieron cargar las noticias.')
      return res.json()
    })
    .then((data) => {
      rememberCards([...data.featured, ...data.mostRead])
      return data
    })
    .finally(() => {
      overviewRequest = null
    })
  return overviewRequest
}

/** Adelanta el pedido en una entrada directa a Noticias. */
export function warmNewsOverview() {
  fetchNewsOverview()
    .then((overview) => {
      newsOverviewCache.value = overview
      newsOverviewCache.at = Date.now()
    })
    .catch(() => {})
}

/** Anterior, siguiente, misma categoría y relacionadas de una nota. */
export async function fetchNewsContext(id) {
  const res = await fetch(`${API_BASE}/api/news/${id}/context`, { headers: { ...getAuthHeaders() } })
  if (!res.ok) throw new Error('No se pudieron cargar las notas relacionadas.')
  const data = await res.json()
  rememberCards([data.previous, data.next, ...data.more, ...data.related])
  return data
}

export async function fetchNewsById(id) {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/news/${id}`, {
      headers: { ...getAuthHeaders() },
    })
    if (res.status === 404) return null
    if (!res.ok) {
      const msg = await apiErrorMessage(res)
      throw new Error(msg || 'No se pudo cargar la noticia')
    }
    const data = await res.json()
    return withDefaultStats(data)
  }
  await delay()
  const found = mockStore.find((n) => n.id === id || n.slug === id) ?? null
  return found ? withDefaultStats(found) : null
}

export async function recordNewsInteraction(idOrSlug, payload) {
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/news/${idOrSlug}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return null
    return res.json().catch(() => null)
  }
  await delay(50)
  const idx = mockStore.findIndex((n) => n.id === idOrSlug || n.slug === idOrSlug)
  if (idx === -1) return null
  const news = withDefaultStats(mockStore[idx])
  if (payload?.type === 'view') {
    news.stats.views += 1
    news.stats.lastViewedAt = new Date().toISOString()
  }
  if (payload?.type === 'share' && payload?.channel) {
    const keyMap = {
      facebook: 'facebook',
      whatsapp: 'whatsapp',
      instagram: 'instagram',
      twitter: 'twitter',
      native: 'native',
      copy_link: 'copyLink',
    }
    const key = keyMap[payload.channel]
    if (key) {
      news.stats.shares[key] += 1
      news.stats.shares.total += 1
      news.stats.lastSharedAt = new Date().toISOString()
    }
  }
  if (payload?.type === 'useful') news.stats.usefulYes += 1
  if (payload?.type === 'not_useful') news.stats.usefulNo += 1
  mockStore[idx] = news
  return { ok: true, stats: news.stats }
}

export async function fetchNewsStatsOverview() {
  if (!API_BASE) {
    await delay(100)
    const list = mockStore.map(withDefaultStats)
    const totals = list.reduce(
      (acc, n) => {
        acc.total_news += 1
        acc.total_views += n.stats.views
        acc.total_shares += n.stats.shares.total
        acc.total_facebook += n.stats.shares.facebook
        acc.total_whatsapp += n.stats.shares.whatsapp
        acc.total_instagram += n.stats.shares.instagram
        acc.total_native += n.stats.shares.native
        acc.total_copy_link += n.stats.shares.copyLink
        return acc
      },
      {
        total_news: 0,
        total_views: 0,
        total_shares: 0,
        total_facebook: 0,
        total_whatsapp: 0,
        total_instagram: 0,
        total_native: 0,
        total_copy_link: 0,
      },
    )
    return {
      totals,
      topViews: [...list]
        .sort((a, b) => b.stats.views - a.stats.views)
        .slice(0, 5)
        .map((n) => ({ id: n.id, title: n.title, slug: n.slug, views_count: n.stats.views })),
      topShares: [...list]
        .sort((a, b) => b.stats.shares.total - a.stats.shares.total)
        .slice(0, 5)
        .map((n) => ({ id: n.id, title: n.title, slug: n.slug, shares_count: n.stats.shares.total })),
    }
  }
  const res = await fetch(`${API_BASE}/api/news/stats/overview`, {
    headers: { ...getAuthHeaders() },
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) {
    const msg = await apiErrorMessage(res)
    throw new Error(msg || 'No se pudieron cargar las estadísticas de noticias')
  }
  return res.json()
}

export async function createNews(payload) {
  clearNewsCache()
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/news`, {
      method: 'POST',
      headers: jsonAuthHeaders(),
      body: JSON.stringify(payload),
    })
    notifyUnauthorizedIfNeeded(res)
    if (!res.ok) {
      const msg = await apiErrorMessage(res)
      throw new Error(msg || 'No se pudo crear la noticia')
    }
    return res.json()
  }
  await delay()
  const created = {
    id: String(Date.now()),
    ...payload,
    featured: Boolean(payload.featured),
    publishedAt: new Date().toISOString(),
    imageUrl: payload.imageUrl ?? null,
    galleryUrls: Array.isArray(payload.galleryUrls) ? payload.galleryUrls : [],
    attachments: Array.isArray(payload.attachments) ? payload.attachments : [],
  }
  mockStore = created.featured
    ? mockStore.map((n) => ({ ...n, featured: false }))
    : mockStore
  mockStore = [created, ...mockStore]
  return created
}

export async function updateNews(id, payload) {
  clearNewsCache()
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/news/${id}`, {
      method: 'PUT',
      headers: jsonAuthHeaders(),
      body: JSON.stringify(payload),
    })
    notifyUnauthorizedIfNeeded(res)
    if (!res.ok) {
      throw await errorFromApiResponse(res, 'No se pudo actualizar la noticia')
    }
    return res.json()
  }
  await delay()
  const idx = mockStore.findIndex((n) => n.id === id)
  if (idx === -1) return null
  const updated = {
    ...mockStore[idx],
    ...payload,
    id,
    featured:
      payload.featured !== undefined ? Boolean(payload.featured) : Boolean(mockStore[idx].featured),
  }
  mockStore = mockStore.map((n, i) => {
    if (i === idx) return updated
    if (updated.featured) return { ...n, featured: false }
    return n
  })
  return updated
}

export async function fetchNewsStories() {
  if (!API_BASE) return []
  const res = await fetch(`${API_BASE}/api/news/stories`)
  if (!res.ok) return []
  const data = await res.json().catch(() => ({}))
  return Array.isArray(data.items) ? data.items : []
}

export async function fetchAdminStoryGroups() {
  const res = await fetch(`${API_BASE}/api/news/story-groups`, { headers: { ...getAuthHeaders() } })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudieron cargar las historias.')
  const data = await res.json().catch(() => ({}))
  return Array.isArray(data.items) ? data.items : []
}

export async function createStoryGroup(payload) {
  clearNewsCache()
  const res = await fetch(`${API_BASE}/api/news/story-groups`, {
    method: 'POST',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo crear el grupo.')
  const data = await res.json()
  return data.item
}

export async function updateStoryGroup(id, payload) {
  clearNewsCache()
  const res = await fetch(`${API_BASE}/api/news/story-groups/${id}`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify(payload),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo guardar el grupo.')
  const data = await res.json()
  return data.item
}

export async function deleteStoryGroup(id) {
  clearNewsCache()
  const res = await fetch(`${API_BASE}/api/news/story-groups/${id}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() },
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo eliminar el grupo.')
  return true
}

export async function reorderStoryGroups(ids) {
  clearNewsCache()
  const res = await fetch(`${API_BASE}/api/news/story-groups/reorder`, {
    method: 'PUT',
    headers: jsonAuthHeaders(),
    body: JSON.stringify({ ids }),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || 'No se pudo reordenar.')
  const data = await res.json().catch(() => ({}))
  return Array.isArray(data.items) ? data.items : []
}

async function adminRequest(path, { method = 'GET', body, fallback }) {
  const res = await fetch(`${API_BASE}/api/news${path}`, {
    method,
    headers: body ? jsonAuthHeaders() : { ...getAuthHeaders() },
    body: body ? JSON.stringify(body) : undefined,
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw new Error((await apiErrorMessage(res)) || fallback)
  return res.json()
}

/** Notas para el panel (sin el cuerpo). `q` busca también dentro del texto. */
export async function fetchAdminNews(q = '') {
  const data = await adminRequest(`/admin-list${q ? `?${new URLSearchParams({ q })}` : ''}`, {
    fallback: 'No se pudieron cargar las noticias.',
  })
  return data.items
}

export function fetchNewsSettings() {
  return adminRequest('/settings', { fallback: 'No se pudo cargar la configuración.' })
}

export function updateNewsSettings(body) {
  clearNewsCache()
  return adminRequest('/settings', { method: 'PUT', body, fallback: 'No se pudo guardar.' })
}

export async function deleteNews(id) {
  clearNewsCache()
  if (API_BASE) {
    const res = await fetch(`${API_BASE}/api/news/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    })
    notifyUnauthorizedIfNeeded(res)
    if (!res.ok) {
      const msg = await apiErrorMessage(res)
      throw new Error(msg || 'No se pudo eliminar la noticia')
    }
    return true
  }
  await delay()
  mockStore = mockStore.filter((n) => String(n.id) !== String(id))
  return true
}
