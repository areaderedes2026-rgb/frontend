import { addDays, dayKeyAr, formatEventTime, weekdayName, whenLabel } from '../utils/eventTime.js'

/**
 * Barrios y localidades de Trancas para «Mi Trancas».
 *
 * TODO: completar el resto del ejido / departamento (San Pedro de Colalao,
 * Choromoro, Tala Pozo, Vipos, Gonzalo, Río China, etc.) con nombre, slug,
 * coordenadas reales, días/horario de recolección y avisos. Hasta que no
 * estén cargados en admin, NO se muestran en el portal.
 *
 * Las coordenadas de los cuatro semilla son aproximadas al centro urbano
 * conocido; reemplazarlas con GIS municipal cuando esté disponible.
 * Recolección y avisos van vacíos a propósito: no hay fuente pública
 * consolidada y no se inventan horarios en producción.
 */
export const WEEKDAYS = [
  { value: 1, short: 'lun', label: 'lunes' },
  { value: 2, short: 'mar', label: 'martes' },
  { value: 3, short: 'mié', label: 'miércoles' },
  { value: 4, short: 'jue', label: 'jueves' },
  { value: 5, short: 'vie', label: 'viernes' },
  { value: 6, short: 'sáb', label: 'sábado' },
  { value: 0, short: 'dom', label: 'domingo' },
]

export const DEFAULT_NEIGHBORHOODS_CONTENT = {
  neighborhoods: [
    {
      id: 'centro',
      slug: 'centro',
      name: 'Centro',
      lat: -26.2308,
      lng: -65.2805,
      featured: true,
      sortOrder: 10,
      waste: { days: [], time: '', note: '' },
      alerts: [],
    },
    {
      id: 'alto-el-milagro',
      slug: 'alto-el-milagro',
      name: 'Alto El Milagro',
      lat: -26.2218,
      lng: -65.2742,
      featured: true,
      sortOrder: 20,
      waste: { days: [], time: '', note: '' },
      alerts: [],
    },
    {
      id: 'villa-vieja',
      slug: 'villa-vieja',
      name: 'Villa Vieja',
      lat: -26.2374,
      lng: -65.2891,
      featured: true,
      sortOrder: 30,
      waste: { days: [], time: '', note: '' },
      alerts: [],
    },
    {
      id: 'benjamin-paz',
      slug: 'benjamin-paz',
      name: 'Benjamín Paz',
      lat: -26.3706,
      lng: -65.3212,
      featured: true,
      sortOrder: 40,
      waste: { days: [], time: '', note: '' },
      alerts: [],
    },
  ],
  works: [],
  healthHours: [],
}

const STORAGE_KEY = 'trancas.mi-barrio'

function cleanText(value, maxLen = 0) {
  const out = String(value || '').trim()
  if (!maxLen) return out
  return out.slice(0, maxLen)
}

