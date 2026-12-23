import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink, Trash2 } from 'lucide-react'
import { Notice } from '../../components/admin/news/Notice.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { currentAlerts, foldText, formatWasteDays, hasWasteSchedule } from '../../data/neighborhoodsContent.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { deleteNeighborhood, fetchNeighborhoodsContent, reorderNeighborhoods } from '../../services/neighborhoodsService.js'
import { fetchAdminWorks } from '../../services/worksService.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/admin/news/newsAdmin.css'

const loadPage = async () => {
  const [{ neighborhoods }, works] = await Promise.all([
    fetchNeighborhoodsContent(),
    // Sin las obras igual se pueden cargar los barrios.
    fetchAdminWorks().catch(() => []),
  ])
  return { items: neighborhoods, works }
}

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`
const worksIn = (works, id) => works.filter((work) => work.neighborhoodIds?.includes(id))

function Row({ hood, works, onDelete }) {
  const alerts = currentAlerts(hood.alerts)
  const linked = worksIn(works, hood.id).length
  return (
    <div className="na-row na-row--hood na-grow">
      <div className="na-grow">
        <p className="na-row__title">
          <Link to={ROUTES.adminBarriosEdit(hood.id)} className="na-clamp">
            {hood.name}
          </Link>
        </p>
        <p className="na-row__meta">
          {alerts.length ? (
            <span className="na-state na-state--draft">{count(alerts.length, 'aviso', 'avisos')}</span>
          ) : null}
          <span>
            {hasWasteSchedule(hood.waste)
              ? `Recolección: ${formatWasteDays(hood.waste.days)}${hood.waste.time ? `, ${hood.waste.time} h` : ''}`
              : 'Sin recolección cargada'}
          </span>
          {hood.info.length ? <span>{count(hood.info.length, 'información útil', 'informaciones útiles')}</span> : null}
          {linked ? <span>{count(linked, 'obra', 'obras')}</span> : null}
        </p>
      </div>
      <div className="na-row-actions na-row-actions--keep">
        <button type="button" className="na-icon" aria-label={`Eliminar: ${hood.name}`} title="Eliminar" onClick={onDelete}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export function AdminNeighborhoods() {
  const { state } = useLocation()
  const { data, loading, error, reload, setData } = useLoaded(loadPage)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [query, setQuery] = useState('')
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const dismiss = useCallback(() => setToast(null), [])

  const items = data?.items || []
  const works = data?.works || []
  const q = foldText(query).trim()
  const shown = items.filter((hood) => foldText(hood.name).includes(q))
  const orphans = works.filter((work) => work.neighborhoodIds?.some((id) => !items.some((hood) => hood.id === id)))

  async function saveOrder(next) {
    try {
      const saved = await reorderNeighborhoods(next.map((hood) => hood.id))
      setData({ items: saved.neighborhoods })
      setToast({ variant: 'success', message: 'Orden guardado.' })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      reload()
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      const saved = await deleteNeighborhood(target.id)
      setData({ items: saved.neighborhoods })
      setToast({ variant: 'success', message: 'Barrio eliminado.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  const row = (hood) => <Row hood={hood} works={works} onDelete={() => setTarget(hood)} />
  const linked = target ? worksIn(works, target.id).length : 0

  return (
    <div className="na">
      {toast ? <Notice variant={toast.variant} message={toast.message} onDismiss={dismiss} /> : null}
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar este barrio?"
        description={`Se borra «${target?.name}» con su recolección y sus avisos, y los vecinos ya no lo pueden elegir. No se puede deshacer.${
          linked ? ` Tiene ${count(linked, 'obra asignada: no se borra', 'obras asignadas: no se borran')}, pero queda sin barrio.` : ''
        }`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      <header className="na-head">
        <h1>Barrios</h1>
        <div className="na-head__actions">
          <a href="/#tu-barrio" target="_blank" rel="noreferrer" className="na-btn na-only-d">
            <ExternalLink size={17} aria-hidden /> Ver en el sitio
          </a>
          <Link to={ROUTES.adminBarriosCreate} className="na-btn na-btn--ink">
            Nuevo barrio
          </Link>
        </div>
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
        <div className="na-skel" style={{ height: 320 }} aria-busy="true" aria-label="Cargando" />
      ) : items.length ? (
        <div className="na-stack">
          {orphans.length ? (
            <p className="na-warn na-warn--flat">
              {orphans.length === 1 ? 'Una obra está asignada' : `${orphans.length} obras están asignadas`} a un barrio que no está en esta
              lista: {orphans.map((work) => `«${work.title}»`).join(', ')}. Cargá el barrio o cambiá la asignación en{' '}
              <Link to={ROUTES.adminWorks}>Obras</Link>.
            </p>
          ) : null}
          {items.length > 6 ? (
            <label className="na-label">
              Buscar
              <input
                type="search"
                className="na-input"
                value={query}
                placeholder="Por nombre"
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          ) : null}
          <section className="na-card">
            {q ? null : (
              <p className="na-hint">Arrastrá para elegir en qué orden los ven los vecinos. El orden se guarda solo.</p>
            )}
            {q ? (
              <ul className="na-sort">
                {shown.map((hood) => (
                  <li key={hood.id} className="na-sort__item">
                    {row(hood)}
                  </li>
                ))}
              </ul>
            ) : (
              <SortableList
                items={items}
                getKey={(hood) => hood.id}
                getName={(hood) => hood.name}
                onChange={(next) => setData({ items: next })}
                onCommit={saveOrder}
              >
                {row}
              </SortableList>
            )}
            {shown.length ? null : <p className="na-hint">Ningún barrio se llama así.</p>}
          </section>
        </div>
      ) : (
        <div className="na-card na-empty">
          <h2>Todavía no hay barrios</h2>
          <p>«Tu barrio» aparece en el inicio cuando cargues el primero.</p>
          <Link to={ROUTES.adminBarriosCreate} className="na-btn na-btn--ink">
            Nuevo barrio
          </Link>
        </div>
      )}
    </div>
  )
}
