import { addDays, dayKeyAr, formatEventTime } from './eventTime.js'

export const SUMMARY_MAX = 4000
const LAST_MINUTE = '23:59'

export const EMPTY_EVENT = {
  title: '',
  summary: '',
  flyerUrl: '',
  date: '',
  time: '',
  endDate: '',
  endTime: '',
  place: '',
  mapPlaceSlug: '',
  categorySlug: '',
  ticketType: 'free',
  ticketUrl: '',
  externalUrl: '',
  isFeatured: false,
  isActive: true,
}

/** Las fechas se editan siempre en hora de Trancas, sin importar la de la computadora. */
export function eventFromServer(event) {
  const endTime = event.endsAt ? formatEventTime(event.endsAt) : ''
  const date = dayKeyAr(event.eventDate)
  const endDate = event.endsAt ? dayKeyAr(event.endsAt) : ''
  const form = Object.fromEntries(Object.keys(EMPTY_EVENT).map((key) => [key, event[key] ?? EMPTY_EVENT[key]]))
  return {
    ...form,
    date,
    time: event.hasTime ? formatEventTime(event.eventDate) : '',
    endDate: endDate === date ? '' : endDate,
    endTime: event.hasTime && endTime !== LAST_MINUTE ? endTime : '',
  }
}

const toIso = (date, time) => `${date}T${time}:00-03:00`

/** Si termina más temprano de lo que empieza, es a la madrugada del día siguiente. */
export function endsNextDay(form) {
  return Boolean(form.time && form.endTime && !form.endDate && form.endTime <= form.time)
}

function endOf(form) {
  const endTime = form.time ? form.endTime : ''
  if (!form.date || (!form.endDate && !endTime)) return null
  const day = form.endDate || (endsNextDay(form) ? addDays(form.date, 1) : form.date)
  return toIso(day, endTime || LAST_MINUTE)
}

export function eventToPayload(form, sortOrder = 0) {
  return {
    title: form.title.trim(),
    summary: form.summary.trim(),
    flyerUrl: form.flyerUrl,
    eventDate: form.date ? toIso(form.date, form.time || '00:00') : null,
    endsAt: endOf(form),
    hasTime: Boolean(form.time),
    place: form.place.trim(),
    mapPlaceSlug: form.mapPlaceSlug,
    categorySlug: form.categorySlug,
    ticketType: form.ticketType,
    ticketUrl: form.ticketType === 'paid' ? form.ticketUrl.trim() : '',
    externalUrl: form.externalUrl.trim(),
    isFeatured: form.isFeatured,
    isActive: form.isActive,
    sortOrder,
  }
}

export function eventChecklist(form) {
  return [
    { id: 'ee-title', label: 'Título', done: Boolean(form.title.trim()), required: true },
    { id: 'ee-flyer', label: 'Afiche', done: Boolean(form.flyerUrl), required: true },
    { id: 'ee-date', label: 'Fecha', done: Boolean(form.date), required: true },
    { id: 'ee-place', label: 'Lugar', done: Boolean(form.place.trim()), required: true },
    { id: 'ee-category', label: 'Categoría', done: Boolean(form.categorySlug), required: true },
    { id: 'ee-time', label: 'Hora', done: Boolean(form.time), required: false },
    { id: 'ee-summary', label: 'Descripción', done: Boolean(form.summary.trim()), required: false },
  ]
}

const isLink = (value) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/** Primer dato mal cargado, con el campo que hay que corregir. */
export function eventProblem(form) {
  const end = endOf(form)
  if (end && new Date(end) < new Date(toIso(form.date, form.time || '00:00'))) {
    return { id: 'ee-end-date', message: 'El evento no puede terminar antes de empezar.' }
  }
  if (form.ticketType === 'paid' && form.ticketUrl.trim() && !isLink(form.ticketUrl.trim())) {
    return { id: 'ee-ticket-url', message: 'El enlace de las entradas tiene que empezar con https://' }
  }
  if (form.externalUrl.trim() && !isLink(form.externalUrl.trim())) {
    return { id: 'ee-external-url', message: 'El enlace de más información tiene que empezar con https://' }
  }
  return null
}
