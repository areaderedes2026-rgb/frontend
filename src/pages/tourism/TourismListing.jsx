import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Container } from '../../components/ui/Container.jsx'
import { ListingCard } from '../../components/discover/ListingCard.jsx'
import { ListMapToggle } from '../../components/discover/ListMapToggle.jsx'
import { LazyInteractiveMap } from '../../components/map/LazyInteractiveMap.jsx'
import { fetchGastronomicCatalogContent } from '../../services/gastronomicCatalogService.js'
import { fetchLodgingCatalogContent } from '../../services/lodgingCatalogService.js'
import {
  DEFAULT_GASTRONOMIC_CATALOG_CONTENT,
  getActiveGastronomyVenues,
  mergeGastronomicCatalogContent,
} from '../../data/gastronomicCatalogContent.js'
import {
  DEFAULT_LODGING_CATALOG_CONTENT,
  getActiveLodgingVenues,
  mergeLodgingCatalogContent,
} from '../../data/lodgingCatalogContent.js'
import { GASTRONOMY_SERVICES, LODGING_SERVICES } from '../../data/discoverTrancasContent.js'
import { mergeGuideMap } from '../../utils/tourismMapLayers.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'

export function TurismoGastronomia() {
  return (
    <TourismListing
      kind="gastronomia"
      title="Gastronomía"
      description="Sabores del norte y productores locales."
      fetchContent={fetchGastronomicCatalogContent}
      mergeContent={(r) => mergeGastronomicCatalogContent(DEFAULT_GASTRONOMIC_CATALOG_CONTENT, r)}
      getVenues={getActiveGastronomyVenues}
      defaultContent={DEFAULT_GASTRONOMIC_CATALOG_CONTENT}
      serviceOptions={GASTRONOMY_SERVICES}
      layer="gastronomia"
    />
  )
}

export function TurismoHospedajes() {
  return (
    <TourismListing
      kind="hospedajes"
      title="Hospedajes"
      description="Hoteles, cabañas y camping en Trancas."
      fetchContent={fetchLodgingCatalogContent}
      mergeContent={(r) => mergeLodgingCatalogContent(DEFAULT_LODGING_CATALOG_CONTENT, r)}
      getVenues={getActiveLodgingVenues}
      defaultContent={DEFAULT_LODGING_CATALOG_CONTENT}
      serviceOptions={LODGING_SERVICES}
      layer="hospedajes"
    />
  )
}

function TourismListing({
  kind,
  title,
  description,
  fetchContent,
  mergeContent,
  getVenues,
  defaultContent,
  serviceOptions,
  layer,
}) {
  const location = useLocation()
  const [content, setContent] = useState(defaultContent)
  const [q, setQ] = useState('')
  const [type, setType] = useState('todos')
  const [services, setServices] = useState([])
  const [view, setView] = useState('lista')
  const [sheet, setSheet] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchContent()
      .then((remote) => {
        if (!cancelled) setContent(mergeContent(remote || {}))
      })
      .catch(() => {
        if (!cancelled) setContent(defaultContent)
      })
    return () => {
      cancelled = true
    }
    // kind identifica el catálogo; las funciones vienen del padre estable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind])

  const venues = useMemo(() => getVenues(content), [content, getVenues])

  const jsonLd = useMemo(() => {
    const schemaType = kind === 'hospedajes' ? 'LodgingBusiness' : 'FoodEstablishment'
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: title,
      itemListElement: venues.slice(0, 20).map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': schemaType,
          name: v.name,
          address: v.location,
          image: v.imageUrl || undefined,
          telephone: v.phone || undefined,
        },
      })),
    }
  }, [kind, title, venues])

  usePageSeo({
    title: `${title} | Descubrí Trancas`,
    description,
    jsonLd,
  })

  const types = useMemo(() => {
    const unique = []
    venues.forEach((v) => {
      if (v.category && !unique.includes(v.category)) unique.push(v.category)
    })
    return unique
  }, [venues])

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase()
    return venues.filter((v) => {
      if (type !== 'todos' && v.category !== type) return false
      if (services.length && !services.every((s) => (v.services || []).includes(s))) return false
      if (!n) return true
      return [v.name, v.location, v.description, v.category].join(' ').toLowerCase().includes(n)
    })
  }, [venues, q, type, services])

  const mapBundle = useMemo(
    () =>
      mergeGuideMap({
        gastronomy: kind === 'gastronomia' ? filtered : [],
        lodging: kind === 'hospedajes' ? filtered : [],
      }),
    [filtered, kind],
  )

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.replace('#', '')
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }, [location.hash, filtered])

  function toggleService(s) {
    setServices((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const filters = (
    <div className="space-y-4">
      <label className="block text-sm font-semibold">
        Tipo
        <select
          className="mt-1 min-h-11 w-full rounded-xl border border-city-border bg-white px-3"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="todos">Todos</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="text-sm font-semibold">Servicios</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {serviceOptions.map((s) => (
            <label key={s} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-city-border px-3 text-sm">
              <input type="checkbox" checked={services.includes(s)} onChange={() => toggleService(s)} />
              {s}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )

  return (
    <section className="bg-city-bg pb-16 pt-[calc(var(--navbar-h,5rem)+1.5rem)]">
      <Container>
        <h1 className="font-display text-[36px] font-bold text-city-ink min-[1200px]:text-[48px]">{title}</h1>
        <p className="mt-2 max-w-xl text-city-muted">{description}</p>
        <div className="mt-6 flex flex-col gap-3 min-[768px]:flex-row min-[768px]:items-center">
          <input
            className="min-h-11 flex-1 rounded-full border border-city-border bg-white px-4"
            placeholder="Buscar por nombre o barrio"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Buscar"
          />
          <ListMapToggle value={view} onChange={setView} />
          <button
            type="button"
            className="min-h-11 rounded-full border border-city-border bg-white px-4 text-sm font-semibold min-[768px]:hidden"
            onClick={() => setSheet(true)}
          >
            Filtros
          </button>
        </div>
        <div className="mt-6 hidden min-[768px]:block">{filters}</div>
        {view === 'mapa' ? (
          <div className="mt-6 overflow-hidden rounded-[28px]">
            <LazyInteractiveMap variant="embed" places={mapBundle.places} categories={mapBundle.categories} initialLayer={layer} />
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3">
            {filtered.map((v) => (
              <li key={v.id}>
                <ListingCard
                  id={v.id}
                  name={v.name}
                  type={v.category}
                  description={v.description}
                  imageUrl={v.imageUrl}
                  address={v.location}
                  hours={v.hours}
                  phone={v.phone}
                  whatsapp={v.whatsapp}
                  instagram={v.instagram}
                  services={v.services || []}
                  mapHref={
                    Number.isFinite(Number(v.lat))
                      ? `/mapa?lugar=${encodeURIComponent(`${kind === 'gastronomia' ? 'gastro' : 'stay'}-${v.id}`)}&capa=${layer}`
                      : ''
                  }
                />
              </li>
            ))}
          </ul>
        )}
        {!filtered.length ? (
          <p className="mt-8 text-sm text-city-muted">No hay resultados con esos filtros.</p>
        ) : null}
      </Container>
      {sheet ? (
        <div className="fixed inset-0 z-[120] bg-black/40 min-[768px]:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <div className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Filtros</h2>
              <button type="button" className="min-h-11 px-3 font-semibold" onClick={() => setSheet(false)}>
                Cerrar
              </button>
            </div>
            <div className="mt-4">{filters}</div>
            <button
              type="button"
              className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full bg-city-ink text-white"
              onClick={() => setSheet(false)}
            >
              Ver resultados
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
