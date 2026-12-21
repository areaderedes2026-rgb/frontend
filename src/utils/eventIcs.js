import { eventHasDisplayTime } from './eventTime.js'

function fold(line) {
  const s = String(line)
  if (s.length <= 74) return s
  let out = s.slice(0, 74)
  let rest = s.slice(74)
  while (rest.length) {
    out += `\r\n ${rest.slice(0, 73)}`
    rest = rest.slice(73)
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
    hour12: false,
  }).formatToParts(d)) {
    if (part.type !== 'literal') p[part.type] = part.value
  }
  if (dateOnly) return `${p.year}${p.month}${p.day}`
  return `${p.year}${p.month}${p.day}T${p.hour}${p.minute}${p.second}`
}

export function buildEventIcs(event, url = '') {
  const hasTime = eventHasDisplayTime(event)
  const start = localStamp(event.eventDate, !hasTime)
  const endSrc = event.endsAt || new Date(new Date(event.eventDate).getTime() + 60 * 60 * 1000).toISOString()
  const end = localStamp(endSrc, !hasTime)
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
  if (event.summary) lines.push(`DESCRIPTION:${esc(event.summary)}`)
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

export function googleCalendarUrl(event, { dates, url }) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title || '',
    dates,
    details: [event.summary, url].filter(Boolean).join('\n'),
    location: event.place || '',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function calendarFeedUrl(apiBase) {
  if (!apiBase) return ''
  const abs = `${apiBase.replace(/\/$/, '')}/api/events/calendar.ics`
  return abs.replace(/^https:/, 'webcal:').replace(/^http:/, 'webcal:')
}
