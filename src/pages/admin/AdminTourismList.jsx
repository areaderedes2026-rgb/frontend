import { useState } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ExternalLink, Eye, EyeOff, Trash2 } from 'lucide-react'
import { SearchField } from '../../components/admin/SearchField.jsx'
import { SortableList } from '../../components/admin/news/SortableList.jsx'
import { TourismAdminPage } from '../../components/admin/tourism/TourismAdminPage.jsx'
import { TourismMedia } from '../../components/tourism/TourismMedia.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { VENUE_KINDS, hasSpot, typesOf } from '../../data/tourismCatalog.js'
import { useLoaded } from '../../hooks/useLoaded.js'
import { tourismAdmin } from '../../services/tourismService.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { TOURISM_LISTS } from '../../utils/tourismEditorState.js'
import '../../components/news/noticias.css'
import '../../components/tourism/turismo.css'

const HOME_PLACES = 3
const STATES = {
  ocultos: ['Ocultos', (item) => !item.isActive],
  'sin-foto': ['Sin foto', (item) => !item.imageUrl],
  'sin-ubicacion': ['Sin ubicación', (item) => !hasSpot(item)],
}

const siteHref = (kind, item) =>
  kind === 'atractivos' ? ROUTES.tourismPlaceDetail(item.slug) : `${VENUE_KINDS[kind].path}#local-${encodeURIComponent(item.id)}`

