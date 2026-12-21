import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RevealOnScroll } from '../../components/home/RevealOnScroll.jsx'
import { Container } from '../../components/ui/Container.jsx'
import { Gallery } from '../../components/discover/Gallery.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { ShareButton } from '../../components/events/ShareButton.jsx'
import { fetchTourismPlacePublicBySlug, fetchTourismPlacesPublic } from '../../services/tourismPlacesService.js'
import { ROUTES } from '../../utils/constants.js'
import { resolveMediaUrl } from '../../utils/imageUrl.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { directionsUrl } from '../../data/mapCatalog.js'

function haversine(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return Infinity
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

export function TourismPlaceDetail() {
  const { slug = '' } = useParams()
  const [place, setPlace] = useState(null)
  const [others, setOthers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const [data, list] = await Promise.all([
          fetchTourismPlacePublicBySlug(slug),
          fetchTourismPlacesPublic().catch(() => []),
        ])
        if (!cancelled) {
          if (!data) setError('No encontramos el atractivo solicitado.')
          setPlace(data)
          setOthers(Array.isArray(list) ? list : [])
        }
      } catch (e) {
        if (!cancelled) setError(e.message || 'No se pudo cargar el atractivo.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [slug])

  const cover = place?.imageUrl ? resolveMediaUrl(place.imageUrl) : ''
  const jsonLd = useMemo(() => {
    if (!place) return null
    return {
      '@context': 'https://schema.org',
      '@type': 'TouristAttraction',
      name: place.name,
      description: place.shortDescription || place.fullDescription,
      image: cover || undefined,
      address: place.address || undefined,
      geo:
        place.lat != null && place.lng != null
          ? { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lng }
          : undefined,
    }
  }, [place, cover])

  usePageSeo({
    title: place ? `${place.name} | Turismo Trancas` : 'Atractivo | Turismo Trancas',
    description: place?.shortDescription || 'Atractivo turístico de Trancas.',
    image: cover,
    jsonLd,
  })

  const nearby = useMemo(() => {
    if (!place) return []
    return others
      .filter((p) => p.slug !== place.slug)
      .map((p) => ({ p, d: haversine(place, p) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .map((x) => x.p)
  }, [others, place])

  if (loading) {
    return (
      <section className="bg-city-bg pb-10 pt-[calc(var(--navbar-h,5rem)+1rem)]">
        <Container>
          <div className="city-media-skeleton h-72 rounded-[28px]" />
        </Container>
      </section>
    )
  }

  if (error || !place) {
    return (
      <section className="bg-city-bg pb-10 pt-[calc(var(--navbar-h,5rem)+1rem)]">
        <Container>
          <p className="text-city-ink">{error || 'Atractivo no encontrado.'}</p>
          <Link to={ROUTES.turismo} className="mt-4 inline-flex min-h-11 items-center font-semibold text-city-blue">
            Volver a la guía
          </Link>
        </Container>
      </section>
    )
  }

  const gallery = [place.imageUrl, ...(Array.isArray(place.gallery) ? place.gallery : [])].filter(Boolean)
  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <section className="bg-city-bg pb-14 pt-[calc(var(--navbar-h,5rem)+0.75rem)]">
      <Container>
        <p className="text-sm font-medium text-city-blue">
          <Link to={ROUTES.turismo}>← Guía turística</Link>
        </p>
        <article className="mt-4 overflow-hidden rounded-[28px] bg-white shadow-city-card">
          {cover ? (
            <img src={cover} alt="" className="h-64 w-full object-cover sm:h-80 lg:h-96" />
          ) : (
            <div className="h-40 bg-slate-100" />
          )}
          <div className="p-5 sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-wide text-city-blue">{place.category}</p>
            <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
              <h1 className="font-display text-[32px] font-bold text-city-ink min-[1200px]:text-[44px]">{place.name}</h1>
              <ShareButton title={place.name} url={shareUrl} />
            </div>
            {place.shortDescription ? <p className="mt-3 max-w-3xl text-city-muted">{place.shortDescription}</p> : null}
          </div>
        </article>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <RevealOnScroll>
              <article className="rounded-[24px] bg-white p-5 shadow-city-card">
                <h2 className="font-display text-xl font-bold">Descripción</h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-city-muted">{place.fullDescription}</p>
              </article>
            </RevealOnScroll>
            {gallery.length ? (
              <article className="rounded-[24px] bg-white p-5 shadow-city-card">
                <h2 className="font-display text-xl font-bold">Galería</h2>
                <div className="mt-4">
                  <Gallery images={gallery} alt={place.name} />
                </div>
              </article>
            ) : null}
            {nearby.length ? (
              <article className="rounded-[24px] bg-white p-5 shadow-city-card">
                <h2 className="font-display text-xl font-bold">Cercanos</h2>
                <ul className="mt-3 space-y-2">
                  {nearby.map((p) => (
                    <li key={p.slug}>
                      <Link className="font-semibold text-city-blue" to={ROUTES.tourismPlaceDetail(p.slug)}>
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            ) : null}
          </div>
          <aside className="space-y-5 lg:col-span-4">
            <article className="rounded-[24px] bg-white p-5 shadow-city-card">
              <h2 className="font-display text-lg font-bold">Información útil</h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="font-semibold">Horarios</dt>
                  <dd>{place.visitingHours || 'Pendiente de completar por el municipio.'}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Costo / entrada</dt>
                  <dd>{place.cost || 'Pendiente de completar por el municipio.'}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Accesibilidad</dt>
                  <dd>{place.accessibility || 'Pendiente de completar por el municipio.'}</dd>
                </div>
                {place.tips ? (
                  <div>
                    <dt className="font-semibold">Consejos</dt>
                    <dd>{place.tips}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="font-semibold">Dirección</dt>
                  <dd>{place.address || 'Pendiente de completar por el municipio.'}</dd>
                </div>
              </dl>
            </article>
            {place.lat != null && place.lng != null ? (
              <article className="overflow-hidden rounded-[24px] bg-white shadow-city-card">
                <MiniMap lat={place.lat} lng={place.lng} icon="star" className="h-56 w-full rounded-none" />
                <div className="p-4">
                  <a
                    href={directionsUrl(place.lat, place.lng)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full bg-city-ink px-4 text-sm font-semibold text-white"
                  >
                    Cómo llegar
                  </a>
                </div>
              </article>
            ) : place.howToGet ? (
              <article className="rounded-[24px] bg-white p-5 shadow-city-card">
                <h2 className="font-display text-lg font-bold">Cómo llegar</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm text-city-muted">{place.howToGet}</p>
              </article>
            ) : null}
          </aside>
        </div>
      </Container>
    </section>
  )
}
