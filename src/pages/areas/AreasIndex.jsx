import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AreaCard, AreasSkeleton } from '../../components/areas/AreaCard.jsx'
import { NewsSearch } from '../../components/news/NewsSearch.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { useAreaTopics, useAreas } from '../../hooks/useAreas.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/news/noticias.css'
import '../../components/tourism/turismo.css'
import '../../components/areas/areas.css'

const MAX_FOUND = 3

/** Todo lo que se nombra dentro de un área, con su enlace. */
const insideOf = (slug, topics) =>
  topics
    ? [
        ...topics.services.map(({ id, name }) => ({ name, to: ROUTES.areaServiceDetail(slug, encodeURIComponent(id)) })),
        ...topics.procedures.map(({ id, name }) => ({ name, to: `${ROUTES.area(slug)}#tramite-${encodeURIComponent(id)}` })),
        ...topics.offices.map(({ id, name }) => ({ name, to: ROUTES.areaOffice(slug, id) })),
        ...topics.schools.map(({ name }) => ({ name, to: `${ROUTES.area(slug)}#escuelas-area` })),
      ]
    : []

function search(areas, topics, query) {
  const words = foldText(query).split(/\s+/).filter(Boolean)
  const has = (text) => words.every((word) => foldText(text).includes(word))
  const results = []
  for (const area of areas) {
    const found = words.length ? insideOf(area.slug, topics[area.slug]).filter((item) => has(item.name)).slice(0, MAX_FOUND) : []
    const byTitle = has(area.title)
    if (byTitle || found.length || has(`${area.title} ${area.description}`)) results.push({ area, found, rank: byTitle ? 0 : found.length ? 1 : 2 })
  }
  return words.length ? results.sort((a, b) => a.rank - b.rank) : results
}

export function AreasIndex() {
  const { areas, loading, failed, retry } = useAreas()
  const topics = useAreaTopics()
  const [params, setParams] = useSearchParams()
  useScrollMemory(!loading)

  usePageSeo(
    useMemo(
      () => ({
        title: 'Áreas municipales | Municipalidad de Trancas',
        description: 'Todas las áreas de la Municipalidad de Trancas: qué hace cada una, sus servicios y trámites, quién está a cargo y cómo contactarla.',
      }),
      [],
    ),
  )

  const q = (params.get('q') || '').slice(0, 120).trim()
  const sorted = params.get('orden') === 'az'
  const results = search(areas, topics, q)
  if (sorted) results.sort((a, b) => a.area.title.localeCompare(b.area.title, 'es'))

  const change = (patch) =>
    setParams((prev) => Object.fromEntries(Object.entries({ ...Object.fromEntries(prev), ...patch }).filter(([, value]) => value)), {
      replace: true,
      preventScrollReset: true,
    })

  return (
    <div className="nt">
      <div className="nt-w tu-page">
        <header className="nt-head">
          <div>
            <nav aria-label="Migas de pan" className="nt-crumb">
              <Link to="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <b aria-current="page">Áreas</b>
            </nav>
            <h1>
              Áreas <span>municipales.</span>
            </h1>
            <p>Encontrá quién se ocupa de lo que necesitás y cómo contactarlo.</p>
          </div>
          <NewsSearch value={q} onSearch={(value) => change({ q: value })} label="Buscar un área o servicio" placeholder="Buscar un área, servicio o trámite…" />
        </header>

        {loading ? (
          <AreasSkeleton />
        ) : failed ? (
          <div className="nt-c nt-empty" role="alert">
            <h2>No pudimos cargar las áreas</h2>
            <p>Revisá tu conexión y volvé a intentar.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : results.length ? (
          <>
            <div className="ar-bar">
              <p className="nt-found" role="status">
                {results.length} {results.length === 1 ? 'área' : 'áreas'}
                {q ? ` · “${q}”` : ''}
              </p>
              <div className="nt-chips" role="group" aria-label="Orden">
                <button type="button" className="nt-chip" aria-pressed={!sorted} onClick={() => change({ orden: '' })}>
                  Principales primero
                </button>
                <button type="button" className="nt-chip" aria-pressed={sorted} onClick={() => change({ orden: 'az' })}>
                  De la A a la Z
                </button>
              </div>
            </div>
            <div key={`${q}|${sorted}`} className="ar-grid nt-fade">
              {results.map(({ area, found }) => (
                <AreaCard key={area.slug} area={area} topics={topics[area.slug]} found={found} />
              ))}
            </div>
          </>
        ) : (
          <div className="nt-c nt-empty">
            <h2>{q ? 'No encontramos nada con esa búsqueda' : 'Todavía no hay áreas publicadas'}</h2>
            {q ? (
              <>
                <p>Probá con otra palabra o escribinos y te decimos a dónde ir.</p>
                <button type="button" className="nt-btn nt-btn--ink" onClick={() => change({ q: '' })}>
                  Ver todas las áreas
                </button>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
