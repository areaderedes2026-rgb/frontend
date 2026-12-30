import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleAlert, ExternalLink, Trash2 } from 'lucide-react'
import { Collection, PhotoThumb } from '../../components/admin/areas/Collection.jsx'
import { IconPicker } from '../../components/admin/areas/IconPicker.jsx'
import { ServiceFields } from '../../components/admin/areas/ServiceFields.jsx'
import { Sublist } from '../../components/admin/areas/Sublist.jsx'
import { EditorGate } from '../../components/admin/civic/EditorGate.jsx'
import { FlyerField } from '../../components/admin/events/FlyerField.jsx'
import { CoordinatesField } from '../../components/admin/map/CoordinatesField.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { AreaCard } from '../../components/areas/AreaCard.jsx'
import { AreaIcon } from '../../components/areas/AreaIcon.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { areaIcon, linksOfSpot, toneOf } from '../../data/areaCatalog.js'
import { AREA_OFFICE_ICON_KEYS } from '../../data/areaOfficeIconKeys.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useUnsavedGuard } from '../../hooks/useUnsavedGuard.js'
import { createAreaOfficeAdmin, deleteAreaOfficeAdmin, fetchAreaOfficesAdmin, updateAreaOfficeAdmin } from '../../services/areaOfficesService.js'
import { fetchAreaProfile, updateAreaProfile } from '../../services/areaProfilesService.js'
import { createArea, deleteArea, fetchAreasAdmin, updateArea } from '../../services/areasService.js'
import {
  EMPTY_AREA,
  LIMITS,
  areaChecklist,
  areaProblem,
  areaToForm,
  newId,
  newNotice,
  newOffice,
  newProcedure,
  newSchool,
  newService,
  officeChanges,
  officeToForm,
  officeToPayload,
  profileToForm,
  profileToPayload,
} from '../../utils/areaEditorState.js'
import { ROUTES } from '../../utils/constants.js'
import { TOWN, isTooFar } from '../../utils/neighborhoodEditorState.js'
import { focusField } from '../../utils/newsEditorState.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/admin/map/mapAdmin.css'
import '../../components/admin/tourism/tourismAdmin.css'
import '../../components/news/noticias.css'
import '../../components/tourism/turismo.css'
import '../../components/areas/areas.css'
import '../../components/admin/areas/areaAdmin.css'

const TONES = [
  ['info', 'Información'],
  ['warning', 'Atención'],
  ['success', 'Buena noticia'],
  ['urgent', 'Urgente'],
]
const NOTICE_TONES = { info: 'blue', warning: 'sun', success: 'green', urgent: 'red' }

const officesOf = async (slug) => (await fetchAreaOfficesAdmin(slug)).map(officeToForm)

async function loadArea(id) {
  if (!id) return { area: null, profile: null, offices: [] }
  const area = (await fetchAreasAdmin()).find((item) => String(item.id) === id)
  if (!area) throw new Error('Puede que la hayan eliminado.')
  const [profile, offices] = await Promise.all([fetchAreaProfile(area.slug), officesOf(area.slug)])
  return { area, profile, offices }
}

const toForm = ({ area, profile, offices }) => ({ area: area ? areaToForm(area) : EMPTY_AREA, profile: profileToForm(area?.slug || '', profile), offices })

const differs = (a, b) => JSON.stringify(a) !== JSON.stringify(b)

export function AdminAreaEditor() {
  const { id } = useParams()
  const loader = useCallback(() => loadArea(id), [id])
  return (
    <EditorGate key={id || 'nueva'} loader={loader} back={ROUTES.adminAreas} backLabel="Volver a Áreas">
      {(data) => <AreaForm saved={data} />}
    </EditorGate>
  )
}

