import { Link } from 'react-router-dom'
import { workDay, workMetaDate, workProgress, workTypeLabel } from '../../data/worksCatalog.js'
import { useWorkHoods } from '../../hooks/useWorks.js'
import { ROUTES } from '../../utils/constants.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { WorkAdvance } from './WorkAdvance.jsx'
import { WorkMedia } from './WorkMedia.jsx'
import { WorkStatus } from './WorkStatus.jsx'

const SIZES = '(min-width: 1100px) 620px, (min-width: 768px) 46vw, 90vw'

/** Lo último que se supo de la obra. */
function LastUpdate({ update }) {
  return (
    <div className="ob-last">
      <small>Último avance · {workDay(update.occurredAt)}</small>
      {update.note ? <p>{update.note}</p> : null}
    </div>
  )
}

export function WorkCard({ work, wide = false }) {
  const hoodsOf = useWorkHoods()
  const place = work.locationLabel || hoodsOf(work).join(', ')
  const when = workMetaDate(work)
  const update = work.updates?.[0]
  const percent = workProgress(work) !== null && work.status !== 'finalizada'
  return (
    <article className={`nt-c nt-card ob-card ${wide ? 'ob-card--wide' : ''}`}>
      <Link to={ROUTES.workDetail(work.slug)} className="nt-card__link">
        <div className="nt-card__im">
          <WorkMedia work={work} sizes={SIZES} />
          <WorkStatus status={work.status} className="ob-st--float" />
        </div>
        <div className="nt-card__b">
          <p className="ob-type">{workTypeLabel(work.workType)}</p>
          <h3>{work.title}</h3>
          {place || when ? (
            <ul className="ob-meta">
              {place ? (
                <li>
                  <NewsIcon name="pin" size={16} /> {place}
                </li>
              ) : null}
              {when ? (
                <li>
                  <NewsIcon name="calendar" size={16} /> {when}
                </li>
              ) : null}
            </ul>
          ) : null}
          {wide && work.description ? <p className="ob-sum">{work.description}</p> : null}
          {percent || update ? (
            <div className="ob-card__foot">
              <WorkAdvance work={work} />
              {update ? <LastUpdate update={update} /> : null}
            </div>
          ) : null}
        </div>
      </Link>
    </article>
  )
}

/** Una obra ocupa todo el ancho; dos van a la par; desde tres, en columnas. */
export function WorksGrid({ works, lead = false }) {
  const count = Math.min(works.length, 3)
  const plain = !works.some((work) => work.imageUrl)
  return (
    <div className={`ob-grid ob-grid--${count} ${lead ? 'ob-grid--lead' : ''} ${plain ? 'ob-grid--plain' : ''}`}>
      {works.map((work) => (
        <WorkCard key={work.id} work={work} wide={works.length === 1} />
      ))}
    </div>
  )
}

export function WorksSkeleton({ count = 3, lead = false }) {
  return (
    <div className={`ob-grid ob-grid--${count} ${lead ? 'ob-grid--lead' : ''}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="nt-c nt-card ob-card">
          <div className="nt-card__im nt-sk" />
          <div className="nt-card__b nt-card__b--sk">
            <span className="nt-sk nt-sk--line" style={{ width: '30%' }} />
            <span className="nt-sk nt-sk--line" style={{ width: '85%', height: 20 }} />
            <span className="nt-sk nt-sk--line" style={{ width: '50%' }} />
            <span className="nt-sk nt-sk--line" style={{ width: '100%', marginTop: 24 }} />
          </div>
        </div>
      ))}
    </div>
  )
}
