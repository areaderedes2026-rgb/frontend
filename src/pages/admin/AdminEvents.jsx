import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink, Star, Trash2 } from 'lucide-react'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { EVENT_CATEGORIES, eventCategoryMeta } from '../../data/eventCategories.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { deleteEvent, fetchAdminEvents } from '../../services/eventsService.js'
import { ROUTES } from '../../utils/constants.js'
import { eventDetailPath } from '../../utils/eventDirections.js'
import { isPastEvent, isoDateTime, whenLabel } from '../../utils/eventTime.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { eventMatches } from '../../utils/publicEvents.js'
import '../../components/admin/news/newsAdmin.css'

const PAGE = 40
const PERIODS = {
  next: ['Próximos', (event) => event.isActive && !isPastEvent(event)],
  past: ['Anteriores', (event) => event.isActive && isPastEvent(event)],
  hidden: ['Borradores', (event) => !event.isActive],
}

const loadEvents = async () => ({ items: await fetchAdminEvents() })
const byDate = (a, b) => new Date(a.eventDate) - new Date(b.eventDate)

function EventRow({ event, onDelete }) {
  const image = getResponsiveMediaImage(event.flyerUrl, { widths: [240], fallbackWidth: 240, gravity: 'north' }).src
  return (
    <div className="na-row na-row--event">
      {image ? <img className="na-thumb" src={image} alt="" loading="lazy" /> : <span className="na-thumb" />}
      <div className="na-grow">
        <p className="na-row__title">
          <Link to={ROUTES.adminEventsEdit(event.id)} className="na-clamp">
            {event.title}
          </Link>
        </p>
        <p className="na-row__meta">
          {event.isActive ? null : <span className="na-state na-state--draft">Borrador</span>}
          {event.isFeatured ? (
            <span className="na-state na-state--featured">
              <Star size={12} aria-hidden className="inline" /> Destacado
            </span>
          ) : null}
          <time dateTime={isoDateTime(event.eventDate)}>{whenLabel(event)}</time>
          <span>{event.place}</span>
          <span>{eventCategoryMeta(event).name}</span>
        </p>
      </div>
      <div className="na-row-actions">
        {event.isActive ? (
          <a
            href={eventDetailPath(event)}
            target="_blank"
            rel="noreferrer"
            className="na-icon"
            aria-label={`Ver en el sitio: ${event.title}`}
            title="Ver en el sitio"
          >
            <ExternalLink size={18} aria-hidden />
          </a>
        ) : null}
        <button type="button" className="na-icon" aria-label={`Eliminar: ${event.title}`} title="Eliminar" onClick={onDelete}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export function AdminEvents() {
  const { state } = useLocation()
  const { data, loading, error, reload, setData } = useLoaded(loadEvents)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [period, setPeriod] = useState('next')
  const [visible, setVisible] = useState(PAGE)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const dismiss = useCallback(() => setToast(null), [])

  const q = query.trim()
  const items = data?.items || []
  const matching = items.filter(
    (event) => (!category || event.categorySlug === category) && (!q || eventMatches(event, q)),
  )
  // Los próximos, del más cercano al más lejano; el resto, del más nuevo al más viejo.
  const shown = matching
    .filter(PERIODS[period][1])
    .sort((a, b) => (period === 'next' ? byDate(a, b) : byDate(b, a)))
  const filtered = Boolean(q || category)

  function clear() {
    setQuery('')
    setCategory('')
    setVisible(PAGE)
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await deleteEvent(target.id)
      setData((prev) => ({ items: prev.items.filter((event) => event.id !== target.id) }))
      setToast({ variant: 'success', message: 'Evento eliminado.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismiss} /> : null}
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar este evento?"
        description={`Se borra «${target?.title}» y su enlace deja de funcionar. No se puede deshacer. Los eventos que ya pasaron no hace falta borrarlos: salen solos de la agenda.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      <header className="na-head">
        <h1>Eventos</h1>
        <Link to={ROUTES.adminEventsCreate} className="na-btn na-btn--ink">
          Nuevo evento
        </Link>
      </header>
      {error ? (
        <div className="na-card na-empty" role="alert">
          <h2>No se pudo cargar</h2>
          <p>{error}</p>
          <button type="button" className="na-btn na-btn--ink" onClick={reload}>
            Reintentar
          </button>
        </div>
      ) : loading ? (
        <div className="na-skel" style={{ height: 420 }} aria-busy="true" aria-label="Cargando" />
      ) : (
        <div className="na-stack">
          <div className="na-filters na-filters--two">
            <label className="na-label">
              Buscar
              <input
                type="search"
                className="na-input"
                value={query}
                placeholder="En el título, el lugar o la descripción"
                onChange={(event) => {
                  setQuery(event.target.value)
                  setVisible(PAGE)
                }}
              />
            </label>
            <label className="na-label">
              Categoría
              <select
                className="na-input"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value)
                  setVisible(PAGE)
                }}
              >
                <option value="">Todas</option>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="na-toolbar">
            <div className="na-chips" role="group" aria-label="Qué eventos mostrar">
              {Object.entries(PERIODS).map(([id, [label, test]]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={period === id}
                  onClick={() => {
                    setPeriod(id)
                    setVisible(PAGE)
                  }}
                >
                  {label} <small>{matching.filter(test).length}</small>
                </button>
              ))}
            </div>
            {filtered ? (
              <button type="button" className="na-btn na-btn--quiet" onClick={clear}>
                Limpiar filtros
              </button>
            ) : null}
          </div>
          {shown.length ? (
            <ul className="na-card na-rows">
              {shown.slice(0, visible).map((event) => (
                <li key={event.id}>
                  <EventRow event={event} onDelete={() => setTarget(event)} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="na-card na-empty">
              <h2>{filtered ? 'Ningún evento coincide' : `No hay ${PERIODS[period][0].toLowerCase()}`}</h2>
              <p>{filtered ? 'Probá con otras palabras o mirá en las otras pestañas.' : 'Cargá uno con «Nuevo evento».'}</p>
            </div>
          )}
          {shown.length > visible ? (
            <div className="na-more-btn">
              <button type="button" className="na-btn" onClick={() => setVisible((n) => n + PAGE)}>
                Mostrar más ({shown.length - visible})
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
