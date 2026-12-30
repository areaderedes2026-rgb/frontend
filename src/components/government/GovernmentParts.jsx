import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GOVERNMENT_PAGES, initialsOf } from '../../data/government.js'
import { useGovernment } from '../../hooks/useGovernment.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { preloadPublicRoute } from '../../routes/publicRoutePreload.js'
import { ROUTES } from '../../utils/constants.js'
import { resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { AreaIcon } from '../areas/AreaIcon.jsx'
import { ContactWays } from '../areas/AreaPageParts.jsx'
import { NewsIcon } from '../news/NewsIcon.jsx'
import '../news/noticias.css'
import '../works/obras.css'
import '../tourism/turismo.css'
import '../areas/areas.css'
import './gobierno.css'

const LONG = 190

/** Marco de las tres páginas: espera los datos, avisa si no llegaron y arma el encabezado. */
export function GovernmentPage({ page, children }) {
  const { data, failed, retry } = useGovernment(page)
  const { to, label } = GOVERNMENT_PAGES.find((item) => item.key === page)
  const image = data && (data.person?.photoUrl || data.people?.find((person) => person.photoUrl)?.photoUrl)
  usePageSeo(
    useMemo(
      () => ({
        title: `${label} | Municipalidad de Trancas`,
        description: data?.lead.replace(/\s+/g, ' ').slice(0, 200) || undefined,
        image: image ? withCloudinaryTransform(resolveMediaUrl(image), 'f_jpg,q_auto,c_fill,g_face,w_1200,h_630') : undefined,
      }),
      [label, data, image],
    ),
  )
  useScrollMemory(Boolean(data))
  const nav = useRef(null)
  // En celular los botones se deslizan: el de esta página tiene que quedar a la vista.
  useEffect(() => {
    const current = nav.current.querySelector('[aria-current]')
    nav.current.scrollLeft = current.offsetLeft - (nav.current.clientWidth - current.offsetWidth) / 2
  }, [page])

  return (
    <div className="nt">
      <div className="nt-w tu-page" aria-busy={!data && !failed}>
        <header className="nt-ah">
          <nav aria-label="Migas de pan" className="nt-crumb">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span>Gobierno</span>
            <span aria-hidden="true">/</span>
            <Link to={to} aria-current="page">
              {label}
            </Link>
          </nav>
          <nav ref={nav} aria-label="Gobierno" className="go-nav">
            {GOVERNMENT_PAGES.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className="nt-chip"
                aria-current={item.key === page ? 'page' : undefined}
                onPointerEnter={() => preloadPublicRoute(item.preload)}
              >
                <AreaIcon name={item.icon} size={18} /> {item.label}
              </Link>
            ))}
          </nav>
          <div className="ar-head">
            {data?.logoUrl ? <img className="go-logo" src={withCloudinaryTransform(resolveMediaUrl(data.logoUrl), 'f_auto,q_auto:good,e_trim,w_240')} alt="" /> : null}
            <h1>{data?.title || label}</h1>
          </div>
          {data?.lead ? <p className="tu-lead">{data.lead}</p> : null}
        </header>
        {data ? (
          children(data)
        ) : failed ? (
          <div className="nt-c nt-empty" role="alert">
            <h2>No pudimos cargar esta página</h2>
            <p>Revisá tu conexión y volvé a intentar.</p>
            <button type="button" className="nt-btn nt-btn--ink" onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : (
          <div className="nt-c go-lead" aria-label="Cargando">
            <div className="go-lead__im nt-sk" />
            <div className="go-lead__b">
              <span className="nt-sk nt-sk--line" style={{ width: 160 }} />
              <span className="nt-sk nt-sk--h1" style={{ margin: '18px 0' }} />
              <span className="nt-sk nt-sk--line" />
              <span className="nt-sk nt-sk--line" style={{ width: '70%', marginTop: 12 }} />
            </div>
          </div>
        )}
        <OtherPages page={page} />
      </div>
    </div>
  )
}

function OtherPages({ page }) {
  const links = [...GOVERNMENT_PAGES.filter((item) => item.key !== page), { key: 'areas', to: ROUTES.areas, label: 'Áreas municipales', icon: 'building' }]
  return (
    <section className="ob-others" aria-labelledby="go-mas">
      <div className="nt-sec">
        <h2 id="go-mas">También en Gobierno</h2>
      </div>
      <ul className="ar-offices">
        {links.map((item) => (
          <li key={item.key}>
            <Link to={item.to} className="nt-c ar-office">
              <span className="ar-tile" data-tone="blue">
                <AreaIcon name={item.icon} size={24} />
              </span>
              {item.label}
              <NewsIcon name="arrow" size={18} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function GovSection({ id, title, intro, action, children }) {
  return (
    <section id={id} className="tu-sec" aria-labelledby={`${id}-t`}>
      <div className="tu-sec__h">
        <div>
          <h2 id={`${id}-t`}>{title}</h2>
          {intro ? <p className="tu-lead go-intro">{intro}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Foto recortada por la cara; sin foto, las iniciales. */
export function Face({ name, photoUrl, sizes = '360px', loading = 'lazy', small }) {
  if (!photoUrl) {
    return (
      <span className="go-initials" aria-hidden="true">
        {initialsOf(name)}
      </span>
    )
  }
  const url = resolveMediaUrl(photoUrl)
  const crop = (w) => withCloudinaryTransform(url, small ? `f_auto,q_auto:good,c_thumb,g_face,z_0.7,w_${w},h_${w}` : `f_auto,q_auto:good,c_fill,g_face,w_${w},h_${Math.round(w * 1.25)}`)
  if (small) return <img src={crop(120)} alt="" loading="lazy" decoding="async" />
  return <img src={crop(640)} srcSet={[320, 480, 640, 900].map((w) => `${crop(w)} ${w}w`).join(', ')} sizes={sizes} alt={name} loading={loading} decoding="async" />
}

/** Presentación de quien encabeza la página. */
export function Leader({ person, tag, contacts, children }) {
  return (
    <section className={`nt-c go-lead ${person.photoUrl ? '' : 'go-lead--plain'}`} aria-labelledby="go-quien">
      {person.photoUrl ? (
        <div className="go-lead__im">
          <Face name={person.name} photoUrl={person.photoUrl} sizes="(min-width: 1024px) 460px, 100vw" loading="eager" />
        </div>
      ) : null}
      <div className="go-lead__b">
        <span className="nt-lbl nt-lbl--inst">{tag}</span>
        <h2 id="go-quien">{person.name}</h2>
        {person.role ? <p className="go-role">{person.role}</p> : null}
        {person.bio ? <p className="ob-text">{person.bio}</p> : null}
        {contacts.length ? <ContactWays items={contacts} /> : null}
        {children ? <div className="go-acts">{children}</div> : null}
      </div>
    </section>
  )
}

/** Texto que se corta y se abre con un toque. */
export function LongText({ text, about }) {
  const [open, setOpen] = useState(false)
  const long = text.length > LONG
  return (
    <>
      <p className={long && !open ? 'tu-sum go-sum' : 'tu-sum tu-sum--all'}>{text}</p>
      {long ? (
        <button type="button" className="tu-more" aria-expanded={open} aria-label={`${open ? 'Ver menos' : 'Leer más'}: ${about}`} onClick={() => setOpen(!open)}>
          {open ? 'Ver menos' : 'Leer más'}
        </button>
      ) : null}
    </>
  )
}
