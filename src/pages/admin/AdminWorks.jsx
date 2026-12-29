import { useCallback, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ExternalLink, Eye, EyeOff, Star, Trash2, TrendingUp } from 'lucide-react'
import { SearchField } from '../../components/admin/SearchField.jsx'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { ProgressDialog } from '../../components/admin/works/ProgressDialog.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { WorkStatus } from '../../components/works/WorkStatus.jsx'
import { WorkMedia } from '../../components/works/WorkMedia.jsx'
import { WORK_STATUSES, workDay, workTypeLabel } from '../../data/worksCatalog.js'
import { foldText } from '../../data/neighborhoodsContent.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { useWorkHoods } from '../../hooks/useWorks.js'
import { deleteWork, fetchAdminWorks, setWorkVisible } from '../../services/worksService.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import '../../components/admin/news/newsAdmin.css'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'
import '../../components/admin/works/worksAdmin.css'

const loadWorks = async () => ({ items: await fetchAdminWorks() })
const HIDDEN = 'ocultas'

function WorkRow({ work, place, search, onProgress, onToggle, onDelete }) {
  const last = work.updates?.[0]
  return (
    <div className="na-row na-row--work" data-hidden={work.isVisible ? undefined : ''}>
      {work.imageUrl ? (
        <img className="na-thumb" src={getResponsiveMediaImage(work.imageUrl, { widths: [240], fallbackWidth: 240 }).src} alt="" loading="lazy" />
      ) : (
        <span className="na-thumb na-thumb--icon">
          <WorkMedia work={work} />
        </span>
      )}
      <div className="na-grow">
        <p className="na-row__title">
          <Link to={ROUTES.adminWorksEdit(work.id)} state={{ search }} className="na-clamp">
            {work.title}
          </Link>
        </p>
        <p className="na-row__meta">
          <WorkStatus status={work.status} />
          {work.isVisible ? null : <span className="na-state">Oculta</span>}
          {work.isFeatured ? (
            <span className="na-state na-state--featured">
              <Star size={12} aria-hidden className="inline" /> Destacada
            </span>
          ) : null}
          {work.progress == null ? null : (
            <span>
              <span className="na-mini" aria-hidden="true">
                <i style={{ width: `${work.progress}%` }} />
              </span>
              {work.progress}%
            </span>
          )}
          <span>{place || workTypeLabel(work.workType)}</span>
          <span>{last ? `Último avance: ${workDay(last.occurredAt)}` : 'Sin avances'}</span>
        </p>
      </div>
      <div className="na-row-actions">
        <button type="button" className="na-btn" aria-label={`Cargar avance: ${work.title}`} onClick={onProgress}>
          <TrendingUp size={17} aria-hidden /> Cargar avance
        </button>
        {work.isVisible ? (
          <a
            href={ROUTES.workDetail(work.slug)}
            target="_blank"
            rel="noreferrer"
            className="na-icon"
            aria-label={`Ver en el sitio: ${work.title}`}
            title="Ver en el sitio"
          >
            <ExternalLink size={18} aria-hidden />
          </a>
        ) : null}
        <button
          type="button"
          className="na-icon"
          aria-label={`${work.isVisible ? 'Ocultar' : 'Mostrar'}: ${work.title}`}
          title={work.isVisible ? 'Ocultar del sitio' : 'Mostrar en el sitio'}
          onClick={onToggle}
        >
          {work.isVisible ? <Eye size={18} aria-hidden /> : <EyeOff size={18} aria-hidden />}
        </button>
        <button type="button" className="na-icon" aria-label={`Eliminar: ${work.title}`} title="Eliminar" onClick={onDelete}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export function AdminWorks() {
  const { state, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const hoodsOf = useWorkHoods()
  const { data, loading, error, reload, setData } = useLoaded(loadWorks)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [progressOf, setProgressOf] = useState(null)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const dismiss = useCallback(() => setToast(null), [])
  const closeProgress = useCallback(() => setProgressOf(null), [])

  const items = data?.items || []
  const query = params.get('q') || ''
  const only = params.get('estado') || ''
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )

  const placeOf = (work) => work.locationLabel || hoodsOf(work).join(', ')
  const words = foldText(query).split(/\s+/).filter(Boolean)
  const matching = items.filter((work) => {
    const text = foldText([work.title, work.description, work.locationLabel, workTypeLabel(work.workType), ...hoodsOf(work)].join(' '))
    return words.every((word) => text.includes(word))
  })
  const tabs = [
    { id: '', label: 'Todas', test: () => true },
    ...WORK_STATUSES.map((s) => ({ ...s, test: (work) => work.status === s.id })),
    { id: HIDDEN, label: 'Ocultas', test: (work) => !work.isVisible },
  ].filter((tab) => !tab.id || tab.id === only || items.some(tab.test))
  const shown = matching.filter((tabs.find((tab) => tab.id === only) || tabs[0]).test)

  const swap = (next) => setData((prev) => ({ items: prev.items.map((item) => (item.id === next.id ? { ...item, ...next } : item)) }))

  async function toggle(work) {
    swap({ id: work.id, isVisible: !work.isVisible })
    try {
      swap(await setWorkVisible(work.id, !work.isVisible))
      setToast({ variant: 'success', message: `«${work.title}» ${work.isVisible ? 'ya no se ve en el sitio' : 'se ve en el sitio'}.` })
    } catch (e) {
      swap({ id: work.id, isVisible: work.isVisible })
      setToast({ variant: 'error', message: e.message })
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await deleteWork(target.id)
      setData((prev) => ({ items: prev.items.filter((work) => work.id !== target.id) }))
      setToast({ variant: 'success', message: 'Obra eliminada.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  const createLink = (
    <Link to={ROUTES.adminWorksCreate} state={{ search }} className="na-btn na-btn--ink">
      Nueva obra
    </Link>
  )

  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismiss} /> : null}
      {progressOf ? (
        <ProgressDialog
          work={progressOf}
          onClose={closeProgress}
          onSaved={(next) => {
            swap(next)
            closeProgress()
            setToast({ variant: 'success', message: `Avance cargado en «${next.title}».` })
          }}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar esta obra?"
        description={`Se borra «${target?.title}» con todos sus avances, y su enlace deja de funcionar. No se puede deshacer. Si solo querés que no se vea, podés ocultarla.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      <header className="na-head">
        <h1>Obras</h1>
        {createLink}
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
      ) : !items.length ? (
        <div className="na-card na-empty">
          <h2>Todavía no hay obras</h2>
          <p>La sección del inicio aparece apenas publiques la primera.</p>
          {createLink}
        </div>
      ) : (
        <div className="na-stack">
          <label className="na-label">
            Buscar
            <SearchField value={query} placeholder="Nombre, lugar, barrio o tipo" onChange={(value) => setParam('q', value)} />
          </label>
          <div className="na-chips" role="group" aria-label="Qué obras mostrar">
            {tabs.map((tab) => (
              <button key={tab.id} type="button" aria-pressed={only === tab.id} onClick={() => setParam('estado', tab.id)}>
                {tab.label} <small>{matching.filter(tab.test).length}</small>
              </button>
            ))}
          </div>
          {shown.length ? (
            <ul className="na-card na-rows">
              {shown.map((work) => (
                <li key={work.id}>
                  <WorkRow
                    work={work}
                    place={placeOf(work)}
                    search={search}
                    onProgress={() => setProgressOf(work)}
                    onToggle={() => toggle(work)}
                    onDelete={() => setTarget(work)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="na-card na-empty">
              <h2>Ninguna obra coincide</h2>
              <button type="button" className="na-btn" onClick={() => setParams({}, { replace: true })}>
                Quitar los filtros
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
