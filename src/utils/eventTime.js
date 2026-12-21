export const AR_TZ = 'America/Argentina/Buenos_Aires'

function partsOf(date, options) {
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return null
  const map = {}
  for (const p of new Intl.DateTimeFormat('en-CA', { timeZone: AR_TZ, ...options }).formatToParts(d)) {
    if (p.type !== 'literal') map[p.type] = p.value
  }
  return map
}

export function dayKeyAr(date = new Date()) {
  const p = partsOf(date, { year: 'numeric', month: '2-digit', day: '2-digit' })
  if (!p) return ''
  return `${p.year}-${p.month}-${p.day}`
}

export function weekdayIndexAr(date = new Date()) {
  const p = partsOf(date, { weekday: 'short' })
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  return map[p?.weekday] ?? new Date(date).getDay()
}

export function addDaysAr(date, amount) {
  const p = partsOf(date, { year: 'numeric', month: '2-digit', day: '2-digit' })
  if (!p) return new Date(date)
  const next = new Date(`${p.year}-${p.month}-${p.day}T12:00:00-03:00`)
  next.setUTCDate(next.getUTCDate() + amount)
  return next
}

export function eventHasDisplayTime(event) {
  if (!event?.eventDate) return false
  if (event.hasTime === false) return false
  if (event.hasTime === true) return true
  const hm = formatEventTime(event.eventDate)
  return Boolean(hm && hm !== '00:00')
}

export function formatEventTime(iso) {
  const p = partsOf(iso, { hour: '2-digit', minute: '2-digit', hour12: false })
  if (!p) return ''
  return `${p.hour}:${p.minute}`
}

export function formatEventDayNum(iso) {
  const p = partsOf(iso, { day: '2-digit' })
  return p ? String(Number(p.day)) : ''
}

export function formatWeekdayShort(iso) {
  const labels = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']
  return labels[weekdayIndexAr(iso)] || ''
}

export function formatMonthShort(iso) {
  const p = partsOf(iso, { month: 'short' })
  return (p?.month || '').replace('.', '').toUpperCase()
}

export function toDatetimeLocalAr(iso) {
  if (!iso) return ''
  const p = partsOf(iso, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  if (!p) return ''
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}

export function fromDatetimeLocalAr(value) {
  if (!value) return null
  const [date, time = '00:00'] = String(value).split('T')
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  if (!y || !m || !d) return null
  const pad = (n) => String(n).padStart(2, '0')
  return `${y}-${pad(m)}-${pad(d)}T${pad(hh || 0)}:${pad(mm || 0)}:00-03:00`
}

export function googleDates(event) {
  const start = new Date(event.eventDate)
  const end = event.endsAt ? new Date(event.endsAt) : new Date(start.getTime() + 60 * 60 * 1000)
  const fmt = (d, dateOnly) => {
    const p = partsOf(d, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    if (!p) return ''
    if (dateOnly) return `${p.year}${p.month}${p.day}`
    return `${p.year}${p.month}${p.day}T${p.hour}${p.minute}${p.second}`
  }
  const dateOnly = !eventHasDisplayTime(event)
  return `${fmt(start, dateOnly)}/${fmt(end, dateOnly)}`
}

export function weekDayKeys(from = new Date(), count = 7) {
  const start = dayKeyAr(from)
  const keys = [start]
  let cursor = new Date(`${start}T12:00:00-03:00`)
  for (let i = 1; i < count; i += 1) {
    cursor = addDaysAr(cursor, 1)
    keys.push(dayKeyAr(cursor))
  }
  return keys
}

export function groupEventsByDayAr(events) {
  const map = new Map()
  for (const event of events || []) {
    const key = dayKeyAr(event.eventDate)
    if (!key) continue
    const list = map.get(key) || []
    list.push(event)
    map.set(key, list)
  }
  for (const list of map.values()) {
    list.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1
      if (!a.isFeatured && b.isFeatured) return 1
      return new Date(a.eventDate) - new Date(b.eventDate)
    })
  }
  return map
}

export function nextDaysWithEvents(events, limit = 4, from = new Date()) {
  const grouped = groupEventsByDayAr(events)
  const out = []
  for (let i = 0; i < 21 && out.length < limit; i += 1) {
    const key = dayKeyAr(addDaysAr(from, i))
    const list = grouped.get(key)
    if (list?.length) out.push({ key, events: list, date: new Date(`${key}T12:00:00-03:00`) })
  }
  return out
}

export function isoDateTime(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString()
}
