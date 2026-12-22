import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExternalLink, Star, Trash2 } from 'lucide-react'
import { NewsAdminPage } from '../../components/admin/news/NewsAdminPage.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useLoaded } from '../../hooks/useLoaded.js'
import { deleteNews, fetchAdminNews } from '../../services/newsService.js'
import { ROUTES } from '../../utils/constants.js'
import { formatNewsDate, formatNewsDateTime } from '../../utils/formatDate.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { toLocalInput } from '../../utils/newsEditorState.js'
import { newsDetailPath } from '../../utils/newsUrls.js'

const PAGE = 40
const STATES = [
  ['', 'Todas'],
  ['published', 'Publicadas'],
  ['scheduled', 'Programadas'],
  ['draft', 'Borradores'],
]
const EMPTY_FILTERS = { status: '', category: '', from: '', to: '' }

const loadNews = async () => ({ items: await fetchAdminNews() })

function NewsRow({ item, onDelete }) {
  const image = getResponsiveMediaImage(item.imageUrl, { widths: [240], fallbackWidth: 240 }).src
  return (
    <div className="na-row">
      {image ? <img className="na-thumb" src={image} alt="" loading="lazy" /> : <span className="na-thumb" />}
      <div className="na-grow">
        <p className="na-row__title">
          <Link to={ROUTES.adminNewsEdit(item.id)} className="na-clamp">
            {item.title}
          </Link>
        </p>
        <p className="na-row__meta">
          {item.status === 'draft' ? <span className="na-state na-state--draft">Borrador</span> : null}
          {item.status === 'scheduled' ? <span className="na-state na-state--scheduled">Programada</span> : null}
          {item.featured ? (
            <span className="na-state na-state--featured">
              <Star size={12} aria-hidden className="inline" /> Destacada
            </span>
          ) : null}
          <span>{item.category || 'Sin categoría'}</span>
          <time dateTime={item.publishedAt}>
            {item.status === 'scheduled' ? formatNewsDateTime(item.publishedAt) : formatNewsDate(item.publishedAt)}
          </time>
        </p>
      </div>
      <p className="na-num">
        {item.views.toLocaleString('es-AR')} <small>{item.views === 1 ? 'lectura' : 'lecturas'}</small>
      </p>
      <p className="na-num">
        {item.shares.toLocaleString('es-AR')} <small>compart.</small>
      </p>
      <div className="na-row-actions">
        {item.status === 'published' ? (
          <a
            href={newsDetailPath(item)}
            target="_blank"
            rel="noreferrer"
            className="na-icon"
            aria-label={`Ver en el sitio: ${item.title}`}
            title="Ver en el sitio"
          >
            <ExternalLink size={18} aria-hidden />
          </a>
        ) : null}
        <button type="button" className="na-icon" aria-label={`Eliminar: ${item.title}`} title="Eliminar" onClick={onDelete}>
          <Trash2 size={18} aria-hidden />
        </button>
      </div>
    </div>
  )
}

export function AdminNews() {
  const { state } = useLocation()
  const { data, loading, error, setData } = useLoaded(loadNews)
  const [toast, setToast] = useState(() => (state?.flash ? { variant: 'success', message: state.flash } : null))
  const [query, setQuery] = useState('')
  const [found, setFound] = useState(null)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [visible, setVisible] = useState(PAGE)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const q = query.trim()

  // La búsqueda va al servidor porque también mira dentro del texto de las notas.
  useEffect(() => {
    if (!q) return undefined
    let cancelled = false
    const timer = setTimeout(() => {
      fetchAdminNews(q)
        .then((items) => {
          if (!cancelled) setFound({ q, ids: new Set(items.map((item) => item.id)) })
        })
        .catch((e) => {
          if (!cancelled) setToast({ variant: 'error', message: e.message })
        })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [q])

  const items = useMemo(() => data?.items || [], [data])
  const categories = useMemo(
    () => [...new Set(items.map((item) => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')),
    [items],
  )
  const matching = items.filter((item) => {
    const day = toLocalInput(item.publishedAt).slice(0, 10)
    return (
      (!q || !found || found.ids.has(item.id)) &&
      (!filters.category || item.category === filters.category) &&
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to)
    )
  })
  const shown = matching.filter((item) => !filters.status || item.status === filters.status)
  const filtered = Boolean(q) || Object.values(filters).some(Boolean)

  function change(patch) {
    setFilters((prev) => ({ ...prev, ...patch }))
    setVisible(PAGE)
  }

  function clear() {
    setQuery('')
    change(EMPTY_FILTERS)
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await deleteNews(target.id)
      setData((prev) => ({ items: prev.items.filter((item) => item.id !== target.id) }))
      setToast({ variant: 'success', message: 'Nota eliminada.' })
      setTarget(null)
    } catch (e) {
      setToast({ variant: 'error', message: e.message })
    }
    setDeleting(false)
  }

  return (
    <NewsAdminPage loading={loading} error={error} toast={toast} onToastEnd={setToast}>
      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="¿Eliminar esta nota?"
        description={`Se borra «${target?.title}» con sus fotos y documentos. No se puede deshacer.`}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
      />
      <div className="na-stack">
        <div className="na-filters">
          <label className="na-label">
            Buscar
            <input
              type="search"
              className="na-input"
              value={query}
              placeholder="En el título, la bajada o el texto"
              onChange={(event) => {
                setQuery(event.target.value)
                setVisible(PAGE)
              }}
            />
          </label>
          <label className="na-label">
            Categoría
            <select className="na-input" value={filters.category} onChange={(e) => change({ category: e.target.value })}>
              <option value="">Todas</option>
              {categories.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="na-label">
            Desde
            <input type="date" className="na-input" value={filters.from} onChange={(e) => change({ from: e.target.value })} />
          </label>
          <label className="na-label">
            Hasta
            <input type="date" className="na-input" value={filters.to} onChange={(e) => change({ to: e.target.value })} />
          </label>
        </div>
        <div className="na-toolbar">
          <div className="na-chips" role="group" aria-label="Estado">
            {STATES.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filters.status === id} onClick={() => change({ status: id })}>
                {label} <small>{id ? matching.filter((item) => item.status === id).length : matching.length}</small>
              </button>
            ))}
          </div>
          {filtered ? (
            <button type="button" className="na-btn na-btn--quiet" onClick={clear}>
              Limpiar filtros
            </button>
          ) : null}
        </div>
        {shown.length ? (
          <ul className="na-card na-rows">
            {shown.slice(0, visible).map((item) => (
              <li key={item.id}>
                <NewsRow item={item} onDelete={() => setTarget(item)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="na-card na-empty">
            <h2>{filtered ? 'Ninguna nota coincide' : 'Todavía no hay notas'}</h2>
            <p>{filtered ? 'Probá con otras palabras o limpiá los filtros.' : 'Cargá la primera con «Nueva nota».'}</p>
          </div>
        )}
        {shown.length > visible ? (
          <div className="na-more-btn">
            <button type="button" className="na-btn" onClick={() => setVisible((n) => n + PAGE)}>
              Mostrar más ({shown.length - visible})
            </button>
          </div>
        ) : null}
      </div>
    </NewsAdminPage>
  )
}
