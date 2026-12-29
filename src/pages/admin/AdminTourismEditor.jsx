import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleAlert, ExternalLink, Trash2 } from 'lucide-react'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { CoordinatesField } from '../../components/admin/map/CoordinatesField.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { TypeField } from '../../components/admin/tourism/TypeField.jsx'
import { PhotoListField } from '../../components/admin/works/PhotoListField.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { PlaceCard } from '../../components/tourism/PlaceCard.jsx'
import { VenueCard } from '../../components/tourism/VenueCard.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { VENUE_KINDS, typesOf } from '../../data/tourismCatalog.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { tourismAdmin } from '../../services/tourismService.js'
import { ROUTES } from '../../utils/constants.js'
import { TOWN, isPlaced, isTooFar } from '../../utils/neighborhoodEditorState.js'
import { focusField } from '../../utils/newsEditorState.js'
import { TOURISM_LISTS, recordChecklist, recordProblem, recordToForm, recordToPayload, spotInLink } from '../../utils/tourismEditorState.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/admin/map/mapAdmin.css'
import '../../components/admin/tourism/tourismAdmin.css'
import '../../components/news/noticias.css'
import '../../components/tourism/turismo.css'

const MAX_GALLERY = 18

export function AdminTourismEditor() {
  const { kind, id } = useParams()
  if (!TOURISM_LISTS[kind]) return <Navigate to={ROUTES.adminTourism} replace />
  return <RecordEditor key={`${kind}-${id || 'nuevo'}`} kind={kind} id={id} />
}

function RecordEditor({ kind, id }) {
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    tourismAdmin[kind]
      .list()
      .then(({ items }) => {
        const saved = id ? items.find((item) => String(item.id) === id) : null
        return saved || !id ? { status: 'ready', saved, types: typesOf(items) } : { status: 'error', message: 'Puede que lo hayan eliminado.' }
      })
      .catch((error) => ({ status: 'error', message: error.message }))
      .then((next) => {
        if (!cancelled) setState(next)
      })
    return () => {
      cancelled = true
    }
  }, [kind, id])

  if (state.status === 'loading') {
    return (
      <div className="na" aria-busy="true" aria-label="Cargando">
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
        <h1>No se pudo abrir</h1>
        <p>{state.message}</p>
        <Link to={ROUTES.adminTourismList(kind)} className="na-btn na-btn--ink">
          Volver a {TOURISM_LISTS[kind].tab}
        </Link>
      </div>
    )
  }
  return <RecordForm kind={kind} saved={state.saved} types={state.types} />
}