function cleanNumber(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function slugify(value) {
  return cleanText(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
}

export function foldText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function mapDays(raw) {
  if (!Array.isArray(raw)) return []
  return [...new Set(raw.filter((d) => /^[0-6]$/.test(String(d))).map(Number))]
}

function mapAlert(raw, index) {
  const title = cleanText(raw?.title, 140)
  if (!title) return null
  return {
    id: cleanText(raw?.id, 60) || `aviso-${index + 1}`,
    title,
    detail: cleanText(raw?.detail, 220),
    startAt: cleanText(raw?.startAt, 40),
    endAt: cleanText(raw?.endAt, 40),
  }
}

function mapInfo(raw, index) {
  const title = cleanText(raw?.title, 100)
  if (!title) return null
  return {
    id: cleanText(raw?.id, 60) || `info-${index + 1}`,
    icon: cleanText(raw?.icon, 30) || 'info',
    title,
    detail: cleanText(raw?.detail, 300),
    link: cleanText(raw?.link, 300),
  }
}

/** Un teléfono pasa a `tel:`, una dirección web queda completa; cualquier otra cosa, ''. */
export function infoHref(link) {
  const value = String(link || '').trim()
  if (/^\+?[\d\s().-]{3,30}$/.test(value) && /\d{3}/.test(value.replace(/\D/g, ''))) {
    return `tel:${value.replace(/[^\d+]/g, '')}`
  }
  if (/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(value)) return value
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(value) ? `https://${value}` : ''
}

function mapWaste(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    days: mapDays(src.days),
    time: cleanText(src.time, 40),
    note: cleanText(src.note, 160),
  }
}

function mapNeighborhood(raw, index) {
  const name = cleanText(raw?.name, 80)
  const lat = Number(raw?.lat)
  const lng = Number(raw?.lng)
  if (!name || !lat || !lng) return null
  const slug = slugify(raw.slug || name) || `barrio-${index + 1}`
  return {
    id: cleanText(raw.id, 60) || slug,
    slug,
    name,
    lat,
    lng,
    featured: raw.featured === true,
    sortOrder: Math.max(0, Math.round(cleanNumber(raw.sortOrder, index * 10))),
    waste: mapWaste(raw.waste),
    alerts: (Array.isArray(raw.alerts) ? raw.alerts : [])
      .map((item, idx) => mapAlert(item, idx))
      .filter(Boolean)
      .slice(0, 20),
    info: (Array.isArray(raw.info) ? raw.info : [])
      .map(mapInfo)
      .filter(Boolean)
      .slice(0, 12),
  }
}

function mapWork(raw, index) {
  const title = cleanText(raw?.title, 140)
  if (!title) return null
  const status = cleanText(raw?.status, 30) || 'en_obra'
  return {
    id: cleanText(raw?.id, 60) || `obra-${index + 1}`,
    title,
    summary: cleanText(raw?.summary, 220),
    neighborhoodIds: Array.isArray(raw?.neighborhoodIds)
      ? raw.neighborhoodIds.map((id) => cleanText(id, 60)).filter(Boolean)
      : [],
    progress: Math.min(100, Math.max(0, Math.round(cleanNumber(raw?.progress, 0)))),
    status: ['en_obra', 'planificada', 'finalizada'].includes(status) ? status : 'en_obra',
    startDate: cleanText(raw?.startDate, 40),
    endDate: cleanText(raw?.endDate, 40),
    imageUrl: cleanText(raw?.imageUrl, 2048),
  }
}

function mapHealthHour(raw) {
  const pointId = cleanText(raw?.pointId, 60)
  if (!pointId) return null
  return {
    pointId,
    open: cleanText(raw?.open, 8),
    close: cleanText(raw?.close, 8),
    days: mapDays(raw?.days),
  }
}

/** Lo cargado en el panel, tal cual. Los barrios de fábrica solo cuentan si nunca se guardó nada. */
export function readNeighborhoodsContent(incoming) {
  const source = Array.isArray(incoming?.neighborhoods) ? incoming : DEFAULT_NEIGHBORHOODS_CONTENT
  return {
    neighborhoods: source.neighborhoods
      .map(mapNeighborhood)
      .filter(Boolean)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    works: (source.works || []).map(mapWork).filter(Boolean),
    healthHours: (source.healthHours || []).map(mapHealthHour).filter(Boolean),
    updatedAt: source.updatedAt || null,
  }
}

export function readStoredNeighborhoodSlug() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return cleanText(value, 80)
  } catch {
    return ''
  }
}

export function writeStoredNeighborhoodSlug(slug) {
  try {
    const value = cleanText(slug, 80)
    if (!value) window.localStorage.removeItem(STORAGE_KEY)
    else window.localStorage.setItem(STORAGE_KEY, value)
  } catch {
    /* ignore quota / private mode */
  }
}

export function hasWasteSchedule(waste) {
  return Boolean(waste?.days?.length)
}

