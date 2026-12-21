import { formatWorkDate } from '../../data/worksCatalog.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'

export function WorkTimeline({ updates = [] }) {
  if (!updates.length) {
    return <p className="text-sm text-city-muted">Todavía no hay partes de avance cargados.</p>
  }
  return (
    <ol className="space-y-5">
      {updates.map((item) => (
        <li key={item.id} className="relative pl-6">
          <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-city-blue" />
          <p className="text-xs font-semibold uppercase tracking-wide text-city-muted">
            {formatWorkDate(item.occurredAt) || 'Sin fecha'}
            {item.progress != null ? ` · ${item.progress}%` : ''}
          </p>
          {item.note ? <p className="mt-1 text-sm text-city-ink">{item.note}</p> : null}
          {item.photos?.length ? (
            <div className="mt-2 flex gap-2 overflow-x-auto">
              {item.photos.map((url) => {
                const media = getResponsiveMediaImage(url, {
                  widths: [160, 240],
                  fallbackWidth: 240,
                  sizes: '120px',
                })
                return (
                  <img
                    key={url}
                    src={media.src}
                    alt=""
                    className="h-20 w-28 shrink-0 rounded-xl object-cover"
                    loading="lazy"
                  />
                )
              })}
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
