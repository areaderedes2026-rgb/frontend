import { Link } from 'react-router-dom'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { ROUTES } from '../../utils/constants.js'
import { StatusBadge } from './StatusBadge.jsx'

export function EventNearbyCard({ event, className = '' }) {
  if (!event) return null
  const media = event.flyerUrl
    ? getResponsiveMediaImage(event.flyerUrl, {
        widths: [320, 480, 640, 800],
        fallbackWidth: 480,
        sizes: '(min-width: 1200px) 190px, 100vw',
      })
    : null
  const when = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString('es-AR', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      })
    : ''

  return (
    <article
      className={`overflow-hidden rounded-[22px] bg-city-card shadow-city-card min-[768px]:rounded-[28px] ${className}`}
    >
      <Link
        to={ROUTES.events}
        className="flex h-full min-h-11 flex-col min-[1200px]:flex-row min-[1200px]:items-stretch"
      >
        {media?.src ? (
          <img
            src={media.src}
            srcSet={media.srcSet || undefined}
            sizes={media.sizes}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-40 w-full object-cover min-[1200px]:h-auto min-[1200px]:w-[190px] min-[1200px]:rounded-[20px] min-[1200px]:m-4 min-[1200px]:shrink-0"
          />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col justify-center p-4 min-[768px]:p-6">
          <StatusBadge tone="blue">Cerca tuyo</StatusBadge>
          <h3 className="mt-3 text-base font-bold leading-snug tracking-[-0.025em] text-city-ink min-[768px]:text-[22px]">
            {event.title}
          </h3>
          <p className="mt-1 text-[12.5px] text-city-muted min-[768px]:text-[13.5px]">
            {[when, event.place].filter(Boolean).join(' · ')}
          </p>
        </div>
      </Link>
    </article>
  )
}
