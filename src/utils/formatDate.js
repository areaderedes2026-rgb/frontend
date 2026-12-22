const DEFAULT_LOCALE = 'es-AR'

export function formatDate(isoString, options = {}) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(DEFAULT_LOCALE, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  })
}

/** Fecha corta para tarjetas (ej. 8 abr. 2026). */
export function formatShortDate(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(DEFAULT_LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(DEFAULT_LOCALE, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const NEWS_DATE = new Intl.DateTimeFormat(DEFAULT_LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Argentina/Tucuman',
})

/** Fecha de tarjeta del módulo de noticias (ej. 19 dic 2026), en hora argentina. */
export function formatNewsDate(isoString) {
  const d = new Date(isoString)
  if (!isoString || Number.isNaN(d.getTime())) return ''
  const part = Object.fromEntries(NEWS_DATE.formatToParts(d).map((p) => [p.type, p.value]))
  return `${part.day} ${part.month.replace('.', '')} ${part.year}`
}

const NEWS_LONG_DATE = new Intl.DateTimeFormat(DEFAULT_LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Argentina/Tucuman',
})
const NEWS_TIME = new Intl.DateTimeFormat(DEFAULT_LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Argentina/Tucuman',
})

/** Fecha y hora de una nota (ej. 19 de diciembre de 2026 · 13:03), en hora argentina. */
export function formatNewsDateTime(isoString) {
  const d = new Date(isoString)
  if (!isoString || Number.isNaN(d.getTime())) return ''
  return `${NEWS_LONG_DATE.format(d)} · ${NEWS_TIME.format(d)}`
}
