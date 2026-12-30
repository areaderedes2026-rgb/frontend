import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AreaPageMessage, AreaPageSkeleton, AreaPlace, ContactWays, Crumbs, ServiceGrid } from '../../components/areas/AreaPageParts.jsx'
import { Gallery } from '../../components/news/Gallery.jsx'
import { Lightbox } from '../../components/news/Lightbox.jsx'
import { NewsCoverMedia } from '../../components/news/NewsCoverMedia.jsx'
import { NewsIcon } from '../../components/news/NewsIcon.jsx'
import { modeOf } from '../../data/areaCatalog.js'
import { useArea } from '../../hooks/useAreas.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { ROUTES } from '../../utils/constants.js'
import { getResponsiveMediaImage, resolveMediaUrl, withCloudinaryTransform } from '../../utils/imageUrl.js'
import { isServiceAuthoritySectionVisible } from '../../utils/serviceAuthority.js'
import { getServiceContactItemHref, isServiceContactSectionVisible } from '../../utils/serviceContacts.js'
import { isServiceGallerySectionVisible } from '../../utils/serviceGallery.js'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'
import '../../components/tourism/turismo.css'
import '../../components/areas/areas.css'

const OTHERS = 3

export function AreaServiceDetail() {
  const { slug, serviceId } = useParams()
  return <ServiceView key={`${slug}/${serviceId}`} slug={slug} serviceId={serviceId} />
}

function ServiceView({ slug, serviceId }) {
  const { area, profile, status, retry } = useArea(slug)
  if (status === 'error') return <AreaPageMessage title="No pudimos cargar el servicio" text="Revisá tu conexión y volvé a intentar." onRetry={retry} />
  if (!profile && status === 'loading') return <AreaPageSkeleton />
  const service = profile?.services.find((item) => String(item.id) === serviceId)
  if (!service) {
    return (
      <AreaPageMessage
        title="Ese servicio ya no está publicado"
        text="Puede que se haya dado de baja o que el enlace esté incompleto."
        to={area ? ROUTES.area(slug) : ROUTES.areas}
        label={area ? `Ir a ${area.title}` : 'Ver todas las áreas'}
      />
    )
  }
  return <ServiceArticle area={area} profile={profile} service={service} />
}

function Person({ person }) {
  const photo = person.photoUrl ? getResponsiveMediaImage(person.photoUrl, { widths: [320, 480], fallbackWidth: 480, gravity: 'north' }).src : ''
  return (
    <div className={`nt-c ar-boss ${photo ? '' : 'ar-boss--plain'}`}>
      {photo ? <img src={photo} alt={person.name} loading="lazy" /> : null}
      <div className="ar-boss__who">
        <h3>{person.name}</h3>
        {person.role ? <p className="ar-boss__role">{person.role}</p> : null}
      </div>
      {person.bio ? <p className="ar-boss__bio">{person.bio}</p> : null}
    </div>
  )
}

function Project({ project }) {
  return (
    <article className="nt-c nt-card tu-card tu-venue">
      {project.imageUrl ? (
        <div className="nt-card__im">
          <NewsCoverMedia imageUrl={project.imageUrl} className="nt-fill" imgClassName="nt-zoom" sizes="(min-width: 1024px) 420px, 92vw" />
        </div>
      ) : null}
      <div className="nt-card__b">
        {project.status ? <p className="tu-type">{project.status}</p> : null}
        <h3>{project.title}</h3>
        {project.description ? <p className="tu-sum tu-sum--all">{project.description}</p> : null}
        {project.linkUrl ? (
          <div className="tu-links">
            <a href={project.linkUrl} target="_blank" rel="noreferrer" className="tu-link">
              {project.linkLabel || 'Más información'} <NewsIcon name="arrow" size={16} />
            </a>
          </div>
        ) : null}
      </div>
    </article>
  )
}

