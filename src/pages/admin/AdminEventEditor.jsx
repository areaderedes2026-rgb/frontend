import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleAlert, ExternalLink } from 'lucide-react'
import { EventCardPreview } from '../../components/admin/events/EventCardPreview.jsx'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { EVENT_CATEGORIES } from '../../data/eventCategories.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { createEvent, deleteEvent, fetchAdminEvents, updateEvent } from '../../services/eventsService.js'
import { fetchPublicMap } from '../../services/mapPlacesService.js'
import { ROUTES } from '../../utils/constants.js'
import {
  EMPTY_EVENT,
  SUMMARY_MAX,
  endsNextDay,
  eventChecklist,
  eventFromServer,
  eventProblem,
  eventToPayload,
} from '../../utils/eventEditorState.js'
import { eventDetailPath } from '../../utils/eventDirections.js'
import { dayKeyAr } from '../../utils/eventTime.js'
import { focusField } from '../../utils/newsEditorState.js'
import '../../components/admin/news/newsAdmin.css'

const findEvent = async (id) => (await fetchAdminEvents()).find((event) => event.id === id)

export function AdminEventEditor() {
  const { id } = useParams()
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    Promise.all([
      id ? findEvent(id) : null,
      // Sin la lista del mapa igual se puede cargar el evento.
      fetchPublicMap()
        .then((data) => data.places || [])
        .catch(() => []),
    ])
      .then(([saved, places]) => (id && !saved ? { status: 'missing' } : { status: 'ready', saved, places }))
      .catch((error) => ({ status: 'error', message: error.message }))
      .then((next) => {
        if (!cancelled) setState(next)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (state.status === 'loading') {
    return (
      <div className="na" aria-busy="true" aria-label="Cargando el evento">
        <div className="na-skel" style={{ height: 52 }} />
        <div className="na-editor">
          <div className="na-skel" style={{ height: 640 }} />
          <div className="na-skel" style={{ height: 420 }} />
        </div>
      </div>
    )
  }
  if (state.status !== 'ready') {
    return (
      <div className="na na-card na-empty">
        <h1>{state.status === 'missing' ? 'Ese evento no existe o fue eliminado' : 'No se pudo abrir el evento'}</h1>
        {state.message ? <p>{state.message}</p> : null}
        <Link to={ROUTES.adminEvents} className="na-btn na-btn--ink">
          Volver a Eventos
        </Link>
      </div>
    )
  }
  return <EventForm key={id || 'nuevo'} id={id} saved={state.saved} places={state.places} />
}

function EventForm({ id, saved, places }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? eventFromServer(saved) : EMPTY_EVENT))
  const [form, setForm] = useState(base)
  const [busy, setBusy] = useState('')
  const [uploading, setUploading] = useState(false)
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(() =>
    location.state?.flash ? { variant: 'success', message: location.state.flash } : null,
  )

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }))
  const onField = (key) => (event) => set(key)(event.target.value)
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  useUnsavedGuard(dirty, setLeaving)

  const loadServer = useCallback((event) => {
    setServer(event)
    setBase(eventFromServer(event))
    setForm(eventFromServer(event))
  }, [])

  const persist = useCallback(
    async (forceOverwrite = false) => {
      const payload = { ...eventToPayload(form, server?.sortOrder), forceOverwrite }
      const message = form.isActive ? 'Evento publicado.' : 'Borrador guardado.'
      if (!id) {
        const created = await createEvent(payload)
        navigate(ROUTES.adminEventsEdit(created.id), { replace: true, state: { flash: message } })
        return
      }
      loadServer(await updateEvent(id, { ...payload, expectedUpdatedAt: server.updatedAt }))
      notify('success', form.isActive && base.isActive ? 'Cambios guardados.' : message)
    },
    [base, form, id, loadServer, navigate, notify, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => {
      const latest = await findEvent(id)
      if (!latest) throw new Error('El evento ya no existe.')
      loadServer(latest)
    },
    persistContent: () => persist(true),
    entityLabel: 'este evento',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const missing = eventChecklist(form).filter((item) => item.required && !item.done)
    if (missing.length) {
      notify('error', `Falta completar: ${missing.map((item) => item.label.toLowerCase()).join(', ')}.`)
      focusField(missing[0].id)
      return
    }
    const problem = eventProblem(form)
    if (problem) {
      notify('error', problem.message)
      focusField(problem.id)
      return
    }
    setBusy('save')
    try {
      await persist()
    } catch (error) {
      if (!handleConflict(error)) notify('error', error.message)
    }
    setBusy('')
  }

  async function remove() {
    setBusy('delete')
    try {
      await deleteEvent(id)
      navigate(ROUTES.adminEvents, { replace: true, state: { flash: 'Evento eliminado.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  const locked = Boolean(busy) || uploading
  const checklist = eventChecklist(form)
  const saveState = busy === 'save' ? 'Guardando…' : uploading ? 'Subiendo el afiche…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''
  const mainLabel = !form.isActive ? 'Guardar borrador' : server && base.isActive ? 'Guardar cambios' : 'Publicar'

  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismissToast} /> : null}
      {conflictDialog}
      <ConfirmDialog
        open={Boolean(leaving)}
        onClose={() => setLeaving('')}
        title="Hay cambios sin guardar"
        description="Si salís ahora, se pierde lo que cargaste desde la última vez que guardaste."
        confirmLabel="Salir sin guardar"
        cancelLabel="Seguir editando"
        onConfirm={() => navigate(leaving)}
      />
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title="¿Eliminar este evento?"
        description={`Se borra «${base.title}» y su enlace deja de funcionar. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={ROUTES.adminEvents} className="na-icon" aria-label="Volver a Eventos">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? 'Editar evento' : 'Nuevo evento'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {server && base.isActive ? (
            <a href={eventDetailPath(server)} target="_blank" rel="noreferrer" className="na-btn">
              <ExternalLink size={17} aria-hidden /> Ver en el sitio
            </a>
          ) : null}
          <button type="button" className="na-btn na-btn--ink" disabled={locked || (Boolean(server) && !dirty)} onClick={save}>
            {mainLabel}
          </button>
        </div>
      </header>

      <fieldset className="na-editor" disabled={busy === 'save'}>
        <div className="na-main">
          <section className="na-card">
            <label className="na-label">
              Título
              <textarea
                id="ee-title"
                className="na-input na-title"
                rows={1}
                maxLength={180}
                value={form.title}
                placeholder="Cómo se llama el evento"
                onChange={(event) => set('title')(event.target.value.replace(/\n/g, ' '))}
              />
            </label>
            <label className="na-label">
              Descripción
              <textarea
                id="ee-summary"
                className="na-input"
                rows={7}
                maxLength={SUMMARY_MAX}
                value={form.summary}
                placeholder="De qué se trata, quiénes participan, qué hay que llevar"
                onChange={onField('summary')}
              />
            </label>
            {form.summary.length > SUMMARY_MAX * 0.9 ? (
              <p className="na-hint">
                {form.summary.length} de {SUMMARY_MAX} caracteres.
              </p>
            ) : null}
          </section>

          <section className="na-card">
            <h2>Afiche</h2>
            <FlyerField
              value={form.flyerUrl}
              onChange={set('flyerUrl')}
              disabled={Boolean(busy)}
              onBusy={setUploading}
              notify={notify}
            />
          </section>

          <section className="na-card">
            <h2>Cuándo</h2>
            <div className="na-two">
              <label className="na-label">
                Fecha
                <input id="ee-date" type="date" className="na-input" value={form.date} onChange={onField('date')} />
              </label>
              <label className="na-label">
                Hora
                <input id="ee-time" type="time" className="na-input" value={form.time} onChange={onField('time')} />
              </label>
            </div>
            {form.time ? null : <p className="na-hint">Sin hora se muestra solo el día.</p>}
            {form.date && form.date < dayKeyAr() && !form.endDate ? (
              <p className="na-warn">Esa fecha ya pasó: va a aparecer en «Eventos anteriores».</p>
            ) : null}
            <div className="na-two">
              <label className="na-label">
                Fecha de fin
                <input
                  id="ee-end-date"
                  type="date"
                  className="na-input"
                  min={form.date || undefined}
                  value={form.endDate}
                  onChange={onField('endDate')}
                />
              </label>
              <label className="na-label">
                Hora de fin
                <input
                  type="time"
                  className="na-input"
                  disabled={!form.time}
                  value={form.time ? form.endTime : ''}
                  onChange={onField('endTime')}
                />
              </label>
            </div>
            <p className="na-hint">
              {endsNextDay(form) ? `Termina a las ${form.endTime} del día siguiente.` : 'El fin es opcional: completalo si dura varios días o tiene horario de cierre.'}
            </p>
          </section>

          <section className="na-card">
            <h2>Dónde</h2>
            <label className="na-label">
              Lugar
              <input
                id="ee-place"
                className="na-input"
                maxLength={180}
                value={form.place}
                placeholder="Plaza Principal"
                onChange={onField('place')}
              />
            </label>
            {places.length ? (
              <label className="na-label">
                Punto del mapa (opcional)
                <select
                  className="na-input"
                  value={form.mapPlaceSlug}
                  onChange={(event) => {
                    const slug = event.target.value
                    const name = places.find((place) => place.slug === slug)?.name || ''
                    setForm((prev) => ({ ...prev, mapPlaceSlug: slug, place: prev.place || name }))
                  }}
                >
                  <option value="">Ninguno</option>
                  {places.map((place) => (
                    <option key={place.slug} value={place.slug}>
                      {place.name}
                    </option>
                  ))}
                </select>
                <span className="na-hint">Muestra un mapa en la página del evento y lo ubica en el mapa del inicio.</span>
              </label>
            ) : null}
          </section>
        </div>

        <aside className="na-aside" aria-label="Publicación">
          <section className="na-card">
            <h2>Publicación</h2>
            <div className="na-seg na-seg--full" role="group" aria-label="Estado del evento">
              {[
                [false, 'Borrador'],
                [true, 'Publicado'],
              ].map(([value, label]) => (
                <button key={label} type="button" aria-pressed={form.isActive === value} onClick={() => set('isActive')(value)}>
                  {label}
                </button>
              ))}
            </div>
            <p className="na-hint">
              {form.isActive ? 'Se ve en el inicio y en Eventos hasta que termina.' : 'Solo se ve en este panel.'}
            </p>
            {checklist.every((item) => item.done) ? (
              <p className="na-ready">
                <Check size={18} aria-hidden /> Está todo completo.
              </p>
            ) : (
              <ul className="na-todo">
                {checklist.map((item) => (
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
            )}
          </section>

          <section className="na-card">
            <label className="na-label">
              Categoría
              <select id="ee-category" className="na-input" value={form.categorySlug} onChange={onField('categorySlug')}>
                <option value="" disabled>
                  Elegí una
                </option>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="na-label">
              Entrada
              <div className="na-seg na-seg--full" role="group" aria-label="Entrada">
                {[
                  ['free', 'Gratuita'],
                  ['paid', 'Paga'],
                ].map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={form.ticketType === value} onClick={() => set('ticketType')(value)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {form.ticketType === 'paid' ? (
              <label className="na-label">
                Enlace para comprar (opcional)
                <input
                  id="ee-ticket-url"
                  type="url"
                  className="na-input"
                  maxLength={2048}
                  value={form.ticketUrl}
                  placeholder="https://"
                  onChange={onField('ticketUrl')}
                />
              </label>
            ) : null}
            <label className="na-label">
              Enlace con más información (opcional)
              <input
                id="ee-external-url"
                type="url"
                className="na-input"
                maxLength={2048}
                value={form.externalUrl}
                placeholder="https://"
                onChange={onField('externalUrl')}
              />
            </label>
            <label className="na-check">
              <input type="checkbox" checked={form.isFeatured} onChange={(event) => set('isFeatured')(event.target.checked)} />
              <span>
                <b>Destacar en Eventos</b>
                <small>Abre la página, aunque haya otros antes.</small>
              </span>
            </label>
          </section>

          <section className="na-card">
            <h2>Así se ve la tarjeta</h2>
            <EventCardPreview form={form} />
          </section>

          {server ? (
            <button type="button" className="na-btn na-btn--danger" disabled={locked} onClick={() => setDeleting(true)}>
              Eliminar evento
            </button>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
