import { foldText, readNeighborhoodsContent } from '../data/neighborhoodsContent.js'
import { getApiBase } from '../utils/apiConfig.js'
import { jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse, isConcurrencyConflictError } from '../utils/concurrencyConflict.js'

function base() {
  return getApiBase().trim()
}

async function apiErrorMessage(res) {
  const data = await res.json().catch(() => ({}))
  return typeof data.error === 'string' ? data.error : null
}

export async function fetchNeighborhoodsContent() {
  const b = base()
  if (!b) return readNeighborhoodsContent(null)
  const res = await fetch(`${b}/api/home-neighborhoods`)
  if (!res.ok) {
    throw new Error((await apiErrorMessage(res)) || 'No se pudieron cargar los barrios.')
  }
  return readNeighborhoodsContent((await res.json()).content)
}

async function putContent(payload) {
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
  return readNeighborhoodsContent((await res.json()).content)
}

/**
 * El servidor guarda la lista completa. Se parte siempre de la última versión para no pisar
 * lo que otra persona haya cambiado en los demás barrios.
 */
async function changeList(change) {
  for (let attempt = 0; ; attempt += 1) {
    const { updatedAt, ...latest } = await fetchNeighborhoodsContent()
    try {
      return await putContent({ ...latest, neighborhoods: change(latest.neighborhoods), expectedUpdatedAt: updatedAt })
    } catch (error) {
      if (attempt || !isConcurrencyConflictError(error)) throw error
    }
  }
}

function conflict() {
  const error = new Error('Otra persona modificó este barrio antes de que guardaras.')
  error.code = 'CONFLICT_STALE_WRITE'
  return error
}

/** `base` es el barrio tal como se abrió (null si es nuevo): si cambió mientras tanto, avisa. */
export async function saveNeighborhood(item, base, { forceOverwrite = false } = {}) {
  let id = base?.id
  const content = await changeList((list) => {
    if (list.some((hood) => hood.id !== id && foldText(hood.name).trim() === foldText(item.name).trim())) {
      throw new Error(`Ya hay un barrio llamado «${item.name}».`)
    }
    const current = list.find((hood) => hood.id === base?.id)
    if (base && !forceOverwrite && JSON.stringify(current) !== JSON.stringify(base)) throw conflict()
    if (current) return list.map((hood) => (hood === current ? { ...hood, ...item } : hood))
    if (base) return [...list, { ...base, ...item }]
    const slug = foldText(item.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'barrio'
    id = slug
    for (let n = 2; list.some((hood) => hood.id === id || hood.slug === id); n += 1) id = `${slug}-${n}`
    const last = Math.max(0, ...list.map((hood) => hood.sortOrder))
    return [...list, { ...item, id, slug: id, sortOrder: last + 10 }]
  })
  return content.neighborhoods.find((hood) => hood.id === id)
}

export function deleteNeighborhood(id) {
  return changeList((list) => list.filter((hood) => hood.id !== id))
}

export function reorderNeighborhoods(ids) {
  const place = (hood) => (ids.includes(hood.id) ? ids.indexOf(hood.id) : ids.length)
  return changeList((list) =>
    [...list].sort((a, b) => place(a) - place(b)).map((hood, i) => ({ ...hood, sortOrder: (i + 1) * 10 })),
  )
}
