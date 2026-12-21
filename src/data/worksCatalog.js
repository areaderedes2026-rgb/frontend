export const WORK_STATUSES = [
  { id: 'planificada', label: 'Planificada' },
  { id: 'en_ejecucion', label: 'En ejecución' },
  { id: 'pausada', label: 'Pausada' },
  { id: 'por_inaugurar', label: 'Por inaugurar' },
  { id: 'finalizada', label: 'Finalizada' },
]

export const WORK_TYPES = [
  { id: 'pavimentacion', label: 'Pavimentación' },
  { id: 'iluminacion', label: 'Iluminación' },
  { id: 'edificio', label: 'Edificio' },
  { id: 'espacio_verde', label: 'Espacio verde' },
  { id: 'deporte', label: 'Deporte' },
  { id: 'agua_cloacas', label: 'Agua / cloacas' },
  { id: 'otra', label: 'Otra' },
]

export const WORK_STATUS_STYLES = {
  en_ejecucion: {
    badge: 'bg-city-sun text-city-ink',
    bar: 'bg-city-sun',
    gradient: 'from-[#F2B33D] to-[#C48A16]',
    pin: '#F2B33D',
    label: 'En ejecución',
  },
  por_inaugurar: {
    badge: 'bg-city-ok text-white',
    bar: 'bg-city-ok',
    gradient: 'from-[#2F8B57] to-[#1F6B42]',
    pin: '#2F8B57',
    label: 'Por inaugurar',
  },
  planificada: {
    badge: 'bg-white text-city-ink ring-1 ring-inset ring-white/40',
    bar: 'bg-city-blue',
    gradient: 'from-[#F59A3D] to-[#E07818]',
    pin: '#E07818',
    label: 'Planificada',
  },
  pausada: {
    badge: 'bg-[#9AA09A] text-white',
    bar: 'bg-[#9AA09A]',
    gradient: 'from-[#9AA09A] to-[#6F746F]',
    pin: '#9AA09A',
    label: 'Pausada',
  },
  finalizada: {
    badge: 'bg-city-ink text-white',
    bar: 'bg-city-ink',
    gradient: 'from-[#1B2430] to-[#0B1220]',
    pin: '#1B2430',
    label: 'Finalizada',
  },
}

export function workStatusMeta(status) {
  return WORK_STATUS_STYLES[status] || WORK_STATUS_STYLES.planificada
}

export function workTypeLabel(type) {
  return WORK_TYPES.find((t) => t.id === type)?.label || 'Obra'
}

export function workStatusLabel(status) {
  return WORK_STATUSES.find((t) => t.id === status)?.label || status || 'Obra'
}

export function formatWorkDate(iso, { prefix } = {}) {
  if (!iso) return ''
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  const nowYear = new Date().getFullYear()
  const month = d.toLocaleDateString('es-AR', { month: 'short' }).replace('.', '')
  const day = d.getDate()
  const year = d.getFullYear()
  if (prefix === 'inaugura') {
    return `Inaugura ${String(day).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
  }
  if (prefix === 'inicio') {
    return year === nowYear ? `Inicio ${month} ${year}` : `Inicio ${month} ${year}`
  }
  return d.toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function workMetaDate(work) {
  if (work?.status === 'por_inaugurar' && work.endDate) {
    return formatWorkDate(work.endDate, { prefix: 'inaugura' })
  }
  if (work?.startDate) return formatWorkDate(work.startDate, { prefix: 'inicio' })
  if (work?.endDate) return formatWorkDate(work.endDate)
  return ''
}
