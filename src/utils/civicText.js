import { addDays, dayKeyAr, formatEventTime, monthName } from './eventTime.js'

/** «hoy», «ayer», «23 de diciembre», «3 de marzo de 2025». */
export function shortDay(value, now = new Date()) {
  const key = dayKeyAr(value)
  if (!key) return ''
  const today = dayKeyAr(now)
  if (key === today) return 'hoy'
  if (key === addDays(today, -1)) return 'ayer'
  if (key === addDays(today, 1)) return 'mañana'
  const year = key.slice(0, 4) === today.slice(0, 4) ? '' : ` de ${key.slice(0, 4)}`
  return `${Number(key.slice(8))} de ${monthName(key)}${year}`
}

export const withArticle = (day) => (/^\d/.test(day) ? `el ${day}` : day)

/** «Cierra hoy a las 20:00», «Cierra el 30 de diciembre», «Cerró el 3 de marzo». */
export function pollCloses(poll, now = new Date()) {
  const day = shortDay(poll.closesAt, now)
  if (!day) return ''
  if (poll.closed) return `Cerró ${withArticle(day)}`
  return `Cierra ${withArticle(day)}${/^\d/.test(day) ? '' : ` a las ${formatEventTime(poll.closesAt)}`}`
}

/** Lo que se escribe a mano: «r 2026 12345», «R-2026-12345». Vacío si no es un número de reporte. */
export function readReportCode(text) {
  const match = String(text).match(/^\s*r?[\s-]*(\d{4})[\s-]*(\d{5,})\s*$/i)
  return match ? `R-${match[1]}-${match[2]}` : ''
}

export function averageDays(hours) {
  if (hours == null) return ''
  const days = Math.round(hours / 24)
  return days < 1 ? 'Menos de un día' : `${days} ${days === 1 ? 'día' : 'días'}`
}
