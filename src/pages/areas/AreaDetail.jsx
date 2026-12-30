import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { BellRing, ChevronDown, CircleAlert, CircleCheck, Info } from 'lucide-react'
import { AreaIcon } from '../../components/areas/AreaIcon.jsx'
import { AreaPageMessage, AreaPageSkeleton, AreaPhoto, AreaPlace, ContactWays, Crumbs, OfficeLinks, ServiceGrid } from '../../components/areas/AreaPageParts.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { ContactLinks } from '../../components/tourism/ContactLinks.jsx'
import { areaIcon, toneOf } from '../../data/areaCatalog.js'
import { useArea, useAreas } from '../../hooks/useAreas.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage, resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'
import '../../components/tourism/turismo.css'
import '../../components/areas/areas.css'

const FIRST = 6
const LONG = 150
const OTHERS = 6
const NOTICES = { info: ['blue', Info], warning: ['sun', BellRing], success: ['green', CircleCheck], urgent: ['red', CircleAlert] }

export function AreaDetail() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const service = params.get('serviceId')
  if (service) return <Navigate to={ROUTES.areaServiceDetail(slug, service)} replace />
  return <AreaView key={slug} slug={slug} />
}

function AreaView({ slug }) {
  const { area, profile, offices, status, retry } = useArea(slug)
  if (profile) return <AreaArticle area={area} profile={profile} offices={offices} />
  if (status === 'loading') return <AreaPageSkeleton>{area ? <AreaHeader area={area} /> : null}</AreaPageSkeleton>
  return status === 'missing' ? (
    <AreaPageMessage title="Esa área ya no está publicada" text="Puede que haya cambiado de nombre o que el enlace esté incompleto." to={ROUTES.areas} label="Ver todas las áreas" />
  ) : (
    <AreaPageMessage title="No pudimos cargar el área" text="Revisá tu conexión y volvé a intentar." onRetry={retry} />
  )
}

function AreaHeader({ area, tag, children }) {
  const icon = areaIcon(area)
  return (
    <header className="nt-ah">
      <Crumbs trail={[]} />
      <div className="ar-head">
        <span className="ar-tile" data-tone={toneOf(icon)}>
          <AreaIcon name={icon} size={40} />
        </span>
        <div>
          {tag ? <span className="nt-lbl nt-lbl--inst">{tag}</span> : null}
          <h1>{area.title}</h1>
        </div>
      </div>
      {children}
    </header>
  )
}

function Section({ id, title, intro, children }) {
  return (
    <section id={id} className="tu-sec" aria-labelledby={`${id}-t`}>
      <div className="tu-sec__h">
        <div>
          <h2 id={`${id}-t`}>{title}</h2>
          {intro ? <p className="tu-lead">{intro}</p> : null}
        </div>
      </div>
      {children}
    </section>
  )
}

/** Muestra los primeros y deja el resto a un toque. */
function Several({ items, many, children }) {
  const [all, setAll] = useState(items.length <= FIRST + 1)
  return (
    <>
      {children(all ? items : items.slice(0, FIRST))}
      {all ? null : (
        <button type="button" className="nt-btn ob-btn--line ar-all" onClick={() => setAll(true)}>
          Ver {many} ({items.length})
        </button>
      )}
    </>
  )
}

function SchoolCard({ school, icon }) {
  const [open, setOpen] = useState(false)
  const long = school.description?.length > LONG
  return (
    <article className="nt-c nt-card tu-card tu-venue">
      <div className="nt-card__im">
        <AreaPhoto imageUrl={school.imageUrl} icon={icon} sizes="(min-width: 1024px) 420px, (min-width: 768px) 46vw, 92vw" />
      </div>
      <div className="nt-card__b">
        {school.discipline ? <p className="tu-type">{school.discipline}</p> : null}
        <h3>{school.name}</h3>
        {school.schedule || school.venue ? (
          <ul className="tu-meta">
            {school.schedule ? (
              <li>
                <NewsIcon name="clock" size={17} /> {school.schedule}
              </li>
            ) : null}
            {school.venue ? (
              <li>
                <NewsIcon name="pin" size={17} /> {school.venue}
              </li>
            ) : null}
          </ul>
        ) : null}
        {school.description ? <p className={long && !open ? 'tu-sum' : 'tu-sum tu-sum--all'}>{school.description}</p> : null}
        {long ? (
          <button type="button" className="tu-more" aria-expanded={open} aria-label={`${open ? 'Ver menos' : 'Leer más'}: ${school.name}`} onClick={() => setOpen(!open)}>
            {open ? 'Ver menos' : 'Leer más'}
          </button>
        ) : null}
      </div>
    </article>
  )
}

