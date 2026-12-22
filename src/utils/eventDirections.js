import { directionsUrl } from '../data/mapCatalog.js'
import { ROUTES } from './constants.js'

export function eventDirectionsUrl(event) {
  if (event?.lat != null && event?.lng != null) return directionsUrl(event.lat, event.lng)
  if (!event?.place) return ''
  const place = `${event.place}, Trancas, Tucumán, Argentina`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
}

export const eventDetailPath = (event) => ROUTES.eventDetail(event.slug || event.id)

export const eventAbsoluteUrl = (event) => `${window.location.origin}${eventDetailPath(event)}`
