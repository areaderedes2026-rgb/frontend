import { getApiBase } from '../utils/apiConfig.js'
import { getAuthHeaders, jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { voterId } from '../utils/civicStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

const SEND_TIMEOUT_MS = 25_000
const url = (path) => `${getApiBase()}/api/civic${path}`
const list = (value) => (Array.isArray(value) ? value : [])

/* Sitio */

/** Con lo que se envía desde el sitio, un error siempre explica qué hacer. */
async function publicRequest(path, fallback, body) {
  let res
  try {
    res = await fetch(url(path), {
      signal: AbortSignal.timeout?.(SEND_TIMEOUT_MS),
      ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw Object.assign(new Error(`${fallback} Revisá tu conexión y volvé a intentar.`), { status: 0 })
  }
  const data = await res.json().catch(() => ({}))
  if (res.ok) return data
  const message = res.status < 500 && typeof data.error === 'string' ? data.error : `${fallback} Volvé a intentar en un momento.`
  throw Object.assign(new Error(message), { status: res.status, data })
}

export async function fetchCivicHome() {
  const data = await publicRequest(`/home?voter=${voterId()}`, 'No pudimos cargar los reportes.')
  return {
    categories: list(data.allCategories),
    poll: data.poll || null,
    stats: data.stats || null,
    mailConfigured: Boolean(data.mailConfigured),
  }
}

export async function fetchCivicPolls() {
  const data = await publicRequest(`/polls?voter=${voterId()}`, 'No pudimos cargar las encuestas.')
  return { live: list(data.live), closed: list(data.closed) }
}

/** `null` si ese número no existe. */
export async function fetchCivicReport(code) {
  try {
    return (await publicRequest(`/reports/${encodeURIComponent(code)}`, 'No pudimos buscar el reporte.')).report || null
  } catch (error) {
    if (error.status === 404 || error.status === 422) return null
    throw error
  }
}

/** Si se repite el mismo `clientToken`, el servidor devuelve el reporte que ya creó. */
export const submitCivicReport = async (report) => (await publicRequest('/reports', 'No pudimos enviar el reporte.', report)).code

/** Devuelve la encuesta con el voto contado, también si ya se había votado. */
export async function voteCivicPoll(pollId, optionId) {
  try {
    return (await publicRequest(`/polls/${pollId}/vote`, 'No pudimos registrar tu voto.', { optionId, voter: voterId() })).poll
  } catch (error) {
    if (error.status === 409 && error.data?.poll) return error.data.poll
    throw error
  }
}

export function uploadCivicPhoto(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url('/photos'))
    xhr.timeout = 90_000
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      let data = {}
      try {
        data = JSON.parse(xhr.responseText)
      } catch {
        // Sin respuesta legible: vale el mensaje general.
      }
      if (xhr.status < 300 && data.url) resolve(data.url)
      else reject(new Error((xhr.status < 500 && data.error) || 'No pudimos subir la foto. Volvé a intentar.'))
    }
    xhr.onerror = () => reject(new Error('No pudimos subir la foto. Revisá tu conexión.'))
    xhr.ontimeout = xhr.onerror
    const form = new FormData()
    form.append('file', file)
    xhr.send(form)
  })
}

/* Panel */

async function adminRequest(path, fallback, { method = 'GET', body } = {}) {
  const res = await fetch(url(`/admin${path}`), {
    method,
    headers: body ? jsonAuthHeaders() : getAuthHeaders(),
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw await errorFromApiResponse(res, fallback)
  return res
}

const adminJson = async (...args) => (await adminRequest(...args)).json()
const SAVE_ERROR = 'No se pudo guardar.'
const LOAD_ERROR = 'No se pudo cargar la lista.'
const DELETE_ERROR = 'No se pudo eliminar.'

export const reportsAdmin = {
  list: async () => list((await adminJson('/reports', LOAD_ERROR)).reports),
  get: async (id) => (await adminJson(`/reports/${id}`, 'No se pudo cargar el reporte.')).report,
  /** Devuelve `{ report, mail }`: 'sent', 'failed' o 'none'. */
  update: (id, body) => adminJson(`/reports/${id}`, SAVE_ERROR, { method: 'PATCH', body }),
  remove: (id) => adminJson(`/reports/${id}`, DELETE_ERROR, { method: 'DELETE' }),
  csv: async (filters) => {
    const params = new URLSearchParams(Object.entries({ ...filters, format: 'csv' }).filter(([, value]) => value))
    return (await adminRequest(`/reports?${params}`, 'No se pudo descargar.')).blob()
  },
  newCount: async () => {
    const data = await adminJson('/new-count', LOAD_ERROR)
    return { count: Number(data.count) || 0, mailConfigured: Boolean(data.mailConfigured) }
  },
}

export const categoriesAdmin = {
  list: async () => list((await adminJson('/categories', LOAD_ERROR)).categories),
  create: async (body) => (await adminJson('/categories', SAVE_ERROR, { method: 'POST', body })).category,
  update: async (slug, body) => (await adminJson(`/categories/${encodeURIComponent(slug)}`, SAVE_ERROR, { method: 'PUT', body })).category,
  sort: async (ids) => list((await adminJson('/categories/order', SAVE_ERROR, { method: 'PUT', body: { ids } })).categories),
  remove: (slug) => adminJson(`/categories/${encodeURIComponent(slug)}`, DELETE_ERROR, { method: 'DELETE' }),
}

export const pollsAdmin = {
  list: async () => list((await adminJson('/polls', LOAD_ERROR)).polls),
  create: async (body) => (await adminJson('/polls', SAVE_ERROR, { method: 'POST', body })).poll,
  update: async (id, body) => (await adminJson(`/polls/${id}`, SAVE_ERROR, { method: 'PUT', body })).poll,
  remove: (id) => adminJson(`/polls/${id}`, DELETE_ERROR, { method: 'DELETE' }),
}