function Procedure({ item, open }) {
  return (
    <details id={`tramite-${item.id}`} className="nt-c ar-step" open={open}>
      <summary>
        {item.name || 'Trámite'}
        <ChevronDown size={22} aria-hidden="true" />
      </summary>
      <div className="ar-step__b tu-route">
        {item.description ? <p>{item.description}</p> : null}
        {item.steps?.length ? (
          <ol>
            {item.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        ) : null}
        {item.contactNote ? <p>{item.contactNote}</p> : null}
        <ContactLinks name={item.name} phone={item.contactPhone} email={item.contactEmail}>
          {item.linkUrl ? (
            <a href={item.linkUrl} target="_blank" rel="noreferrer" className="tu-link">
              {item.linkLabel || 'Hacer el trámite en línea'} <NewsIcon name="arrow" size={16} />
            </a>
          ) : null}
        </ContactLinks>
      </div>
    </details>
  )
}

function Notices({ items }) {
  return (
    <div className="ar-notices" role="region" aria-label="Avisos del área">
      {items.map((item, i) => {
        const [tone, Drawing] = NOTICES[item.variant] || NOTICES.info
        return (
          <div key={item.id || i} className="ar-notice" data-tone={tone}>
            <Drawing size={22} aria-hidden="true" />
            <div>
              {item.title ? <h2>{item.title}</h2> : null}
              {item.message ? <p>{item.message}</p> : null}
              {item.linkUrl ? (
                <a href={item.linkUrl} target="_blank" rel="noreferrer">
                  {item.linkLabel || 'Más información'}
                </a>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Director({ director }) {
  const photo = director.photoUrl ? getResponsiveMediaImage(director.photoUrl, { widths: [320, 480], fallbackWidth: 480, gravity: 'north' }).src : ''
  return (
    <section aria-labelledby="director-area-t">
      <h2 id="director-area-t">Quién está a cargo</h2>
      <div className={`nt-c ar-boss ${photo ? '' : 'ar-boss--plain'}`}>
        {photo ? <img src={photo} alt={director.name} loading="lazy" /> : null}
        <div className="ar-boss__who">
          <h3>{director.name}</h3>
          {director.role ? <p className="ar-boss__role">{director.role}</p> : null}
        </div>
        {director.bio ? <p className="ar-boss__bio">{director.bio}</p> : null}
      </div>
    </section>
  )
}

/** Otras áreas que siguen en la lista, para no terminar en un callejón. */
function OtherAreas({ slug }) {
  const { areas } = useAreas()
  const at = areas.findIndex((item) => item.slug === slug)
  const others = [...areas.slice(at + 1), ...areas.slice(0, Math.max(at, 0))].slice(0, OTHERS)
  if (!others.length) return null
  return (
    <section className="ob-others" aria-labelledby="ar-otras">
      <div className="nt-sec">
        <h2 id="ar-otras">Otras áreas</h2>
      </div>
      <ul className="ar-offices">
        {others.map((item) => (
          <li key={item.slug}>
            <Link to={ROUTES.area(item.slug)} className="nt-c ar-office">
              <span className="ar-tile" data-tone={toneOf(areaIcon(item))}>
                <AreaIcon name={areaIcon(item)} size={24} />
              </span>
              {item.title}
              <NewsIcon name="arrow" size={18} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function AreaArticle({ area, profile, offices }) {
  const { hash } = useLocation()
  const { director, services, schools, procedures, contacts, notices } = profile
  const icon = areaIcon(area)
  const target = decodeURIComponent(hash.slice(1))
  const jumps = [
    services.length ? ['servicios-area', 'Servicios'] : null,
    procedures ? ['tramites-area', procedures.navLabel || 'Trámites'] : null,
    offices.length ? ['oficinas-area', 'Oficinas'] : null,
    schools ? ['escuelas-area', schools.navLabel || 'Escuelas'] : null,
  ].filter(Boolean)

  usePageSeo(
    useMemo(
      () => ({
        title: `${area.title} | Municipalidad de Trancas`,
        description: area.description.replace(/\s+/g, ' ').slice(0, 200),
        image: area.coverImage ? withCloudinaryTransform(resolveMediaUrl(area.coverImage), 'f_jpg,q_auto,c_fill,w_1200,h_630') : undefined,
      }),
      [area],
    ),
  )
  useScrollMemory(!hash)

  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [target])

  return (
    <div className="nt">
      <article className="nt-w tu-page">
        <AreaHeader area={area} tag={profile.tag}>
          {profile.mission && profile.mission !== area.description ? <p className="tu-lead">{profile.mission}</p> : null}
          {jumps.length ? (
            <nav className="tu-jumps" aria-label="En esta página">
              {jumps.map(([id, label]) => (
                <a key={id} href={`#${id}`} className="nt-chip">
                  {label} <NewsIcon name="down" size={14} />
                </a>
              ))}
            </nav>
          ) : null}
        </AreaHeader>

        {notices.length ? <Notices items={notices} /> : null}

        <div className="ob-detail">
          <div className="ob-cover ar-cover">
            <AreaPhoto imageUrl={area.coverImage} icon={icon} sizes="(min-width: 1100px) 880px, 100vw" loading="eager" />
          </div>

          <aside id="ubicacion-area" className="ob-side ar-side" aria-label="Contacto y ubicación">
            {contacts.length ? (
              <section className="nt-c ob-info">
                <h2>Contacto</h2>
                <ContactWays items={contacts} />
              </section>
            ) : null}
            <AreaPlace profile={profile} />
          </aside>

          <div className="ob-body">
            {area.description ? (
              <section aria-labelledby="ar-que">
                <h2 id="ar-que">Qué hace</h2>
                <p className="ob-text">{area.description}</p>
              </section>
            ) : null}
            {director ? <Director director={director} /> : null}
          </div>
        </div>

        {services.length ? (
          <Section id="servicios-area" title="Servicios">
            <Several items={services} many="todos los servicios">
              {(shown) => <ServiceGrid area={area} services={shown} />}
            </Several>
          </Section>
        ) : null}

        {procedures ? (
          <Section id="tramites-area" title={procedures.title || 'Trámites'} intro={procedures.intro}>
            <div className="ar-steps">
              {procedures.items.map((item) => (
                <Procedure key={item.id} item={item} open={procedures.items.length === 1 || target === `tramite-${item.id}`} />
              ))}
            </div>
          </Section>
        ) : null}

        {offices.length ? (
          <Section id="oficinas-area" title="Oficinas">
            <OfficeLinks area={area} offices={offices} />
          </Section>
        ) : null}

        {schools ? (
          <Section id="escuelas-area" title={schools.title || schools.navLabel || 'Escuelas'} intro={schools.intro}>
            <Several items={schools.items} many="todas">
              {(shown) => (
                <div className="tu-grid" data-count={shown.length}>
                  {shown.map((school) => (
                    <SchoolCard key={school.id} school={school} icon={icon} />
                  ))}
                </div>
              )}
            </Several>
          </Section>
        ) : null}

        <OtherAreas slug={area.slug} />
        <Link to={ROUTES.areas} className="nt-btn ob-btn--line ob-back">
          Ver todas las áreas
        </Link>
      </article>
    </div>
  )
}
