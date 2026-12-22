import { Check, CircleAlert } from 'lucide-react'
import { formatNewsDateTime } from '../../../utils/formatDate.js'
import { focusField, isFuture, publishChecklist, toLocalInput } from '../../../utils/newsEditorState.js'

const STATUSES = [
  ['draft', 'Borrador'],
  ['published', 'Publicada'],
  ['scheduled', 'Programada'],
]
const MAX_FEATURED = 3

function tomorrowMorning() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  return toLocalInput(d)
}

function statusHint({ status, publishedAt }) {
  if (status === 'draft') return 'Solo se ve en este panel.'
  if (isFuture(publishedAt)) return `Sale sola el ${formatNewsDateTime(new Date(publishedAt).toISOString())}.`
  if (status === 'scheduled') return 'Elegí una fecha y hora que todavía no hayan pasado.'
  return publishedAt ? '' : 'Sale con la fecha y hora del momento en que la publiques.'
}

export function PublishStatus({ form, update }) {
  const hint = statusHint(form)
  return (
    <>
      <div className="na-seg na-seg--full" role="group" aria-label="Estado de la nota">
        {STATUSES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={form.status === id}
            onClick={() =>
              update((prev) => ({
                status: id,
                ...(id === 'scheduled' && !isFuture(prev.publishedAt) ? { publishedAt: tomorrowMorning() } : {}),
                ...(id === 'published' && isFuture(prev.publishedAt) ? { publishedAt: '' } : {}),
              }))
            }
          >
            {label}
          </button>
        ))}
      </div>
      {form.status !== 'draft' ? (
        <label className="na-label">
          Fecha y hora
          <input
            type="datetime-local"
            className="na-input"
            value={form.publishedAt}
            onChange={(event) => update(() => ({ publishedAt: event.target.value }))}
          />
        </label>
      ) : null}
      {hint ? <p className="na-hint">{hint}</p> : null}
    </>
  )
}

/** Destacar una cuarta nota baja la más antigua: se avisa cuál antes de guardar. */
export function FeaturedToggle({ checked, onChange, news, currentId }) {
  const others = news.filter((n) => n.featured && n.id !== currentId)
  const dropped = checked ? others.slice(MAX_FEATURED - 1) : []
  return (
    <div>
      <label className="na-check">
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
        <span>
          <b>Destacar en Noticias</b>
          <small>Hasta {MAX_FEATURED} notas arriba de todo.</small>
        </span>
      </label>
      {dropped.length ? (
        <p className="na-warn">
          Ya hay {others.length} destacadas. Al guardar deja de estarlo «{dropped.map((n) => n.title).join('», «')}».
        </p>
      ) : null}
    </div>
  )
}

export function PublishChecklist({ form }) {
  const items = publishChecklist(form)
  if (items.every((item) => item.done)) {
    return (
      <p className="na-ready">
        <Check size={18} aria-hidden /> Está todo completo.
      </p>
    )
  }
  return (
    <ul className="na-todo">
      {items.map((item) => (
        <li key={item.id} data-done={item.done || undefined}>
          {item.done ? (
            <span>
              <Check size={16} aria-hidden /> {item.label}
            </span>
          ) : (
            <button type="button" onClick={() => focusField(item.id)}>
              <CircleAlert size={16} aria-hidden /> {item.label}
              <small>{item.required ? 'falta' : 'recomendado'}</small>
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
