import { googleDates } from './eventTime.js'

/** Corta las líneas largas sin partir tildes ni emojis (el límite es de 75 bytes). */
function fold(line) {
  let out = ''
  let size = 0
  for (const char of String(line)) {
    const bytes = new TextEncoder().encode(char).length
    if (size + bytes > 74) {
      out += '\r\n '
      size = 1
    }
    out += char
    size += bytes
  }
  return out
}

function esc(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

function stampUtc(date = new Date()) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

function localStamp(iso, dateOnly) {
  const d = new Date(iso)
  const p = {}
  for (const part of new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d)) {
    if (part.type !== 'literal') p[part.type] = part.value
  }
  if (dateOnly) return `${p.year}${p.month}${p.day}`
  return `${p.year}${p.month}${p.day}T${p.hour}${p.minute}${p.second}`
}

export function buildEventIcs(event, url = '') {
  const hasTime = event.hasTime !== false
  const start = localStamp(event.eventDate, !hasTime)
  const endSrc = event.endsAt || new Date(new Date(event.eventDate).getTime() + 60 * 60 * 1000).toISOString()
  // En los eventos de día completo el fin no se incluye: va el día siguiente.
  const end = hasTime
    ? localStamp(endSrc, false)
    : localStamp(new Date(event.endsAt || event.eventDate).getTime() + 24 * 60 * 60 * 1000, true)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Municipalidad de Trancas//Agenda//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.slug || event.id}@trancasciudad.com`,
    `DTSTAMP:${stampUtc()}`,
    hasTime
      ? `DTSTART;TZID=America/Argentina/Buenos_Aires:${start}`
      : `DTSTART;VALUE=DATE:${start}`,
    hasTime ? `DTEND;TZID=America/Argentina/Buenos_Aires:${end}` : `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(event.title)}`,
  ]
  if (event.place) lines.push(`LOCATION:${esc(event.place)}`)
  const description = [event.summary, url].filter(Boolean).join('\n\n')
  if (description) lines.push(`DESCRIPTION:${esc(description)}`)
  if (url) lines.push(`URL:${esc(url)}`)
  lines.push('END:VEVENT', 'END:VCALENDAR')
  return `${lines.map(fold).join('\r\n')}\r\n`
}

export function downloadEventIcs(event, url) {
  const blob = new Blob([buildEventIcs(event, url)], { type: 'text/calendar;charset=utf-8' })
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = `${event.slug || 'evento'}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(href)
}

export function googleCalendarUrl(event, url) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title || '',
    dates: googleDates(event),
    details: [event.summary, url].filter(Boolean).join('\n\n'),
    location: event.place || '',
    ctz: 'America/Argentina/Buenos_Aires',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function calendarFeedUrl(apiBase) {
  if (!apiBase) return ''
  const abs = `${apiBase.replace(/\/$/, '')}/api/events/calendar.ics`
  return abs.replace(/^https:/, 'webcal:').replace(/^http:/, 'webcal:')
}
