import { eventDirectionsUrl } from '../../utils/eventDirections.js'
import { isoDateTime, longDayLabel, timeLabel } from '../../utils/eventTime.js'
import { NewsIcon } from '../news/NewsIcon.jsx'

/** Cuándo, a qué hora, dónde y con qué entrada. */
export function EventFacts({ event, directions = false }) {
  const time = timeLabel(event)
  const maps = directions ? eventDirectionsUrl(event) : ''
  return (
    <ul className="ev-facts">
      <li>
        <NewsIcon name="calendar" />
        <div>
          <time dateTime={isoDateTime(event.eventDate)}>{longDayLabel(event)}</time>
          {time ? <small>{time}</small> : null}
        </div>
      </li>
      {event.place ? (
        <li>
          <NewsIcon name="pin" />
          <div>
            {event.place}
            {maps ? (
              <a href={maps} target="_blank" rel="noreferrer">
                Cómo llegar
              </a>
            ) : null}
          </div>
        </li>
      ) : null}
      <li>
        <NewsIcon name="ticket" />
        <div>{event.ticketType === 'paid' ? 'Con entrada paga' : 'Entrada gratuita'}</div>
      </li>
    </ul>
  )
}
