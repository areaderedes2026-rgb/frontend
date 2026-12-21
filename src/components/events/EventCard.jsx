import { Link } from 'react-router-dom'
import { eventCategoryMeta } from '../../data/eventCategories.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import {
  eventHasDisplayTime,
  formatEventTime,
  formatEventDayNum,
  formatMonthShort,
  isoDateTime,
} from '../../utils/eventTime.js'
import { eventAbsoluteUrl, eventDetailPath, eventDirectionsUrl } from '../../utils/eventDirections.js'
import { ProgressiveImage } from '../city/ProgressiveImage.jsx'
import { IconMapPin } from '../city/cityIcons.jsx'
import { AddToCalendarMenu } from './AddToCalendarMenu.jsx'
import { EventCategoryGlyph } from './EventCategoryBadge.jsx'
import { ShareButton } from './ShareButton.jsx'

function Cover({ event, heightClass, badge = null }) {
  const meta = eventCategoryMeta(event.categorySlug, event)
  const media = event.flyerUrl
    ? getResponsiveMediaImage(event.flyerUrl, {
        widths: [360, 480, 720],
        fallbackWidth: 480,
        sizes: '(min-width: 1200px) 280px, 90vw',
        gravity: 'north',
      })
    : null
  return (
    <div className={`relative overflow-hidden ${heightClass}`} style={{ background: `linear-gradient(145deg, ${meta.color}, ${meta.soft || '#E3F0FC'})` }}>
      {media?.src ? (
        <ProgressiveImage
          src={media.src}
          srcSet={media.srcSet}
          sizes={media.sizes}
          blurSrc={media.placeholder}
          alt=""
          className="h-full w-full"
          objectPosition="top"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-white">
          <EventCategoryGlyph icon={meta.icon} className="h-16 w-16" />
        </div>
      )}
      {badge}
    </div>
  )
}

function PlaceLine({ event, className = '' }) {
  const time = eventHasDisplayTime(event) ? formatEventTime(event.eventDate) : ''
  return (
    <p className={`mt-1 flex items-start gap-1.5 text-[13px] text-city-muted ${className}`}>
      <IconMapPin className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="min-w-0">
        {[event.place, time].filter(Boolean).join(' · ')}
      </span>
    </p>
  )
}

export function EventCard({ event, variant = 'timeline', extraCount = 0, onMore, kicker = '' }) {
  if (!event) return null
  const path = eventDetailPath(event)
  const url = eventAbsoluteUrl(event)
  const maps = eventDirectionsUrl(event)
  const datetime = isoDateTime(event.eventDate)

  if (variant === 'compact') {
    return (
      <Link
        to={path}
        className="flex min-h-11 items-center gap-3 rounded-[20px] bg-white px-3 py-2.5 shadow-city-card"
      >
        <time
          dateTime={datetime}
          className="flex h-[60px] w-[60px] shrink-0 flex-col items-center justify-center rounded-[16px] bg-city-blue-soft text-city-blue"
        >
          <span className="text-[22px] font-bold leading-none">{formatEventDayNum(event.eventDate)}</span>
          <span className="mt-0.5 text-[10px] font-bold uppercase">{formatMonthShort(event.eventDate)}</span>
        </time>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-city-ink">{event.title}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[12.5px] text-city-muted">
            <IconMapPin className="h-3.5 w-3.5" />
            {event.place}
          </span>
        </span>
        <span className="text-city-muted" aria-hidden>
          →
        </span>
      </Link>
    )
  }

  if (variant === 'row') {
    const time = eventHasDisplayTime(event) ? formatEventTime(event.eventDate) : ''
    return (
      <Link to={path} className="flex min-h-14 items-center gap-3 rounded-[18px] bg-white px-3 py-2 shadow-city-card">
        <time dateTime={datetime} className="w-12 shrink-0 text-center text-sm font-bold text-city-blue">
          {formatEventDayNum(event.eventDate)}
          <span className="block text-[10px] font-semibold text-city-muted">{time || formatMonthShort(event.eventDate)}</span>
        </time>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-sm font-semibold text-city-ink">{event.title}</span>
          <span className="line-clamp-1 text-xs text-city-muted">{event.place}</span>
        </span>
        <span className="text-city-muted" aria-hidden>
          →
        </span>
      </Link>
    )
  }

  const isFeatured = variant === 'featured'
  const time = eventHasDisplayTime(event) ? formatEventTime(event.eventDate) : ''

  return (
    <article className="overflow-hidden rounded-[24px] bg-white shadow-city-card">
      <Link to={path} className="block">
        <Cover
          event={event}
          heightClass={isFeatured ? 'h-[220px]' : 'h-[180px]'}
          badge={
            isFeatured && (kicker || time) ? (
              <span className="absolute left-3 top-3 rounded-full bg-city-blue px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                {kicker || time}
              </span>
            ) : null
          }
        />
      </Link>
      <div className="p-4">
        <Link to={path}>
          <h3
            className={`line-clamp-2 font-semibold tracking-[-0.02em] text-city-ink ${
              isFeatured ? 'text-[22px] font-bold' : 'text-[19px] font-semibold'
            }`}
            style={{ fontWeight: isFeatured ? 700 : 650 }}
          >
            {event.title}
          </h3>
        </Link>
        <PlaceLine event={event} />
        <div className={`mt-3 flex items-center gap-2 ${isFeatured ? '' : 'flex-wrap'}`}>
          <AddToCalendarMenu event={event} url={url} />
          {maps ? (
            <a
              href={maps}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 min-h-11 flex-1 items-center justify-center rounded-full border border-city-border bg-white px-4 text-sm font-semibold text-city-ink"
            >
              Cómo llegar
            </a>
          ) : (
            <ShareButton title={event.title} url={url} className="flex-1" />
          )}
          {isFeatured ? <ShareButton title={event.title} url={url} square /> : null}
        </div>
        {extraCount > 0 ? (
          <button
            type="button"
            onClick={onMore}
            className="mt-3 text-sm font-semibold text-city-blue"
          >
            +{extraCount} evento{extraCount === 1 ? '' : 's'} más
          </button>
        ) : null}
      </div>
    </article>
  )
}
