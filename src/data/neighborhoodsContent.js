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

function cleanBool(value, fallback = false) {
  if (typeof value === 'boolean') return value
  if (value === 0 || value === '0' || value === 'false') return false
  if (value === 1 || value === '1' || value === 'true') return true
  return fallback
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
  return [...new Set(raw.map((d) => Number(d)).filter((d) => d >= 0 && d <= 6))]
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

function mapWaste(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    days: mapDays(src.days),
    time: cleanText(src.time, 40),
    note: cleanText(src.note, 160),
  }
}

function mapNeighborhood(raw, fallback, index) {
  const base = fallback || {}
  const name = cleanText(raw?.name ?? base.name, 80)
  if (!name) return null
  const slug = slugify(raw?.slug || base.slug || name) || `barrio-${index + 1}`
  return {
    id: cleanText(raw?.id || base.id || slug, 60) || slug,
    slug,
    name,
    lat: cleanNumber(raw?.lat, cleanNumber(base.lat, 0)),
    lng: cleanNumber(raw?.lng, cleanNumber(base.lng, 0)),
    featured: cleanBool(raw?.featured, base.featured === true),
    sortOrder: Math.max(0, Math.round(cleanNumber(raw?.sortOrder, cleanNumber(base.sortOrder, index * 10)))),
    waste: mapWaste(raw?.waste ?? base.waste),
    alerts: (Array.isArray(raw?.alerts) ? raw.alerts : base.alerts || [])
      .map((item, idx) => mapAlert(item, idx))
      .filter(Boolean)
      .slice(0, 20),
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

export function mergeNeighborhoodsContent(base, incoming) {
  const defaults = base || DEFAULT_NEIGHBORHOODS_CONTENT
  if (!incoming || typeof incoming !== 'object') {
    return {
      neighborhoods: defaults.neighborhoods.map((n) => mapNeighborhood(n, n, 0)).filter(Boolean),
      works: (defaults.works || []).map((w, i) => mapWork(w, i)).filter(Boolean),
      healthHours: (defaults.healthHours || []).map(mapHealthHour).filter(Boolean),
    }
  }
  const listIn = Array.isArray(incoming.neighborhoods) ? incoming.neighborhoods : null
  const neighborhoods = (listIn && listIn.length ? listIn : defaults.neighborhoods)
    .map((item, idx) => mapNeighborhood(item, defaults.neighborhoods[idx], idx))
    .filter(Boolean)
    .sort((a, b) => a.sortOrder - b.sortOrder)

  const worksIn = Array.isArray(incoming.works) ? incoming.works : defaults.works
  const hoursIn = Array.isArray(incoming.healthHours) ? incoming.healthHours : defaults.healthHours

  return {
    neighborhoods,
    works: (worksIn || []).map((w, i) => mapWork(w, i)).filter(Boolean).slice(0, 80),
    healthHours: (hoursIn || []).map(mapHealthHour).filter(Boolean).slice(0, 40),
    updatedAt: incoming.updatedAt || null,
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
  return Boolean(waste && (waste.days?.length || String(waste.time || '').trim()))
}

export function formatWasteDays(days) {
  const items = (days || [])
    .map((d) => WEEKDAYS.find((w) => w.value === d))
    .filter(Boolean)
  if (!items.length) return ''
  if (items.length === 1) return items[0].short
  const last = items[items.length - 1]
  return `${items.slice(0, -1).map((w) => w.short).join(', ')} y ${last.short}`
}

export function isWasteToday(days, now = new Date()) {
  return (days || []).includes(now.getDay())
}

export function nextWasteWeekday(days, now = new Date()) {
  const set = new Set(days || [])
  if (!set.size) return null
  for (let i = 0; i < 7; i += 1) {
    const day = (now.getDay() + i) % 7
    if (set.has(day)) return WEEKDAYS.find((w) => w.value === day) || null
  }
  return null
}

export function activeAlerts(alerts, nowMs = Date.now()) {
  return (alerts || []).filter((alert) => {
    const end = alert.endAt ? new Date(alert.endAt).getTime() : NaN
    if (Number.isFinite(end) && end < nowMs) return false
    const start = alert.startAt ? new Date(alert.startAt).getTime() : NaN
    if (Number.isFinite(start) && !Number.isFinite(end)) {
      const endOfStart = new Date(start)
      endOfStart.setHours(23, 59, 59, 999)
      return endOfStart.getTime() >= nowMs
    }
    return true
  })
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

export function formatKm(km) {
  if (!Number.isFinite(km)) return ''
  const rounded = km < 10 ? Math.round(km * 10) / 10 : Math.round(km)
  return `${String(rounded).replace('.', ',')} km`
}

export function isHealthMapPoint(point) {
  const blob = foldText([point?.title, point?.subtitle, point?.id].join(' '))
  return /salud|hospital|misma|clinica|clínica|sanatorio|caps|cesac|samco/.test(blob)
}

export function nearestPoint(points, lat, lng, predicate = () => true) {
  let best = null
  let bestKm = Infinity
  for (const point of points || []) {
    if (!point || point.isActive === false || !predicate(point)) continue
    const km = haversineKm(lat, lng, point.lat, point.lng)
    if (km < bestKm) {
      bestKm = km
      best = point
    }
  }
  return best ? { point: best, km: bestKm } : null
}

export function nearestNeighborhood(neighborhoods, lat, lng) {
  const hit = nearestPoint(neighborhoods, lat, lng)
  return hit?.point || null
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
  if (hours.days?.length && !hours.days.includes(now.getDay())) return false
  const open = parseHour(hours.open)
  const close = parseHour(hours.close)
  if (open == null || close == null) return null
  const current = now.getHours() * 60 + now.getMinutes()
  if (close > open) return current >= open && current < close
  return current >= open || current < close
}

export function pickWorkForNeighborhood(works, neighborhoodId) {
  const list = (works || []).filter((w) => w.status !== 'finalizada')
  if (!list.length) return null
  if (!neighborhoodId) {
    return list.find((w) => !w.neighborhoodIds.length) || list[0] || null
  }
  return (
    list.find((w) => w.neighborhoodIds.includes(neighborhoodId)) ||
    list.find((w) => !w.neighborhoodIds.length) ||
    null
  )
}

function eventPoint(event, mapPoints) {
  const place = foldText(event?.place || event?.title)
  if (!place) return null
  let best = null
  let score = 0
  for (const point of mapPoints || []) {
    const label = foldText([point.title, point.address, point.subtitle].join(' '))
    if (!label) continue
    if (label.includes(place) || place.includes(foldText(point.title))) {
      const s = Math.min(place.length, label.length)
      if (s > score) {
        score = s
        best = point
      }
    }
  }
  return best
}

export function pickNearbyEvent(events, neighborhood, mapPoints) {
  const list = Array.isArray(events) ? events : []
  if (!list.length) return null
  if (neighborhood?.name) {
    const name = foldText(neighborhood.name)
    const named = list.find((e) => foldText(e.place).includes(name) || name.includes(foldText(e.place)))
    if (named) return named
    if (Number.isFinite(neighborhood.lat) && mapPoints?.length) {
      let best = null
      let bestKm = Infinity
      for (const event of list) {
        const point = eventPoint(event, mapPoints)
        if (!point) continue
        const km = haversineKm(neighborhood.lat, neighborhood.lng, point.lat, point.lng)
        if (km < bestKm) {
          bestKm = km
          best = event
        }
      }
      if (best) return best
    }
    return null
  }
  return list[0] || null
}
