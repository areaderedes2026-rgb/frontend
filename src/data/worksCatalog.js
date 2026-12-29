import { dayKeyAr, monthName } from '../utils/eventTime.js'

export const WORK_STATUSES = [
  { id: 'planificada', label: 'Planificada', pin: '#2F8FE0' },
  { id: 'en_ejecucion', label: 'En ejecución', pin: '#F2B33D' },
  { id: 'por_inaugurar', label: 'Por inaugurar', pin: '#2F8B57' },
  { id: 'finalizada', label: 'Finalizada', pin: '#1B2430' },
  { id: 'pausada', label: 'Pausada', pin: '#7B858F' },
]

/** El camino normal de una obra. «Pausada» queda afuera: se puede pausar en cualquier momento. */
export const WORK_STAGES = WORK_STATUSES.filter((s) => s.id !== 'pausada')

export const WORK_TYPES = [
  { id: 'pavimentacion', label: 'Pavimentación' },
  { id: 'iluminacion', label: 'Iluminación' },
  { id: 'edificio', label: 'Edificio' },
  { id: 'espacio_verde', label: 'Espacio verde' },
  { id: 'deporte', label: 'Deporte' },
  { id: 'agua_cloacas', label: 'Agua y cloacas' },
  { id: 'otra', label: 'Otra' },
]

export function workStatusMeta(status) {
  return WORK_STATUSES.find((s) => s.id === status) || WORK_STATUSES[0]
}

export const workStatusLabel = (status) => workStatusMeta(status).label

export function workTypeLabel(type) {
  const found = WORK_TYPES.find((t) => t.id === type)
  return found && found.id !== 'otra' ? found.label : 'Obra pública'
}

const dayOf = (value) => (/^\d{4}-\d{2}-\d{2}/.test(value || '') ? value.slice(0, 10) : '')

/** «20 de diciembre de 2026» */
export function workDay(value) {
  const key = dayOf(value)
  return key ? `${Number(key.slice(8))} de ${monthName(key)} de ${key.slice(0, 4)}` : ''
}

/** «diciembre de 2026» */
export function workMonth(value) {
  const key = dayOf(value)
  return key ? `${monthName(key)} de ${key.slice(0, 4)}` : ''
}

/** La fecha que más importa según la etapa. Una fecha prevista que ya pasó no se muestra. */
export function workMetaDate(work, today = dayKeyAr()) {
  const [start, end] = [dayOf(work?.startDate), dayOf(work?.endDate)]
  const ahead = end >= today
  if (work?.status === 'finalizada') return end ? `Terminada en ${workMonth(end)}` : ''
  if (work?.status === 'por_inaugurar' && end && ahead) return `Inaugura el ${workDay(end)}`
  if (work?.status === 'planificada' && start >= today) return `Empieza en ${workMonth(start)}`
  if (end && ahead) return `Termina en ${workMonth(end)}`
  return start && start <= today ? `Empezó en ${workMonth(start)}` : ''
}

export const workProgress = (work) => (work?.progress == null || work.progress === '' ? null : Number(work.progress))

export const isWorkOnMap = (work) => Boolean(Number(work?.lat) && Number(work?.lng))
