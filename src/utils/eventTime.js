export const AR_TZ = 'America/Argentina/Buenos_Aires'

const DAY_MS = 24 * 60 * 60 * 1000
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

const FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: AR_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** Fecha y hora de Trancas, sin importar la zona horaria del dispositivo. */
function partsOf(value) {
  const d = new Date(value)
  if (value == null || Number.isNaN(d.getTime())) return null
  return Object.fromEntries(FORMAT.formatToParts(d).map((p) => [p.type, p.value]))
}

/** Día como AAAA-MM-DD. */
export function dayKeyAr(value = new Date()) {
  const p = partsOf(value)
  return p ? `${p.year}-${p.month}-${p.day}` : ''
}

export function formatEventTime(iso) {
  const p = partsOf(iso)
  return p ? `${p.hour}:${p.minute}` : ''
}

export function isoDateTime(iso) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString()
}

const utcOf = (key) => new Date(`${key}T00:00:00Z`)

export function addDays(key, amount) {
  return new Date(utcOf(key).getTime() + amount * DAY_MS).toISOString().slice(0, 10)
}

export const monthName = (key) => MONTHS[Number(key.slice(5, 7)) - 1]
export const monthShort = (key) => monthName(key).slice(0, 3)
export const weekdayName = (key) => WEEKDAYS[utcOf(key).getUTCDay()]
const dayNumber = (key) => Number(key.slice(8))
export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1)

/** Lo que termina a la madrugada pertenece a la noche anterior. */
const NIGHT_MS = 6 * 60 * 60 * 1000

/** Primer y último día del evento. */
export function eventDays(event) {
  const from = dayKeyAr(event?.eventDate)
  const to = event?.endsAt ? dayKeyAr(new Date(event.endsAt).getTime() - NIGHT_MS) : from
  return { from, to: to > from ? to : from }
}

export function isPastEvent(event, now = new Date()) {
  return eventDays(event).to < dayKeyAr(now) && !(event.endsAt && new Date(event.endsAt) > now)
}

export function occursOn(event, key) {
  const { from, to } = eventDays(event)
  return key >= from && key <= to
}

/** Solo se afirma si se cargó la hora de fin y es de un solo día: en los largos no se sabe si a esta hora hay algo. */
export function isHappeningNow(event, now = Date.now()) {
  if (!event?.endsAt || event.hasTime === false) return false
  const { from, to } = eventDays(event)
  if (from !== to) return false
  return new Date(event.eventDate).getTime() <= now && now <= new Date(event.endsAt).getTime()
}

/** «Es hoy», «En curso»… o vacío si falta. */
export function eventStatus(event, now = new Date()) {
  if (isPastEvent(event, now)) return 'Ya pasó'
  if (isHappeningNow(event, now.getTime())) return 'Está pasando ahora'
  const { from } = eventDays(event)
  const today = dayKeyAr(now)
  if (from === today) return 'Es hoy'
  return from < today ? 'En curso' : ''
}

/** «20:30 h», «18:00 a 21:00 h» o vacío si no tiene horario. */
export function timeLabel(event) {
  if (!event || event.hasTime === false) return ''
  const start = formatEventTime(event.eventDate)
  const { from, to } = eventDays(event)
  const end = event.endsAt && from === to ? formatEventTime(event.endsAt) : ''
  return start ? `${start}${end && end !== start && end !== '23:59' ? ` a ${end}` : ''}\u00a0h` : ''
}

function rangeLabel(from, to) {
  const sameMonth = from.slice(0, 7) === to.slice(0, 7)
  return `Del ${dayNumber(from)}${sameMonth ? '' : ` de ${monthName(from)}`} al ${dayNumber(to)} de ${monthName(to)}`
}

/** Corto, para tarjetas: «Hoy», «Mañana», «Miércoles 23 dic». */
export function dayLabel(event, now = new Date()) {
  const { from, to } = eventDays(event)
  if (!from) return ''
  if (to !== from) return rangeLabel(from, to)
  const today = dayKeyAr(now)
  if (from === today) return 'Hoy'
  if (from === addDays(today, 1)) return 'Mañana'
  const year = from.slice(0, 4) === today.slice(0, 4) || from > today ? '' : ` ${from.slice(0, 4)}`
  return `${capital(weekdayName(from))} ${dayNumber(from)} ${monthShort(from)}${year}`
}

export function whenLabel(event, now = new Date()) {
  return [dayLabel(event, now), timeLabel(event)].filter(Boolean).join(' · ')
}

/** «Miércoles 23 de diciembre de 2026». */
export function longDayLabel(event) {
  const { from, to } = eventDays(event)
  if (!from) return ''
  if (to !== from) return `${rangeLabel(from, to)} de ${to.slice(0, 4)}`
  return longKeyLabel(from)
}

export function longKeyLabel(key) {
  return `${capital(weekdayName(key))} ${dayNumber(key)} de ${monthName(key)} de ${key.slice(0, 4)}`
}

/** Semanas de lunes a domingo que cubren el mes (AAAA-MM). */
export function monthGrid(month) {
  const first = `${month}-01`
  const offset = (utcOf(first).getUTCDay() + 6) % 7
  const [y, m] = month.split('-').map(Number)
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells = Math.ceil((offset + length) / 7) * 7
  return Array.from({ length: cells }, (_, i) => addDays(first, i - offset))
}

export function shiftMonth(month, amount) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + amount, 1)).toISOString().slice(0, 7)
}

/** Fechas para Google Calendar. En los de día completo el fin es el día siguiente al último. */
export function googleDates(event) {
  const compact = (value) => value.replace(/-/g, '')
  if (event.hasTime === false) {
    const { from, to } = eventDays(event)
    return `${compact(from)}/${compact(addDays(to, 1))}`
  }
  const stamp = (value) => {
    const p = partsOf(value)
    return p ? `${p.year}${p.month}${p.day}T${p.hour}${p.minute}${p.second}` : ''
  }
  return `${stamp(event.eventDate)}/${stamp(event.endsAt || new Date(event.eventDate).getTime() + 60 * 60 * 1000)}`
}
