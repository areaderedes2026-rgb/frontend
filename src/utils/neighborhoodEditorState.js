import { alertDate, haversineKm, infoHref } from '../data/neighborhoodsContent.js'

export const TOWN = { lat: -26.2312, lng: -65.2818 }
const FAR_KM = 60

export const EMPTY_NEIGHBORHOOD = {
  name: '',
  lat: null,
  lng: null,
  featured: true,
  waste: { days: [], time: '', note: '' },
  alerts: [],
  info: [],
}

export function neighborhoodToForm(hood) {
  return Object.fromEntries(Object.keys(EMPTY_NEIGHBORHOOD).map((key) => [key, hood[key]]))
}

export function neighborhoodToPayload(form) {
  const { days, time, note } = form.waste
  return {
    ...form,
    name: form.name.trim(),
    waste: { days: [...days].sort(), time: days.length ? time : '', note: days.length ? note.trim() : '' },
    alerts: form.alerts.map((alert) => ({ ...alert, title: alert.title.trim(), detail: alert.detail.trim() })),
    info: form.info.map((info) => ({ ...info, title: info.title.trim(), detail: info.detail.trim(), link: info.link.trim() })),
  }
}

export const newAlert = () => ({ id: `aviso-${Date.now()}`, title: '', detail: '', startAt: '', endAt: '' })

export const newInfo = () => ({ id: `info-${Date.now()}`, icon: 'info', title: '', detail: '', link: '' })

export const isPlaced = (form) => Boolean(form.lat && form.lng)

/** Un punto muy lejos suele ser un error al mover el mapa. */
export function isTooFar(form) {
  return isPlaced(form) && haversineKm(form.lat, form.lng, TOWN.lat, TOWN.lng) > FAR_KM
}

export function neighborhoodChecklist(form) {
  return [
    { id: 'be-name', label: 'Nombre', done: Boolean(form.name.trim()), required: true },
    { id: 'be-map', label: 'Ubicación', done: isPlaced(form), required: true },
    { id: 'be-waste', label: 'Recolección', done: form.waste.days.length > 0, required: false },
  ]
}

/** Primer dato mal cargado, con el campo que hay que corregir. */
export function neighborhoodProblem(form) {
  if (!form.waste.days.length && (form.waste.time || form.waste.note.trim())) {
    return { id: 'be-waste', message: 'Marcá qué días pasa la recolección.' }
  }
  for (const [i, alert] of form.alerts.entries()) {
    if (!alert.title.trim()) return { id: `be-alert-${i}`, message: 'Al aviso le falta el título.' }
    const start = alertDate(alert.startAt)
    const end = alertDate(alert.endAt)
    if (start && end && end <= start) {
      return { id: `be-alert-end-${i}`, message: `El aviso «${alert.title.trim()}» termina antes de empezar.` }
    }
  }
  for (const [i, info] of form.info.entries()) {
    if (!info.title.trim()) return { id: `be-info-${i}`, message: 'A una información útil le falta el título.' }
    if (info.link.trim() && !infoHref(info.link)) {
      return { id: `be-info-link-${i}`, message: `En «${info.title.trim()}», escribí un teléfono o una dirección web.` }
    }
  }
  return null
}
