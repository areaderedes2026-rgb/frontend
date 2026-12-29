import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { NewsSearch } from '../../components/news/NewsSearch.jsx'
import { WorksGrid, WorksSkeleton } from '../../components/works/WorkCard.jsx'
import { WORK_STATUSES, WORK_TYPES, isWorkOnMap, workStatusLabel, workTypeLabel } from '../../data/worksCatalog.js'
import { useNeighborhood } from '../../context/NeighborhoodContext.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { useWorkHoods, useWorks } from '../../hooks/useWorks.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'

/** Con menos obras que estas, el estado y el buscador alcanzan. */
const MIN_FOR_SELECTS = 7

function readFilters(params) {
  const known = (list, value) => (list.some((item) => item.id === value) ? value : '')
  return {
    q: (params.get('q') || '').slice(0, 120).trim(),
    estado: known(WORK_STATUSES, params.get('estado')),
    tipo: known(WORK_TYPES, params.get('tipo')),
    barrio: (params.get('barrio') || '').slice(0, 80),
  }
}

function Select({ label, all, value, options, onChange }) {
  return (
    <label className="nt-sel">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <NewsIcon name="down" size={16} />
    </label>
  )
}

export function WorksList() {
  const [params, setParams] = useSearchParams()
  const contentRef = useRef(null)
  const { works, loading, failed, retry } = useWorks()
  const { neighborhoods } = useNeighborhood()
  const hoodsOf = useWorkHoods()
  const filters = readFilters(params)
  const filtering = Object.values(filters).some(Boolean)
  useScrollMemory(!loading)

  useEffect(() => {
    if (!loading) preloadPublicRoute('workDetail')
  }, [loading])

  const words = foldText(filters.q).split(/\s+/).filter(Boolean)
  const matching = works.filter((work) => {
    if (filters.tipo && work.workType !== filters.tipo) return false
    if (filters.barrio && !work.neighborhoodIds?.includes(filters.barrio)) return false
    if (!words.length) return true
    const text = foldText([work.title, work.description, work.locationLabel, workTypeLabel(work.workType), ...hoodsOf(work)].join(' '))
    return words.every((word) => text.includes(word))
  })
  const shown = filters.estado ? matching.filter((work) => work.status === filters.estado) : matching
  const count = (status) => matching.filter((work) => work.status === status).length
  const statuses = WORK_STATUSES.filter((s) => s.id === filters.estado || works.some((work) => work.status === s.id))
  const types = WORK_TYPES.filter((t) => t.id === filters.tipo || works.some((work) => work.workType === t.id))
  const hoods = neighborhoods
    .filter((hood) => works.some((work) => work.neighborhoodIds?.includes(hood.id)))
    .map((hood) => ({ id: hood.id, label: hood.name }))
  const selects = works.length >= MIN_FOR_SELECTS || Boolean(filters.tipo || filters.barrio)

  function change(patch) {
    setParams(
      (current) => Object.fromEntries(Object.entries({ ...readFilters(current), ...patch }).filter(([, value]) => value)),
      { replace: true, preventScrollReset: true },
    )
    const content = contentRef.current
    if (content && content.getBoundingClientRect().top < 0) content.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  const clear = () => change({ q: '', estado: '', tipo: '', barrio: '' })
  const describe = [
    filters.estado ? workStatusLabel(filters.estado) : '',
    filters.tipo ? workTypeLabel(filters.tipo) : '',
    hoods.find((hood) => hood.id === filters.barrio)?.label,
    filters.q ? `“${filters.q}”` : '',
  ].filter(Boolean)

  return (
    <div className="nt">
      <div className="nt-w">
        <header className="nt-head">
          <div>
            <nav aria-label="Migas de pan" className="nt-crumb">
              <Link to="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <b aria-current="page">Obras</b>
            </nav>
            <h1>
              Obras en <span>Trancas.</span>
            </h1>
            <p>Qué se está haciendo, dónde y en qué etapa está cada obra.</p>
          </div>
          <div>
            <NewsSearch
              value={filters.q}
              onSearch={(q) => change({ q })}
              label="Buscar obras"
              placeholder="Buscar obras por nombre, barrio o tipo…"
            />
            {works.some(isWorkOnMap) ? (
              <Link to={`${ROUTES.map}?capa=obras`} className="nt-wa-link ob-map-link">
                <NewsIcon name="pin" size={16} />
                <span>
                  Mirá dónde queda cada una · <b>Ver en el mapa</b>
                </span>
              </Link>
            ) : null}
          </div>
        </header>
      </div>

      <div ref={contentRef} className="nt-anchor" />
      <div className="nt-fbar">
        <div className="nt-w nt-fbar__in">
          <div className="nt-chips" role="group" aria-label="Filtrar por etapa">
            {loading ? (
              [70, 128, 128].map((width, i) => <span key={i} className="nt-chip nt-sk" style={{ width }} aria-hidden="true" />)
            ) : (
              <>
                <button type="button" className="nt-chip" aria-pressed={!filters.estado} onClick={() => change({ estado: '' })}>
                  Todas <small>{matching.length}</small>
                </button>
                {statuses.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="nt-chip"
                    aria-pressed={filters.estado === s.id}
                    onClick={() => change({ estado: filters.estado === s.id ? '' : s.id })}
                  >
                    {s.label} <small>{count(s.id)}</small>
                  </button>
                ))}
              </>
            )}
            {selects && hoods.length ? (
              <Select label="Barrio" all="Todos los barrios" value={filters.barrio} options={hoods} onChange={(barrio) => change({ barrio })} />
            ) : null}
            {selects && types.length > 1 ? (
              <Select label="Tipo de obra" all="Todos los tipos" value={filters.tipo} options={types} onChange={(tipo) => change({ tipo })} />
            ) : null}
          </div>
        </div>
      </div>

      <div className="nt-w ob-page">
        {filtering && !loading && !failed ? (
          <div className="ob-results">
            <p className="nt-found" role="status">
              {shown.length} {shown.length === 1 ? 'obra' : 'obras'} · {describe.join(' · ')}
            </p>
            <button type="button" className="ob-link" onClick={clear}>
              Limpiar filtros
            </button>
          </div>
        ) : null}

        {loading ? (
          <WorksSkeleton />
        ) : failed ? (
          <div className="nt-c nt-empty" role="alert">
            <h3>No pudimos cargar las obras</h3>
            <p>Revisá tu conexión y volvé a intentar.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : shown.length ? (
          <div key={params.toString()} className="nt-fade">
            <WorksGrid works={shown} />
          </div>
        ) : filtering ? (
          <div className="nt-c nt-empty">
            <h3>No encontramos obras con esa búsqueda</h3>
            <p>Probá con otra palabra o mirá todas las obras.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={clear}>
              Ver todas las obras
            </button>
          </div>
        ) : (
          <div className="nt-c nt-empty">
            <h3>Por ahora no hay obras publicadas</h3>
            <p>Cuando empiece una la vas a ver acá, con su avance.</p>
            <Link to={ROUTES.news} className="nt-btn nt-btn--ink">
              Ver las noticias
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
