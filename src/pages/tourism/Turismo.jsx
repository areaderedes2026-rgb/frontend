import { useEffect, useMemo, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { LazyInteractiveMap } from '../../components/map/LazyInteractiveMap.jsx'
import { NewsCoverMedia } from '../../components/news/NewsCoverMedia.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { NewsSearch } from '../../components/news/NewsSearch.jsx'
import { ContactLinks } from '../../components/tourism/ContactLinks.jsx'
import { KindCard } from '../../components/tourism/KindCard.jsx'
import { CardsSkeleton, PlaceCard } from '../../components/tourism/PlaceCard.jsx'
import { TourismIcon } from '../../components/tourism/TourismIcon.jsx'
import { foldText } from '../../data/neighborhoodsContent.js'
import { typesOf } from '../../data/tourismCatalog.js'
import { useGuideMapData } from '../../hooks/useGuideMapData.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { useTourism } from '../../hooks/useTourism.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { formatPhoneDisplay } from '../../utils/telHref.js'
import '../../components/news/noticias.css'
import '../../components/tourism/turismo.css'

/** Con menos lugares que estos se ven todos de una pasada: el buscador sobra. */
const MIN_FOR_SEARCH = 10
const LAYERS = 'turismo,gastronomia,hospedajes'
/** Enlaces que ya circulan (portada, buscador, mensajes compartidos). */
const OLD_ANCHORS = { 'historia-patrimonio': 'atractivos', paisajes: 'atractivos', 'puntos-turisticos': 'atractivos', 'mapa-turismo': 'mapa', itinerarios: 'recorridos', 'info-practica': 'informacion' }

function Attractions() {
  const [params, setParams] = useSearchParams()
  const { data, loading, failed, retry } = useTourism('atractivos')
  const places = data || []
  const types = typesOf(places)
  const type = types.includes(params.get('tipo')) ? params.get('tipo') : ''
  const query = (params.get('q') || '').slice(0, 120)
  const words = foldText(query).split(/\s+/).filter(Boolean)
  const matching = places.filter((place) => {
    const text = foldText([place.name, place.category, place.shortDescription, place.address].join(' '))
    return words.every((word) => text.includes(word))
  })
  const shown = type ? matching.filter((place) => place.category === type) : matching
  const change = (patch) =>
    setParams((prev) => Object.fromEntries(Object.entries({ ...Object.fromEntries(prev), ...patch }).filter(([, value]) => value)), {
      replace: true,
      preventScrollReset: true,
    })

  return (
    <section id="atractivos" className="tu-sec" aria-labelledby="tu-visitar">
      <div className="tu-sec__h">
        <h2 id="tu-visitar">Qué visitar</h2>
        {places.length >= MIN_FOR_SEARCH || query ? (
          <NewsSearch value={query} onSearch={(q) => change({ q })} label="Buscar lugares" placeholder="Buscar un lugar para visitar…" />
        ) : null}
      </div>
      {types.length > 1 ? (
        <div className="nt-chips tu-chips" role="group" aria-label="Filtrar por tipo de lugar">
          <button type="button" className="nt-chip" aria-pressed={!type} onClick={() => change({ tipo: '' })}>
            Todos <small>{matching.length}</small>
          </button>
          {types.map((name) => (
            <button key={name} type="button" className="nt-chip" aria-pressed={type === name} onClick={() => change({ tipo: type === name ? '' : name })}>
              {name} <small>{matching.filter((place) => place.category === name).length}</small>
            </button>
          ))}
        </div>
      ) : null}
      {loading ? (
        <CardsSkeleton />
      ) : failed ? (
        <div className="nt-c nt-empty" role="alert">
          <h3>No pudimos cargar los lugares</h3>
          <p>Revisá tu conexión y volvé a intentar.</p>
          <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
            Reintentar
          </button>
        </div>
      ) : shown.length ? (
        <div key={`${type}|${query}`} className="tu-grid nt-fade" data-count={Math.min(shown.length, 3)}>
          {shown.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      ) : (
        <div className="nt-c nt-empty">
          <h3>{places.length ? 'No encontramos lugares con esa búsqueda' : 'Pronto vas a encontrar acá los lugares para visitar'}</h3>
          {places.length ? (
            <button type="button" className="nt-btn nt-btn--ink" onClick={() => change({ q: '', tipo: '' })}>
              Ver todos los lugares
            </button>
          ) : null}
        </div>
      )}
    </section>
  )
}

function Itineraries({ items }) {
  return (
    <section id="recorridos" className="tu-sec" aria-labelledby="tu-recorridos">
      <div className="tu-sec__h">
        <h2 id="tu-recorridos">Recorridos sugeridos</h2>
      </div>
      <div className="tu-grid" data-count={Math.min(items.length, 3)}>
        {items.map((item) => (
          <article key={item.id || item.title} className="nt-c tu-route">
            <h3>{item.title}</h3>
            {item.description ? <p>{item.description}</p> : null}
            <ol>
              {item.stops.map((stop, i) => (
                <li key={i}>{stop}</li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </section>
  )
}

const hasContact = (contact) => Boolean(contact?.phone || contact?.whatsapp || contact?.email)

function Practical({ guide }) {
  const { howToArrive, contact, useful } = guide
  const office = contact.name || 'Oficina de turismo'
  return (
    <section id="informacion" className="tu-sec" aria-labelledby="tu-info">
      <div className="tu-sec__h">
        <h2 id="tu-info">Antes de venir</h2>
      </div>
      <div className="tu-info">
        {howToArrive ? (
          <article className="nt-c">
            <h3>
              <TourismIcon name="road" size={24} /> Cómo llegar a Trancas
            </h3>
            <p>{howToArrive}</p>
          </article>
        ) : null}
        {hasContact(contact) ? (
          <article className="nt-c">
            <h3>
              <TourismIcon name="phone" size={24} /> {office}
            </h3>
            {contact.hours ? <p>{contact.hours}</p> : null}
            {contact.phone ? <p>{formatPhoneDisplay(contact.phone)}</p> : null}
            <ContactLinks name={office} phone={contact.phone} whatsapp={contact.whatsapp} email={contact.email} />
          </article>
        ) : null}
        {useful.length ? (
          <article className="nt-c">
            <h3>
              <TourismIcon name="bulb" size={24} /> Datos útiles
            </h3>
            <ul>
              {useful.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ) : null}
      </div>
    </section>
  )
}

export function Turismo() {
  const { hash } = useLocation()
  const guide = useTourism('guia')
  const places = useTourism('atractivos')
  const map = useGuideMapData()
  const arrived = useRef('')
  const { itineraries = [], howToArrive = '', contact, useful = [], heroImageUrl = '' } = guide.data || {}
  // Sin portada elegida se usa la del primer lugar; hasta saberlo no se muestra otra.
  const cover = guide.loading ? '' : heroImageUrl || places.data?.find((place) => place.imageUrl)?.imageUrl || ''
  const practical = Boolean(howToArrive || useful.length || hasContact(contact))
  const settled = !guide.loading && !places.loading
  useScrollMemory(settled)

  usePageSeo(
    useMemo(
      () => ({
        title: 'Descubrí Trancas | Guía turística',
        description: 'Lugares para visitar, dónde comer y dónde quedarse en Trancas, Tucumán. Con mapa, horarios y contactos.',
        image: cover ? withCloudinaryTransform(resolveMediaUrl(cover), 'f_jpg,q_auto,c_fill,w_1200,h_630') : undefined,
      }),
      [cover],
    ),
  )

  useEffect(() => {
    if (settled) preloadPublicRoute('tourismPlaceDetail')
    if (!settled || !hash || arrived.current === hash) return
    arrived.current = hash
    const id = decodeURIComponent(hash.slice(1))
    document.getElementById(OLD_ANCHORS[id] || id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [hash, settled])

  const jumps = [
    ['atractivos', 'Qué visitar'],
    ['comer-dormir', 'Dónde comer y dormir'],
    itineraries.length ? ['recorridos', 'Recorridos'] : null,
    ['mapa', 'Mapa'],
    practical ? ['informacion', 'Antes de venir'] : null,
  ].filter(Boolean)

  return (
    <div className="nt">
      <div className="nt-w tu-page">
        <nav aria-label="Migas de pan" className="nt-crumb tu-crumb">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <b aria-current="page">Turismo</b>
        </nav>
        <header className="tu-hero">
          {cover ? <NewsCoverMedia imageUrl={cover} className="nt-fill" sizes="(min-width: 1400px) 1320px, 100vw" loading="eager" /> : null}
          <div className="tu-hero__b">
            <h1>Descubrí Trancas</h1>
            <p>Qué visitar, dónde comer y dónde quedarte.</p>
          </div>
        </header>
        <nav className="tu-jumps" aria-label="En esta página">
          {jumps.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="nt-chip"
              onClick={(event) => {
                event.preventDefault()
                document.getElementById(id).scrollIntoView({ block: 'start' })
              }}
            >
              {label} <NewsIcon name="down" size={15} />
            </a>
          ))}
        </nav>

        <Attractions />

        <section id="comer-dormir" className="tu-sec" aria-labelledby="tu-comer">
          <div className="tu-sec__h">
            <h2 id="tu-comer">Dónde comer y dormir</h2>
          </div>
          <div className="tu-kinds">
            <KindCard kind="gastronomia" />
            <KindCard kind="hospedajes" />
          </div>
        </section>

        {itineraries.length ? <Itineraries items={itineraries} /> : null}

        <section id="mapa" className="tu-sec" aria-labelledby="tu-mapa">
          <div className="tu-sec__h">
            <h2 id="tu-mapa">Todo en el mapa</h2>
          </div>
          <LazyInteractiveMap
            places={map.places}
            categories={map.categories}
            status={map.loading ? 'loading' : map.failed ? 'error' : 'ready'}
            onRetry={map.retry}
            initialLayer={LAYERS}
          />
        </section>

        {practical ? <Practical guide={guide.data} /> : null}
      </div>
    </div>
  )
}
