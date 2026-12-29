import { ROUTES } from '../utils/constants.js'

/** Los dos catálogos de locales. Comparten datos, páginas y editor. */
export const VENUE_KINDS = {
  gastronomia: {
    id: 'gastronomia',
    title: 'Gastronomía',
    lead: 'Dónde comer, tomar algo o pedir a domicilio en Trancas.',
    short: 'Dónde comer, tomar algo o pedir a domicilio.',
    one: 'lugar para comer',
    many: 'lugares para comer',
    path: ROUTES.catalogoGastronomico,
    icon: 'fork',
    mapIcon: 'food',
    color: '#E07A2F',
    slugPrefix: 'gastro',
    schema: 'FoodEstablishment',
    preload: 'gastronomy',
    types: ['Bares', 'Cafeterías', 'Restaurantes', 'Rotiserías', 'Heladerías', 'Panaderías', 'Pizzerías', 'Delivery', 'Otros'],
    services: ['Delivery', 'Para llevar', 'Mesas afuera', 'Menú del día', 'Accesible'],
  },
  hospedajes: {
    id: 'hospedajes',
    title: 'Hospedajes',
    lead: 'Dónde quedarte a dormir o pasar el día en Trancas.',
    short: 'Dónde quedarte a dormir o pasar el día.',
    one: 'hospedaje',
    many: 'hospedajes',
    path: ROUTES.catalogoHospedajes,
    icon: 'bed',
    mapIcon: 'bed',
    color: '#0E8A8A',
    slugPrefix: 'stay',
    schema: 'LodgingBusiness',
    preload: 'lodging',
    types: ['Hoteles', 'Hosterías', 'Cabañas', 'Hostels', 'Departamentos', 'Campings', 'Estancias', 'Otros'],
    services: ['WiFi', 'Pileta', 'Cochera', 'Desayuno', 'Mascotas', 'Accesible'],
  },
}

export const PLACE_TYPES = ['Naturaleza', 'Historia y patrimonio', 'Religioso', 'Cultura', 'Recreación']

/** Sin ubicación cargada llega vacío, que como número es 0: caería en el océano. */
export const hasSpot = (item) => Boolean(item && Number(item.lat) && Number(item.lng))

export const countOf = (kind, n) => `${n} ${n === 1 ? VENUE_KINDS[kind].one : VENUE_KINDS[kind].many}`

/** Tipos usados en una lista, en el orden en que aparecen. */
export const typesOf = (items) => [...new Set(items.map((item) => item.category).filter(Boolean))]

export const venueMapPath = (kind, venue) =>
  `${ROUTES.map}?lugar=${encodeURIComponent(`${VENUE_KINDS[kind].slugPrefix}-${venue.id}`)}&capa=${kind}`

export function instagramUrl(value) {
  const raw = String(value || '').trim()
  if (!raw || /^https?:\/\//i.test(raw)) return raw
  return `https://www.instagram.com/${raw.replace(/^(www\.)?instagram\.com\//i, '').replace(/^@/, '')}`
}

/** Al punto marcado o, si no hay, al enlace de Google Maps que se cargó. */
export function directionsTo(item) {
  if (hasSpot(item)) return `https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`
  return item.mapExternalUrl || item.mapsUrl || ''
}
