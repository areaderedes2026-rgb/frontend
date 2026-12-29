import { foldText } from '../data/neighborhoodsContent.js'
import { isPlaced } from './neighborhoodEditorState.js'

export const DESCRIPTION_MAX = 400

export const EMPTY_PLACE = {
  name: '',
  categorySlug: '',
  description: '',
  address: '',
  lat: null,
  lng: null,
  phone: '',
  whatsapp: '',
  hours: [],
  imageUrl: '',
  internalPath: '',
  isVisible: true,
}

export function placeToForm(place) {
  return Object.fromEntries(Object.entries(EMPTY_PLACE).map(([key, empty]) => [key, place[key] ?? empty]))
}

export function placeToPayload(form) {
  return Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
}

export const newSlot = () => ({ days: [1, 2, 3, 4, 5], open: '08:00', close: '13:00' })

export const isPhone = (value) => !/[^\d\s()+\-./]/.test(value) && value.replace(/\D/g, '').length >= 3

export const isLink = (value) => /^\/(?!\/)/.test(value) || /^https?:\/\/\S+\.\S+/i.test(value)

/** Coordenadas pegadas de Google Maps: «-26.2304, -65.2825». */
export function readCoordinates(text) {
  const match = String(text).match(/(-?\d{1,3}[.]\d+)\s*[,;\s]\s*(-?\d{1,3}[.]\d+)/)
  if (!match) return null
  const [lat, lng] = [Number(match[1]), Number(match[2])]
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null
}

/** Otro lugar cargado con el mismo nombre. */
export function findTwin(places, name, id) {
  const key = foldText(name).trim()
  return key ? places.find((place) => place.id !== id && foldText(place.name).trim() === key) : undefined
}

export function placeChecklist(form) {
  return [
    { id: 'mp-name', label: 'Nombre', done: Boolean(form.name.trim()), required: true },
    { id: 'mp-layer', label: 'Capa', done: Boolean(form.categorySlug), required: true },
    { id: 'mp-map', label: 'Ubicación', done: isPlaced(form), required: true },
    { id: 'mp-address', label: 'Dirección', done: Boolean(form.address.trim()), required: false },
    { id: 'mp-hours', label: 'Horarios', done: form.hours.length > 0, required: false },
    { id: 'mp-photo', label: 'Foto', done: Boolean(form.imageUrl), required: false },
  ]
}

const MISSING = {
  'mp-name': 'Falta el nombre del lugar.',
  'mp-layer': 'Elegí en qué capa va el lugar.',
  'mp-map': 'Marcá en el mapa dónde queda.',
}

/** Primer dato que falta o está mal, con el campo que hay que corregir. */
export function placeProblem(form) {
  const missing = placeChecklist(form).find((item) => item.required && !item.done)
  if (missing) return { id: missing.id, message: MISSING[missing.id] }
  for (const [i, slot] of form.hours.entries()) {
    if (!slot.days.length) return { id: `mp-slot-${i}`, message: 'Marcá qué días vale ese horario.' }
    if (!slot.open || !slot.close) return { id: `mp-slot-${i}`, message: 'Al horario le falta la apertura o el cierre.' }
  }
  if (form.phone.trim() && !isPhone(form.phone)) return { id: 'mp-phone', message: 'En el teléfono, escribí solo el número.' }
  if (form.whatsapp.trim() && !isPhone(form.whatsapp)) return { id: 'mp-whatsapp', message: 'En WhatsApp, escribí solo el número.' }
  if (form.internalPath.trim() && !isLink(form.internalPath.trim())) {
    return { id: 'mp-link', message: 'El enlace tiene que empezar con / (una página del sitio) o con https://.' }
  }
  return null
}
