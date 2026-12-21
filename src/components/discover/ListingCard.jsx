import { getResponsiveMediaImage } from '../../utils/imageUrl.js'
import { ContactButtons } from './ContactButtons.jsx'

export function ListingCard({
  id,
  name,
  type,
  description,
  imageUrl,
  address,
  hours,
  phone,
  whatsapp,
  instagram,
  services = [],
  mapHref,
}) {
  const media = imageUrl ? getResponsiveMediaImage(imageUrl, { widths: [360, 640], fallbackWidth: 640, sizes: '(min-width:768px) 50vw, 100vw' }) : null
  return (
    <article id={`local-${id}`} className="overflow-hidden rounded-[24px] bg-white shadow-city-card">
      {media?.src ? (
        <img src={media.src} srcSet={media.srcSet || undefined} sizes={media.sizes} alt="" className="h-44 w-full object-cover" loading="lazy" />
      ) : (
        <div className="h-24 bg-slate-100" />
      )}
      <div className="p-5">
        {type ? <p className="text-[11px] font-bold uppercase tracking-wide text-city-blue">{type}</p> : null}
        <h3 className="mt-1 font-display text-[22px] font-bold text-city-ink">{name}</h3>
        {address ? <p className="mt-1 text-sm text-city-muted">{address}</p> : null}
        {hours ? <p className="mt-1 text-sm text-city-muted">{hours}</p> : null}
        {description ? <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-city-muted">{description}</p> : null}
        {services.length ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {services.map((s) => (
              <li key={s} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-city-ink">
                {s}
              </li>
            ))}
          </ul>
        ) : null}
        <ContactButtons className="mt-4" phone={phone} whatsapp={whatsapp} instagram={instagram} mapHref={mapHref} />
      </div>
    </article>
  )
}
