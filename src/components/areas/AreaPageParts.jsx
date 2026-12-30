import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Clock, Globe, Info, Mail, MapPin, Phone } from 'lucide-react'
import { areaIcon, modeOf, toneOf } from '../../data/areaCatalog.js'
import { ROUTES } from '../../utils/constants.js'
import { formatPhoneDisplay, toTelHref } from '../../utils/telHref.js'
import { NewsCoverMedia } from '../news/NewsCoverMedia.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import { AreaIcon } from './AreaIcon.jsx'

const MiniMap = lazy(() => import('../map/MiniMap.jsx').then((m) => ({ default: m.MiniMap })))
const PIN = '#2F8FE0'

export function Crumbs({ trail }) {
  return (
    <nav aria-label="Migas de pan" className="nt-crumb">
      <Link to="/">Inicio</Link>
      <span aria-hidden="true">/</span>
      <Link to={ROUTES.areas}>Áreas</Link>
      {trail.map(([to, label]) => (
        <span key={to} className="contents">
          <span aria-hidden="true">/</span>
          <Link to={to}>{label}</Link>
        </span>
      ))}
    </nav>
  )
}

export function AreaPageSkeleton({ children }) {
  return (
    <div className="nt" aria-busy="true" aria-label="Cargando">
      <div className="nt-w tu-page">
        {children || (
          <div className="nt-ah">
            <span className="nt-sk nt-sk--line" style={{ width: 120 }} />
            <span className="nt-sk nt-sk--h1" />
          </div>
        )}
        <div className="ob-detail">
          <div className="ob-cover ar-cover nt-sk" />
          <div className="ob-side">
            <div className="nt-c nt-sk" style={{ height: 320 }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function AreaPageMessage({ title, text, to, label, onRetry }) {
  return (
    <div className="nt">
      <div className="nt-w tu-page">
        <div className="nt-c nt-empty nt-empty--page" role="alert">
          <h1>{title}</h1>
          <p>{text}</p>
          {onRetry ? (
            <button type="button" className="nt-btn nt-btn--ink" onClick={onRetry}>
              Reintentar
            </button>
          ) : (
            <Link to={to} className="nt-btn nt-btn--ink">
              {label}
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

const WAYS = {
  phone: [Phone, (value) => toTelHref(value), formatPhoneDisplay],
  email: [Mail, (value) => `mailto:${value}`, (value) => value],
  link: [Globe, (value) => value, (value) => value.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')],
  text: [Info, () => '', (value) => value],
  date: [CalendarDays, () => '', (value) => value],
  hours: [Clock, () => '', (value) => value],
  place: [MapPin, () => '', (value) => value],
}

/** Teléfono, correo o enlace: se toca y llama, escribe o abre. */
export function ContactWays({ items }) {
  return (
    <div className="ar-ways">
      {items.map((item, i) => {
        const [Drawing, hrefOf, show] = WAYS[item.kind]
        const href = item.href || hrefOf(item.value)
        const body = (
          <>
            <span>
              <Drawing size={20} aria-hidden="true" />
            </span>
            <span>
              {item.label ? <small>{item.label}</small> : null}
              <b>{show(item.value)}</b>
              {item.note ? <small>{item.note}</small> : null}
            </span>
          </>
        )
        return href ? (
          <a key={i} href={href} className="ar-way" {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})}>
            {body}
          </a>
        ) : (
          <div key={i} className="ar-way">
            {body}
          </div>
        )
      })}
    </div>
  )
}

/** Dónde queda el área, con el mapa si hay un punto cargado. */
export function AreaPlace({ profile, title = 'Dónde queda' }) {
  const { address, references, spot, mapUrl } = profile
  if (!address && !spot) return null
  return (
    <section className="nt-c ob-where" aria-labelledby="ar-donde">
      {spot ? (
        <Suspense fallback={<div className="nt-sk h-56 w-full" />}>
          <MiniMap lat={spot.lat} lng={spot.lng} color={PIN} icon="home" zoom={16} />
        </Suspense>
      ) : null}
      <div className={`ar-place ${spot ? '' : 'ar-place--only'}`}>
        <h2 id="ar-donde">{title}</h2>
        {address ? <p>{address}</p> : null}
        {references ? <p>{references}</p> : null}
      </div>
      {spot ? (
        <a className="nt-btn ob-btn--line" href={mapUrl} target="_blank" rel="noreferrer">
          <MapPin size={18} aria-hidden="true" /> Cómo llegar
        </a>
      ) : null}
    </section>
  )
}

export function AreaPhoto({ imageUrl, icon, sizes, loading }) {
  if (imageUrl) return <NewsCoverMedia imageUrl={imageUrl} className="nt-fill" imgClassName="nt-zoom" sizes={sizes} loading={loading} />
  return (
    <div className="nt-fill ar-nophoto" data-tone={toneOf(icon)} aria-hidden="true">
      <span>
        <AreaIcon name={icon} size={32} />
      </span>
    </div>
  )
}

export function ServiceCard({ area, service, plain }) {
  return (
    <article className="nt-c nt-card tu-card ar-card--serv">
      <Link to={ROUTES.areaServiceDetail(area.slug, encodeURIComponent(service.id))} className="nt-card__link">
        {plain ? null : (
          <div className="nt-card__im">
            <AreaPhoto imageUrl={service.imageUrl} icon={areaIcon(area)} sizes="(min-width: 1024px) 420px, (min-width: 768px) 46vw, 92vw" />
          </div>
        )}
        <div className="nt-card__b">
          {modeOf(area, service) ? <p className="tu-type">{service.mode}</p> : null}
          <h3>{service.title}</h3>
          {service.description ? <p className="tu-sum">{service.description}</p> : null}
        </div>
      </Link>
    </article>
  )
}

export function ServiceGrid({ area, services }) {
  const plain = services.every((service) => !service.imageUrl)
  return (
    <div className={`tu-grid ${plain ? 'ar-grid--plain' : ''}`} data-count={services.length}>
      {services.map((service) => (
        <ServiceCard key={service.id} area={area} service={service} plain={plain} />
      ))}
    </div>
  )
}

export function OfficeLinks({ area, offices }) {
  return (
    <ul className="ar-offices">
      {offices.map((office) => (
        <li key={office.slug}>
          <Link to={ROUTES.areaOffice(area.slug, office.slug)} className="nt-c ar-office">
            <span className="ar-tile" data-tone={toneOf(office.iconKey)}>
              <AreaIcon name={office.iconKey} size={24} />
            </span>
            {office.name}
            <NewsIcon name="arrow" size={18} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
