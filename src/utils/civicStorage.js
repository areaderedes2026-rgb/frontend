const REPORTS_KEY = 'trancas-mis-reportes'
const POLL_PREFIX = 'trancas-poll-vote-'
const VOTER_KEY = 'trancas-equipo'
const DRAFT_KEY = 'trancas-reporte-borrador'
/** La versión anterior guardaba acá números inventados cuando fallaba el envío. */
const OLD_KEY = 'trancas-civic-fallback-reports'
const MAX_REPORTS = 40

function read(storage, key) {
  try {
    return JSON.parse(window[storage].getItem(key))
  } catch {
    return null
  }
}

function write(storage, key, value) {
  try {
    if (value == null) window[storage].removeItem(key)
    else window[storage].setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** Código al azar de 32 letras y números. */
export function randomToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function listMyReports() {
  const list = read('localStorage', REPORTS_KEY)
  return Array.isArray(list) ? list.filter((item) => item?.code) : []
}

export function saveMyReport({ code, categoryName }) {
  const rest = listMyReports().filter((item) => item.code !== code)
  write('localStorage', REPORTS_KEY, [{ code, categoryName, savedAt: new Date().toISOString() }, ...rest].slice(0, MAX_REPORTS))
  write('localStorage', OLD_KEY, null)
}

export function forgetMyReport(code) {
  write('localStorage', REPORTS_KEY, listMyReports().filter((item) => item.code !== code))
}

/** Identifica a este dispositivo para que vote una sola vez. No dice nada de la persona. */
export function voterId() {
  const saved = read('localStorage', VOTER_KEY)
  if (typeof saved === 'string' && saved) return saved
  const id = randomToken()
  return write('localStorage', VOTER_KEY, id) ? id : ''
}

export function getPollVote(pollId) {
  try {
    return window.localStorage.getItem(`${POLL_PREFIX}${pollId}`) || ''
  } catch {
    return ''
  }
}

export function setPollVote(pollId, optionId) {
  try {
    window.localStorage.setItem(`${POLL_PREFIX}${pollId}`, String(optionId))
  } catch {
    // Navegación privada: el servidor igual recuerda el voto.
  }
}

/** Lo que se venía cargando: sigue ahí si se cierra la ventana o el celular recarga la página al usar la cámara. */
export const readDraft = () => read('sessionStorage', DRAFT_KEY)
export const writeDraft = (draft) => write('sessionStorage', DRAFT_KEY, draft)
