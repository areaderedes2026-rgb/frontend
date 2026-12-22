import { eventCategoryMeta } from '../../data/eventCategories.js'
import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { ProgressiveImage } from '../city/ProgressiveImage.jsx'
import { EventCategoryGlyph } from './EventCategoryGlyph.jsx'

/** El afiche. Sin imagen, el color y el ícono de la categoría. */
export function EventMedia({ event, sizes, loading = 'lazy', fit = 'cover' }) {
  const media = getResponsiveMediaImage(event.flyerUrl, { widths: [240, 360, 640, 960, 1280], fallbackWidth: 640, sizes })
  if (!media.src) {
    const meta = eventCategoryMeta(event)
    return (
      <div className="nt-fill ev-noflyer" style={{ backgroundColor: meta.color }} aria-hidden="true">
        <EventCategoryGlyph icon={meta.icon} />
      </div>
    )
  }
  if (fit === 'contain') {
    return (
      <>
        <img className="nt-fill ev-blur" src={media.placeholder || media.src} alt="" aria-hidden="true" />
        <img
          className="nt-fill ev-contain"
          src={media.src}
          srcSet={media.srcSet}
          sizes={media.sizes}
          alt={`Afiche de ${event.title}`}
          fetchPriority="high"
        />
      </>
    )
  }
  return (
    <div className="nt-fill">
      <ProgressiveImage
        src={media.src}
        srcSet={media.srcSet}
        sizes={media.sizes}
        blurSrc={media.placeholder}
        alt=""
        className="nt-zoom"
        priority={loading === 'eager'}
        objectPosition="top"
      />
    </div>
  )
}
