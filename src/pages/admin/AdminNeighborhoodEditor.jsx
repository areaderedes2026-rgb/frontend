import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleAlert, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { INFO_ICONS } from '../../components/neighborhood/infoIcons.js'
import { AlertCard, InfoTile, WasteCard } from '../../components/neighborhood/NeighborhoodCards.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { WEEKDAYS, alertState, currentAlerts } from '../../data/neighborhoodsContent.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { deleteNeighborhood, fetchNeighborhoodsContent, saveNeighborhood } from '../../services/neighborhoodsService.js'
import { ROUTES } from '../../utils/constants.js'
import {
  EMPTY_NEIGHBORHOOD,
  TOWN,
  isPlaced,
  isTooFar,
  neighborhoodChecklist,
  neighborhoodProblem,
  neighborhoodToForm,
  neighborhoodToPayload,
  newAlert,
  newInfo,
} from '../../utils/neighborhoodEditorState.js'
import { focusField } from '../../utils/newsEditorState.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/news/noticias.css'
import '../../components/neighborhood/barrio.css'

const ALERT_STATES = {
  active: ['Se ve ahora', 'na-state--ok'],
  scheduled: ['Programado', 'na-state--scheduled'],
  ended: ['Terminó: ya no se muestra', ''],
}

const findHood = async (id) => (await fetchNeighborhoodsContent()).neighborhoods.find((hood) => hood.id === id)

