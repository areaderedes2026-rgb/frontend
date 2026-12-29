import { Link } from 'react-router-dom'
import { ROUTES } from '../../utils/constants.js'
import { TourismMedia } from './TourismMedia.jsx'

export function PlaceCard({ place }) {
  return (
    <article className="nt-c nt-card tu-card">
      <Link to={ROUTES.tourismPlaceDetail(place.slug)} className="nt-card__link">
        <div className="nt-card__im">
          <TourismMedia imageUrl={place.imageUrl} sizes="(min-width: 1024px) 420px, (min-width: 768px) 46vw, 92vw" />
        </div>
        <div className="nt-card__b">
          {place.category ? <p className="tu-type">{place.category}</p> : null}
          <h3>{place.name}</h3>
          {place.shortDescription ? <p className="tu-sum">{place.shortDescription}</p> : null}
        </div>
      </Link>
    </article>
  )
}

export function CardsSkeleton({ count = 3 }) {
  return (
    <div className="tu-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="nt-c nt-card tu-card">
          <div className="nt-card__im nt-sk" />
          <div className="nt-card__b nt-card__b--sk">
            <span className="nt-sk nt-sk--line" style={{ width: '30%' }} />
            <span className="nt-sk nt-sk--line" style={{ width: '80%', height: 20 }} />
            <span className="nt-sk nt-sk--line" style={{ width: '100%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
