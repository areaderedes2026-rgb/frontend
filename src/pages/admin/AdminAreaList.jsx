import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ExternalLink, Eye, EyeOff, Trash2 } from 'lucide-react'
import { SearchField } from '../../components/admin/SearchField.jsx'
import { SectionAdminPage } from '../../components/admin/SectionAdminPage.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { AreaIcon } from '../../components/areas/AreaIcon.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { areaIcon, toneOf, topicCounts } from '../../data/areaCatalog.js'
import { foldText } from '../../data/neighborhoodsContent.js'
import { useAreaTopics } from '../../hooks/useAreas.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { deleteArea, fetchAreasAdmin, sortAreas, updateArea } from '../../services/areasService.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/admin/tourism/tourismAdmin.css'
import '../../components/areas/areas.css'
import '../../components/admin/areas/areaAdmin.css'

const loadAreas = () => fetchAreasAdmin().then((items) => ({ items }))
const STATES = { visibles: ['Publicadas', (area) => area.isActive], ocultas: ['Ocultas', (area) => !area.isActive] }

function AreaRow({ area, counts, search, onToggle, onDelete }) {
  return (
    <div className="na-row na-row--tour" data-hidden={area.isActive ? undefined : ''}>
      <span className="na-thumb ar-tile" data-tone={toneOf(areaIcon(area))}>
        <AreaIcon name={areaIcon(area)} size={26} />
      </span>
      <div className="na-grow">
        <p className="na-row__title">
          <Link to={ROUTES.adminAreaEdit(area.id)} state={{ search }} className="na-clamp" draggable={false}>
            {area.title}
          </Link>
        </p>
        <p className="na-row__meta">
          {area.isActive ? null : <span className="na-state">Oculta</span>}
          <span className="na-clamp">{counts.join(' · ') || area.description}</span>
        </p>
      </div>
      <div className="na-row-actions">
        {area.isActive ? (
          <a href={ROUTES.area(area.slug)} target="_blank" rel="noreferrer" className="na-icon" aria-label={`Ver en el sitio: ${area.title}`} title="Ver en el sitio">
            <ExternalLink size={18} aria-hidden />
          </a>
        ) : null}
        <button
          type="button"
          className="na-icon"
          aria-label={`${area.isActive ? 'Ocultar' : 'Mostrar'}: ${area.title}`}
          title={area.isActive ? 'Ocultar del sitio' : 'Mostrar en el sitio'}
          onClick={onToggle}
        >
          {area.isActive ? <Eye size={18} aria-hidden /> : <EyeOff size={18} aria-hidden />}
        </button>
        <button type="button" className="na-icon" aria-label={`Eliminar: ${area.title}`} title="Eliminar" onClick={onDelete}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export function AdminAreaList() {
  const { state, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const { data, loading, error, reload, setData } = useLoaded(loadAreas)
  const topics = useAreaTopics()
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const items = data?.items || []
  const query = params.get('q') || ''
  const only = STATES[params.get('estado')] ? params.get('estado') : ''
  const filtering = Boolean(query.trim() || only)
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

  const inside = ({ slug }) => Object.values(topics[slug] || {}).flatMap((list) => (Array.isArray(list) ? list.map((item) => item.name) : []))
  const terms = foldText(query).split(/\s+/).filter(Boolean)
  const shown = items.filter((area) => {
    if (only && !STATES[only][1](area)) return false
    const text = foldText([area.title, area.description, ...inside(area)].join(' '))
    return terms.every((term) => text.includes(term))
  })

  async function toggle(area) {
    const swap = (next) => setData((prev) => ({ items: prev.items.map((other) => (other.id === area.id ? { ...other, ...next } : other)) }))
    swap({ isActive: !area.isActive })
    try {
      swap(await updateArea(area.id, { isActive: !area.isActive }))
      setToast({ variant: 'success', message: `«${area.title}» ${area.isActive ? 'ya no se ve en el sitio' : 'se ve en el sitio'}.` })
    } catch (e) {
      swap({ isActive: area.isActive })
      setToast({ variant: 'error', message: e.message })
    }
  }

  async function saveOrder(next) {
    try {
      await sortAreas(next.map((area) => area.id))
      setToast({ variant: 'success', message: 'Orden guardado.' })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      reload()
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await deleteArea(target.id)
      setData((prev) => ({ items: prev.items.filter((area) => area.id !== target.id) }))
      setToast({ variant: 'success', message: 'Área eliminada.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  const createLink = (
    <Link to={ROUTES.adminAreaCreate} state={{ search }} className="na-btn na-btn--ink">
      Nueva área
    </Link>
  )
  const row = (area) => <AreaRow area={area} counts={topicCounts(topics[area.slug])} search={search} onToggle={() => toggle(area)} onDelete={() => setTarget(area)} />

  return (
    <SectionAdminPage title="Áreas" loading={loading} error={error} onRetry={reload} toast={toast} onToastEnd={setToast} action={createLink} siteHref={ROUTES.areas}>
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar esta área?"
        description={`Se borra «${target?.title}» con sus servicios, trámites y oficinas, y no se puede deshacer. Si solo querés que no se vea, podés ocultarla.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      {items.length ? (
        <div className="na-stack">
          <div className="na-filters na-filters--two">
            <label className="na-label">
              Buscar
              <SearchField value={query} placeholder="Área, servicio o trámite" onChange={(value) => setParam('q', value)} />
            </label>
            <label className="na-label">
              Estado
              <select className="na-input" value={only} onChange={(event) => setParam('estado', event.target.value)}>
                <option value="">Todas</option>
                {Object.entries(STATES).map(([key, [label, test]]) => (
                  <option key={key} value={key}>
                    {label} ({items.filter(test).length})
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="na-count" role="status">
            {filtering ? `${shown.length} de ${items.length}. Quitá los filtros para cambiar el orden.` : `${items.length} en total. Arrastralas para ordenarlas como querés que se vean en el sitio.`}
          </p>
          {!shown.length ? (
            <div className="na-card na-empty">
              <h2>Nada coincide con esos filtros</h2>
              <button type="button" className="na-btn" onClick={() => setParams({}, { replace: true })}>
                Quitar los filtros
              </button>
            </div>
          ) : filtering ? (
            <ul className="na-card na-rows">
              {shown.map((area) => (
                <li key={area.id}>{row(area)}</li>
              ))}
            </ul>
          ) : (
            <SortableList items={items} getKey={(area) => area.id} getName={(area) => area.title} onChange={(next) => setData({ items: next })} onCommit={saveOrder}>
              {row}
            </SortableList>
          )}
        </div>
      ) : (
        <div className="na-card na-empty">
          <h2>Todavía no hay áreas cargadas</h2>
          <p>Las que cargues acá aparecen en el inicio y en la página de Áreas.</p>
          {createLink}
        </div>
      )}
    </SectionAdminPage>
  )
}