function RecordRow({ kind, item, search, onHome, onToggle, onDelete }) {
  const { keys } = TOURISM_LISTS[kind]
  return (
    <div className="na-row na-row--tour" data-hidden={item.isActive ? undefined : ''}>
      {item.imageUrl ? (
        <img className="na-thumb" src={getResponsiveMediaImage(item.imageUrl, { widths: [240], fallbackWidth: 240 }).src} alt="" loading="lazy" draggable={false} />
      ) : (
        <span className="na-thumb na-thumb--icon">
          <TourismMedia icon={VENUE_KINDS[kind]?.icon} />
        </span>
      )}
      <div className="na-grow">
        <p className="na-row__title">
          <Link to={ROUTES.adminTourismEdit(kind, item.id)} state={{ search }} className="na-clamp" draggable={false}>
            {item.name}
          </Link>
        </p>
        <p className="na-row__meta">
          {item.isActive ? null : <span className="na-state">Oculto</span>}
          {onHome ? <span className="na-state na-state--ok">En el inicio</span> : null}
          {item.category ? <span>{item.category}</span> : null}
          <span className="na-clamp">{hasSpot(item) ? item[keys.address] : 'Sin ubicación en el mapa'}</span>
        </p>
      </div>
      <div className="na-row-actions">
        {item.isActive ? (
          <a href={siteHref(kind, item)} target="_blank" rel="noreferrer" className="na-icon" aria-label={`Ver en el sitio: ${item.name}`} title="Ver en el sitio">
            <ExternalLink size={18} aria-hidden />
          </a>
        ) : null}
        <button
          type="button"
          className="na-icon"
          aria-label={`${item.isActive ? 'Ocultar' : 'Mostrar'}: ${item.name}`}
          title={item.isActive ? 'Ocultar del sitio' : 'Mostrar en el sitio'}
          onClick={onToggle}
        >
          {item.isActive ? <Eye size={18} aria-hidden /> : <EyeOff size={18} aria-hidden />}
        </button>
        <button type="button" className="na-icon" aria-label={`Eliminar: ${item.name}`} title="Eliminar" onClick={onDelete}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export function AdminTourismList() {
  const { kind = 'atractivos' } = useParams()
  if (!TOURISM_LISTS[kind]) return <Navigate to={ROUTES.adminTourism} replace />
  return <RecordList key={kind} kind={kind} />
}

function RecordList({ kind }) {
  const words = TOURISM_LISTS[kind]
  const api = tourismAdmin[kind]
  const { state, search } = useLocation()
  const [params, setParams] = useSearchParams()
  const { data, loading, error, reload, setData } = useLoaded(api.list)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const items = data?.items || []
  const types = typesOf(items)
  const query = params.get('q') || ''
  const type = types.includes(params.get('tipo')) ? params.get('tipo') : ''
  const only = STATES[params.get('estado')] ? params.get('estado') : ''
  const filtering = Boolean(query.trim() || type || only)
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

  const terms = foldText(query).split(/\s+/).filter(Boolean)
  const shown = items.filter((item) => {
    if (type && item.category !== type) return false
    if (only && !STATES[only][1](item)) return false
    const text = foldText([item.name, item.category, item[words.keys.address], item[words.keys.text]].join(' '))
    return terms.every((term) => text.includes(term))
  })
  // Mismo criterio que el inicio del sitio: los primeros visibles, y antes los que tienen foto.
  const visible = kind === 'atractivos' ? items.filter((item) => item.isActive) : []
  const onHome = [...visible].sort((a, b) => Boolean(b.imageUrl) - Boolean(a.imageUrl)).slice(0, HOME_PLACES)

  async function toggle(item) {
    const swap = (next) => setData((prev) => ({ items: prev.items.map((other) => (other.id === item.id ? { ...other, ...next } : other)) }))
    swap({ isActive: !item.isActive })
    try {
      swap(await api.show(item.id, !item.isActive))
      setToast({ variant: 'success', message: `«${item.name}» ${item.isActive ? 'ya no se ve en el sitio' : 'se ve en el sitio'}.` })
    } catch (e) {
      swap({ isActive: item.isActive })
      setToast({ variant: 'error', message: e.message })
    }
  }

  async function saveOrder(next) {
    try {
      await api.sort(next.map((item) => item.id))
      setToast({ variant: 'success', message: 'Orden guardado.' })
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
      reload()
    }
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await api.remove(target.id)
      setData((prev) => ({ items: prev.items.filter((item) => item.id !== target.id) }))
      setToast({ variant: 'success', message: words.removed })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  const createLink = (
    <Link to={ROUTES.adminTourismCreate(kind)} state={{ search }} className="na-btn na-btn--ink">
      {words.create}
    </Link>
  )
  const row = (item) => (
    <RecordRow kind={kind} item={item} search={search} onHome={onHome.includes(item)} onToggle={() => toggle(item)} onDelete={() => setTarget(item)} />
  )

  return (
    <TourismAdminPage loading={loading} error={error} onRetry={reload} toast={toast} onToastEnd={setToast} action={createLink} siteHref={VENUE_KINDS[kind]?.path || ROUTES.turismo}>
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={`¿Eliminar ${words.entity}?`}
        description={`Se borra «${target?.name}» y no se puede deshacer. Si solo querés que no se vea, podés ocultarlo.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      {items.length ? (
        <div className="na-stack">
          <div className="na-filters na-filters--tour">
            <label className="na-label">
              Buscar
              <SearchField value={query} placeholder="Nombre, tipo o dirección" onChange={(value) => setParam('q', value)} />
            </label>
            <label className="na-label">
              Tipo
              <select className="na-input" value={type} onChange={(event) => setParam('tipo', event.target.value)}>
                <option value="">Todos</option>
                {types.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="na-label">
              Estado
              <select className="na-input" value={only} onChange={(event) => setParam('estado', event.target.value)}>
                <option value="">Todos</option>
                {Object.entries(STATES).map(([key, [label, test]]) => (
                  <option key={key} value={key}>
                    {label} ({items.filter(test).length})
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="na-count" role="status">
            {filtering
              ? `${shown.length} de ${items.length}. Quitá los filtros para cambiar el orden.`
              : `${items.length} en total. Arrastralos para ordenarlos${kind === 'atractivos' ? ': los tres primeros con foto salen en el inicio.' : ' como querés que se vean en el sitio.'}`}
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
              {shown.map((item) => (
                <li key={item.id}>{row(item)}</li>
              ))}
            </ul>
          ) : (
            <SortableList items={items} getKey={(item) => item.id} getName={(item) => item.name} onChange={(next) => setData({ items: next })} onCommit={saveOrder}>
              {row}
            </SortableList>
          )}
        </div>
      ) : (
        <div className="na-card na-empty">
          <h2>Todavía no hay nada cargado</h2>
          <p>Lo que cargues acá aparece en la página de {kind === 'atractivos' ? 'Turismo' : words.tab}.</p>
          {createLink}
        </div>
      )}
    </TourismAdminPage>
  )
}