function ServiceArticle({ area, profile, service }) {
  const [zoom, setZoom] = useState(null)
  const closeZoom = useCallback(() => setZoom(null), [])
  const projects = (service.projects || []).filter((project) => project.title)
  const people = isServiceAuthoritySectionVisible(service.authoritySection) ? service.authoritySection.people.filter((person) => person.name) : []
  const photos = isServiceGallerySectionVisible(service.gallerySection)
    ? service.gallerySection.images.filter((item) => item.imageUrl).map((item) => ({ url: item.imageUrl, caption: item.caption || '' }))
    : []
  const own = isServiceContactSectionVisible(service.contactSection)
    ? service.contactSection.items
        .filter((item) => item.value || item.url)
        .map((item) => {
          const kind = { phone: 'phone', whatsapp: 'phone', email: 'email', link: 'link' }[item.type] || 'text'
          return { kind, label: item.label || (item.type === 'whatsapp' ? 'WhatsApp' : ''), value: item.value || item.url, note: item.note, href: getServiceContactItemHref(item) }
        })
    : []
  const contacts = own.length ? own : profile.contacts
  const others = profile.services.filter((item) => item.id !== service.id)
  const at = profile.services.indexOf(service)
  const next = [...others.slice(at), ...others.slice(0, at)].slice(0, OTHERS)

  usePageSeo(
    useMemo(
      () => ({
        title: `${service.title} | ${area.title}`,
        description: (service.description || service.title).replace(/\s+/g, ' ').slice(0, 200),
        image: service.imageUrl ? withCloudinaryTransform(resolveMediaUrl(service.imageUrl), 'f_jpg,q_auto,c_fill,w_1200,h_630') : undefined,
      }),
      [service, area],
    ),
  )
  useScrollMemory(true)

  return (
    <div className="nt">
      <article className="nt-w tu-page">
        <header className="nt-ah">
          <Crumbs trail={[[ROUTES.area(area.slug), area.title]]} />
          {modeOf(area, service) ? (
            <div className="nt-tags">
              <span className="nt-lbl nt-lbl--inst ar-mode">{service.mode}</span>
            </div>
          ) : null}
          <h1>{service.title}</h1>
        </header>

        <div className={`ob-detail ${service.imageUrl ? '' : 'ar-detail--text'}`}>
          {service.imageUrl ? (
            <button type="button" className="ob-cover" aria-label="Ampliar la foto" onClick={() => setZoom({ items: [{ url: service.imageUrl, caption: '' }], index: 0 })}>
              <NewsCoverMedia imageUrl={service.imageUrl} className="nt-fill" imgClassName="nt-zoom" sizes="(min-width: 1100px) 880px, 100vw" loading="eager" />
              <span className="ob-cover__zoom" aria-hidden="true">
                <NewsIcon name="zoomIn" size={20} />
              </span>
            </button>
          ) : null}

          <aside className="ob-side ar-side" aria-label="Contacto y ubicación">
            {contacts.length || service.personInCharge ? (
              <section className="nt-c ob-info">
                <h2>{own.length ? service.contactSection.title || 'Contacto' : contacts.length ? 'Contacto del área' : 'A cargo'}</h2>
                <ContactWays items={contacts} />
                {service.personInCharge ? (
                  <dl className="ob-facts">
                    <div>
                      <dt>A cargo</dt>
                      <dd>{service.personInCharge}</dd>
                    </div>
                  </dl>
                ) : null}
              </section>
            ) : null}
            <AreaPlace profile={profile} title="Dónde queda el área" />
          </aside>

          <div className="ob-body">
            {service.description ? (
              <section aria-labelledby="ar-sobre">
                <h2 id="ar-sobre">Sobre este servicio</h2>
                <p className="ob-text">{service.description}</p>
              </section>
            ) : null}
            {service.generalObjective ? (
              <section aria-labelledby="ar-obj">
                <h2 id="ar-obj">Objetivo</h2>
                <p className="ob-text">{service.generalObjective}</p>
              </section>
            ) : null}
            {people.length ? (
              <section aria-labelledby="ar-aut">
                <h2 id="ar-aut">{service.authoritySection.title || 'Quiénes están a cargo'}</h2>
                {service.authoritySection.intro ? <p className="ob-text ar-intro">{service.authoritySection.intro}</p> : null}
                <div className="ar-people">
                  {people.map((person, i) => (
                    <Person key={person.id || i} person={person} />
                  ))}
                </div>
              </section>
            ) : null}
            <Gallery items={photos} onOpen={(index) => setZoom({ items: photos, index })} />
          </div>
        </div>

        {projects.length ? (
          <section className="ob-others" aria-labelledby="ar-proy">
            <div className="nt-sec">
              <h2 id="ar-proy">Proyectos</h2>
            </div>
            <div className="tu-grid" data-count={projects.length}>
              {projects.map((project, i) => (
                <Project key={project.id || i} project={project} />
              ))}
            </div>
          </section>
        ) : null}

        {next.length ? (
          <section className="ob-others" aria-labelledby="ar-mas">
            <div className="nt-sec">
              <h2 id="ar-mas">Más servicios del área</h2>
            </div>
            <ServiceGrid area={area} services={next} />
          </section>
        ) : null}
        <Link to={ROUTES.area(area.slug)} className="nt-btn ob-btn--line ob-back">
          Volver a {area.title}
        </Link>
      </article>

      {zoom ? <Lightbox items={zoom.items} index={zoom.index} onChange={(index) => setZoom((prev) => ({ ...prev, index }))} onClose={closeZoom} /> : null}
    </div>
  )
}
