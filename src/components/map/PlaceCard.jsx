import { useState } from 'react'
import { Link } from 'react-router-dom'
import { directionsUrl } from '../../data/mapCatalog.js'
import { formatNear } from '../../data/neighborhoodsContent.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { hoursLines, placeStatus } from '../../utils/placeHours.js'
import { buildWhatsAppUrl } from '../../utils/whatsapp.js'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { MapGlyph } from './MapGlyph.jsx'

function ShareAction({ place }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = `${window.location.origin}${ROUTES.map}?lugar=${encodeURIComponent(place.slug)}`
    try {
      if (navigator.share) return await navigator.share({ title: place.name, url })
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Cerró la ventana de compartir o el navegador no deja copiar.
    }
    return undefined
  }

  return (
    <button type="button" className="mp-act" onClick={share}>
      <NewsIcon name={copied ? 'link' : 'share'} size={17} />
      <span role="status">{copied ? 'Enlace copiado' : 'Compartir'}</span>
    </button>
  )
}

function MoreAction({ place }) {
  const path = place.internalPath
  if (!path) return null
  const body = (
    <>
      Más información <NewsIcon name="arrow" size={16} />
    </>
  )
  return path.startsWith('/') ? (
    <Link to={path} className="mp-act">
      {body}
    </Link>
  ) : (
    <a href={path} target="_blank" rel="noreferrer" className="mp-act">
      {body}
    </a>
  )
}

/** Ficha de un lugar. La usan el mapa y la vista previa del panel. */
export function PlaceCard({ place, category, km, onClose, cardRef }) {
  const color = place.color || category?.color || '#0B1220'
  const status = placeStatus(place.hours)
  const lines = hoursLines(place.hours)
  const photo = place.imageUrl
    ? getResponsiveMediaImage(place.imageUrl, { widths: [360, 720], fallbackWidth: 720, sizes: '360px' })
    : null
  const about = place.description && place.description !== place.name ? place.description : ''

  return (
    <article ref={cardRef} className="mp-card" tabIndex={-1} aria-label={place.name}>
      {photo?.src ? <img className="mp-card__photo" src={photo.src} srcSet={photo.srcSet} sizes={photo.sizes} alt="" /> : null}
      {onClose ? (
        <button type="button" className="mp-card__close" aria-label="Cerrar la ficha" onClick={onClose}>
          <NewsIcon name="close" size={16} />
        </button>
      ) : null}
      <div className="mp-card__in">
        <header>
          <span className="mp-ico" style={{ '--c': color }}>
            <MapGlyph icon={category?.icon} />
          </span>
          <div>
            <p className="mp-card__kind">
              {[category?.name, place.note, Number.isFinite(km) ? formatNear(km) : ''].filter(Boolean).join(' · ')}
            </p>
            <h3>{place.name}</h3>
          </div>
        </header>
        {status ? (
          <p className="mp-open" data-open={status.open}>
            <b>{status.label}</b>
            {status.detail ? ` · ${status.detail}` : ''}
          </p>
        ) : null}
        {about ? <p>{about}</p> : null}
        {place.address ? (
          <p className="mp-line">
            <NewsIcon name="pin" size={16} /> {place.address}
          </p>
        ) : null}
        {lines.length ? (
          <div className="mp-line">
            <NewsIcon name="clock" size={16} />
            <ul>
              {lines.map((line) => (
                <li key={line.days}>
                  {line.days}: {line.text}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {place.nextEvent ? (
          <Link to={ROUTES.eventDetail(place.nextEvent.slug)} className="mp-event">
            <NewsIcon name="calendar" size={17} />
            <span>
              <small>Próximo evento acá</small>
              <b>{place.nextEvent.title}</b>
            </span>
          </Link>
        ) : null}
        {place.needsReview ? <p className="mp-rough">La ubicación es aproximada.</p> : null}
        <div className="mp-acts">
          <a href={directionsUrl(place.lat, place.lng)} target="_blank" rel="noreferrer" className="mp-act mp-act--ink">
            Cómo llegar
          </a>
          {place.phone ? (
            <a href={`tel:${place.phone.replace(/[^\d+]/g, '')}`} className="mp-act" aria-label={`Llamar al ${place.phone}`}>
              Llamar
            </a>
          ) : null}
          {place.whatsapp ? (
            <a href={buildWhatsAppUrl(place.whatsapp)} target="_blank" rel="noreferrer" className="mp-act">
              <NewsIcon name="whatsapp" size={17} /> WhatsApp
            </a>
          ) : null}
          <MoreAction place={place} />
          <ShareAction place={place} />
        </div>
      </div>
    </article>
  )
}
