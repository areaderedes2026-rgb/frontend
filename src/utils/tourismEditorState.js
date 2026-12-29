import { PLACE_TYPES, VENUE_KINDS, hasSpot } from '../data/tourismCatalog.js'
import { isLink, isPhone, readCoordinates } from './placeEditorState.js'

const EMPTY_PLACE = {
  name: '',
  category: '',
  shortDescription: '',
  fullDescription: '',
  imageUrl: '',
  gallery: [],
  address: '',
  howToGet: '',
  mapExternalUrl: '',
  lat: null,
  lng: null,
  visitingHours: '',
  cost: '',
  accessibility: '',
  tips: '',
  contactPhone: '',
  contactWhatsapp: '',
  contactEmail: '',
  isActive: true,
}

const EMPTY_VENUE = {
  name: '',
  category: '',
  description: '',
  imageUrl: '',
  location: '',
  mapsUrl: '',
  lat: null,
  lng: null,
  hours: '',
  phone: '',
  whatsapp: '',
  instagram: '',
  services: [],
  isActive: true,
}

/** Mismo dato, distinto nombre en cada lista. */
const PLACE_KEYS = { text: 'fullDescription', address: 'address', link: 'mapExternalUrl', hours: 'visitingHours', phone: 'contactPhone', whatsapp: 'contactWhatsapp' }
const VENUE_KEYS = { text: 'description', address: 'location', link: 'mapsUrl', hours: 'hours', phone: 'phone', whatsapp: 'whatsapp' }

const venueKind = (kind, words) => ({ ...words, empty: EMPTY_VENUE, keys: VENUE_KEYS, types: VENUE_KINDS[kind].types, services: VENUE_KINDS[kind].services, textMax: 2500 })

export const TOURISM_LISTS = {
  atractivos: {
    tab: 'Atractivos',
    create: 'Nuevo atractivo',
    edit: 'Editar atractivo',
    entity: 'este atractivo',
    removed: 'Atractivo eliminado.',
    namePlaceholder: 'Balneario El Boyero',
    empty: EMPTY_PLACE,
    keys: PLACE_KEYS,
    types: PLACE_TYPES,
    textMax: 10000,
  },
  gastronomia: venueKind('gastronomia', {
    tab: 'Gastronomía',
    create: 'Nuevo local',
    edit: 'Editar local',
    entity: 'este local',
    removed: 'Local eliminado.',
    namePlaceholder: 'Nombre del bar, comedor o panadería',
  }),
  hospedajes: venueKind('hospedajes', {
    tab: 'Hospedajes',
    create: 'Nuevo hospedaje',
    edit: 'Editar hospedaje',
    entity: 'este hospedaje',
    removed: 'Hospedaje eliminado.',
    namePlaceholder: 'Nombre del hotel, cabaña o camping',
  }),
}

export function recordToForm(kind, record) {
  const form = Object.fromEntries(Object.entries(TOURISM_LISTS[kind].empty).map(([key, empty]) => [key, record[key] ?? empty]))
  return hasSpot(form) ? form : { ...form, lat: null, lng: null }
}

export function recordToPayload(form) {
  return Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
}

export function recordChecklist(kind, form) {
  const { keys } = TOURISM_LISTS[kind]
  const place = kind === 'atractivos'
  return [
    { id: 'tu-name', label: 'Nombre', done: Boolean(form.name.trim()), required: true },
    { id: 'tu-type', label: 'Tipo', done: Boolean(form.category.trim()), required: true },
    { id: 'tu-text', label: 'Descripción', done: Boolean(form[keys.text].trim()), required: place },
    { id: 'tu-photo', label: 'Foto', done: Boolean(form.imageUrl), required: false },
    { id: 'tu-map', label: 'Ubicación', done: hasSpot(form), required: false },
    { id: 'tu-hours', label: 'Horario', done: Boolean(form[keys.hours].trim()), required: false },
    place ? null : { id: 'tu-phone', label: 'Teléfono', done: Boolean(form.phone.trim() || form.whatsapp.trim()), required: false },
  ].filter(Boolean)
}

const MISSING = { 'tu-name': 'Falta el nombre.', 'tu-type': 'Elegí el tipo.', 'tu-text': 'Falta la descripción.' }

/** Primer dato que falta o está mal, con el campo que hay que corregir. */
export function recordProblem(kind, form) {
  const { keys } = TOURISM_LISTS[kind]
  const missing = recordChecklist(kind, form).find((item) => item.required && !item.done)
  if (missing) return { id: missing.id, message: MISSING[missing.id] }
  const link = form[keys.link].trim()
  if (link && (link.startsWith('/') || !isLink(link))) return { id: 'tu-link', message: 'El enlace de Google Maps tiene que empezar con https://.' }
  if (form[keys.phone].trim() && !isPhone(form[keys.phone])) return { id: 'tu-phone', message: 'En el teléfono, escribí solo el número.' }
  if (form[keys.whatsapp].trim() && !isPhone(form[keys.whatsapp])) return { id: 'tu-whatsapp', message: 'En WhatsApp, escribí solo el número.' }
  if (form.contactEmail?.trim() && !/^\S+@\S+\.\S+$/.test(form.contactEmail.trim())) return { id: 'tu-email', message: 'Revisá el correo.' }
  return null
}

/** El enlace de Google Maps a veces ya trae el punto: así no hay que marcarlo a mano. */
export const spotInLink = (link) => (/^https?:/i.test(link) ? readCoordinates(decodeURIComponentSafe(link)) : null)

function decodeURIComponentSafe(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

const lines = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

export const EMPTY_ROUTE = { title: '', description: '', stops: '' }

export function guideToForm(guide) {
  return {
    heroImageUrl: guide.heroImageUrl,
    howToArrive: guide.howToArrive,
    contact: guide.contact,
    useful: guide.useful.join('\n'),
    itineraries: guide.itineraries.map((item) => ({ id: item.id, title: item.title, description: item.description || '', stops: item.stops.join('\n') })),
  }
}

export function guideToPayload(form) {
  return {
    ...form,
    useful: lines(form.useful),
    itineraries: form.itineraries.map((item) => ({ ...item, stops: lines(item.stops) })),
  }
}

export function guideProblem(form) {
  const { phone, whatsapp, email } = form.contact
  if (phone.trim() && !isPhone(phone)) return { id: 'tg-phone', message: 'En el teléfono, escribí solo el número.' }
  if (whatsapp.trim() && !isPhone(whatsapp)) return { id: 'tg-whatsapp', message: 'En WhatsApp, escribí solo el número.' }
  if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) return { id: 'tg-email', message: 'Revisá el correo.' }
  for (const [i, item] of form.itineraries.entries()) {
    if (!item.title.trim()) return { id: `tg-route-${i}`, message: 'Falta el nombre de un recorrido.' }
    if (lines(item.stops).length < 2) return { id: `tg-stops-${i}`, message: `«${item.title}»: cargá al menos dos paradas, una por renglón.` }
  }
  return null
}
