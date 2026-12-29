import { Link } from 'react-router-dom'
import { VENUE_KINDS, countOf } from '../../data/tourismCatalog.js'
import { useTourism } from '../../hooks/useTourism.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { TourismIcon } from './TourismIcon.jsx'

/** Entrada a Gastronomía u Hospedajes, con cuántos hay cargados. */
export function KindCard({ kind }) {
  const { title, short, icon, path, preload } = VENUE_KINDS[kind]
  const { data } = useTourism(kind)
  const warm = () => preloadPublicRoute(preload)
  return (
    <Link to={path} className="nt-c tu-kind" data-kind={kind} onPointerEnter={warm} onFocus={warm}>
      <span className="tu-kind__ico">
        <TourismIcon name={icon} size={26} />
      </span>
      <span className="tu-kind__b">
        <b>{title}</b>
        <span>{short}</span>
      </span>
      <span className="tu-kind__go">
        {data?.length ? `Ver ${countOf(kind, data.length)}` : 'Ver todos'} <NewsIcon name="arrow" size={18} />
      </span>
    </Link>
  )
}
