import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AddToCalendarMenu } from '../../components/events/AddToCalendarMenu.jsx'
import { EventCard } from '../../components/events/EventCard.jsx'
import { EventCategoryBadge } from '../../components/events/EventCategoryBadge.jsx'
import { ShareButton } from '../../components/events/ShareButton.jsx'
import { MiniMap } from '../../components/map/MiniMap.jsx'
import { Container } from '../../components/ui/Container.jsx'
import { IconMapPin } from '../../components/city/cityIcons.jsx'
import { fetchPublicEventBySlug, fetchPublicEvents } from '../../services/eventsService.js'
import { getResponsiveMediaImage, resolveMediaUrl } from '../../utils/imageUrl.js'
import {
  eventHasDisplayTime,
  formatEventTime,
  formatWeekdayShort,
  formatEventDayNum,
  formatMonthShort,
  isoDateTime,
} from '../../utils/eventTime.js'
import { eventAbsoluteUrl, eventDirectionsUrl } from '../../utils/eventDirections.js'
import { eventCategoryMeta } from '../../data/eventCategories.js'

export function EventDetail() {
  const { slug } = useParams()
  const [event, setEvent] = useState(null)
  const [related, setRelated] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setError('')
    Promise.all([fetchPublicEventBySlug(slug), fetchPublicEvents()])
      .then(([item, list]) => {
        if (cancelled) return
        setEvent(item)
        setRelated(
          (list || []).filter((e) => e.slug !== item?.slug && e.categorySlug === item?.categorySlug).slice(0, 3),
        )
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || 'No se encontró el evento.')
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  const jsonLd = useMemo(() => {
    if (!event) return null
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.title,
      startDate: event.eventDate,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      location: {
        '@type': 'Place',
        name: event.place,
        address: event.place,
      },
      image: event.flyerUrl ? [resolveMediaUrl(event.flyerUrl)] : undefined,
      description: event.summary || undefined,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      isAccessibleForFree: event.ticketType !== 'paid',
    }
    if (event.endsAt) data.endDate = event.endsAt
    if (event.lat != null && event.lng != null) {
      data.location.geo = { '@type': 'GeoCoordinates', latitude: event.lat, longitude: event.lng }
    }
    return data
  }, [event])

  if (error) {
    return (
      <Container className="py-16">
        <p className="text-city-ink">{error}</p>
        <Link to="/agenda" className="mt-4 inline-block font-semibold text-city-blue">
          Volver a la agenda
        </Link>
      </Container>
    )
  }

  if (!event) {
    return (
      <Container className="py-16">
        <div className="city-media-skeleton h-[60vh] rounded-[28px]" />
      </Container>
    )
  }

  const media = event.flyerUrl
    ? getResponsiveMediaImage(event.flyerUrl, {
        widths: [480, 800, 1200],
        fallbackWidth: 800,
        sizes: '100vw',
        gravity: 'north',
      })
    : null
  const url = eventAbsoluteUrl(event)
  const maps = eventDirectionsUrl(event)
  const time = eventHasDisplayTime(event) ? formatEventTime(event.eventDate) : ''
  const meta = eventCategoryMeta(event.categorySlug, event)
  const blur = event.flyerUrl ? resolveMediaUrl(event.flyerUrl) : ''

  return (
    <article className="bg-city-bg pb-16">
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> : null}
      <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-city-ink">
        {blur ? (
          <img src={blur} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
        ) : (
          <div className="absolute inset-0" style={{ background: meta.color }} />
        )}
        {media?.src ? (
          <img
            src={media.src}
            srcSet={media.srcSet}
            sizes={media.sizes}
            alt={event.title}
            className="relative z-10 max-h-[85vh] w-auto max-w-[min(100%,720px)] object-contain"
          />
        ) : null}
      </div>

      <Container className="mt-8">
        <EventCategoryBadge event={event} />
        <h1 className="mt-3 font-display text-[32px] font-bold tracking-[-0.03em] text-city-ink min-[768px]:text-[44px]">
          {event.title}
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-city-muted">
          <time dateTime={isoDateTime(event.eventDate)}>
            {formatWeekdayShort(event.eventDate)} {formatEventDayNum(event.eventDate)} {formatMonthShort(event.eventDate)}
            {time ? ` · ${time}` : ''}
          </time>
          <span className="inline-flex items-center gap-1">
            <IconMapPin className="h-4 w-4" />
            {event.place}
          </span>
          <span>{event.ticketType === 'paid' ? 'Con entrada' : 'Entrada gratuita'}</span>
        </p>
        {event.summary ? <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-city-ink">{event.summary}</p> : null}

        <div className="mt-5 flex flex-wrap gap-2">
          <AddToCalendarMenu event={event} url={url} />
          <ShareButton title={event.title} url={url} />
          {event.ticketType === 'paid' && event.ticketUrl ? (
            <a href={event.ticketUrl} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center rounded-full bg-city-blue px-4 text-sm font-semibold text-white">
              Comprar entrada
            </a>
          ) : null}
        </div>

        {event.lat != null && event.lng != null ? (
          <div className="mt-8 overflow-hidden rounded-[24px] bg-white shadow-city-card">
            <MiniMap lat={event.lat} lng={event.lng} color={meta.color} className="h-56 w-full" />
            <div className="p-4">
              {maps ? (
                <a href={maps} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center font-semibold text-city-blue">
                  Cómo llegar
                </a>
              ) : null}
            </div>
          </div>
        ) : maps ? (
          <a href={maps} className="mt-6 inline-flex h-11 items-center font-semibold text-city-blue" target="_blank" rel="noreferrer">
            Cómo llegar
          </a>
        ) : null}

        {related.length ? (
          <div className="mt-10">
            <h2 className="text-xl font-bold">También esta temporada</h2>
            <div className="mt-4 space-y-2">
              {related.map((ev) => (
                <EventCard key={ev.id} event={ev} variant="compact" />
              ))}
            </div>
          </div>
        ) : null}

        <Link to="/agenda" className="mt-8 inline-block text-sm font-semibold text-city-blue">
          ← Volver a la agenda
        </Link>
      </Container>
    </article>
  )
}
