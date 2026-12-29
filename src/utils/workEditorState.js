import { isWorkOnMap } from '../data/worksCatalog.js'
import { dayKeyAr } from './eventTime.js'

export const DESCRIPTION_MAX = 6000
export const NOTE_MAX = 280
export const MAX_GALLERY = 20
export const MAX_UPDATE_PHOTOS = 8
export const MAX_NEWS = 6

export const EMPTY_WORK = {
  title: '',
  description: '',
  status: '',
  workType: '',
  startDate: '',
  endDate: '',
  locationLabel: '',
  lat: null,
  lng: null,
  neighborhoodIds: [],
  areaName: 'Secretaría de Obras y Servicios Públicos',
  budget: '',
  fundingSource: '',
  imageUrl: '',
  galleryUrls: [],
  newsIds: [],
  isFeatured: false,
  isVisible: true,
}

export function workToForm(work) {
  const form = Object.fromEntries(Object.entries(EMPTY_WORK).map(([key, empty]) => [key, work[key] ?? empty]))
  // En la lista de noticias los números vienen como texto.
  return { ...form, newsIds: form.newsIds.map(String) }
}

export function workToPayload(form) {
  return Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
}

export function workChecklist(form) {
  return [
    { id: 'we-title', label: 'Nombre', done: Boolean(form.title.trim()), required: true },
    { id: 'we-status', label: 'Etapa', done: Boolean(form.status), required: true },
    { id: 'we-type', label: 'Tipo de obra', done: Boolean(form.workType), required: true },
    { id: 'we-description', label: 'Descripción', done: Boolean(form.description.trim()), required: false },
    { id: 'we-photo', label: 'Foto', done: Boolean(form.imageUrl), required: false },
    { id: 'we-map', label: 'Ubicación', done: isWorkOnMap(form), required: false },
    { id: 'we-hoods', label: 'Barrio', done: form.neighborhoodIds.length > 0, required: false },
    { id: 'we-start', label: 'Fechas', done: Boolean(form.startDate || form.endDate), required: false },
  ]
}

const MISSING = {
  'we-title': 'Falta el nombre de la obra.',
  'we-status': 'Elegí en qué etapa está la obra.',
  'we-type': 'Elegí el tipo de obra.',
}

/** Primer dato que falta o está mal, con el campo que hay que corregir. */
export function workProblem(form) {
  const missing = workChecklist(form).find((item) => item.required && !item.done)
  if (missing) return { id: missing.id, message: MISSING[missing.id] }
  if (form.startDate && form.endDate && form.endDate < form.startDate) {
    return { id: 'we-end', message: 'La obra no puede terminar antes de empezar.' }
  }
  return null
}

export function progressToForm(update) {
  return {
    occurredAt: update?.occurredAt || dayKeyAr(),
    progress: update?.progress == null ? '' : String(update.progress),
    status: '',
    note: update?.note || '',
    photos: update?.photos || [],
  }
}

/** Qué falta para guardar un avance; vacío si está bien. */
export function progressProblem(form) {
  if (!form.occurredAt) return 'Poné la fecha del avance.'
  if (form.occurredAt > dayKeyAr()) return 'La fecha no puede ser futura.'
  if (form.progress !== '' && !/^(100|\d{1,2})$/.test(form.progress.trim())) return 'El porcentaje va de 0 a 100, sin decimales.'
  if (!form.progress.trim() && !form.note.trim() && !form.photos.length) return 'Cargá un porcentaje, un detalle o una foto.'
  return ''
}
