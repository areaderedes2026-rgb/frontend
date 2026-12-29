import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleAlert, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { MapGlyph } from '../../components/map/MapGlyph.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { PlaceCard } from '../../components/map/PlaceCard.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { WEEKDAYS } from '../../data/neighborhoodsContent.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { createMapPlace, deleteMapPlace, fetchAdminMap, updateMapPlace } from '../../services/mapPlacesService.js'
import { ROUTES } from '../../utils/constants.js'
import { TOWN, isPlaced, isTooFar } from '../../utils/neighborhoodEditorState.js'
import { focusField } from '../../utils/newsEditorState.js'
import {
  DESCRIPTION_MAX,
  EMPTY_PLACE,
  findTwin,
  newSlot,
  placeChecklist,
  placeProblem,
  placeToForm,
  placeToPayload,
  readCoordinates,
} from '../../utils/placeEditorState.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/admin/map/mapAdmin.css'
import '../../components/news/noticias.css'
import '../../components/map/mapa.css'

export function AdminMapPlaceEditor() {
  const { id } = useParams()
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    fetchAdminMap()
      .then(({ places, categories }) => {
        const saved = places.find((place) => place.id === id)
        return id && !saved ? { status: 'missing' } : { status: 'ready', saved, places, categories }
      })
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
      <div className="na" aria-busy="true" aria-label="Cargando el lugar">
        <div className="na-skel" style={{ height: 52 }} />
        <div className="na-editor">
          <div className="na-skel" style={{ height: 620 }} />
          <div className="na-skel" style={{ height: 320 }} />
        </div>
      </div>
    )
  }
  if (state.status !== 'ready') {
    return (
      <div className="na na-card na-empty">
        <h1>{state.status === 'error' ? 'No se pudo abrir el lugar' : 'Ese lugar no existe o fue eliminado'}</h1>
        {state.message ? <p>{state.message}</p> : null}
        <Link to={ROUTES.adminMap} className="na-btn na-btn--ink">
          Volver al mapa
        </Link>
      </div>
    )
  }
  return <PlaceForm key={id || 'nuevo'} saved={state.saved} places={state.places} layers={state.categories} />
}

function CoordinatesField({ onPlace }) {
  const [text, setText] = useState('')
  const found = readCoordinates(text)
  return (
    <label className="na-label">
      Pegar coordenadas de Google Maps (opcional)
      <input
        className="na-input"
        value={text}
        placeholder="-26.23041, -65.28257"
        onChange={(event) => {
          setText(event.target.value)
          const point = readCoordinates(event.target.value)
          if (point) onPlace(point.lat, point.lng)
        }}
      />
      <span className="na-hint" role="status">
        {found ? 'Listo: la marca ya está ahí.' : text.trim() ? 'Tienen que ser dos números separados por una coma.' : 'En Google Maps, clic derecho sobre el lugar y tocá los números.'}
      </span>
    </label>
  )
}

