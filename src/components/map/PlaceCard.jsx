import { Link } from 'react-router-dom'
import { directionsUrl } from '../../data/mapCatalog.js'
import { formatKm, isPlaceOpen } from '../../data/neighborhoodsContent.js'
import { workStatusMeta } from '../../data/worksCatalog.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'

export function PlaceCard({
  place,
  category,
  km,
  variant = 'float',
  onClose,
  onShare,
}) {
  if (!place) return null
  const isWork = place.kind === 'work' || place.categorySlug === 'obras'
  const open = place.hours ? isPlaceOpen(place.hours) : null
  const media = place.imageUrl
    ? getResponsiveMediaImage(place.imageUrl, { widths: [320, 480], fallbackWidth: 480, sizes: '300px' })
    : null
  const phone = place.phone || place.whatsapp
  const maps = Number.isFinite(place.lat) ? directionsUrl(place.lat, place.lng) : null
  const badge = isWork ? workStatusMeta(place.status).label : category?.name || place.categorySlug
  const badgeColor = isWork ? workStatusMeta(place.status).badge : ''

  const actions = (
    <div className="mt-3 flex gap-2">
      {maps ? (
        <a
          href={maps}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 min-h-11 flex-1 items-center justify-center rounded-full bg-city-ink px-3 text-sm font-semibold text-white"
        >
          Cómo llegar
        </a>
      ) : null}
      {phone ? (
        <a
          href={`tel:${phone}`}
          className="inline-flex h-11 min-h-11 flex-1 items-center justify-center rounded-full border border-city-border bg-white px-3 text-sm font-semibold text-city-ink"
        >
          Llamar
        </a>
      ) : place.internalPath || isWork ? (
        <Link
          to={isWork ? `/obras/${place.slug}` : place.internalPath}
          className="inline-flex h-11 min-h-11 flex-1 items-center justify-center rounded-full border border-city-border bg-white px-3 text-sm font-semibold"
        >
          Ver más
        </Link>
      ) : null}
      {onShare ? (
        <button
          type="button"
          onClick={onShare}
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-city-border text-sm font-semibold"
        >
          Compartir
        </button>
      ) : null}
    </div>
  )

  const body = (
    <>
      <p className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeColor || 'bg-[#EEF0EA] text-city-ink'}`}>
        {badge}
      </p>
      <h3 className="mt-1 line-clamp-2 text-base font-bold text-city-ink">{place.name}</h3>
      <p className="mt-1 text-[13px] text-city-muted">
        {open == null ? place.address : open ? 'Abierto' : 'Cerrado'}
        {km != null && Number.isFinite(km) ? ` · A ${formatKm(km)}` : ''}
      </p>
      {place.nextEvent ? (
        <p className="mt-1 text-[12.5px] font-semibold text-city-blue">
          Próximo evento: {place.nextEvent.title}
        </p>
      ) : null}
    </>
  )

  if (variant === 'sheet') {
    return (
      <div className="flex gap-3 rounded-[22px] bg-white p-3 shadow-city-card">
        {media?.src ? (
          <img src={media.src} alt="" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
        ) : (
          <div className="h-24 w-24 shrink-0 rounded-2xl" style={{ background: category?.color || '#0B1220' }} />
        )}
        <div className="min-w-0 flex-1">
          {body}
          {actions}
        </div>
      </div>
    )
  }

  return (
    <article className="w-[300px] overflow-hidden rounded-[22px] bg-white shadow-city-card">
      {media?.src ? <img src={media.src} alt="" className="h-32 w-full object-cover" /> : null}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">{body}</div>
          {onClose ? (
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-city-muted" onClick={onClose} aria-label="Cerrar ficha">
              ×
            </button>
          ) : null}
        </div>
        {actions}
      </div>
    </article>
  )
}
