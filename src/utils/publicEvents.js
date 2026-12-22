import { dayKeyAr, eventDays, isPastEvent } from './eventTime.js'

/** Vigentes, del más próximo al más lejano. */
export function sortPublicEventsForDisplay(events, now = new Date()) {
  return (Array.isArray(events) ? events : [])
    .filter((event) => dayKeyAr(event?.eventDate) && !isPastEvent(event, now))
    .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate) || a.sortOrder - b.sortOrder)
}

/** Lo que pasa hoy; si no hay nada, lo próximo. */
export function pickTodayOrNextEvent(events, now = new Date()) {
  const sorted = sortPublicEventsForDisplay(events, now)
  const today = dayKeyAr(now)
  return sorted.find((event) => eventDays(event).from === today) || sorted[0] || null
}

/** El que va arriba de todo: el destacado más próximo o, si no hay, el siguiente. */
export function pickMainEvent(events) {
  return events.find((event) => event.isFeatured) || events[0] || null
}

function fold(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function eventMatches(event, query) {
  const text = fold(`${event.title} ${event.place} ${event.summary} ${event.categoryName}`)
  return fold(query)
    .split(/\s+/)
    .every((word) => text.includes(word))
}