function HoursField({ hours, onChange }) {
  const patch = (index, next) => onChange(hours.map((slot, i) => (i === index ? { ...slot, ...next } : slot)))
  return (
    <section className="na-card">
      <div className="na-toolbar">
        <h2 id="mp-hours" tabIndex={-1}>
          Horarios
        </h2>
        <button type="button" className="na-btn" disabled={hours.length >= 8} onClick={() => onChange([...hours, newSlot()])}>
          <Plus size={17} aria-hidden /> Agregar horario
        </button>
      </div>
      <p className="na-hint">
        {hours.length
          ? 'Si corta al mediodía o cambia los sábados, agregá otro horario. Para las 24 horas, poné la misma hora en los dos.'
          : 'Con horario cargado, el mapa dice si está abierto o cerrado en ese momento.'}
      </p>
      {hours.map((slot, i) => (
        <div key={i} id={`mp-slot-${i}`} tabIndex={-1} className="na-alert" role="group" aria-label={`Horario ${i + 1}`}>
          <div className="na-toolbar">
            <div className="na-chips" role="group" aria-label="Días">
              {WEEKDAYS.map((day) => (
                <button
                  key={day.value}
                  type="button"
                  aria-pressed={slot.days.includes(day.value)}
                  aria-label={day.label}
                  onClick={() =>
                    patch(i, { days: slot.days.includes(day.value) ? slot.days.filter((d) => d !== day.value) : [...slot.days, day.value].sort() })
                  }
                >
                  {day.short.charAt(0).toUpperCase() + day.short.slice(1)}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="na-icon"
              aria-label={`Quitar horario ${i + 1}`}
              title="Quitar"
              onClick={() => onChange(hours.filter((_, n) => n !== i))}
            >
              <Trash2 size={18} aria-hidden />
            </button>
          </div>
          <div className="na-two">
            <label className="na-label">
              Abre
              <input type="time" className="na-input" value={slot.open} onChange={(event) => patch(i, { open: event.target.value })} />
            </label>
            <label className="na-label">
              Cierra
              <input type="time" className="na-input" value={slot.close} onChange={(event) => patch(i, { close: event.target.value })} />
            </label>
          </div>
        </div>
      ))}
    </section>
  )
}

function PlaceForm({ saved, places, layers }) {
  const navigate = useNavigate()
  const location = useLocation()
  const back = `${ROUTES.adminMap}${location.state?.search || ''}`
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? placeToForm(saved) : EMPTY_PLACE))
  const [form, setForm] = useState(base)
  const [busy, setBusy] = useState('')
  const [uploading, setUploading] = useState(false)
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(null)

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  const onField = (key) => (event) => patch({ [key]: event.target.value })
  const place = (lat, lng) => patch({ lat: Number(lat.toFixed(7)), lng: Number(lng.toFixed(7)) })
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  useUnsavedGuard(dirty || uploading, setLeaving)

  const loadServer = useCallback((next) => {
    setServer(next)
    setBase(placeToForm(next))
    setForm(placeToForm(next))
  }, [])

  const persist = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const payload = placeToPayload(form)
      if (server) {
        loadServer(await updateMapPlace(server.id, { ...payload, expectedUpdatedAt: server.updatedAt, forceOverwrite }))
        notify('success', payload.isVisible ? 'Cambios guardados. Ya se ven en el sitio.' : 'Cambios guardados. El lugar sigue oculto.')
      } else {
        const next = await createMapPlace(payload)
        navigate(back, {
          replace: true,
          state: { flash: next.isVisible ? `«${next.name}» ya está en el mapa.` : `«${next.name}» quedó guardado, sin mostrarse.` },
        })
      }
    },
    [back, form, loadServer, navigate, notify, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => {
      const latest = (await fetchAdminMap()).places.find((item) => item.id === server.id)
      if (!latest) throw new Error('El lugar ya no existe.')
      loadServer(latest)
    },
    persistContent: persist,
    entityLabel: 'este lugar',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const problem = placeProblem(form)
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
      await deleteMapPlace(server.id)
      navigate(back, { replace: true, state: { flash: 'Lugar eliminado.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  const checklist = placeChecklist(form)
  const placed = isPlaced(form)
  const layer = layers.find((item) => item.slug === form.categorySlug)
  const twin = findTwin(places, form.name, server?.id)
  const review = Boolean(server?.needsReview)
  const locked = Boolean(busy) || uploading
  const saveState = busy === 'save' ? 'Guardando…' : uploading ? 'Subiendo la foto…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''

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
        title="¿Eliminar este lugar?"
        description={`Se borra «${base.name}» del mapa. No se puede deshacer.${
          saved?.events ? ` ${saved.events === 1 ? 'Un evento lo señala y se queda' : `${saved.events} eventos lo señalan y se quedan`} sin mapa.` : ''
        }`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={back} className="na-icon" aria-label="Volver a los lugares">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? 'Editar lugar' : 'Nuevo lugar'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {server?.isVisible ? (
            <a href={`${ROUTES.map}?lugar=${encodeURIComponent(server.slug)}`} target="_blank" rel="noreferrer" className="na-btn">
              <ExternalLink size={17} aria-hidden /> Ver en el sitio
            </a>
          ) : null}
          <button type="button" className="na-btn na-btn--ink" disabled={locked || (Boolean(server) && !dirty && !review)} onClick={save}>
            {!server ? 'Publicar' : review && !dirty ? 'Está todo bien' : 'Guardar cambios'}
          </button>
        </div>
      </header>

      {review ? (
        <p className="na-warn">
          Este lugar vino de fábrica: su ubicación es aproximada y su horario, supuesto. Corregí lo que haga falta y guardá. Hasta entonces, el sitio avisa
          que la ubicación es aproximada y no muestra el horario.
        </p>
      ) : null}

      <fieldset className="na-editor" disabled={busy === 'save'}>
        <div className="na-main">
          <section className="na-card">
            <label className="na-label">
              Nombre
              <input
                id="mp-name"
                className="na-input na-title"
                maxLength={180}
                value={form.name}
                placeholder="Cómo se llama el lugar"
                onChange={onField('name')}
              />
            </label>
            {twin ? (
              <p className="na-warn">
                Ya hay otro lugar llamado así. Si es el mismo, conviene dejar uno solo:{' '}
                <Link to={ROUTES.adminMapEdit(twin.id)}>abrir el otro</Link>.
              </p>
            ) : null}
            <div id="mp-layer" tabIndex={-1} className="na-label">
              Capa
              <div className="na-chips" role="group" aria-label="Capa">
                {layers.map((item) => (
                  <button key={item.slug} type="button" aria-pressed={form.categorySlug === item.slug} onClick={() => patch({ categorySlug: item.slug })}>
                    <span className="na-chip-icon">
                      <MapGlyph icon={item.icon} size={16} />
                    </span>{' '}
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
            <label className="na-label">
              Descripción (opcional)
              <textarea
                className="na-input"
                rows={3}
                maxLength={DESCRIPTION_MAX}
                value={form.description}
                placeholder="Qué es o qué trámites se hacen ahí"
                onChange={onField('description')}
              />
            </label>
          </section>

          <section className="na-card">
            <h2 id="mp-map" tabIndex={-1}>
              Dónde queda
            </h2>
            <p className="na-hint">{placed ? 'Tocá el mapa o arrastrá la marca para corregir el punto.' : 'Tocá el mapa en la entrada del lugar.'}</p>
            <MiniMap
              lat={form.lat ?? TOWN.lat}
              lng={form.lng ?? TOWN.lng}
              color={layer?.color}
              icon={layer?.icon}
              zoom={placed ? 17 : 15}
              marked={placed}
              className="na-map"
              onPick={place}
              draggable
              onDrag={place}
            />
            {isTooFar(form) ? <p className="na-warn">Ese punto queda a más de 60 km de Trancas. Revisá que sea el correcto.</p> : null}
            <div className="na-two na-two--stack">
              <label className="na-label">
                Dirección
                <input
                  id="mp-address"
                  className="na-input"
                  maxLength={220}
                  value={form.address}
                  placeholder="Av. Hipólito Yrigoyen 500"
                  onChange={onField('address')}
                />
              </label>
              <CoordinatesField onPlace={place} />
            </div>
          </section>

          <HoursField hours={form.hours} onChange={(hours) => patch({ hours })} />

          <section className="na-card">
            <h2>Contacto</h2>
            <div className="na-two">
              <label className="na-label">
                Teléfono (opcional)
                <input id="mp-phone" type="tel" className="na-input" maxLength={40} value={form.phone} placeholder="381 123 4567" onChange={onField('phone')} />
              </label>
              <label className="na-label">
                WhatsApp (opcional)
                <input
                  id="mp-whatsapp"
                  type="tel"
                  className="na-input"
                  maxLength={40}
                  value={form.whatsapp}
                  placeholder="381 123 4567"
                  onChange={onField('whatsapp')}
                />
              </label>
            </div>
            <label className="na-label">
              Enlace «Más información» (opcional)
              <input
                id="mp-link"
                className="na-input"
                maxLength={220}
                value={form.internalPath}
                placeholder="/services o https://www.ejemplo.com"
                onChange={onField('internalPath')}
              />
            </label>
          </section>

          <section className="na-card">
            <h2>Foto</h2>
            <FlyerField
              id="mp-photo"
              noun="foto"
              hint="Arrastrala acá o elegila. Queda mejor horizontal."
              value={form.imageUrl}
              onChange={(imageUrl) => patch({ imageUrl })}
              disabled={busy === 'save'}
              onBusy={setUploading}
              notify={notify}
            />
          </section>
        </div>

        <aside className="na-aside" aria-label="Publicación">
          <section className="na-card">
            <h2>Publicación</h2>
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
            <label className="na-check">
              <input type="checkbox" checked={form.isVisible} onChange={(event) => patch({ isVisible: event.target.checked })} />
              <span>
                <b>Mostrar en el mapa</b>
                <small>Sin marcar, queda guardado pero nadie lo ve.</small>
              </span>
            </label>
          </section>

          <section className="na-card">
            <h2>Así lo ven los vecinos</h2>
            {form.name.trim() && layer ? (
              <div className="nt na-placeview" inert>
                <PlaceCard place={{ ...form, lat: form.lat ?? TOWN.lat, lng: form.lng ?? TOWN.lng }} category={layer} />
              </div>
            ) : (
              <p className="na-hint">Con el nombre y la capa, acá aparece la ficha del mapa.</p>
            )}
          </section>

          {server ? (
            <button type="button" className="na-btn na-btn--danger" disabled={locked} onClick={() => setDeleting(true)}>
              Eliminar lugar
            </button>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
