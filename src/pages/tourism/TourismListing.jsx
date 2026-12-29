import { useEffect, useMemo, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { LazyInteractiveMap } from '../../components/map/LazyInteractiveMap.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { NewsSearch } from '../../components/news/NewsSearch.jsx'
import { CardsSkeleton } from '../../components/tourism/PlaceCard.jsx'
import { VenueCard } from '../../components/tourism/VenueCard.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { VENUE_KINDS, countOf, hasSpot, typesOf } from '../../data/tourismCatalog.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { useTourism } from '../../hooks/useTourism.js'
import { ROUTES } from '../../utils/constants.js'
import { GUIDE_MAP_CATEGORIES, venuePlace } from '../../utils/tourismMapLayers.js'
import '../../components/news/noticias.css'
import '../../components/tourism/turismo.css'

export const TurismoGastronomia = () => <TourismListing key="gastronomia" kind="gastronomia" />
export const TurismoHospedajes = () => <TourismListing key="hospedajes" kind="hospedajes" />

function jsonLdOf({ title, schema }, venues) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${title} en Trancas`,
    itemListElement: venues.map((venue, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': schema,
        name: venue.name,
        ...(venue.location ? { address: venue.location } : {}),
        ...(venue.imageUrl ? { image: venue.imageUrl } : {}),
        ...(venue.phone ? { telephone: venue.phone } : {}),
      },
    })),
  }
}

function TourismListing({ kind }) {
  const meta = VENUE_KINDS[kind]
  const { hash } = useLocation()
  const [params, setParams] = useSearchParams()
  const { data, loading, failed, retry } = useTourism(kind)
  const contentRef = useRef(null)
  const arrived = useRef('')
  const venues = useMemo(() => data || [], [data])
  useScrollMemory(!loading)

  usePageSeo(
    useMemo(
      () => ({
        title: `${meta.title} en Trancas | Descubrí Trancas`,
        description: `${meta.lead} Con teléfono, horarios y ubicación.`,
        jsonLd: venues.length ? jsonLdOf(meta, venues) : undefined,
      }),
      [meta, venues],
    ),
  )

  // Desde el buscador o el mapa se llega a un local puntual: se lo muestra y se lo marca un momento.
  useEffect(() => {
    if (loading || !hash || arrived.current === hash) return undefined
    const node = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (!node) return undefined
    arrived.current = hash
    node.scrollIntoView({ behavior: 'instant', block: 'center' })
    node.dataset.here = ''
    const timer = window.setTimeout(() => delete node.dataset.here, 2600)
    return () => {
      window.clearTimeout(timer)
      delete node.dataset.here
    }
  }, [hash, loading])

  const types = typesOf(venues)
  const services = [...new Set(venues.flatMap((venue) => venue.services || []))]
  const q = (params.get('q') || '').slice(0, 120).trim()
  const type = types.includes(params.get('tipo')) ? params.get('tipo') : ''
  const service = services.includes(params.get('servicio')) ? params.get('servicio') : ''
  const located = venues.filter(hasSpot)
  const onMap = params.get('vista') === 'mapa' && located.length > 0
  const words = foldText(q).split(/\s+/).filter(Boolean)
  const matching = venues.filter((venue) => {
    if (service && !venue.services?.includes(service)) return false
    const text = foldText([venue.name, venue.category, venue.location, venue.description, ...(venue.services || [])].join(' '))
    return words.every((word) => text.includes(word))
  })
  const shown = type ? matching.filter((venue) => venue.category === type) : matching
  const filtering = Boolean(q || type || service)
  const mapPlaces = useMemo(() => venues.filter(hasSpot).map(venuePlace(kind)), [venues, kind])

  function change(patch) {
    setParams((prev) => Object.fromEntries(Object.entries({ ...Object.fromEntries(prev), ...patch }).filter(([, value]) => value)), {
      replace: true,
      preventScrollReset: true,
    })
    const content = contentRef.current
    if (content.getBoundingClientRect().top < 0) content.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
  const clear = () => change({ q: '', tipo: '', servicio: '' })
  const toMap = (vista) => change({ vista, ...(vista ? { q: '', tipo: '', servicio: '' } : {}) })

  return (
    <div className="nt">
      <div className="nt-w">
        <header className="nt-head">
          <div>
            <nav aria-label="Migas de pan" className="nt-crumb">
              <Link to="/">Inicio</Link>
              <span aria-hidden="true">/</span>
              <Link to={ROUTES.turismo}>Turismo</Link>
              <span aria-hidden="true">/</span>
              <b aria-current="page">{meta.title}</b>
            </nav>
            <h1>
              {meta.title} <span>en Trancas.</span>
            </h1>
            <p>{meta.lead}</p>
          </div>
          {onMap ? null : (
            <NewsSearch
              value={q}
              onSearch={(value) => change({ q: value })}
              label={kind === 'hospedajes' ? 'Buscar hospedajes' : 'Buscar lugares'}
              placeholder={kind === 'hospedajes' ? 'Buscar por nombre o tipo…' : 'Buscar por nombre, calle o lo que quieras comer…'}
            />
          )}
        </header>
      </div>

      <div ref={contentRef} className="nt-anchor" />
      <div className="nt-fbar">
        <div className="nt-w nt-fbar__in tu-bar">
          <div className="nt-chips" role="group" aria-label="Filtrar por tipo">
            {loading ? (
              [80, 110, 120].map((width, i) => <span key={i} className="nt-chip nt-sk" style={{ width }} aria-hidden="true" />)
            ) : onMap ? (
              <span className="tu-bar__note">
                {located.length} de {venues.length} con ubicación cargada
              </span>
            ) : (
              <>
                <button type="button" className="nt-chip" aria-pressed={!type} onClick={() => change({ tipo: '' })}>
                  Todos <small>{matching.length}</small>
                </button>
                {types.length > 1
                  ? types.map((name) => (
                      <button key={name} type="button" className="nt-chip" aria-pressed={type === name} onClick={() => change({ tipo: type === name ? '' : name })}>
                        {name} <small>{matching.filter((venue) => venue.category === name).length}</small>
                      </button>
                    ))
                  : null}
                {services.length ? (
                  <label className="nt-sel">
                    <span className="sr-only">Servicio</span>
                    <select value={service} onChange={(event) => change({ servicio: event.target.value })}>
                      <option value="">Todos los servicios</option>
                      {services.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                    <NewsIcon name="down" size={16} />
                  </label>
                ) : null}
              </>
            )}
          </div>
          {located.length ? (
            <button type="button" className="nt-btn nt-btn--ink tu-bar__map" onClick={() => toMap(onMap ? '' : 'mapa')}>
              <NewsIcon name={onMap ? 'list' : 'pin'} size={18} /> {onMap ? 'Ver lista' : 'Ver mapa'}
            </button>
          ) : null}
        </div>
      </div>

      <div className="nt-w tu-page">
        {filtering && !loading && !failed && !onMap ? (
          <div className="tu-results">
            <p className="nt-found" role="status">
              {countOf(kind, shown.length)}
              {[type, service, q ? `“${q}”` : ''].filter(Boolean).map((part) => ` · ${part}`)}
            </p>
            <button type="button" className="tu-more" onClick={clear}>
              Limpiar filtros
            </button>
          </div>
        ) : null}

        {loading ? (
          <CardsSkeleton count={6} />
        ) : failed ? (
          <div className="nt-c nt-empty" role="alert">
            <h2>No pudimos cargar la lista</h2>
            <p>Revisá tu conexión y volvé a intentar.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : onMap ? (
          <LazyInteractiveMap places={mapPlaces} categories={GUIDE_MAP_CATEGORIES} />
        ) : shown.length ? (
          <div key={`${type}|${service}|${q}`} className="tu-grid nt-fade">
            {shown.map((venue) => (
              <VenueCard key={venue.id} kind={kind} venue={venue} />
            ))}
          </div>
        ) : (
          <div className="nt-c nt-empty">
            <h2>{filtering ? 'No encontramos nada con esa búsqueda' : `Todavía no hay ${meta.many} publicados`}</h2>
            {filtering ? (
              <button type="button" className="nt-btn nt-btn--ink" onClick={clear}>
                Ver todos
              </button>
            ) : (
              <Link to={ROUTES.turismo} className="nt-btn nt-btn--ink">
                Ver la guía turística
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