/** «lunes, miércoles y viernes». */
export function formatWasteDays(days) {
  const names = WEEKDAYS.filter((d) => days?.includes(d.value)).map((d) => d.label)
  if (names.length === 7) return 'todos los días'
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`
}

const weekdayOf = (key) => new Date(`${key}T00:00:00Z`).getUTCDay()
const isHour = (value) => /^\d{2}:\d{2}$/.test(value)
const withHours = (time) => (isHour(time) ? `${time}\u00a0h` : time)

/** Próxima recolección: «Hoy · 21:00 h», «Mañana», «Jueves». La de hoy cuenta hasta su hora. */
export function nextPickup(waste, now = new Date()) {
  if (!hasWasteSchedule(waste)) return null
  const today = dayKeyAr(now)
  const passed = isHour(waste.time) && formatEventTime(now) > waste.time
  for (let i = passed ? 1 : 0; i < 8; i += 1) {
    const key = addDays(today, i)
    const day = weekdayOf(key)
    if (!waste.days.includes(day)) continue
    const name = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : weekdayName(key)
    return {
      day,
      today: i === 0,
      label: [name.charAt(0).toUpperCase() + name.slice(1), withHours(waste.time)].filter(Boolean).join(' · '),
    }
  }
  return null
}

/** Los avisos se cargan en hora de Trancas, sin zona horaria. */
export function alertDate(value) {
  if (!value) return null
  const d = new Date(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00-03:00` : value)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Sin fechas vale hasta que se quita; sin fin, hasta que termina el día en que empieza. */
export function alertState(alert, now = new Date()) {
  const start = alertDate(alert?.startAt)
  const end = alertDate(alert?.endAt)
  if (end ? end < now : start && dayKeyAr(start) < dayKeyAr(now)) return 'ended'
  return start && start > now ? 'scheduled' : 'active'
}

export function alertWhen(alert, now = new Date()) {
  const start = alertDate(alert?.startAt)
  const end = alertDate(alert?.endAt)
  const label = (date) => whenLabel({ eventDate: date, hasTime: true }, now)
  if (start && start > now) return whenLabel({ eventDate: start, endsAt: end, hasTime: true }, now)
  // Ya empezó: lo que importa es hasta cuándo.
  if (end) return `Hasta ${/^(hoy|mañana)/i.test(label(end)) ? '' : 'el '}${label(end).toLowerCase()}`
  return start ? `Desde ${label(start).toLowerCase()}` : ''
}

/** Vigentes primero y después los programados, sin los vencidos. */
export function currentAlerts(alerts, now = new Date()) {
  return (alerts || [])
    .map((alert) => ({ ...alert, state: alertState(alert, now), when: alertWhen(alert, now) }))
    .filter((alert) => alert.state !== 'ended')
    .sort((a, b) => a.state.localeCompare(b.state) || String(a.startAt).localeCompare(String(b.startAt)))
}

export function haversineKm(aLat, aLng, bLat, bLng) {
  const toRad = (n) => (Number(n) * Math.PI) / 180
  const lat1 = Number(aLat)
  const lon1 = Number(aLng)
  const lat2 = Number(bLat)
  const lon2 = Number(bLng)
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Infinity
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** «Muy cerca», «540 m», «1,2 km». */
export function formatNear(km) {
  if (km < 0.05) return 'Muy cerca'
  return km < 0.95 ? `${Math.round(km * 100) * 10}\u00a0m` : formatKm(km)
}

export function formatKm(km) {
  if (!Number.isFinite(km)) return ''
  const rounded = km < 10 ? Math.round(km * 10) / 10 : Math.round(km)
  return `${String(rounded).replace('.', ',')} km`
}

export function nearestNeighborhood(neighborhoods, lat, lng) {
  return (neighborhoods || []).reduce((best, hood) => {
    const km = haversineKm(lat, lng, hood.lat, hood.lng)
    return !best || km < best.km ? { hood, km } : best
  }, null)
}

function parseHour(value) {
  const m = String(value || '').match(/^(\d{1,2}):(\d{2})$/)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  return h * 60 + min
}

export function isPlaceOpen(hours, now = new Date()) {
  if (!hours?.open || !hours?.close) return null
  // Siempre en hora de Trancas, sin importar la del dispositivo.
  if (hours.days?.length && !hours.days.includes(weekdayOf(dayKeyAr(now)))) return false
  const open = parseHour(hours.open)
  const close = parseHour(hours.close)
  if (open == null || close == null) return null
  const current = parseHour(formatEventTime(now))
  if (close > open) return current >= open && current < close
  return current >= open || current < close
}