function RecordForm({ kind, saved, types }) {
  const words = TOURISM_LISTS[kind]
  const { keys } = words
  const api = tourismAdmin[kind]
  const isPlace = kind === 'atractivos'
  const navigate = useNavigate()
  const location = useLocation()
  const listSearch = location.state?.search || ''
  const back = `${ROUTES.adminTourismList(kind)}${listSearch}`
  const [server, setServer] = useState(saved)
  const [base, setBase] = useState(() => (saved ? recordToForm(kind, saved) : words.empty))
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
  const placed = isPlaced(form)

  useUnsavedGuard(dirty || uploading, setLeaving)

  const loadServer = useCallback(
    (next) => {
      setServer(next)
      setBase(recordToForm(kind, next))
      setForm(recordToForm(kind, next))
    },
    [kind],
  )

  const persist = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const payload = recordToPayload(form)
      if (server) {
        loadServer(await api.update(server.id, { ...payload, expectedUpdatedAt: server.updatedAt, forceOverwrite }))
        notify('success', payload.isActive ? 'Cambios guardados. Ya se ven en el sitio.' : 'Cambios guardados. Sigue oculto.')
        return
      }
      const created = await api.create(payload)
      navigate(ROUTES.adminTourismEdit(kind, created.id), {
        replace: true,
        state: { search: listSearch, flash: created.isActive ? 'Publicado. Ya se ve en el sitio.' : 'Guardado, sin mostrarse en el sitio.' },
      })
    },
    [api, form, kind, listSearch, loadServer, navigate, notify, server],
  )

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => {
      const fresh = (await api.list()).items.find((item) => item.id === server.id)
      if (!fresh) throw new Error('Ya no existe: puede que lo hayan eliminado.')
      loadServer(fresh)
    },
    persistContent: persist,
    entityLabel: words.entity,
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const problem = recordProblem(kind, form)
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
      await api.remove(server.id)
      navigate(back, { replace: true, state: { flash: words.removed } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  function onLink(event) {
    const link = event.target.value
    const point = placed ? null : spotInLink(link)
    patch({ [keys.link]: link, ...point })
  }

  const checklist = recordChecklist(kind, form)
  const locked = Boolean(busy) || uploading
  const saveState = busy === 'save' ? 'Guardando…' : uploading ? 'Subiendo fotos…' : dirty ? 'Cambios sin guardar' : server ? 'Todo guardado' : ''
  const mainLabel = !form.isActive ? 'Guardar oculto' : server && base.isActive ? 'Guardar cambios' : 'Publicar'
  const preview = { ...recordToPayload(form), id: 'previa', slug: 'previa', name: form.name.trim() || words.namePlaceholder }
  const siteHref = server?.isActive ? (isPlace ? ROUTES.tourismPlaceDetail(server.slug) : `${VENUE_KINDS[kind].path}#local-${encodeURIComponent(server.id)}`) : ''
  const serviceOptions = [...new Set([...(words.services || []), ...(form.services || [])])]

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
        title={`¿Eliminar ${words.entity}?`}
        description={`Se borra «${base.name}» y no se puede deshacer. Si solo querés que no se vea, podés ocultarlo.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={back} className="na-icon" aria-label={`Volver a ${words.tab}`}>
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server ? words.edit : words.create}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {siteHref ? (
            <a href={siteHref} target="_blank" rel="noreferrer" className="na-btn">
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
                id="tu-name"
                className="na-input na-title"
                rows={1}
                maxLength={180}
                value={form.name}
                placeholder={words.namePlaceholder}
                onChange={(event) => patch({ name: event.target.value.replace(/\n/g, ' ') })}
              />
            </label>
            <TypeField id="tu-type" value={form.category} used={types} suggested={words.types} onChange={(category) => patch({ category })} />
            {isPlace ? (
              <label className="na-label">
                Bajada (una o dos frases)
                <textarea className="na-input" rows={2} maxLength={1200} value={form.shortDescription} placeholder="Lo que se lee en la tarjeta" onChange={onField('shortDescription')} />
              </label>
            ) : null}
            <label className="na-label">
              Descripción
              <textarea
                id="tu-text"
                className="na-input"
                rows={isPlace ? 9 : 5}
                maxLength={words.textMax}
                value={form[keys.text]}
                placeholder={isPlace ? 'Qué es, qué se puede hacer y su historia' : 'Qué ofrece y qué lo hace distinto'}
                onChange={onField(keys.text)}
              />
            </label>
          </section>

          <section className="na-card">
            <h2>{isPlace ? 'Foto principal' : 'Foto o logo'}</h2>
            <FlyerField
              id="tu-photo"
              noun="foto"
              hint={isPlace ? 'Arrastrala acá o elegila. Queda mejor horizontal.' : 'Arrastrala acá o elegila. Se ve entera, sin recortar.'}
              value={form.imageUrl}
              onChange={(imageUrl) => patch({ imageUrl })}
              disabled={busy === 'save'}
              onBusy={(value) => setUploads((prev) => ({ ...prev, cover: value }))}
              notify={notify}
            />
          </section>

          {isPlace ? (
            <section className="na-card">
              <h2>Galería</h2>
              <PhotoListField
                id="tu-gallery"
                photos={form.gallery}
                max={MAX_GALLERY}
                disabled={busy === 'save'}
                onChange={(apply) => setForm((prev) => ({ ...prev, gallery: apply(prev.gallery) }))}
                onBusy={(value) => setUploads((prev) => ({ ...prev, gallery: value }))}
                notify={notify}
              />
            </section>
          ) : null}

          <section className="na-card">
            <h2 id="tu-map" tabIndex={-1}>
              Dónde queda
            </h2>
            <label className="na-label">
              Dirección
              <input className="na-input" maxLength={260} value={form[keys.address]} placeholder="25 de Mayo 646" onChange={onField(keys.address)} />
            </label>
            {isPlace ? (
              <label className="na-label">
                Cómo llegar
                <textarea className="na-input" rows={3} maxLength={2500} value={form.howToGet} placeholder="Desde la ciudad, tomar la ruta…" onChange={onField('howToGet')} />
              </label>
            ) : null}
            <label className="na-label">
              Enlace de Google Maps (opcional)
              <input id="tu-link" type="url" className="na-input" maxLength={2048} value={form[keys.link]} placeholder="https://maps.app.goo.gl/…" onChange={onLink} />
            </label>
            <p className="na-hint">{placed ? 'Tocá el mapa o arrastrá la marca para corregir el punto.' : 'Tocá el mapa donde queda. Sin marcar, no aparece en el mapa del sitio.'}</p>
            <MiniMap
              lat={form.lat ?? TOWN.lat}
              lng={form.lng ?? TOWN.lng}
              color={VENUE_KINDS[kind]?.color || '#F2B33D'}
              icon={VENUE_KINDS[kind]?.mapIcon || 'star'}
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
              <button
                type="button"
                className="na-btn na-btn--quiet"
                onClick={() => patch({ lat: null, lng: null, ...(spotInLink(form[keys.link]) ? { [keys.link]: '' } : {}) })}
              >
                <Trash2 size={16} aria-hidden /> Quitar del mapa
              </button>
            ) : null}
          </section>
        </div>

        <aside className="na-aside" aria-label="Publicación">
          <section className="na-card">
            <h2>Publicación</h2>
            <div className="na-seg na-seg--full" role="group" aria-label="Quién lo ve">
              {[
                [false, 'Oculto'],
                [true, 'Publicado'],
              ].map(([value, label]) => (
                <button key={label} type="button" aria-pressed={form.isActive === value} onClick={() => patch({ isActive: value })}>
                  {label}
                </button>
              ))}
            </div>
            <p className="na-hint">{form.isActive ? 'Se ve en Turismo, en el buscador y, si tiene ubicación, en el mapa.' : 'Solo se ve en este panel.'}</p>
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
            <h2>Datos para el visitante</h2>
            <label className="na-label">
              Horario
              <input id="tu-hours" className="na-input" maxLength={180} value={form[keys.hours]} placeholder="Lunes a sábados de 9:00 a 13:00" onChange={onField(keys.hours)} />
            </label>
            {isPlace ? (
              <>
                <label className="na-label">
                  Entrada
                  <input className="na-input" maxLength={220} value={form.cost} placeholder="Gratis" onChange={onField('cost')} />
                </label>
                <label className="na-label">
                  Accesibilidad
                  <textarea className="na-input" rows={2} maxLength={800} value={form.accessibility} placeholder="Rampas, baños adaptados…" onChange={onField('accessibility')} />
                </label>
                <label className="na-label">
                  Consejos
                  <textarea className="na-input" rows={2} maxLength={800} value={form.tips} placeholder="Llevar agua, ir temprano…" onChange={onField('tips')} />
                </label>
              </>
            ) : null}
            <label className="na-label">
              Teléfono
              <input id="tu-phone" type="tel" className="na-input" maxLength={60} value={form[keys.phone]} placeholder="381 555 5555" onChange={onField(keys.phone)} />
            </label>
            <label className="na-label">
              WhatsApp
              <input id="tu-whatsapp" type="tel" className="na-input" maxLength={60} value={form[keys.whatsapp]} placeholder="381 555 5555" onChange={onField(keys.whatsapp)} />
              {form[keys.phone].trim() && !form[keys.whatsapp].trim() ? (
                <button type="button" className="na-inline-link" style={{ alignSelf: 'flex-start' }} onClick={() => patch({ [keys.whatsapp]: form[keys.phone] })}>
                  Usar el mismo teléfono
                </button>
              ) : null}
            </label>
            {isPlace ? (
              <label className="na-label">
                Correo
                <input id="tu-email" type="email" className="na-input" maxLength={180} value={form.contactEmail} onChange={onField('contactEmail')} />
              </label>
            ) : (
              <>
                <label className="na-label">
                  Instagram
                  <input className="na-input" maxLength={180} value={form.instagram} placeholder="@usuario o el enlace" onChange={onField('instagram')} />
                </label>
                <div className="na-label">
                  Servicios
                  <div className="na-chips" role="group" aria-label="Servicios">
                    {serviceOptions.map((name) => (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={form.services.includes(name)}
                        onClick={() => patch({ services: form.services.includes(name) ? form.services.filter((other) => other !== name) : [...form.services, name] })}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            <p className="na-hint">Lo que no cargues no se muestra en el sitio.</p>
          </section>

          <section className="na-card">
            <h2>Así se ve la tarjeta</h2>
            <div className="nt na-tourview" inert>
              {isPlace ? <PlaceCard place={preview} /> : <VenueCard kind={kind} venue={preview} />}
            </div>
          </section>

          {server ? (
            <button type="button" className="na-btn na-btn--danger" disabled={locked} onClick={() => setDeleting(true)}>
              Eliminar
            </button>
          ) : null}
        </aside>
      </fieldset>
    </div>
  )
}
