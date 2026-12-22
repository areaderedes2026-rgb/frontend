import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AddToCalendar } from '../../components/events/AddToCalendar.jsx'
import { EventCard } from '../../components/events/EventCard.jsx'
import { EventFacts } from '../../components/events/EventFacts.jsx'
import { EventLabel } from '../../components/events/EventLabel.jsx'
import { EventMedia } from '../../components/events/EventMedia.jsx'
import { EventDetailSkeleton } from '../../components/events/EventSkeletons.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { ShareButtons } from '../../components/news/ShareButtons.jsx'
import { eventCategoryMeta } from '../../data/eventCategories.js'
import { useEvent, useUpcomingEvents } from '../../hooks/useEvents.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { ROUTES } from '../../utils/constants.js'
import { eventAbsoluteUrl } from '../../utils/eventDirections.js'
import { dayKeyAr, eventStatus, isPastEvent, whenLabel } from '../../utils/eventTime.js'
import { resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { sortPublicEventsForDisplay } from '../../utils/publicEvents.js'
import { shareLink } from '../../utils/shareLink.js'
import '../../components/news/noticias.css'
import '../../components/events/events.css'

const MiniMap = lazy(() => import('../../components/map/MiniMap.jsx').then((m) => ({ default: m.MiniMap })))
const MAX_RELATED = 4
const CHANNELS = ['whatsapp', 'facebook', 'copy_link', 'native']

function jsonLdOf(event, image) {
  const location = {
    '@type': 'Place',
    name: event.place,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Trancas',
      addressRegion: 'Tucumán',
      addressCountry: 'AR',
    },
  }
  if (event.lat != null && event.lng != null) {
    location.geo = { '@type': 'GeoCoordinates', latitude: event.lat, longitude: event.lng }
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    startDate: event.hasTime ? event.eventDate : dayKeyAr(event.eventDate),
    ...(event.endsAt ? { endDate: event.hasTime ? event.endsAt : dayKeyAr(event.endsAt) } : {}),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location,
    ...(image ? { image: [image] } : {}),
    ...(event.summary ? { description: event.summary } : {}),
    isAccessibleForFree: event.ticketType !== 'paid',
    organizer: { '@type': 'GovernmentOrganization', name: 'Municipalidad de Trancas', url: window.location.origin },
    url: eventAbsoluteUrl(event),
  }
}

export function EventDetail() {
  const { slug } = useParams()
  return <EventView key={slug} slug={slug} />
}

