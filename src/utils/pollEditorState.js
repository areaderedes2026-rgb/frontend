import { addDays, dayKeyAr, formatEventTime } from './eventTime.js'
import { newKey } from './newsEditorState.js'

export const MAX_OPTIONS = 6

export const RESULTS_MODES = [
  { id: 'after_vote', label: 'Después de votar' },
  { id: 'on_close', label: 'Recién cuando cierre' },
  { id: 'always', label: 'Siempre' },
]

/** Los campos de fecha muestran y guardan la hora de Trancas, no la de la computadora. */
const toField = (value) => `${dayKeyAr(value)}T${formatEventTime(value)}`
const fromField = (value) => (value ? new Date(`${value}:00-03:00`).toISOString() : '')

export const newOption = () => ({ key: newKey(), id: '', label: '', votes: 0 })

export function emptyPoll() {
  const today = dayKeyAr()
  return {
    question: '',
    options: [newOption(), newOption()],
    opensAt: toField(new Date()),
    closesAt: `${addDays(today, 7)}T23:59`,
    resultsMode: 'after_vote',
    isActive: true,
    isFeatured: false,
  }
}

export function pollToForm(poll) {
  return {
    question: poll.question,
    options: poll.options.map((option) => ({ key: option.id, id: option.id, label: option.label, votes: option.votes })),
    opensAt: toField(poll.opensAt),
    closesAt: toField(poll.closesAt),
    resultsMode: poll.resultsMode,
    isActive: poll.isActive,
    isFeatured: poll.isFeatured,
  }
}

export function pollToPayload(form) {
  return {
    ...form,
    question: form.question.trim(),
    options: form.options.map(({ id, label }) => ({ id, label: label.trim() })).filter((option) => option.label),
    opensAt: fromField(form.opensAt),
    closesAt: fromField(form.closesAt),
  }
}

/** Primer dato que falta o está mal, con el campo que hay que corregir. */
export function pollProblem(form) {
  const labels = form.options.map((option) => option.label.trim().toLowerCase()).filter(Boolean)
  if (form.question.trim().length < 8) return { id: 'po-question', message: 'Escribí la pregunta.' }
  const emptied = form.options.find((option) => option.votes && !option.label.trim())
  if (emptied) return { id: `po-${emptied.key}`, message: 'Esa opción ya tiene votos: no puede quedar vacía.' }
  if (labels.length < 2) return { id: 'po-options', message: 'Hacen falta al menos dos opciones.' }
  if (new Set(labels).size < labels.length) return { id: 'po-options', message: 'Hay dos opciones iguales.' }
  if (!form.opensAt) return { id: 'po-opens', message: 'Falta cuándo abre.' }
  if (!form.closesAt) return { id: 'po-closes', message: 'Falta cuándo cierra.' }
  if (form.closesAt <= form.opensAt) return { id: 'po-closes', message: 'El cierre tiene que ser después de la apertura.' }
  return null
}

/** [nombre, clase de color] */
export function pollState(poll, now = Date.now()) {
  if (new Date(poll.closesAt).getTime() < now) return ['Cerrada', '']
  if (new Date(poll.opensAt).getTime() > now) return ['Programada', 'na-state--scheduled']
  return ['Abierta', 'na-state--ok']
}

export const totalVotes = (poll) => poll.options.reduce((sum, option) => sum + option.votes, 0)
export const votesLabel = (n) => `${n} ${n === 1 ? 'voto' : 'votos'}`
