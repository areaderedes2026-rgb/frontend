import { useMemo } from 'react'
import { formatKm } from '../../data/neighborhoodsContent.js'
import { radarPoints, radarScale } from '../../utils/nearbyPlaces.js'
import { placeTone } from './placeTones.js'

const label = (km) => (km < 1 ? `${km * 1000} m` : formatKm(km))

/**
 * Lo que rodea al barrio, con el norte arriba. Es la versión dibujada de la lista de al lado:
 * por eso va oculta para lectores de pantalla.
 */
export function NeighborhoodRadar({ origin, name, around, shown, category, active }) {
  const scale = radarScale(shown)
  const points = useMemo(
    // En orden fijo: así cada punto viaja a su nuevo lugar al cambiar de barrio.
    () => radarPoints(around, shown, origin, scale).sort((a, b) => a.place.slug.localeCompare(b.place.slug)),
    [around, shown, origin, scale],
  )

  return (
    <div className="tb-radar" aria-hidden="true">
      <span className="tb-ring tb-ring--out" />
      <span className="tb-ring" />
      <span className="tb-axis" />
      <span key={`${name}-${scale}`} className="tb-pulse" />
      {around.length ? (
        <>
          <span className="tb-km tb-km--out">{label(scale)}</span>
          <span className="tb-km">{label(scale / 2)}</span>
        </>
      ) : null}
      <span className="tb-north">N</span>
      {points.map(({ place, number, x, y, out }, i) => (
        <span
          key={place.slug}
          className="tb-dot"
          data-number={number || undefined}
          data-active={active === place.slug || undefined}
          data-off={out || (category && place.categorySlug !== category) || undefined}
          style={{
            '--tone': placeTone(place.categorySlug),
            transform: `translate(-50%, -50%) translate(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqw)`,
            transitionDelay: `${(i % 12) * 18}ms`,
          }}
        >
          <i>{number || ''}</i>
        </span>
      ))}
      <span className="tb-here">
        <i />
        <b key={name}>{name}</b>
      </span>
    </div>
  )
}
