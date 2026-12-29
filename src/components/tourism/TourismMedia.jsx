import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { TourismIcon } from './TourismIcon.jsx'

/** El logo o la foto de un local, entera: lo que sobra se completa con la misma imagen desenfocada. */
export function VenueMedia({ venue, icon, sizes }) {
  if (!venue.imageUrl) return <TourismMedia icon={icon} />
  const media = getResponsiveMediaImage(venue.imageUrl, { widths: [360, 640, 960], fallbackWidth: 640, sizes })
  return (
    <div className="nt-fill tu-whole">
      <img src={media.placeholder || media.src} alt="" aria-hidden="true" loading="lazy" />
      <img src={media.src} srcSet={media.srcSet || undefined} sizes={media.sizes} alt="" loading="lazy" />
    </div>
  )
}

/** La foto o, si no hay, un fondo suave con el dibujo que corresponde. */
export function TourismMedia({ imageUrl, icon = 'mountain', sizes, loading }) {
  if (imageUrl) return <NewsCoverMedia imageUrl={imageUrl} className="nt-fill" imgClassName="nt-zoom" sizes={sizes} loading={loading} />
  return (
    <div className="nt-fill tu-nophoto" data-icon={icon} aria-hidden="true">
      <span>
        <TourismIcon name={icon} size={34} />
      </span>
    </div>
  )
}
