import { Link } from 'react-router-dom'
import { eventDetailPath } from '../../utils/eventDirections.js'
import { isoDateTime, whenLabel } from '../../utils/eventTime.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { AddToCalendar } from './AddToCalendar.jsx'
import { EventDateTile } from './EventDateTile.jsx'
import { EventLabel } from './EventLabel.jsx'
import { EventMedia } from './EventMedia.jsx'
import './events.css'

function Place({ event }) {
  if (!event.place) return null
  return (
    <p className="ev-place">
      <NewsIcon name="pin" size={16} />
      <span>{event.place}</span>
    </p>
  )
}

/** Tarjeta de la grilla: el afiche casi entero y, abajo, cuándo y dónde. En celular pasa a fila. */
export function EventCard({ event, sizes = '(min-width: 1280px) 330px, (min-width: 768px) 46vw, 112px' }) {
  return (
    <article className="nt-c nt-card ev-card">
      <Link to={eventDetailPath(event)} viewTransition className="nt-card__link">
        <div className="nt-card__im">
          <EventMedia event={event} sizes={sizes} />
        </div>
        <div className="nt-card__b">
          <div className="ev-card__top">
            <EventDateTile event={event} />
            <EventLabel event={event} />
          </div>
          <time className="ev-when" dateTime={isoDateTime(event.eventDate)}>
            {whenLabel(event)}
          </time>
          <h3>{event.title}</h3>
          <Place event={event} />
        </div>
      </Link>
    </article>
  )
}

/** Tarjeta horizontal del inicio, con el botón para agendar. */
export function EventWideCard({ event }) {
  return (
    <article className="nt-c nt-card ev-wide">
      <div className="nt-card__im">
        <EventMedia event={event} sizes="(min-width: 768px) 260px, 112px" />
      </div>
      <div className="nt-card__b">
        <div className="ev-card__top">
          <EventDateTile event={event} />
          <EventLabel event={event} />
        </div>
        <time className="ev-when" dateTime={isoDateTime(event.eventDate)}>
          {whenLabel(event)}
        </time>
        <h3>
          <Link to={eventDetailPath(event)} viewTransition className="ev-stretch">
            {event.title}
          </Link>
        </h3>
        <Place event={event} />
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