function AreaForm({ saved }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const listSearch = location.state?.search || ''
  const back = `${ROUTES.adminAreas}${listSearch}`
  const [server, setServer] = useState({ area: saved.area, stamp: saved.profile?.updatedAt || null })
  const [base, setBase] = useState(() => toForm(saved))
  const [form, setForm] = useState(base)
  const [tab, setTab] = useState('datos')
  const [openId, setOpenId] = useState('')
  const [busy, setBusy] = useState('')
  const [uploads, setUploads] = useState({})
  const [leaving, setLeaving] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(() => (location.state?.flash ? { variant: 'success', message: location.state.flash } : null))

  const { area, profile, offices } = form
  const uploading = Object.values(uploads).some(Boolean)
  const dirty = useMemo(() => differs(form, base), [form, base])
  const notify = useCallback((variant, message) => setToast({ variant, message }), [])
  const dismissToast = useCallback(() => setToast(null), [])
  const onBusy = (key, value) => setUploads((prev) => ({ ...prev, [key]: value }))

  const patchPart = (part) => (next) => setForm((prev) => ({ ...prev, [part]: { ...prev[part], ...(typeof next === 'function' ? next(prev[part]) : next) } }))
  const patchArea = patchPart('area')
  const patchProfile = patchPart('profile')
  const patchDirector = (next) => patchProfile((prev) => ({ director: { ...prev.director, ...next } }))
  const patchGroup = (key) => (next) => patchProfile((prev) => ({ [key]: { ...prev[key], ...next } }))
  const changeItems = (key) => (apply) => patchProfile((prev) => ({ [key]: { ...prev[key], items: apply(prev[key].items) } }))
  const place = (lat, lng) => {
    const spot = { lat: Number(lat.toFixed(7)), lng: Number(lng.toFixed(7)) }
    patchProfile({ spot, ...linksOfSpot(spot) })
  }

  useUnsavedGuard(dirty || uploading, setLeaving)

  function goTo(nextTab, item = '') {
    setTab(nextTab)
    setOpenId(item)
  }

  /** Se guarda por partes y cada una queda asentada: si algo falla, se reintenta solo lo que falta. */
  async function persist({ forceOverwrite = false } = {}) {
    let current = server.area
    if (!current || differs(area, base.area)) {
      const payload = { ...area, title: area.title.trim(), description: area.description.trim() }
      current = current
        ? await updateArea(current.id, { ...payload, expectedUpdatedAt: current.updatedAt, forceOverwrite })
        : await createArea(payload)
      setServer((prev) => ({ ...prev, area: current }))
      setBase((prev) => ({ ...prev, area: areaToForm(current) }))
      setForm((prev) => ({ ...prev, area: areaToForm(current) }))
    }
    if (differs(profile, base.profile)) {
      const next = await updateAreaProfile(current.slug, { ...profileToPayload(profile), expectedUpdatedAt: server.stamp, forceOverwrite })
      setServer((prev) => ({ ...prev, stamp: next.updatedAt }))
      setBase((prev) => ({ ...prev, profile: profileToForm(current.slug, next) }))
      setForm((prev) => ({ ...prev, profile: profileToForm(current.slug, next) }))
    }
    if (differs(offices, base.offices)) {
      const { remove, save } = officeChanges(base.offices, offices)
      try {
        for (const office of remove) await deleteAreaOfficeAdmin(current.slug, office.id)
        for (const { office, i } of save) {
          if (office.isNew) {
            const { id } = await createAreaOfficeAdmin(current.slug, officeToPayload(office, i))
            const { isNew: _, ...rest } = office
            setForm((prev) => ({ ...prev, offices: prev.offices.map((item) => (item.id === office.id ? { ...rest, id: String(id) } : item)) }))
            setOpenId((prev) => (prev === office.id ? String(id) : prev))
          } else await updateAreaOfficeAdmin(current.slug, office.id, officeToPayload(office, i))
        }
      } catch (error) {
        const fresh = await officesOf(current.slug).catch(() => null)
        if (fresh) setBase((prev) => ({ ...prev, offices: fresh }))
        throw error
      }
      const fresh = await officesOf(current.slug)
      setBase((prev) => ({ ...prev, offices: fresh }))
      setForm((prev) => ({ ...prev, offices: fresh }))
    }
    if (saved.area) {
      notify('success', area.isActive ? 'Cambios guardados. Ya se ven en el sitio.' : 'Cambios guardados. Sigue oculta.')
      return
    }
    navigate(ROUTES.adminAreaEdit(current.id), {
      replace: true,
      state: { search: listSearch, flash: area.isActive ? 'Área publicada. Ya se ve en el sitio.' : 'Área guardada, sin mostrarse en el sitio.' },
    })
  }

  const { conflictDialog, handleConflict } = useContentEditorConcurrencyConflict({
    reloadFromServer: async () => {
      const fresh = await loadArea(String(server.area.id))
      setServer({ area: fresh.area, stamp: fresh.profile?.updatedAt || null })
      setBase(toForm(fresh))
      setForm(toForm(fresh))
    },
    persistContent: persist,
    entityLabel: 'esta área',
    onReloadSuccess: () => notify('success', 'Se cargó la última versión.'),
    onReloadError: (error) => notify('error', error.message),
    onForceSaveError: (error) => notify('error', error.message),
  })

  async function save() {
    const problem = areaProblem(form)
    if (problem) {
      notify('error', problem.message)
      goTo(problem.tab, problem.item)
      window.setTimeout(() => focusField(problem.id))
      return
    }
    setBusy('save')
    try {
      await persist()
    } catch (error) {
      // El servidor responde igual (409) cuando ya hay otra área con ese nombre.
      if (/^Ya existe/.test(error.message) || !handleConflict(error)) notify('error', error.message)
    }
    setBusy('')
  }

  async function remove() {
    setBusy('delete')
    try {
      await deleteArea(server.area.id)
      navigate(back, { replace: true, state: { flash: 'Área eliminada.' } })
    } catch (error) {
      setDeleting(false)
      setBusy('')
      notify('error', error.message)
    }
  }

  const locked = Boolean(busy) || uploading
  const saving = busy === 'save'
  const saveState = saving ? 'Guardando…' : uploading ? 'Subiendo fotos…' : dirty ? 'Cambios sin guardar' : server.area ? 'Todo guardado' : ''
  const mainLabel = !area.isActive ? 'Guardar oculta' : server.area && base.area.isActive ? 'Guardar cambios' : 'Publicar'
  const icon = areaIcon(area)
  const common = { openId, onOpen: setOpenId }
  const tabs = [
    ['datos', 'Datos'],
    ['servicios', 'Servicios', profile.services.length],
    ['oficinas', 'Oficinas', offices.length],
    ['tramites', 'Trámites', profile.procedures.items.length],
    ['escuelas', 'Escuelas y talleres', profile.schools.items.length],
    ['avisos', 'Avisos', profile.announcements.items.length],
  ]
  const iconThumb = (name, tone) => (
    <span className="na-thumb ar-tile" data-tone={tone || toneOf(name)}>
      <AreaIcon name={name} size={26} />
    </span>
  )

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
        title="¿Eliminar esta área?"
        description={`Se borra «${base.area.title}» con sus servicios, trámites y oficinas, y no se puede deshacer. Si solo querés que no se vea, podés ocultarla.`}
        confirmLabel="Eliminar"
        loading={busy === 'delete'}
        onConfirm={remove}
      />

      <header className="na-bar">
        <Link to={back} className="na-icon" aria-label="Volver a Áreas">
          <ArrowLeft size={20} aria-hidden />
        </Link>
        <div className="na-bar__title">
          <h1>{server.area ? base.area.title : 'Nueva área'}</h1>
          <p role="status" data-dirty={dirty || undefined}>
            {saveState}
          </p>
        </div>
        <div className="na-bar__actions">
          {server.area?.isActive ? (
            <a href={ROUTES.area(server.area.slug)} target="_blank" rel="noreferrer" className="na-btn">
              <ExternalLink size={17} aria-hidden /> Ver en el sitio
            </a>
          ) : null}
          <button type="button" className="na-btn na-btn--ink" disabled={locked || (Boolean(server.area) && !dirty)} onClick={save}>
            {mainLabel}
          </button>
        </div>
      </header>

      <nav className="na-tabs" aria-label="Partes del área">
        {tabs.map(([key, label, count]) => (
          <button key={key} type="button" aria-current={tab === key ? 'true' : undefined} onClick={() => goTo(key)}>
            {label} {count ? <small>{count}</small> : null}
          </button>
        ))}
      </nav>

      <fieldset disabled={saving} style={{ minWidth: 0 }}>
        {tab === 'datos' ? (
          <div className="na-editor">
            <div className="na-main">
              <section className="na-card">
                <label className="na-label">
                  Nombre
                  <textarea
                    id="ar-title"
                    className="na-input na-title"
                    rows={1}
                    maxLength={160}
                    value={area.title}
                    placeholder="Dirección de Tránsito"
                    onChange={(event) => patchArea({ title: event.target.value.replace(/\n/g, ' ') })}
                  />
                </label>
                <label className="na-label">
                  Qué hace
                  <textarea id="ar-text" className="na-input" rows={7} value={area.description} placeholder="De qué se ocupa y en qué ayuda al vecino" onChange={(event) => patchArea({ description: event.target.value })} />
                </label>
                <label className="na-label">
                  Bajada (opcional)
                  <textarea className="na-input" rows={2} maxLength={3000} value={profile.mission} placeholder="Una frase que se lee debajo del nombre" onChange={(event) => patchProfile({ mission: event.target.value })} />
                </label>
                <label className="na-label">
                  Etiqueta (opcional)
                  <input className="na-input" maxLength={140} value={profile.heroTag} placeholder="Seguridad vial" onChange={(event) => patchProfile({ heroTag: event.target.value })} />
                </label>
              </section>

              <section className="na-card">
                <h2>Ícono</h2>
                <p className="na-hint">Es el que se ve en el inicio y en la lista de áreas.</p>
                <IconPicker value={icon} onChange={(iconKey) => patchArea({ iconKey })} />
              </section>

              <section className="na-card">
                <h2>Portada</h2>
                <FlyerField
                  id="ar-photo"
                  noun="foto"
                  hint="Arrastrala acá o elegila. Queda mejor horizontal."
                  value={area.coverImage}
                  onChange={(coverImage) => patchArea({ coverImage })}
                  disabled={saving}
                  onBusy={(value) => onBusy('area', value)}
                  notify={notify}
                />
              </section>

              <section className="na-card">
                <h2>Quién está a cargo</h2>
                <div className="na-two na-two--stack">
                  <label className="na-label">
                    Nombre
                    <input id="ar-boss" className="na-input" maxLength={140} value={profile.director.name} onChange={(event) => patchDirector({ name: event.target.value })} />
                  </label>
                  <label className="na-label">
                    Cargo
                    <input className="na-input" maxLength={160} value={profile.director.role} placeholder="Director de Tránsito" onChange={(event) => patchDirector({ role: event.target.value })} />
                  </label>
                </div>
                <label className="na-label">
                  Presentación (opcional)
                  <textarea className="na-input" rows={4} maxLength={3000} value={profile.director.bio} onChange={(event) => patchDirector({ bio: event.target.value })} />
                </label>
                <FlyerField
                  id="ar-face"
                  noun="foto"
                  hint="Queda mejor vertical, de frente."
                  value={profile.director.photoUrl}
                  onChange={(photoUrl) => patchDirector({ photoUrl })}
                  disabled={saving}
                  onBusy={(value) => onBusy('director', value)}
                  notify={notify}
                />
              </section>

              <section className="na-card">
                <h2 id="ar-contacts" tabIndex={-1}>
                  Contacto
                </h2>
                <p className="na-hint">Teléfonos, correos o enlaces. En el sitio se tocan y llaman, escriben o abren solos.</p>
                <Sublist
                  items={profile.contacts}
                  max={20}
                  noun="contacto"
                  add="Agregar contacto"
                  make={() => ({ id: newId(), label: '', value: '', note: '' })}
                  nameOf={(item) => item.label || item.value}
                  focusId={(item) => `ar-contact-${item.id}`}
                  onChange={(apply) => patchProfile((prev) => ({ contacts: apply(prev.contacts) }))}
                >
                  {(item, set) => (
                    <>
                      <label className="na-label">
                        Teléfono, correo o enlace
                        <input id={`ar-contact-${item.id}`} className="na-input" maxLength={220} value={item.value} placeholder="381 555 5555" onChange={(event) => set({ value: event.target.value })} />
                      </label>
                      <div className="na-two na-two--stack">
                        <label className="na-label">
                          Nombre (opcional)
                          <input className="na-input" maxLength={120} value={item.label} placeholder="Mesa de entradas" onChange={(event) => set({ label: event.target.value })} />
                        </label>
                        <label className="na-label">
                          Aclaración (opcional)
                          <input className="na-input" maxLength={240} value={item.note} placeholder="De 7 a 13" onChange={(event) => set({ note: event.target.value })} />
                        </label>
                      </div>
                    </>
                  )}
                </Sublist>
              </section>

              <section className="na-card">
                <h2 id="ar-map" tabIndex={-1}>
                  Dónde queda
                </h2>
                <label className="na-label">
                  Dirección
                  <input className="na-input" maxLength={240} value={profile.address} placeholder="Av. Hipólito Yrigoyen 599" onChange={(event) => patchProfile({ address: event.target.value })} />
                </label>
                <label className="na-label">
                  Referencias (opcional)
                  <input className="na-input" maxLength={280} value={profile.references} placeholder="Planta alta, frente a la plaza" onChange={(event) => patchProfile({ references: event.target.value })} />
                </label>
                <p className="na-hint">{profile.spot ? 'Tocá el mapa o arrastrá la marca para corregir el punto.' : 'Tocá el mapa donde queda. Sin marcar, el mapa no se muestra en el sitio.'}</p>
                <MiniMap
                  lat={profile.spot?.lat ?? TOWN.lat}
                  lng={profile.spot?.lng ?? TOWN.lng}
                  color="#2F8FE0"
                  icon="home"
                  zoom={profile.spot ? 17 : 14}
                  marked={Boolean(profile.spot)}
                  className="na-map"
                  onPick={place}
                  draggable
                  onDrag={place}
                />
                {profile.spot && isTooFar(profile.spot) ? <p className="na-warn">Ese punto queda a más de 60 km de Trancas. Revisá que sea el correcto.</p> : null}
                <CoordinatesField onPlace={place} />
                {profile.spot ? (
                  <button type="button" className="na-btn na-btn--quiet" onClick={() => patchProfile({ spot: null, mapEmbedUrl: '', mapExternalUrl: '' })}>
                    <Trash2 size={16} aria-hidden /> Quitar del mapa
                  </button>
                ) : null}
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
                    <button key={label} type="button" aria-pressed={area.isActive === value} onClick={() => patchArea({ isActive: value })}>
                      {label}
                    </button>
                  ))}
                </div>
                <p className="na-hint">{area.isActive ? 'Se ve en el inicio, en Áreas y en el buscador.' : 'Solo se ve en este panel.'}</p>
                <Checklist items={areaChecklist(form)} />
              </section>

              <section className="na-card">
                <h2>Así se ve la tarjeta</h2>
                <div className="nt na-areaview" inert>
                  <AreaCard area={{ ...area, slug: 'previa', title: area.title.trim() || 'Nombre del área' }} />
                </div>
              </section>

              {server.area ? (
                <button type="button" className="na-btn na-btn--danger" disabled={locked} onClick={() => setDeleting(true)}>
                  Eliminar
                </button>
              ) : null}
            </aside>
          </div>
        ) : null}

        {tab === 'servicios' ? (
          <Collection
            {...common}
            items={profile.services}
            words={{ one: 'este servicio', add: 'Agregar servicio', none: 'Todavía no hay servicios', hint: 'Cada servicio tiene su página, con fotos, contacto y proyectos.' }}
            max={LIMITS.services}
            make={newService}
            nameOf={(item) => item.title}
            metaOf={(item) => item.mode || item.description || 'Sin descripción'}
            thumbOf={(item) => <PhotoThumb url={item.imageUrl}>{iconThumb(icon)}</PhotoThumb>}
            focusId="sv-title"
            sortable={!server.area || user?.role === 'admin'}
            onChange={(apply) => patchProfile((prev) => ({ services: apply(prev.services) }))}
          >
            {(item, patch) => <ServiceFields service={item} patch={patch} disabled={saving} onBusy={(key, value) => onBusy(`${item.id}-${key}`, value)} notify={notify} />}
          </Collection>
        ) : null}

        {tab === 'oficinas' ? (
          <Collection
            {...common}
            items={offices}
            words={{ one: 'esta oficina', add: 'Agregar oficina', none: 'Todavía no hay oficinas', hint: 'Son las dependencias del área. Cada una tiene su página.' }}
            max={LIMITS.offices}
            make={newOffice}
            nameOf={(item) => item.name}
            metaOf={(item) => item.description || 'Sin descripción'}
            thumbOf={(item) => iconThumb(item.iconKey)}
            focusId="of-name"
            onChange={(apply) => setForm((prev) => ({ ...prev, offices: apply(prev.offices) }))}
          >
            {(item, patch) => (
              <section className="na-card">
                <label className="na-label">
                  Nombre
                  <input id="of-name" className="na-input" maxLength={200} value={item.name} placeholder="Oficina de la Mujer" onChange={(event) => patch({ name: event.target.value })} />
                </label>
                <div className="na-label">
                  Ícono
                  <IconPicker value={item.iconKey} keys={AREA_OFFICE_ICON_KEYS} onChange={(iconKey) => patch({ iconKey })} />
                </div>
                <label className="na-label">
                  Qué hace
                  <textarea className="na-input" rows={6} maxLength={20000} value={item.description} onChange={(event) => patch({ description: event.target.value })} />
                </label>
                <label className="na-label">
                  Actividades, una por renglón
                  <textarea className="na-input" rows={6} value={item.activities} placeholder={'Asesoramiento\nTalleres y charlas'} onChange={(event) => patch({ activities: event.target.value })} />
                </label>
              </section>
            )}
          </Collection>
        ) : null}

        {tab === 'tramites' ? (
          <Collection
            {...common}
            items={profile.procedures.items}
            words={{ one: 'este trámite', add: 'Agregar trámite', none: 'Todavía no hay trámites', hint: 'Explicá paso a paso qué tiene que hacer el vecino.' }}
            max={LIMITS.procedures}
            make={newProcedure}
            nameOf={(item) => item.name}
            metaOf={(item) => item.description || 'Sin descripción'}
            thumbOf={() => iconThumb('clipboard')}
            focusId="pr-name"
            onChange={changeItems('procedures')}
            intro={<GroupFields group={profile.procedures} patch={patchGroup('procedures')} titleHint="Trámites" />}
          >
            {(item, patch) => (
              <section className="na-card">
                <label className="na-label">
                  Nombre
                  <input id="pr-name" className="na-input" maxLength={200} value={item.name} placeholder="Renovar el carnet de conducir" onChange={(event) => patch({ name: event.target.value })} />
                </label>
                <label className="na-label">
                  Descripción
                  <textarea className="na-input" rows={3} maxLength={2400} value={item.description} onChange={(event) => patch({ description: event.target.value })} />
                </label>
                <label className="na-label">
                  Pasos, uno por renglón
                  <textarea className="na-input" rows={8} value={item.steps} placeholder={'Presentar el DNI\nPagar la boleta'} onChange={(event) => patch({ steps: event.target.value })} />
                  <span className="na-hint">Se numeran solos. Entran hasta 24.</span>
                </label>
                <div className="na-two na-two--stack">
                  <label className="na-label">
                    Enlace para hacerlo en línea
                    <input id="pr-link" type="url" className="na-input" maxLength={2048} value={item.linkUrl} placeholder="https://…" onChange={(event) => patch({ linkUrl: event.target.value })} />
                  </label>
                  <label className="na-label">
                    Texto del enlace
                    <input className="na-input" maxLength={80} value={item.linkLabel} placeholder="Ver trámite en línea" onChange={(event) => patch({ linkLabel: event.target.value })} />
                  </label>
                  <label className="na-label">
                    Teléfono
                    <input type="tel" className="na-input" maxLength={80} value={item.contactPhone} placeholder="381 555 5555" onChange={(event) => patch({ contactPhone: event.target.value })} />
                  </label>
                  <label className="na-label">
                    Correo
                    <input id="pr-email" type="email" className="na-input" maxLength={180} value={item.contactEmail} onChange={(event) => patch({ contactEmail: event.target.value })} />
                  </label>
                </div>
                <label className="na-label">
                  Aclaración (opcional)
                  <input className="na-input" maxLength={240} value={item.contactNote} placeholder="Horario, requisitos o dónde presentarse" onChange={(event) => patch({ contactNote: event.target.value })} />
                </label>
              </section>
            )}
          </Collection>
        ) : null}

        {tab === 'escuelas' ? (
          <Collection
            {...common}
            items={profile.schools.items}
            words={{ one: 'esta escuela o taller', add: 'Agregar', none: 'Todavía no hay escuelas ni talleres', hint: 'Por ejemplo, la escuela de fútbol o un taller de folklore.' }}
            max={LIMITS.schools}
            make={newSchool}
            nameOf={(item) => item.name}
            metaOf={(item) => [item.discipline, item.schedule].filter(Boolean).join(' · ') || 'Sin horario'}
            thumbOf={(item) => <PhotoThumb url={item.imageUrl}>{iconThumb('graduationCap')}</PhotoThumb>}
            focusId="sc-name"
            onChange={changeItems('schools')}
            intro={<GroupFields group={profile.schools} patch={patchGroup('schools')} titleHint="Talleres culturales" />}
          >
            {(item, patch) => (
              <>
                <section className="na-card">
                  <label className="na-label">
                    Nombre
                    <input id="sc-name" className="na-input" maxLength={200} value={item.name} placeholder="Escuela de fútbol infantil" onChange={(event) => patch({ name: event.target.value })} />
                  </label>
                  <label className="na-label">
                    Disciplina
                    <input className="na-input" maxLength={100} value={item.discipline} placeholder="Fútbol" onChange={(event) => patch({ discipline: event.target.value })} />
                  </label>
                  <div className="na-two na-two--stack">
                    <label className="na-label">
                      Días y horarios
                      <input className="na-input" maxLength={500} value={item.schedule} placeholder="Martes y jueves de 18 a 21" onChange={(event) => patch({ schedule: event.target.value })} />
                    </label>
                    <label className="na-label">
                      Lugar
                      <input className="na-input" maxLength={280} value={item.venue} placeholder="Complejo Deportivo Municipal" onChange={(event) => patch({ venue: event.target.value })} />
                    </label>
                  </div>
                  <label className="na-label">
                    Descripción
                    <textarea className="na-input" rows={5} maxLength={2400} value={item.description} onChange={(event) => patch({ description: event.target.value })} />
                  </label>
                </section>
                <section className="na-card">
                  <h2>Foto</h2>
                  <FlyerField
                    id="sc-photo"
                    noun="foto"
                    hint="Arrastrala acá o elegila. Queda mejor horizontal."
                    value={item.imageUrl}
                    onChange={(imageUrl) => patch({ imageUrl })}
                    disabled={saving}
                    onBusy={(value) => onBusy(item.id, value)}
                    notify={notify}
                  />
                </section>
              </>
            )}
          </Collection>
        ) : null}

        {tab === 'avisos' ? (
          <Collection
            {...common}
            items={profile.announcements.items}
            words={{ one: 'este aviso', add: 'Agregar aviso', none: 'No hay avisos', hint: 'Se ven arriba de todo en la página del área. Sirven para un cambio de horario o un corte de atención.' }}
            max={LIMITS.notices}
            make={newNotice}
            nameOf={(item) => item.title}
            metaOf={(item) => item.message || 'Sin texto'}
            thumbOf={(item) => iconThumb('megaphone', NOTICE_TONES[item.variant])}
            focusId="no-title"
            onChange={changeItems('announcements')}
          >
            {(item, patch) => (
              <section className="na-card">
                <label className="na-label">
                  Título
                  <input id="no-title" className="na-input" maxLength={200} value={item.title} placeholder="El viernes no hay atención" onChange={(event) => patch({ title: event.target.value })} />
                </label>
                <label className="na-label">
                  Texto
                  <textarea className="na-input" rows={4} maxLength={1200} value={item.message} onChange={(event) => patch({ message: event.target.value })} />
                </label>
                <div className="na-label">
                  Tipo
                  <div className="na-chips" role="group" aria-label="Tipo de aviso">
                    {TONES.map(([value, label]) => (
                      <button key={value} type="button" aria-pressed={item.variant === value} onClick={() => patch({ variant: value })}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="na-two na-two--stack">
                  <label className="na-label">
                    Enlace (opcional)
                    <input id="no-link" type="url" className="na-input" maxLength={2048} value={item.linkUrl} placeholder="https://…" onChange={(event) => patch({ linkUrl: event.target.value })} />
                  </label>
                  <label className="na-label">
                    Texto del enlace
                    <input className="na-input" maxLength={80} value={item.linkLabel} placeholder="Más información" onChange={(event) => patch({ linkLabel: event.target.value })} />
                  </label>
                </div>
              </section>
            )}
          </Collection>
        ) : null}
      </fieldset>
    </div>
  )
}

function Checklist({ items }) {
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

/** Cómo se presenta toda la lista en la página del área. */
function GroupFields({ group, patch, titleHint }) {
  return (
    <section className="na-card">
      <h2>Cómo se presenta en el sitio</h2>
      <div className="na-two na-two--stack">
        <label className="na-label">
          Título
          <input className="na-input" maxLength={200} value={group.title} placeholder={titleHint} onChange={(event) => patch({ title: event.target.value })} />
        </label>
        <label className="na-label">
          Nombre corto, para el botón
          <input className="na-input" maxLength={80} value={group.navLabel} onChange={(event) => patch({ navLabel: event.target.value })} />
        </label>
      </div>
      <label className="na-label">
        Presentación (opcional)
        <textarea className="na-input" rows={2} maxLength={3200} value={group.intro} onChange={(event) => patch({ intro: event.target.value })} />
      </label>
    </section>
  )
}