export function AdminNeighborhoodEditor() {
  const { id } = useParams()
  const [state, setState] = useState({ status: id ? 'loading' : 'ready' })

  useEffect(() => {
    if (!id) return undefined
    let cancelled = false
    findHood(id)
      .then((saved) => (saved ? { status: 'ready', saved } : { status: 'missing' }))
      .catch((error) => ({ status: 'error', message: error.message }))
      .then((next) => {
        if (!cancelled) setState(next)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (id && state.status === 'loading') {
    return (
      <div className="na" aria-busy="true" aria-label="Cargando el barrio">
        <div className="na-skel" style={{ height: 52 }} />
        <div className="na-editor">
          <div className="na-skel" style={{ height: 620 }} />
          <div className="na-skel" style={{ height: 320 }} />
        </div>
      </div>
    )
  }
  if (id && !state.saved) {
    return (
      <div className="na na-card na-empty">
        <h1>{state.status === 'error' ? 'No se pudo abrir el barrio' : 'Ese barrio no existe o fue eliminado'}</h1>
        {state.message ? <p>{state.message}</p> : null}
        <Link to={ROUTES.adminBarrios} className="na-btn na-btn--ink">
          Volver a Barrios
        </Link>
      </div>
    )
  }
  return <NeighborhoodForm key={id || 'nuevo'} saved={state.saved} />
}

function NeighborhoodForm({ saved }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? neighborhoodToForm(saved) : EMPTY_NEIGHBORHOOD))
  const [form, setForm] = useState(base)
  const [busy, setBusy] = useState('')
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(() =>
    location.state?.flash ? { variant: 'success', message: location.state.flash } : null,
  )

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  const patchWaste = (next) => setForm((prev) => ({ ...prev, waste: { ...prev.waste, ...next } }))
  const patchAlert = (index, next) =>
    setForm((prev) => ({ ...prev, alerts: prev.alerts.map((alert, i) => (i === index ? { ...alert, ...next } : alert)) }))
  const patchInfo = (index, next) =>
    setForm((prev) => ({ ...prev, info: prev.info.map((info, i) => (i === index ? { ...info, ...next } : info)) }))
  const place = (lat, lng) => patch({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) })
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  useUnsavedGuard(dirty, setLeaving)

  const loadServer = useCallback((hood) => {
    setServer(hood)
    setBase(neighborhoodToForm(hood))
    setForm(neighborhoodToForm(hood))
  }, [])

  const persist = useCallback(
    async (options) => {
      const next = await saveNeighborhood(neighborhoodToPayload(form), server || null, options)
      if (server) {
        loadServer(next)
        notify('success', 'Cambios guardados. Ya se ven en el sitio.')
      } else {
        navigate(ROUTES.adminBarrios, { replace: true, state: { flash: `«${next.name}» ya está en el sitio.` } })
      }
    },
    [form, loadServer, navigate, notify, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => {
      const latest = await findHood(server.id)
      if (!latest) throw new Error('El barrio ya no existe.')
      loadServer(latest)
    },
    persistContent: persist,
    entityLabel: 'este barrio',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  const checklist = neighborhoodChecklist(form)

  async function save() {
    const missing = checklist.find((item) => item.required && !item.done)
    const problem = missing
      ? { id: missing.id, message: missing.id === 'be-map' ? 'Marcá en el mapa dónde queda el barrio.' : 'Falta el nombre del barrio.' }
      : neighborhoodProblem(form)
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
      await deleteNeighborhood(server.id)
      navigate(ROUTES.adminBarrios, { replace: true, state: { flash: 'Barrio eliminado.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  function toggleDay(day) {
    const { days } = form.waste
    patchWaste({ days: days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort() })
  }

  const placed = isPlaced(form)
  const alerts = currentAlerts(form.alerts.filter((alert) => alert.title.trim()))
  const infos = form.info.filter((info) => info.title.trim())
  const saveState = busy === 'save' ? 'Guardando…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''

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
        title="¿Eliminar este barrio?"
        description={`Se borra «${base.name}» con su recolección y sus avisos, y los vecinos ya no lo pueden elegir. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={ROUTES.adminBarrios} className="na-icon" aria-label="Volver a Barrios">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? 'Editar barrio' : 'Nuevo barrio'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {server ? (
            <a href="/#tu-barrio" target="_blank" rel="noreferrer" className="na-btn">
              <ExternalLink size={17} aria-hidden /> Ver en el sitio
            </a>
          ) : null}
          <button type="button" className="na-btn na-btn--ink" disabled={Boolean(busy) || (Boolean(server) && !dirty)} onClick={save}>
            {server ? 'Guardar cambios' : 'Publicar'}
          </button>
        </div>
      </header>

      <fieldset className="na-editor" disabled={busy === 'save'}>
        <div className="na-main">
          <section className="na-card">
            <label className="na-label">
              Nombre
              <input
                id="be-name"
                className="na-input na-title"
                maxLength={80}
                value={form.name}
                placeholder="Cómo se llama el barrio"
                onChange={(event) => patch({ name: event.target.value })}
              />
            </label>
          </section>

          <section className="na-card">
            <h2 id="be-map" tabIndex={-1}>
              Dónde queda
            </h2>
            <p className="na-hint">
              {placed
                ? 'Tocá el mapa o arrastrá la marca para corregir el punto. Desde ahí se miden las distancias.'
                : 'Tocá el mapa en el centro del barrio para marcarlo.'}
            </p>
            <MiniMap
              lat={form.lat ?? TOWN.lat}
              lng={form.lng ?? TOWN.lng}
              icon="home"
              marked={placed}
              className="na-map"
              onPick={place}
              draggable
              onDrag={place}
            />
            {isTooFar(form) ? <p className="na-warn">Ese punto queda a más de 60 km de Trancas. Revisá que sea el correcto.</p> : null}
          </section>

          <section className="na-card">
            <h2 id="be-waste" tabIndex={-1}>
              Recolección de residuos
            </h2>
            <div className="na-chips" role="group" aria-label="Días de recolección">
              {WEEKDAYS.map((d) => (
                <button key={d.value} type="button" aria-pressed={form.waste.days.includes(d.value)} onClick={() => toggleDay(d.value)}>
                  {d.label.charAt(0).toUpperCase() + d.label.slice(1)}
                </button>
              ))}
            </div>
            <div className="na-two">
              <label className="na-label">
                Hora en que pasa
                <input type="time" className="na-input" value={form.waste.time} onChange={(event) => patchWaste({ time: event.target.value })} />
              </label>
              <label className="na-label">
                Nota (opcional)
                <input
                  className="na-input"
                  maxLength={160}
                  value={form.waste.note}
                  placeholder="Sacá la bolsa una hora antes"
                  onChange={(event) => patchWaste({ note: event.target.value })}
                />
              </label>
            </div>
            <p className="na-hint">Sin días marcados, la recolección no se muestra en el sitio.</p>
          </section>

          <section className="na-card">
            <div className="na-toolbar">
              <h2>Avisos</h2>
              <button type="button" className="na-btn" disabled={form.alerts.length >= 20} onClick={() => patch({ alerts: [...form.alerts, newAlert()] })}>
                <Plus size={17} aria-hidden /> Agregar aviso
              </button>
            </div>
            {form.alerts.length ? null : (
              <p className="na-hint">Cortes de agua o luz, calles cerradas, operativos. Lo ven quienes eligieron este barrio.</p>
            )}
            {form.alerts.map((alert, i) => {
              const [label, tone] = ALERT_STATES[alertState(alert)]
              return (
                <div key={alert.id} className="na-alert">
                  <div className="na-toolbar">
                    <span className={`na-state ${tone}`}>{label}</span>
                    <button
                      type="button"
                      className="na-icon"
                      aria-label={`Quitar aviso ${i + 1}`}
                      title="Quitar"
                      onClick={() => patch({ alerts: form.alerts.filter((_, n) => n !== i) })}
                    >
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </div>
                  <label className="na-label">
                    Título
                    <input
                      id={`be-alert-${i}`}
                      className="na-input"
                      maxLength={140}
                      value={alert.title}
                      placeholder="Corte de agua programado"
                      onChange={(event) => patchAlert(i, { title: event.target.value })}
                    />
                  </label>
                  <label className="na-label">
                    Detalle (opcional)
                    <textarea
                      className="na-input"
                      rows={2}
                      maxLength={220}
                      value={alert.detail}
                      placeholder="Qué calles abarca y qué conviene hacer"
                      onChange={(event) => patchAlert(i, { detail: event.target.value })}
                    />
                  </label>
                  <div className="na-two">
                    <label className="na-label">
                      Empieza
                      <input
                        type="datetime-local"
                        className="na-input"
                        value={alert.startAt}
                        onChange={(event) => patchAlert(i, { startAt: event.target.value })}
                      />
                    </label>
                    <label className="na-label">
                      Termina
                      <input
                        id={`be-alert-end-${i}`}
                        type="datetime-local"
                        className="na-input"
                        min={alert.startAt || undefined}
                        value={alert.endAt}
                        onChange={(event) => patchAlert(i, { endAt: event.target.value })}
                      />
                    </label>
                  </div>
                  {alert.endAt ? null : (
                    <p className="na-hint">
                      {alert.startAt ? 'Sin fin, se deja de mostrar cuando termina ese día.' : 'Sin fechas, se muestra hasta que lo quites.'}
                    </p>
                  )}
                </div>
              )
            })}
          </section>

          <section className="na-card">
            <div className="na-toolbar">
              <h2>Información útil</h2>
              <button type="button" className="na-btn" disabled={form.info.length >= 12} onClick={() => patch({ info: [...form.info, newInfo()] })}>
                <Plus size={17} aria-hidden /> Agregar información
              </button>
            </div>
            {form.info.length ? null : (
              <p className="na-hint">
                Lo que el vecino necesite saber y no vence: teléfono del centro vecinal, horario del colectivo, puntos de reciclado. Cada una es
                una tarjeta en el inicio.
              </p>
            )}
            {form.info.map((info, i) => (
              <div key={info.id} className="na-alert">
                <div className="na-toolbar">
                  <div className="na-icons" role="group" aria-label="Ícono">
                    {INFO_ICONS.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={info.icon === item.value}
                        aria-label={item.label}
                        title={item.label}
                        onClick={() => patchInfo(i, { icon: item.value })}
                      >
                        <item.Icon size={18} aria-hidden />
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="na-icon"
                    aria-label={`Quitar información ${i + 1}`}
                    title="Quitar"
                    onClick={() => patch({ info: form.info.filter((_, n) => n !== i) })}
                  >
                    <Trash2 size={18} aria-hidden />
                  </button>
                </div>
                <label className="na-label">
                  Título
                  <input
                    id={`be-info-${i}`}
                    className="na-input"
                    maxLength={100}
                    value={info.title}
                    placeholder="Centro vecinal"
                    onChange={(event) => patchInfo(i, { title: event.target.value })}
                  />
                </label>
                <label className="na-label">
                  Texto (opcional)
                  <textarea
                    className="na-input"
                    rows={2}
                    maxLength={300}
                    value={info.detail}
                    placeholder="Dirección, días y horarios"
                    onChange={(event) => patchInfo(i, { detail: event.target.value })}
                  />
                </label>
                <label className="na-label">
                  Teléfono o enlace (opcional)
                  <input
                    id={`be-info-link-${i}`}
                    className="na-input"
                    maxLength={300}
                    value={info.link}
                    placeholder="381 123 4567 o www.ejemplo.com"
                    onChange={(event) => patchInfo(i, { link: event.target.value })}
                  />
                </label>
              </div>
            ))}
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
              <input type="checkbox" checked={form.featured} onChange={(event) => patch({ featured: event.target.checked })} />
              <span>
                <b>Mostrar entre los primeros</b>
                <small>Aparece como botón directo. Los demás se eligen desde la lista.</small>
              </span>
            </label>
          </section>

          <section className="na-card">
            <h2>Así lo ven los vecinos</h2>
            {alerts.length || infos.length || form.waste.days.length ? (
              <div className="tb-cards nt na-hoodview" inert>
                {alerts.map((alert) => (
                  <AlertCard key={alert.id} alert={alert} />
                ))}
                <WasteCard waste={form.waste} />
                {infos.map((info) => (
                  <InfoTile key={info.id} info={info} />
                ))}
              </div>
            ) : (
              <p className="na-hint">Lo que cargues aparece acá tal como se ve en el inicio. Las obras asignadas al barrio y el centro de salud más cercano se suman solos.</p>
            )}
          </section>

          {server ? (
            <button type="button" className="na-btn na-btn--danger" disabled={Boolean(busy)} onClick={() => setDeleting(true)}>
              Eliminar barrio
            </button>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
