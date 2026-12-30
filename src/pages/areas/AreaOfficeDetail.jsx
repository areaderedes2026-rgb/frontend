import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { AreaIcon } from '../../components/areas/AreaIcon.jsx'
import { AreaPageMessage, AreaPageSkeleton, AreaPlace, ContactWays, Crumbs, OfficeLinks } from '../../components/areas/AreaPageParts.jsx'
import { toneOf } from '../../data/areaCatalog.js'
import { useArea } from '../../hooks/useAreas.js'
import { usePageSeo } from '../../hooks/usePageSeo.js'
import { useScrollMemory } from '../../hooks/useScrollMemory.js'
import { fetchAreaOfficePublic } from '../../services/areaOfficesService.js'
import { ROUTES } from '../../utils/constants.js'
import '../../components/news/noticias.css'
import '../../components/works/obras.css'
import '../../components/tourism/turismo.css'
import '../../components/areas/areas.css'

export function AreaOfficeDetail() {
  const { slug, officeSlug } = useParams()
  return <OfficeView key={`${slug}/${officeSlug}`} slug={slug} officeSlug={officeSlug} />
}

function OfficeView({ slug, officeSlug }) {
  const { area, profile, offices, status, retry } = useArea(slug)
  const [office, setOffice] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchAreaOfficePublic(slug, officeSlug)
      .then((data) => {
        if (!cancelled) setOffice(data ? { status: 'ready', data } : { status: 'missing' })
      })
      .catch(() => {
        if (!cancelled) setOffice({ status: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [slug, officeSlug, attempt])

  const again = useCallback(() => {
    setOffice({ status: 'loading' })
    setAttempt((n) => n + 1)
    retry()
  }, [retry])

  if (status === 'missing' || office.status === 'missing') {
    return (
      <AreaPageMessage
        title="Esa oficina ya no está publicada"
        text="Puede que haya cambiado de nombre o que el enlace esté incompleto."
        to={area ? ROUTES.area(slug) : ROUTES.areas}
        label={area ? `Ir a ${area.title}` : 'Ver todas las áreas'}
      />
    )
  }
  if (status === 'error' || office.status === 'error') return <AreaPageMessage title="No pudimos cargar la oficina" text="Revisá tu conexión y volvé a intentar." onRetry={again} />
  if (!profile || !office.data) return <AreaPageSkeleton />
  return <OfficeArticle area={area} profile={profile} office={office.data} others={offices.filter((item) => item.slug !== officeSlug)} />
}

function OfficeArticle({ area, profile, office, others }) {
  const activities = office.activities.map((line) => line.trim()).filter(Boolean)
  usePageSeo(
    useMemo(
      () => ({
        title: `${office.name} | ${area.title}`,
        description: (office.description || `${office.name}, de ${area.title} de la Municipalidad de Trancas.`).replace(/\s+/g, ' ').slice(0, 200),
      }),
      [office, area],
    ),
  )
  useScrollMemory(true)

  return (
    <div className="nt">
      <article className="nt-w tu-page">
        <header className="nt-ah">
          <Crumbs trail={[[ROUTES.area(area.slug), area.title]]} />
          <div className="ar-head">
            <span className="ar-tile" data-tone={toneOf(office.iconKey)}>
              <AreaIcon name={office.iconKey} size={40} />
            </span>
            <h1>{office.name}</h1>
          </div>
        </header>
        <div className="ob-detail ar-detail--text">
          <div className="ob-body">
            {office.description ? (
              <section aria-labelledby="ar-que">
                <h2 id="ar-que">Qué hace</h2>
                <p className="ob-text">{office.description}</p>
              </section>
            ) : null}
            {activities.length ? (
              <section aria-labelledby="ar-act">
                <h2 id="ar-act">Actividades</h2>
                <ul className="ar-acts">
                  {activities.map((line, i) => (
                    <li key={i}>
                      <Check size={20} aria-hidden="true" /> {line}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
          <aside className="ob-side ar-side" aria-label="Contacto y ubicación">
            {profile.contacts.length ? (
              <section className="nt-c ob-info">
                <h2>Contacto del área</h2>
                <ContactWays items={profile.contacts} />
              </section>
            ) : null}
            <AreaPlace profile={profile} title="Dónde queda el área" />
          </aside>
        </div>
        {others.length ? (
          <section className="ob-others" aria-labelledby="ar-otras">
            <div className="nt-sec">
              <h2 id="ar-otras">Otras oficinas del área</h2>
            </div>
            <OfficeLinks area={area} offices={others} />
          </section>
        ) : null}
        <Link to={ROUTES.area(area.slug)} className="nt-btn ob-btn--line ob-back">
          Volver a {area.title}
        </Link>
      </article>
    </div>
  )
}