function EventView({ slug }) {
  const { event, status, retry } = useEvent(slug)
  if (event) return <EventArticle event={event} />
  if (status === 'loading') return <EventDetailSkeleton />
  const missing = status === 'missing'
  return (
    <div className="nt">
      <div className="nt-w ev-page">
        <div className="nt-c nt-empty nt-empty--page" role="alert">
          <h1>{missing ? 'Ese evento ya no está publicado' : 'No pudimos cargar el evento'}</h1>
          <p>{missing ? 'Puede que se haya dado de baja o que el enlace esté incompleto.' : 'Revisá tu conexión y volvé a intentar.'}</p>
          {missing ? (
            <Link to={ROUTES.events} className="nt-btn nt-btn--ink">
              Ver todos los eventos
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

function EventArticle({ event }) {
  const { events } = useUpcomingEvents()
  const [zoomed, setZoomed] = useState(false)
  const [notice, setNotice] = useState('')
  const closeZoom = useCallback(() => setZoomed(false), [])
  const past = isPastEvent(event)
  const state = eventStatus(event)
  const flyer = event.flyerUrl ? resolveMediaUrl(event.flyerUrl) : ''

  // Primero los de la misma categoría; el resto completa.
  const related = useMemo(() => {
    const others = sortPublicEventsForDisplay(events).filter((item) => item.id !== event.id)
    const same = others.filter((item) => item.categorySlug === event.categorySlug)
    return [...same, ...others.filter((item) => !same.includes(item))].slice(0, MAX_RELATED)
  }, [events, event])

  const seo = useMemo(() => {
    const image = flyer ? withCloudinaryTransform(flyer, 'f_jpg,q_auto,c_pad,b_auto,w_1200,h_630') : ''
    return {
      title: `${event.title} | Municipalidad de Trancas`,
      description: [whenLabel(event), event.place, event.summary].filter(Boolean).join(' · ').replace(/\s+/g, ' ').slice(0, 200),
      image: image || undefined,
      jsonLd: jsonLdOf(event, flyer),
    }
  }, [event, flyer])
  usePageSeo(seo)
  useScrollMemory(true)

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 2200)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function share(channel) {
    const done = await shareLink(channel, { title: event.title, url: eventAbsoluteUrl(event) })
    if (channel === 'copy_link') setNotice(done ? 'Enlace copiado' : 'No se pudo copiar el enlace')
  }

  return (
    <div className="nt">
      <article className="nt-w ev-page">
        <header className="nt-ah">
          <nav aria-label="Migas de pan" className="nt-crumb">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.events}>Eventos</Link>
          </nav>
          <div className="nt-tags">
            <EventLabel event={event} />
            {state ? <span className={`nt-lbl ${past ? 'nt-lbl--inst' : 'nt-lbl--solid'}`}>{state}</span> : null}
          </div>
          <h1>{event.title}</h1>
        </header>

        <div className={`ev-detail ${flyer ? '' : 'ev-detail--solo'}`}>
          {flyer ? (
            <button type="button" className="ev-flyer" aria-label="Ampliar el afiche" onClick={() => setZoomed(true)}>
              <EventMedia event={event} fit="contain" sizes="(min-width: 1024px) 560px, 92vw" />
              <span className="ev-flyer__zoom" aria-hidden="true">
                <NewsIcon name="zoomIn" size={20} />
              </span>
            </button>
          ) : null}

          <div className="ev-side">
            <section className="nt-c ev-info" aria-label="Datos del evento">
              {past ? (
                <p className="ev-gone">
                  Este evento ya pasó. <Link to={ROUTES.events}>Mirá los próximos</Link>
                </p>
              ) : null}
              <EventFacts event={event} directions={!past} />
              {past ? null : (
                <div className="ev-buttons">
                  <AddToCalendar event={event} />
                  {event.ticketType === 'paid' && event.ticketUrl ? (
                    <a className="nt-btn ev-btn--line" href={event.ticketUrl} target="_blank" rel="noreferrer">
                      <NewsIcon name="ticket" size={18} /> Comprar entrada
                    </a>
                  ) : null}
                </div>
              )}
              <div className="ev-share">
                <p>Compartir</p>
                <div className="nt-shr">
                  <ShareButtons onShare={share} channels={CHANNELS} />
                </div>
              </div>
            </section>

            {event.summary || event.externalUrl ? (
              <section className="ev-about" aria-labelledby="ev-about">
                <h2 id="ev-about">Sobre el evento</h2>
                {event.summary ? <p>{event.summary}</p> : null}
                {event.externalUrl ? (
                  <a className="nt-btn ev-btn--line" href={event.externalUrl} target="_blank" rel="noreferrer">
                    Más información <NewsIcon name="external" size={17} />
                  </a>
                ) : null}
              </section>
            ) : null}

            {event.lat != null && event.lng != null ? (
              <section aria-label="Mapa" className="ev-map">
                <Suspense fallback={<div className="nt-sk h-64 w-full" />}>
                  <MiniMap lat={event.lat} lng={event.lng} color={eventCategoryMeta(event).color} className="h-64 w-full" />
                </Suspense>
              </section>
            ) : null}
          </div>
        </div>

        {related.length ? (
          <section className="ev-rel" aria-labelledby="ev-otros">
            <h2 id="ev-otros">{past ? 'Próximos eventos' : 'Otros eventos'}</h2>
            <div className="nt-grid ev-grid ev-grid--rel">
              {related.map((item) => (
                <EventCard key={item.id} event={item} />
              ))}
            </div>
          </section>
        ) : null}
        <Link to={ROUTES.events} className="nt-btn ev-btn--line ev-back">
          Ver todos los eventos
        </Link>
      </article>

      {zoomed ? (
        <Lightbox items={[{ url: event.flyerUrl, caption: event.title }]} index={0} onChange={() => {}} onClose={closeZoom} />
      ) : null}
      <p role="status" className={`nt-toast ${notice ? 'is-on' : ''}`}>
        {notice}
      </p>
    </div>
  )
}
