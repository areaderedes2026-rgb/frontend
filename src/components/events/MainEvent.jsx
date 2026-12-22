import { Link } from 'react-router-dom'
import { eventDetailPath } from '../../utils/eventDirections.js'
import { eventStatus } from '../../utils/eventTime.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { AddToCalendar } from './AddToCalendar.jsx'
import { EventFacts } from './EventFacts.jsx'
import { EventLabel } from './EventLabel.jsx'
import { EventMedia } from './EventMedia.jsx'

/** El evento que abre la página, con el afiche completo. */
export function MainEvent({ event, isNext }) {
  return (
    <article className="nt-c nt-card ev-main">
      <div className="ev-main__im">
        <EventMedia event={event} fit="contain" sizes="(min-width: 768px) 440px, 92vw" />
      </div>
      <div className="ev-main__b">
        <div className="nt-tags">
          <span className="nt-lbl nt-lbl--solid">{eventStatus(event) || (isNext ? 'Próximo evento' : 'Evento destacado')}</span>
          <EventLabel event={event} />
        </div>
        <h2>
          <Link to={eventDetailPath(event)} viewTransition className="ev-stretch">
            {event.title}
          </Link>
        </h2>
        <EventFacts event={event} />
        {event.summary ? <p className="ev-main__sum">{event.summary}</p> : null}
        <div className="ev-actions">
          <AddToCalendar event={event} />
          <span className="ev-more" aria-hidden="true">
            Ver evento <NewsIcon name="arrow" size={16} />
          </span>
        </div>
      </div>
    </article>
  )
}
