import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleAlert, ExternalLink, Trash2 } from 'lucide-react'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { CoordinatesField } from '../../components/admin/map/CoordinatesField.jsx'
import { NewsPicker } from '../../components/admin/news/NewsPicker.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { PhotoListField } from '../../components/admin/works/PhotoListField.jsx'
import { ProgressSection } from '../../components/admin/works/ProgressSection.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { WorkCard } from '../../components/works/WorkCard.jsx'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { WORK_STATUSES, WORK_TYPES, workStatusMeta } from '../../data/worksCatalog.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useNewsList } from '../../hooks/useNewsList.js'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { createWork, deleteWork, fetchAdminWork, updateWork } from '../../services/worksService.js'
import { ROUTES } from '../../utils/constants.js'
import { TOWN, isPlaced, isTooFar } from '../../utils/neighborhoodEditorState.js'
import { focusField } from '../../utils/newsEditorState.js'
import {
  DESCRIPTION_MAX,
  EMPTY_WORK,
  MAX_GALLERY,
  MAX_NEWS,
  workChecklist,
  workProblem,
  workToForm,
  workToPayload,
} from '../../utils/workEditorState.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/admin/map/mapAdmin.css'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'
import '../../components/admin/works/worksAdmin.css'

export function AdminWorkEditor() {
  const { id } = useParams()
  const [state, setState] = useState(() => ({ status: id ? 'loading' : 'ready' }))

  useEffect(() => {
    if (!id) return undefined
    let cancelled = false
    fetchAdminWork(id)
      .then((saved) => ({ status: 'ready', saved }))
      .catch((error) => ({ status: 'error', message: error.message }))
      .then((next) => {
        if (!cancelled) setState(next)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (id && state.status !== 'error' && state.saved?.id !== id) {
    return (
      <div className="na" aria-busy="true" aria-label="Cargando la obra">
        <div className="na-skel" style={{ height: 52 }} />
        <div className="na-editor">
          <div className="na-skel" style={{ height: 620 }} />
          <div className="na-skel" style={{ height: 420 }} />
        </div>
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <div className="na na-card na-empty">
        <h1>No se pudo abrir la obra</h1>
        <p>{state.message}</p>
        <Link to={ROUTES.adminWorks} className="na-btn na-btn--ink">
          Volver a Obras
        </Link>
      </div>
    )
  }
  return <WorkForm key={id || 'nueva'} saved={id ? state.saved : null} />
}

function HoodsField({ ids, onChange }) {
  const { neighborhoods, status } = useNeighborhood()
  if (status === 'loading') return <p className="na-hint">Cargando los barrios…</p>
  const known = neighborhoods.map((hood) => ({ id: hood.id, name: hood.name }))
  // Un barrio que se borró sigue asignado hasta que se lo quita.
  const gone = status === 'ready' ? ids.filter((id) => !known.some((hood) => hood.id === id)).map((id) => ({ id, name: `${id} (ya no existe)` })) : []
  if (!known.length && !gone.length) return <p className="na-hint">No se pudo cargar la lista de barrios. Lo que ya estaba elegido se mantiene.</p>
  return (
    <div className="na-chips" role="group" aria-label="Barrios">
      {[...known, ...gone].map((hood) => (
        <button
          key={hood.id}
          type="button"
          aria-pressed={ids.includes(hood.id)}
          onClick={() => onChange(ids.includes(hood.id) ? ids.filter((other) => other !== hood.id) : [...ids, hood.id])}
        >
          {hood.name}
        </button>
      ))}
    </div>
  )
}

function WorkForm({ saved }) {
  const navigate = useNavigate()
  const location = useLocation()
  const listSearch = location.state?.search || ''
  const back = `${ROUTES.adminWorks}${listSearch}`
  const news = useNewsList({ admin: true })
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? workToForm(saved) : EMPTY_WORK))
  const [form, setForm] = useState(base)
  const [busy, setBusy] = useState('')
  const [uploads, setUploads] = useState({})
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(() => (location.state?.flash ? { variant: 'success', message: location.state.flash } : null))

  const uploading = Object.values(uploads).some(Boolean)
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(base), [form, base])
  const patch = (next) => setForm((prev) => ({ ...prev, ...next }))
  const onField = (key) => (event) => patch({ [key]: event.target.value })
  const place = (lat, lng) => patch({ lat: Number(lat.toFixed(7)), lng: Number(lng.toFixed(7)) })
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])

  useUnsavedGuard(dirty || uploading, setLeaving)

  const loadServer = useCallback((next) => {
    setServer(next)
    setBase(workToForm(next))
    setForm(workToForm(next))
  }, [])

  /** Un avance se guarda aparte: no toca lo que se está escribiendo, salvo el estado si lo cambió. */
  function onProgressSaved(next) {
    const fresh = workToForm(next)
    const sameContent = JSON.stringify({ ...fresh, status: '' }) === JSON.stringify({ ...base, status: '' })
    // Si otra persona cambió la obra mientras tanto, se conserva la fecha vieja para que el próximo guardado avise.
    setServer({ ...next, updatedAt: sameContent ? next.updatedAt : server.updatedAt })
    if (fresh.status !== base.status) {
      setBase((prev) => ({ ...prev, status: fresh.status }))
      patch({ status: fresh.status })
    }
  }

  const persist = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const payload = workToPayload(form)
      if (server) {
        loadServer(await updateWork(server.id, { ...payload, expectedUpdatedAt: server.updatedAt, forceOverwrite }))
        notify('success', payload.isVisible ? 'Cambios guardados. Ya se ven en el sitio.' : 'Cambios guardados. La obra sigue oculta.')
        return
      }
      const created = await createWork(payload)
      navigate(ROUTES.adminWorksEdit(created.id), {
        replace: true,
        state: {
          search: listSearch,
          flash: created.isVisible ? 'Obra publicada. Ya podés cargar sus avances.' : 'Obra guardada, sin mostrarse. Ya podés cargar sus avances.',
        },
      })
    },
    [form, listSearch, loadServer, navigate, notify, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => loadServer(await fetchAdminWork(server.id)),
    persistContent: persist,
    entityLabel: 'esta obra',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const problem = workProblem(form)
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
      await deleteWork(server.id)
      navigate(back, { replace: true, state: { flash: 'Obra eliminada.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  const checklist = workChecklist(form)
  const placed = isPlaced(form)
  const locked = Boolean(busy) || uploading
  const saveState = busy === 'save' ? 'Guardando…' : uploading ? 'Subiendo fotos…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''
  const mainLabel = !form.isVisible ? 'Guardar oculta' : server && base.isVisible ? 'Guardar cambios' : 'Publicar'
  const preview = {
    ...workToPayload(form),
    id: 'previa',
    slug: 'previa',
    title: form.title.trim() || 'Nombre de la obra',
    status: form.status || 'planificada',
    progress: server?.progress ?? null,
    updates: server?.updates || [],
  }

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
        title="¿Eliminar esta obra?"
        description={`Se borra «${base.title}» con todos sus avances, y su enlace deja de funcionar. No se puede deshacer. Si solo querés que no se vea, podés ocultarla.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={back} className="na-icon" aria-label="Volver a Obras">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? 'Editar obra' : 'Nueva obra'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {server?.isVisible ? (
            <a href={ROUTES.workDetail(server.slug)} target="_blank" rel="noreferrer" className="na-btn">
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
              Nombre
              <textarea
                id="we-title"
                className="na-input na-title"
                rows={1}
                maxLength={220}
                value={form.title}
                placeholder="Pavimentación del barrio…"
                onChange={(event) => patch({ title: event.target.value.replace(/\n/g, ' ') })}
              />
            </label>
            <div id="we-status" tabIndex={-1} className="na-label">
              Estado
              <div className="na-chips" role="group" aria-label="Estado">
                {WORK_STATUSES.map((s) => (
                  <button key={s.id} type="button" aria-pressed={form.status === s.id} onClick={() => patch({ status: s.id })}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <label className="na-label">
              Descripción
              <textarea
                id="we-description"
                className="na-input"
                rows={5}
                maxLength={DESCRIPTION_MAX}
                value={form.description}
                placeholder="Qué se va a hacer y a quiénes les sirve"
                onChange={onField('description')}
              />
            </label>
          </section>

          {server ? (
            <ProgressSection work={server} disabled={Boolean(busy)} onSaved={onProgressSaved} notify={notify} />
          ) : (
            <section className="na-card">
              <h2>Avances</h2>
              <p className="na-hint">Guardá la obra y acá vas a poder cargar sus avances, con porcentaje y fotos.</p>
            </section>
          )}

          <section className="na-card">
            <h2>Foto principal</h2>
            <FlyerField
              id="we-photo"
              noun="foto"
              hint="Arrastrala acá o elegila. Queda mejor horizontal."
              value={form.imageUrl}
              onChange={(imageUrl) => patch({ imageUrl })}
              disabled={busy === 'save'}
              onBusy={(value) => setUploads((prev) => ({ ...prev, cover: value }))}
              notify={notify}
            />
          </section>

          <section className="na-card">
            <h2>Galería</h2>
            <PhotoListField
              id="we-gallery"
              photos={form.galleryUrls}
              max={MAX_GALLERY}
              disabled={busy === 'save'}
              onChange={(apply) => setForm((prev) => ({ ...prev, galleryUrls: apply(prev.galleryUrls) }))}
              onBusy={(value) => setUploads((prev) => ({ ...prev, gallery: value }))}
              notify={notify}
            />
          </section>

          <section className="na-card">
            <h2 id="we-map" tabIndex={-1}>
              Dónde queda
            </h2>
            <label className="na-label">
              Lugar
              <input
                className="na-input"
                maxLength={180}
                value={form.locationLabel}
                placeholder="Complejo Deportivo, Av. San Martín al 300"
                onChange={onField('locationLabel')}
              />
            </label>
            <div id="we-hoods" tabIndex={-1} className="na-label">
              Barrios
              <HoodsField ids={form.neighborhoodIds} onChange={(neighborhoodIds) => patch({ neighborhoodIds })} />
              <span className="na-hint">La obra aparece cuando un vecino elige su barrio en el inicio.</span>
            </div>
            <p className="na-hint">{placed ? 'Tocá el mapa o arrastrá la marca para corregir el punto.' : 'Tocá el mapa donde está la obra. Sin marcar, no aparece en el mapa.'}</p>
            <MiniMap
              lat={form.lat ?? TOWN.lat}
              lng={form.lng ?? TOWN.lng}
              color={workStatusMeta(form.status).pin}
              icon="cone"
              zoom={placed ? 16 : 14}
              marked={placed}
              className="na-map"
              onPick={place}
              draggable
              onDrag={place}
            />
            {isTooFar(form) ? <p className="na-warn">Ese punto queda a más de 60 km de Trancas. Revisá que sea el correcto.</p> : null}
            <CoordinatesField onPlace={place} />
            {placed ? (
              <button type="button" className="na-btn na-btn--quiet" onClick={() => patch({ lat: null, lng: null })}>
                <Trash2 size={16} aria-hidden /> Quitar del mapa
              </button>
            ) : null}
          </section>

          <section className="na-card">
            <h2>Noticias de esta obra</h2>
            {news.loading ? (
              <p className="na-hint">Cargando las noticias…</p>
            ) : news.error ? (
              <p className="na-hint">No se pudieron cargar las noticias. Las que ya estaban elegidas se mantienen.</p>
            ) : (
              <NewsPicker ids={form.newsIds} onChange={(newsIds) => patch({ newsIds })} news={news.items} max={MAX_NEWS} label="Buscar noticias para sumar" />
            )}
          </section>
        </div>

        <aside className="na-aside" aria-label="Publicación">
          <section className="na-card">
            <h2>Publicación</h2>
            <div className="na-seg na-seg--full" role="group" aria-label="Quién la ve">
              {[
                [false, 'Oculta'],
                [true, 'Publicada'],
              ].map(([value, label]) => (
                <button key={label} type="button" aria-pressed={form.isVisible === value} onClick={() => patch({ isVisible: value })}>
                  {label}
                </button>
              ))}
            </div>
            <p className="na-hint">{form.isVisible ? 'Se ve en Obras, en su barrio y en el mapa.' : 'Solo se ve en este panel.'}</p>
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
              <input type="checkbox" checked={form.isFeatured} onChange={(event) => patch({ isFeatured: event.target.checked })} />
              <span>
                <b>Destacar</b>
                <small>Va primero. En el inicio entran tres obras.</small>
              </span>
            </label>
          </section>

          <section className="na-card">
            <h2>Datos</h2>
            <label className="na-label">
              Tipo de obra
              <select id="we-type" className="na-input" value={form.workType} onChange={onField('workType')}>
                <option value="" disabled>
                  Elegí uno
                </option>
                {WORK_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="na-label">
              Inicio
              <input id="we-start" type="date" className="na-input" value={form.startDate} onChange={onField('startDate')} />
            </label>
            <label className="na-label">
              {form.status === 'por_inaugurar' ? 'Inauguración' : form.status === 'finalizada' ? 'Terminó' : 'Final previsto'}
              <input id="we-end" type="date" className="na-input" min={form.startDate || undefined} value={form.endDate} onChange={onField('endDate')} />
            </label>
            <label className="na-label">
              A cargo de
              <input className="na-input" maxLength={180} value={form.areaName} onChange={onField('areaName')} />
            </label>
            <label className="na-label">
              Presupuesto (opcional)
              <input className="na-input" maxLength={120} value={form.budget} placeholder="$ 45.000.000" onChange={onField('budget')} />
            </label>
            <label className="na-label">
              Financiamiento (opcional)
              <input className="na-input" maxLength={220} value={form.fundingSource} placeholder="Fondos municipales" onChange={onField('fundingSource')} />
            </label>
            <p className="na-hint">Lo que no cargues no se muestra en el sitio.</p>
          </section>

          <section className="na-card">
            <h2>Así se ve la tarjeta</h2>
            <div className="nt na-workview" inert>
              <WorkCard work={preview} />
            </div>
          </section>

          {server ? (
            <button type="button" className="na-btn na-btn--danger" disabled={locked} onClick={() => setDeleting(true)}>
              Eliminar obra
            </button>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
