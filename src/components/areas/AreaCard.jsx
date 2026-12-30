import { Link } from 'react-router-dom'
import { areaIcon, toneOf, topicCounts } from '../../data/areaCatalog.js'
import { ROUTES } from '../../utils/constants.js'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { AreaIcon } from './AreaIcon.jsx'

/** `found`: lo que coincide con la búsqueda dentro del área, con enlace directo. */
export function AreaCard({ area, topics, found = [] }) {
  const icon = areaIcon(area)
  const counts = topicCounts(topics)
  return (
    <article className="nt-c nt-card ar-card" data-tone={toneOf(icon)}>
      <div className="nt-card__im">
        {area.coverImage ? <NewsCoverMedia imageUrl={area.coverImage} className="nt-fill" imgClassName="nt-zoom" sizes="(min-width: 1200px) 320px, (min-width: 768px) 46vw, 92vw" /> : null}
      </div>
      <div className="nt-card__b">
        <span className="ar-tile">
          <AreaIcon name={icon} size={25} />
        </span>
        <h2>
          <Link to={ROUTES.area(area.slug)}>{area.title}</Link>
        </h2>
        <p className="tu-sum">{area.description}</p>
        {found.length ? (
          <div className="ar-found">
            {found.map((item) => (
              <Link key={item.to + item.name} to={item.to}>
                <NewsIcon name="arrow" size={16} /> {item.name}
              </Link>
            ))}
          </div>
        ) : counts.length ? (
          <p className="ar-count">{counts.join(' · ')}</p>
        ) : null}
      </div>
    </article>
  )
}

export function AreasSkeleton({ count = 8 }) {
  return (
    <div className="ar-grid" aria-busy="true" aria-label="Cargando las áreas">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="nt-c nt-card ar-card">
          <div className="nt-card__im nt-sk" />
          <div className="nt-card__b">
            <span className="ar-tile nt-sk" />
            <span className="nt-sk nt-sk--line" style={{ width: '75%', height: 20, marginTop: 14 }} />
            <span className="nt-sk nt-sk--line" style={{ width: '100%', marginTop: 12 }} />
          </div>
        </div>
      ))}
    </div>
  )
}
