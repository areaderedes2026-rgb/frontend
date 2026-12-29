import { WEEKDAYS } from '../data/neighborhoodsContent.js'
import { addDays, dayKeyAr, formatEventTime } from './eventTime.js'

/** Los horarios son una lista de turnos: { days: [1, 2], open: '08:00', close: '13:00' }. */
const slotsOf = (hours) => [hours].flat().filter((slot) => slot?.open && slot?.close && slot.days?.length)

const ORDER = WEEKDAYS.map((day) => day.value)
const weekday = (key) => new Date(`${key}T00:00:00Z`).getUTCDay()
const allDay = (slot) => slot.open === slot.close || (slot.open === '00:00' && slot.close === '23:59')

function openSlot(slots, now) {
  // Siempre en hora de Trancas, sin importar la del dispositivo.
  const today = dayKeyAr(now)
  const time = formatEventTime(now)
  const day = weekday(today)
  const before = weekday(addDays(today, -1))
  return slots.find((slot) => {
    if (allDay(slot)) return slot.days.includes(day)
    if (slot.close > slot.open) return slot.days.includes(day) && time >= slot.open && time < slot.close
    // Pasa la medianoche: la madrugada pertenece al turno del día anterior.
    return (slot.days.includes(day) && time >= slot.open) || (slot.days.includes(before) && time < slot.close)
  })
}

/** null cuando no hay horario cargado. */
export function isPlaceOpen(hours, now = new Date()) {
  const slots = slotsOf(hours)
  return slots.length ? Boolean(openSlot(slots, now)) : null
}

/** «Abierto · cierra 13:00», «Cerrado · abre 17:00». */
export function placeStatus(hours, now = new Date()) {
  const slots = slotsOf(hours)
  if (!slots.length) return null
  const current = openSlot(slots, now)
  if (current) return { open: true, label: allDay(current) ? 'Abierto las 24 horas' : 'Abierto', detail: allDay(current) ? '' : `cierra ${current.close}` }
  const day = weekday(dayKeyAr(now))
  const time = formatEventTime(now)
  const next = slots
    .filter((slot) => slot.days.includes(day) && slot.open > time)
    .map((slot) => slot.open)
    .sort()[0]
  return { open: false, label: 'Cerrado', detail: next ? `abre ${next}` : '' }
}

function daysText(days) {
  const names = ORDER.map((value, i) => (days.includes(value) ? i : -1)).filter((i) => i >= 0)
  if (names.length === 7) return 'Todos los días'
  const label = (i) => WEEKDAYS[i].label
  const run = names.length > 2 && names.at(-1) - names[0] === names.length - 1
  const text = run ? `${label(names[0])} a ${label(names.at(-1))}` : names.map(label).join(', ').replace(/, ([^,]*)$/, ' y $1')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Un renglón por grupo de días: «Lunes a viernes: 08:00 a 13:00 y 17:00 a 21:00». */
export function hoursLines(hours) {
  const groups = new Map()
  for (const slot of slotsOf(hours)) {
    const days = daysText(slot.days)
    groups.set(days, [...(groups.get(days) || []), slot])
  }
  return [...groups].map(([days, slots]) => ({
    days,
    text: slots
      .sort((a, b) => a.open.localeCompare(b.open))
      .map((slot) => (allDay(slot) ? '24 horas' : `${slot.open} a ${slot.close}`))
      .join(' y '),
  }))
}
