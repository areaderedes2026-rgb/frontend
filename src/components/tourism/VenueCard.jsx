import { useState } from 'react'
import { Link } from 'react-router-dom'
import { VENUE_KINDS, directionsTo, hasSpot, venueMapPath } from '../../data/tourismCatalog.js'
import { formatPhoneDisplay } from '../../utils/telHref.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { ContactLinks } from './ContactLinks.jsx'
import { TourismIcon } from './TourismIcon.jsx'
import { VenueMedia } from './TourismMedia.jsx'

const LONG = 130

export function VenueCard({ kind, venue }) {
  const [open, setOpen] = useState(false)
  const directions = directionsTo(venue)
  const long = venue.description?.length > LONG
  return (
    <article id={`local-${venue.id}`} className="nt-c nt-card tu-card tu-venue">
      <div className="nt-card__im">
        <VenueMedia venue={venue} icon={VENUE_KINDS[kind].icon} sizes="(min-width: 1024px) 420px, (min-width: 768px) 46vw, 92vw" />
      </div>
      <div className="nt-card__b">
        {venue.category ? <p className="tu-type">{venue.category}</p> : null}
        <h2>{venue.name}</h2>
        {venue.location || venue.hours || venue.phone ? (
          <ul className="tu-meta">
            {venue.location ? (
              <li>
                <NewsIcon name="pin" size={17} /> {venue.location}
              </li>
            ) : null}
            {venue.hours ? (
              <li>
                <NewsIcon name="clock" size={17} /> {venue.hours}
              </li>
            ) : null}
            {venue.phone ? (
              <li>
                <TourismIcon name="phone" size={17} /> {formatPhoneDisplay(venue.phone)}
              </li>
            ) : null}
          </ul>
        ) : null}
        {venue.description ? <p className={long && !open ? 'tu-sum' : 'tu-sum tu-sum--all'}>{venue.description}</p> : null}
        {long ? (
          <button type="button" className="tu-more" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Ver menos' : 'Leer más'}
          </button>
        ) : null}
        {venue.services?.length ? (
          <ul className="tu-serv" aria-label="Servicios">
            {venue.services.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : null}
        <ContactLinks name={venue.name} phone={venue.phone} whatsapp={venue.whatsapp} instagram={venue.instagram}>
          {hasSpot(venue) ? (
            <Link to={venueMapPath(kind, venue)} className="tu-link" aria-label={`Ver en el mapa: ${venue.name}`}>
              <NewsIcon name="pin" size={18} /> Ver en el mapa
            </Link>
          ) : directions ? (
            <a href={directions} target="_blank" rel="noreferrer" className="tu-link" aria-label={`Cómo llegar a ${venue.name}`}>
              <NewsIcon name="pin" size={18} /> Cómo llegar
            </a>
          ) : null}
        </ContactLinks>
      </div>
    </article>
  )
}
