import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Gallery } from '../../components/news/Gallery.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { ShareButtons } from '../../components/news/ShareButtons.jsx'
import { ContactLinks } from '../../components/tourism/ContactLinks.jsx'
import { PlaceCard } from '../../components/tourism/PlaceCard.jsx'
import { TourismMedia } from '../../components/tourism/TourismMedia.jsx'
import { directionsTo, hasSpot } from '../../data/tourismCatalog.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { usePlace, useTourism } from '../../hooks/useTourism.js'
import { ROUTES } from '../../utils/constants.js'
import { resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { shareLink } from '../../utils/shareLink.js'
import { formatPhoneDisplay } from '../../utils/telHref.js'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'
import '../../components/tourism/turismo.css'

const MiniMap = lazy(() => import('../../components/map/MiniMap.jsx').then((m) => ({ default: m.MiniMap })))
const CHANNELS = ['whatsapp', 'facebook', 'copy_link', 'native']
const MAX_OTHERS = 3

export function TourismPlaceDetail() {
  const { slug } = useParams()
  return <PlaceView key={slug} slug={slug} />
}

function PlaceSkeleton() {
  return (
    <div className="nt" aria-busy="true" aria-label="Cargando el lugar">
      <div className="nt-w tu-page">
        <div className="nt-ah">
          <span className="nt-sk nt-sk--line" style={{ width: 120 }} />
          <span className="nt-sk nt-sk--h1" />
        </div>
        <div className="ob-detail">
          <div className="ob-cover nt-sk" />
          <div className="ob-side">
            <div className="nt-c nt-sk" style={{ height: 320 }} />
          </div>
        </div>
      </div>
    </div>
  )
}

function PlaceView({ slug }) {
  const { place, status, retry } = usePlace(slug)
  if (place) return <PlaceArticle place={place} />
  if (status === 'loading') return <PlaceSkeleton />
  const missing = status === 'missing'
  return (
    <div className="nt">
      <div className="nt-w tu-page">
        <div className="nt-c nt-empty nt-empty--page" role="alert">
          <h1>{missing ? 'Ese lugar ya no está publicado' : 'No pudimos cargar el lugar'}</h1>
          <p>{missing ? 'Puede que se haya dado de baja o que el enlace esté incompleto.' : 'Revisá tu conexión y volvé a intentar.'}</p>
          {missing ? (
            <Link to={ROUTES.turismo} className="nt-btn nt-btn--ink">
              Ver qué visitar en Trancas
            </Link>
          ) : (
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function TextSection({ id, title, text }) {
  if (!text) return null
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p className="ob-text">{text}</p>
    </section>
  )
}

function PlaceArticle({ place }) {
  const { data } = useTourism('atractivos')
  const [zoom, setZoom] = useState(null)
  const [notice, setNotice] = useState('')
  const closeZoom = useCallback(() => setZoom(null), [])
  const url = `${window.location.origin}${ROUTES.tourismPlaceDetail(place.slug)}`
  const cover = place.imageUrl ? resolveMediaUrl(place.imageUrl) : ''
  const gallery = (place.gallery || []).filter(Boolean).map((photo) => ({ url: photo, caption: '' }))
  const others = [
    ...(data || []).filter((item) => item.id !== place.id && item.category === place.category),
    ...(data || []).filter((item) => item.id !== place.id && item.category !== place.category),
  ].slice(0, MAX_OTHERS)
  const directions = directionsTo(place)
  const located = hasSpot(place)
  const facts = [
    ['Dirección', place.address],
    ['Horario', place.visitingHours],
    ['Entrada', place.cost],
    ['Teléfono', formatPhoneDisplay(place.contactPhone)],
    ['Accesibilidad', place.accessibility],
  ].filter(([, value]) => value)

  const seo = useMemo(() => {
    const description = (place.shortDescription || place.fullDescription).replace(/\s+/g, ' ').slice(0, 200)
    const image = cover ? withCloudinaryTransform(cover, 'f_jpg,q_auto,c_fill,w_1200,h_630') : undefined
    return {
      title: `${place.name} | Descubrí Trancas`,
      description,
      image,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'TouristAttraction',
        name: place.name,
        description,
        ...(image ? { image } : {}),
        ...(place.address ? { address: place.address } : {}),
        ...(hasSpot(place) ? { geo: { '@type': 'GeoCoordinates', latitude: Number(place.lat), longitude: Number(place.lng) } } : {}),
      },
    }
  }, [place, cover])
  usePageSeo(seo)
  useScrollMemory(true)

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 2200)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function share(channel) {
    const done = await shareLink(channel, { title: place.name, url })
    if (channel === 'copy_link') setNotice(done ? 'Enlace copiado' : 'No se pudo copiar el enlace')
  }

  return (
    <div className="nt">
      <article className="nt-w tu-page">
        <header className="nt-ah">
          <nav aria-label="Migas de pan" className="nt-crumb">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.turismo}>Turismo</Link>
          </nav>
          {place.category ? (
            <div className="nt-tags">
              <span className="nt-lbl nt-lbl--inst">{place.category}</span>
            </div>
          ) : null}
          <h1>{place.name}</h1>
          {place.shortDescription ? <p className="tu-lead">{place.shortDescription}</p> : null}
        </header>

        <div className="ob-detail">
          {cover ? (
            <button type="button" className="ob-cover" aria-label="Ampliar la foto" onClick={() => setZoom({ items: [{ url: place.imageUrl, caption: '' }], index: 0 })}>
              <TourismMedia imageUrl={place.imageUrl} sizes="(min-width: 1100px) 880px, 100vw" loading="eager" />
              <span className="ob-cover__zoom" aria-hidden="true">
                <NewsIcon name="zoomIn" size={20} />
              </span>
            </button>
          ) : (
            <div className="ob-cover ob-cover--plain">
              <TourismMedia />
            </div>
          )}

          <aside className="ob-side" aria-label="Datos para la visita">
            <section className="nt-c ob-info">
              {facts.length ? (
                <>
                  <h2>Para tu visita</h2>
                  <dl className="ob-facts">
                    {facts.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : null}
              <ContactLinks name={place.name} phone={place.contactPhone} whatsapp={place.contactWhatsapp} email={place.contactEmail} />
              {!located && directions ? (
                <a className="nt-btn nt-btn--ink tu-go" href={directions} target="_blank" rel="noreferrer">
                  <NewsIcon name="pin" size={18} /> Buscar en Google Maps
                </a>
              ) : null}
              <div className="ob-share">
                <p>Compartir</p>
                <div className="nt-shr">
                  <ShareButtons onShare={share} channels={CHANNELS} />
                </div>
              </div>
            </section>
            {located ? (
              <section className="nt-c ob-where" aria-label="Dónde queda">
                <Suspense fallback={<div className="nt-sk h-56 w-full" />}>
                  <MiniMap lat={place.lat} lng={place.lng} color="#F2B33D" icon="star" />
                </Suspense>
                <a className="nt-btn ob-btn--line" href={directions} target="_blank" rel="noreferrer">
                  <NewsIcon name="pin" size={18} /> Cómo llegar
                </a>
              </section>
            ) : null}
          </aside>

          <div className="ob-body">
            <TextSection id="tu-sobre" title="Sobre el lugar" text={place.fullDescription} />
            <Gallery items={gallery} onOpen={(index) => setZoom({ items: gallery, index })} />
            <TextSection id="tu-llegar" title="Cómo llegar" text={place.howToGet} />
            <TextSection id="tu-consejos" title="Consejos" text={place.tips} />
          </div>
        </div>

        {others.length ? (
          <section className="ob-others" aria-labelledby="tu-otros">
            <div className="nt-sec">
              <h2 id="tu-otros">Más lugares para visitar</h2>
            </div>
            <div className="tu-grid" data-count={others.length}>
              {others.map((item) => (
                <PlaceCard key={item.id} place={item} />
              ))}
            </div>
          </section>
        ) : null}
        <Link to={ROUTES.turismo} className="nt-btn ob-btn--line ob-back">
          Ver la guía turística
        </Link>
      </article>

      {zoom ? (
        <Lightbox items={zoom.items} index={zoom.index} onChange={(index) => setZoom((prev) => ({ ...prev, index }))} onClose={closeZoom} />
      ) : null}
      <p role="status" className={`nt-toast ${notice ? 'is-on' : ''}`}>
        {notice}
      </p>
    </div>
  )
}
