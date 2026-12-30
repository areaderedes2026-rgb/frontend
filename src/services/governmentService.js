import { getApiBase } from '../utils/apiConfig.js'
import { jsonAuthHeaders, notifyUnauthorizedIfNeeded } from '../utils/authStorage.js'
import { errorFromApiResponse } from '../utils/concurrencyConflict.js'

const PATHS = { intendencia: 'intendencia', concejo: 'concejo-deliberante', legislador: 'legislador-este' }

const urlOf = (key) => {
  const base = getApiBase()
  if (!base) throw new Error('Falta configurar la conexión con el servidor.')
  return `${base}/api/${PATHS[key]}`
}

/** `null` si todavía no se cargó nada. */
export async function fetchGovernment(key) {
  const res = await fetch(urlOf(key))
  if (!res.ok) throw await errorFromApiResponse(res, 'No se pudo cargar la información.')
  return (await res.json()).content || null
}

export async function saveGovernment(key, payload) {
  const res = await fetch(urlOf(key), { method: 'PUT', headers: jsonAuthHeaders(), body: JSON.stringify(payload) })
  notifyUnauthorizedIfNeeded(res)
  if (!res.ok) throw await errorFromApiResponse(res, 'No se pudieron guardar los cambios.')
  return (await res.json()).content
}
