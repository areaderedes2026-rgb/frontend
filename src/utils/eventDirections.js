import { directionsUrl } from '../data/mapCatalog.js'

export function eventDirectionsUrl(event) {
  if (!event) return ''
  const lat = Number(event.lat)
  const lng = Number(event.lng)
  if (Number.isFinite(lat) && Number.isFinite(lng)) return directionsUrl(lat, lng)
  const q = String(event.place || event.mapPlaceName || '').trim()
  if (!q) return ''
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
}

export function eventDetailPath(event) {
  if (!event) return '/agenda'
  if (event.slug) return `/agenda/${encodeURIComponent(event.slug)}`
  return `/agenda?eventId=${encodeURIComponent(event.id)}`
}

export function eventAbsoluteUrl(event) {
  if (typeof window === 'undefined') return eventDetailPath(event)
  return `${window.location.origin}${eventDetailPath(event)}`
}
